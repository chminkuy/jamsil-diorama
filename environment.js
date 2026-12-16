import * as T from './assets/three.module.min.js'
import { fallenGLSL } from './weather.js?v=r90'
const C=x=>new T.Color(x)
const noise=`
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*.1031);
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}`
export function environment(scene,renderer,map,mobile){
  const fog=scene.fog=new T.Fog(0xcce3f3,800,3300)
  scene.background=fog.color
  const skyMat=new T.ShaderMaterial({
    uniforms:{horizon:{value:fog.color},zenith:{value:C('#6bb9f4')},cloud:{value:C('#ffffff')},night:{value:0},sunDir:{value:new T.Vector3()}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 eye;
    void main(){eye=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:noise+`
    varying vec3 eye;uniform vec3 horizon,zenith,cloud,sunDir;uniform float night;
    void main(){
      vec3 dir=normalize(eye);float h=dir.y;
      vec3 col=mix(horizon,zenith,smoothstep(-.075,.16,h));
      float facing=max(0.,dot(normalize(sunDir),dir));
      col+=vec3(1.,.64,.28)*(pow(facing,18.)*.28+pow(facing,320.)*.51+pow(facing,5000.))*(1.-night);
      if(h>0.){
        vec2 p=dir.xz/(h+.015)*1.65;
        float field=noise(p)*.56+.28*noise(p*2.8)+.12*noise(p*8.)+.04*noise(p*23.);
        col=mix(col,cloud,smoothstep(.56,.74,field)*smoothstep(.005,.095,h)*.65);
        float star=hash(floor(dir.xz*280./(h+.7)));col+=step(.9992,star)*night*.6;
      }
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  })
  const sky=new T.Mesh(new T.SphereGeometry(8100,36,22),skyMat)
  sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky)
  const mountains=[]
  for(let j=0;j<3;j++){
    let vec=[],idx=[]
    for(let i=0;i<=720;i++){
      const a=i*Math.PI/360,d=4160+1120*j
      const peak=189+j*105+Math.sin(7*a+j*5)*95+Math.sin(a*15+j*7)*70+Math.sin(a*36)*30+Math.sin(a*79+3*j)*13+Math.sin(a*153)*9
      vec.push(d*Math.cos(a),-250,d*Math.sin(a),d*Math.cos(a),peak,d*Math.sin(a))
      if(i)idx.push(2*i-2,2*i-1,2*i,2*i+1,2*i,2*i-1)
    }
    const ridge=new T.BufferGeometry()
    ridge.setAttribute('position',new T.Float32BufferAttribute(vec,3));ridge.setIndex(idx)
    const mat=new T.MeshBasicMaterial({side:T.DoubleSide,fog:false})
    mat.onBeforeCompile=s=>{
      s.uniforms.mist={value:fog.color}
      s.vertexShader='varying float height;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nheight=position.y;')
      s.fragmentShader='varying float height;uniform vec3 mist;\n'+s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=mix(mist,outgoingLight,smoothstep(-60.,380.,height));\n#include <opaque_fragment>')
    }
    const m=new T.Mesh(ridge,mat)
    scene.add(m);mountains.push(m)
  }
  const sun=new T.DirectionalLight(0xfff6e3,2.1)
  const hemi=new T.HemisphereLight(0xeff7ff,0xffe8dd,1.9)
  scene.add(sun,hemi,sun.target)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(mobile?1024:2048)
  Object.assign(sun.shadow.camera,{near:10,far:3900,left:-970,right:970,top:970,bottom:-970})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00016;sun.shadow.normalBias=.6;sun.shadow.radius=1.25
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
  const res=mobile?400:720
  const mirrored=new T.WebGLRenderTarget(res,Math.round(res*.67))
  const reflected=new T.PerspectiveCamera(),projection=new T.Matrix4()
  // A distance ramp from both shores gives the shallows their turquoise edge.
  const edge=document.createElement('canvas')
  edge.width=edge.height=1024
  const ctx=edge.getContext('2d')
  ctx.translate(512,220)
  ctx.fillStyle='#000';ctx.fillRect(-512,-220,1024,1024);ctx.lineJoin='round'
  ctx.beginPath()
  for(const point of map.lake)ctx.lineTo(...point)
  ctx.closePath()
  for(let i=72;i>0;i-=2){
    const t=255*(1-i/74)
    ctx.lineWidth=i;ctx.strokeStyle='rgb('+t+','+t+','+t+')';ctx.stroke()
  }
  const shallows=new T.CanvasTexture(edge)
  const waterMat=new T.ShaderMaterial({
    uniforms:{season:{value:0},shallows:{value:shallows},reflection:{value:mirrored.texture},project:{value:projection},time:{value:0},aqua:{value:C('#46b5c9')},light:{value:1},sun:{value:sun.position},horizon:{value:fog.color}},
    vertexShader:`uniform mat4 project; varying vec4 screen;varying vec3 loc;
    void main(){loc=(modelMatrix*vec4(position,1.)).xyz;screen=project*vec4(loc,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:noise+fallenGLSL+`
    uniform sampler2D reflection,shallows; uniform float season;uniform float time,light;uniform vec3 sun,aqua,horizon;
    varying vec4 screen;varying vec3 loc;
    void main(){
      vec2 uv=screen.xy/screen.w*.5+.5;
      vec3 dir=normalize(cameraPosition-loc);
      vec2 p=loc.xz*vec2(.12,.47);
      float rip=noise(p+vec2(time*.2,time*.25))-.5;
      float shortwave=noise(p*2.+time*.47)-.5;
      vec3 reflected=texture2D(reflection,uv+vec2(rip*.009,shortwave*.009+rip*.008)).rgb;
      float fresnel=pow(1.-dir.y,3.);
      float shore=texture2D(shallows,vec2(loc.x+512.,804.-loc.z)/1024.).r;
      float depth=noise(loc.xz*.012)*.19+noise(p*.08)*.11+shore*.27;
      vec3 base=aqua*(.66+depth+rip*.12);
      base+=vec3(.013,.072,.024)*light*shore;
      vec3 surface=mix(base,reflected,.39+.50*fresnel);
      vec3 floated=fallen(surface,loc.xz+vec2(rip*.045+sin(time*.21)*.16,shortwave*.045+cos(time*.27)*.09),season,.035+shore*.42);
      surface=mix(surface,floated,light*.83+.17);
      vec3 ray=reflect(-dir,normalize(vec3(rip*.23,1.,shortwave*.33)));
      float shine=pow(max(dot(ray,normalize(sun)),0.),95.);
      surface+=light*(shine*.54+smoothstep(.39,.49,shortwave)*.09+smoothstep(.34,.49,rip)*.075);
      surface=mix(surface,horizon,smoothstep(1500.,3700.,distance(cameraPosition,loc)));
      gl_FragColor=vec4(surface,1.);
      #include <colorspace_fragment>
    }`
  })
  const water=new T.Mesh(new T.ShapeGeometry(new T.Shape(map.lake.map(([x,z])=>new T.Vector2(x,-z)))),waterMat)
  water.rotation.x=-Math.PI/2;water.position.y=-2.9;scene.add(water)
  const dir=new T.Vector3()
  function reflect(camera){
    reflected.projectionMatrix.copy(camera.projectionMatrix)
    reflected.position.copy(camera.position);reflected.position.y=-5.8-camera.position.y
    camera.getWorldDirection(dir);dir.y*=-1
    reflected.up.set(0,-1,0)
    reflected.lookAt(dir.add(reflected.position))
    reflected.updateMatrixWorld()
    projection.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
    sky.position.copy(reflected.position)
    water.visible=false
    renderer.setRenderTarget(mirrored);renderer.render(scene,reflected);renderer.setRenderTarget(null)
    water.visible=true
  }
  function setTime(hours){
    const a=(hours-6)/12*Math.PI
    const altitude=Math.sin(a),dawn=T.MathUtils.smoothstep(altitude,-.19,.32)
    const dusk=Math.exp(-Math.pow((altitude-.07)*4.75,2))
    const night=1-T.MathUtils.smoothstep(altitude,-.21,.10)
    sun.position.set(Math.cos(a),Math.max(.095,altitude),.5+.14*altitude).normalize().multiplyScalar(1770)
    skyMat.uniforms.sunDir.value.copy(sun.position)
    sun.intensity=(.14+2.38*T.MathUtils.smoothstep(altitude,-.06,.67))*(1-.42*dusk)
    sun.color.copy(C('#c5daff')).lerp(C('#fff5df'),dawn).lerp(C('#ff8850'),dusk)
    hemi.color.copy(C('#9cbbff')).lerp(C('#ecf6ff'),dawn).lerp(C('#ffcfac'),dusk*.67)
    hemi.groundColor.copy(C('#b395cc')).lerp(C('#f5e3d6'),dawn)
    hemi.intensity=.39+1.23*dawn
    fog.color.copy(C('#1c305b')).lerp(C('#cee7f7'),dawn).lerp(C('#ffad7c'),dusk*.93)
    skyMat.uniforms.zenith.value.copy(C('#061132')).lerp(C('#69b9ee'),dawn).lerp(C('#a87aa6'),dusk)
    skyMat.uniforms.cloud.value.copy(C('#26355f')).lerp(C('#ffffff'),dawn).lerp(C('#ffd2ac'),dusk)
    skyMat.uniforms.night.value=night
    mountains.forEach((m,i)=>m.material.color.copy(fog.color).lerp(C('#5487a1').multiplyScalar(.05+.95*dawn),.43-.11*i))
    waterMat.uniforms.aqua.value.copy(C('#154876')).lerp(C('#169fb8'),dawn).lerp(C('#ad7890'),dusk*.76)
    waterMat.uniforms.light.value=dawn
    renderer.shadowMap.needsUpdate=true
    return {night,dusk}
  }
  // A small scene probe next to the mall supplies view-dependent PBR reflections.
  const cubeRT=new T.WebGLCubeRenderTarget(mobile?64:128)
  const probe=new T.CubeCamera(1,11800,cubeRT)
  probe.position.set(25,138,52)
  scene.environmentIntensity=.62
  let probeKey='',probeAt=-1,lastShadowSize=970
  function capture(t,h,season,hide){
    const key=[Math.round(h*1.3),season].join('/')
    if(key===probeKey||probeAt>0&&t-probeAt<1.5)return
    probeKey=key;probeAt=t
    const visible=hide.map(m=>m.visible)
    hide.forEach(m=>m.visible=false)
    sky.position.copy(probe.position)
    const shadow=renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate=false
    scene.environment=null
    probe.update(renderer,scene)
    scene.environment=cubeRT.texture
    renderer.shadowMap.needsUpdate=shadow
    hide.forEach((m,i)=>m.visible=visible[i])
  }
  let quality=-1,shadowAt=-1
  const localCenter=new T.Vector3(),dirToSun=new T.Vector3()
  function configure(q,focus,distance,t){
    if(q!==quality){
      quality=q
      const width=[350,mobile?496:698,mobile?730:1010,mobile?944:1510][q]
      mirrored.setSize(width,Math.round(width*.7))
      sun.shadow.mapSize.setScalar([768,mobile?1024:1536,2048,mobile?2048:3072][q])
      if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
      renderer.shadowMap.needsUpdate=true
    }
    const size=distance<100?86:distance<366?330:988
    if(size!==lastShadowSize||size<988&&focus.distanceTo(localCenter)>size*.24){
      localCenter.copy(size===988?new T.Vector3():focus)
      Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size})
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.normalBias=size*.00049
      sun.shadow.bias=-.000011-size*.00000009
      lastShadowSize=size;renderer.shadowMap.needsUpdate=true
    }
    if(size<988&&t-shadowAt>[.25,.14,.075,.052][q]){
      renderer.shadowMap.needsUpdate=true;shadowAt=t
    }
    sun.target.position.copy(localCenter)
    sun.position.copy(skyMat.uniforms.sunDir.value).add(localCenter)
  }
  waterMat.uniforms.sun.value=skyMat.uniforms.sunDir.value
  return {setTime,reflect,configure,capture,season:s=>waterMat.uniforms.season.value=s,prepare(camera,t,distance){
    sky.position.copy(camera.position)
    fog.near=distance*.77+160;fog.far=distance+3340
    waterMat.uniforms.time.value=t
  }}
}
