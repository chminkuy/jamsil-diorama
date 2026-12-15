import * as T from './assets/three.module.min.js'

// Wind advects each seed in a fixed world-space volume. Wrap the simulation
// around the eye, so turning or walking past the flakes produces parallax.
export function weather(scene,mobile) {
  const count=mobile?2800:5200, seeds=new Float32Array(count*4)
  let r=150027
  for(let i=0;i<seeds.length;i++)seeds[i]=(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
  geo.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4))
  geo.instanceCount=count
  const uniforms={age:{value:0},season:{value:0},day:{value:1},center:{value:new T.Vector3()},strength:{value:1}}
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      attribute vec4 seed;
      uniform float age,season,strength;uniform vec3 center;
      varying vec2 v; varying float alpha; varying float tone;
      void main(){
        v=uv*2.-1.;
        float snow=step(2.5,season);
        float leaf=step(1.5,season)*(1.-snow);
        float a=seed.w*6.283;
        float t=age*(.86+.33*seed.w);
        vec3 box=mix(vec3(42.,20.,42.),vec3(52.,33.,52.),snow);
        float wind=.64+.2*sin(t*.58)+.18*sin(t*.39+a);
        vec3 drift=vec3(t*.61+wind*sin(t*1.32+a),-t*(.77+.61*seed.x+snow*.59)+cos(a+t*2.)*.12,
                         t*.27+sin(t*.96+a)*.84);
        vec3 offset=mod((seed.xyz+.5)*box+drift-center,box)-box*.5;
        vec3 pos=center+offset;
        float distanceToEye=length(offset);
        vec3 edge=abs(offset)/box;
        alpha=(1.-smoothstep(.38,.50,max(max(edge.x,edge.y),edge.z)))*smoothstep(.4,2.,distanceToEye);
        alpha*=mix(strength,1.,snow)*smoothstep(-2.88,.25,pos.y);
        vec2 span=pos.xz-vec2(41.,298.);
        float shelter=(1.-smoothstep(22.,26.,abs(dot(span,vec2(.811,-.584)))))*
                      (1.-smoothstep(30.,50.,abs(dot(span,vec2(.584,.811)))));
        alpha*=1.-shelter*(1.-smoothstep(5.,5.65,pos.y));
        float sz=(.058+seed.z*.064)*(1.+leaf*.84-snow*.38);
        float angle=t*(.83+seed.x)+a;
        vec2 q=v*sz*.5;
        q.x*=mix(.26+.67*abs(cos(t*3.7+a)),1.,snow);
        vec4 mv=modelViewMatrix*vec4(pos,1.);
        mv.xy+=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*q;
        gl_Position=projectionMatrix*mv;
        tone=seed.x;
      }`,
    fragmentShader:`
      uniform float day,season;
      varying vec2 v; varying float alpha,tone;
      void main(){
        vec3 color;
        float a=alpha;
        if(season>2.5){
          color=vec3(.9,.96,1.);
          a*=1.-smoothstep(.23,1.,length(v));
        }else if(season>1.5){
          color=mix(vec3(.85,.085,.016),vec3(1.,.64,.012),tone);
          float lobes=cos(5.*atan(v.y,v.x)+1.5);
          a*=1.-smoothstep(.68,.75,length(v)-lobes*.19);
        }else{
          vec2 p=vec2(v.x*(1.19-.4*v.y),v.y);
          float cleft=.26*max(0.,1.-abs(v.x)*4.)*max(0.,v.y);
          color=mix(vec3(1.,.26,.5),vec3(1.,.86,.94),clamp((v.y+1.)*.46+tone*.3,0.,1.));
          a*=1.-smoothstep(.78,.98,length(p)+cleft);
        }
        if(a<.01)discard;
        gl_FragColor=vec4(color*mix(.32,1.08,day),a*.94);
        #include <colorspace_fragment>
      }`
  })
  const field=new T.Mesh(geo,mat);field.frustumCulled=false;field.renderOrder=6
  field.name='바람에 흩날리는 꽃잎과 눈';scene.add(field)
  return {field,update(t,camera,season,night,quality,enabled){
    field.visible=enabled&&season!==1
    if(!field.visible)return
    const {x,y,z}=camera.position
    uniforms.center.value.copy(camera.position)
    uniforms.age.value=t;uniforms.season.value=season;uniforms.day.value=1-night
    const high=T.MathUtils.smoothstep(y,15,49)
    const inPark=1-T.MathUtils.smoothstep(Math.hypot(x*.72,z-268),358,598)
    uniforms.strength.value=.32+.68*inPark*(1-high)
    const amount=season===3?1:(.54-.42*high)*(.61+.39*inPark)
    geo.instanceCount=Math.round(count*amount*[.42,.74,1,1][quality])
  }}
}

// Reused in shoreline water and on the promenade. Density falls off as
// fragments become sub-pixel, preventing shimmer in the aerial view.
export const fallenGLSL=`
float seed2(vec2 v){
 vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1071,.0973));
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
vec3 fallen(vec3 base,vec2 coords,float season,float density){
 float fade=1.-smoothstep(.014,.096,max(fwidth(coords.x),fwidth(coords.y)));
 if(fade<.001||season==1.||season>2.5)return base;
 vec2 cell=coords*(season==0.?5.:3.);
 vec2 i=floor(cell);
 float r=seed2(i);
 vec2 f=fract(cell)-.5+(vec2(r,seed2(i+17.))-.5)*.55;
 float a=r*6.28;
 vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*f;
 float radius=length(p*vec2(1.38,1.));
 float distanceToEdge=radius;
 if(season>1.5)distanceToEdge+=.042*cos(atan(p.y,p.x)*5.);
 float pattern=(1.-smoothstep(.13,.19,distanceToEdge))*step(1.-density,seed2(i+311.));
 vec3 color=season==0.?mix(vec3(1.,.23,.41),vec3(1.,.86,.91),r):mix(vec3(.65,.073,.01),vec3(1.,.57,.017),r);
 return mix(base,color,fade*pattern);
}`
