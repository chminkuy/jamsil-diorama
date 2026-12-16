import {bridgeY,lakeBridge} from './lake-bridge.js?v=r88'
import * as T from './assets/three.module.min.js'
const {sin,cos,atan2,hypot,PI}=Math
const v=(x,z)=>new T.Vector2(x,z)
const up=new T.Vector3(0,1,0)
function randomSequence(seed){
  return ()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
}
const rnd=randomSequence(5704)
const pick=a=>a[Math.floor(rnd()*a.length)]
export function city(scene,map,mobile){
  map.trees=map.trees.filter(([x,z])=>{
    const a=Math.abs((x+210)*cos(.99)+(z+76)*sin(.99)),b=Math.abs(-(x+210)*sin(.99)+(z+76)*cos(.99))
    return bridgeY(x,z)<.01&&z>bank(x)+6&&!(a>35&&a<52&&b<26)
  })
  const night={value:0},snow={value:0}
  const detail=mobile?2048:4096
  const paper=document.createElement("canvas")
  paper.width=paper.height=detail
  const ctx=paper.getContext("2d",{alpha:false})
  const tex=new T.CanvasTexture(paper)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const size=2280
  const loop=new T.CatmullRomCurve3(map.walk.map(([x,z])=>new T.Vector3(x,0,z)),true)
  loop.arcLengthDivisions=1500
  const path=loop.getPoints(750).map(p=>[p.x,p.z])
  // Static map layers share one texture. Geometry and the camera use the same metre grid.
  function draw(winter){
    ctx.setTransform(detail/size,0,0,detail/size,detail/2,detail/2)
    ctx.lineJoin='round';ctx.lineCap='round'
    const paint=(pts,c,width=0)=>{
      ctx.beginPath()
      for(const [x,z] of pts)ctx.lineTo(x,z)
      if(width){ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke()}
      else{ctx.closePath();ctx.fillStyle=c;ctx.fill()}
    }
    const ground=winter?'#e9f0f4':'#d0d6ca'
    ctx.fillStyle=ground;ctx.fillRect(-1140,-1140,size,size)
    for(const p of map.parks)paint(p,winter?'#f2f6fa':'#a3c87b')
    for(const [h,t,p] of map.buildings)paint([...p,p[0]],'#43557333',Math.min(8,h*.2))
    for(const [w,p] of map.roads)if(w>=10)paint(p,winter?'#dfe8ed':'#e8e3d6',w+9)
    for(const [w,p] of map.roads)paint(p,winter?'#a9b6c3':(w>=10?'#828991':'#a1a6a6'),w)
    for(const [w,p] of map.roads){
      if(w<9)continue
      ctx.setLineDash([4,5])
      const n=Math.round(w/3.75)
      for(let lane=1;lane<n;lane++){
        const d=w*(lane/n-.5)
        const q=p.map(([x,z],i)=>{
          const [a,b]=p[i?i-1:i],[c,e]=p[i===p.length-1?i:i+1]
          const m=hypot(c-a,e-b)||1
          return [x+d*(e-b)/m,z-d*(c-a)/m]
        })
        paint(q,'#faf7e8ca',.46)
      }
      ctx.setLineDash([])
    }
    const crossings=[[-210,-76,.99,26,45],[132,426,.947,22,29],[369,-318,1.18,18,29],[-74,155,1,24,23],[-453,665,1.55,10,15],[490,63,1.2,12,17]]
    for(const [x,z,ang,width,depth] of crossings){
      ctx.save();ctx.translate(x,z);ctx.rotate(ang)
      ctx.fillStyle=winter?'#a9b6c3':'#828991'
      ctx.fillRect(-depth,-width,depth*2,width*2)
      ctx.fillStyle='#faf5df'
      for(let i=0;i<4;i++){
        const reach=i%2?depth:width
        const side=i%2?width:depth
        const span=Math.min(reach-2,21)
        for(let j=-span;j<span-1;j+=1.75)ctx.fillRect(side-5,j,5,.94)
        ctx.fillRect(side+2,-span,.75,span*2)
        ctx.rotate(PI/2)
      }
      ctx.restore()
    }
    paint([...map.lake,map.lake[0]],winter?'#dce3e6':'#a6ab83',3)
    ctx.save();ctx.translate(41,298);ctx.rotate(.948)
    ctx.fillStyle=winter?'#e9edf1':'#b8b99b';ctx.fillRect(-48,-25,96,50);ctx.restore()
    paint(path,'#ffffe4',6.6);paint(path,winter?'#cfcacd':'#efc39a',5.1)
    // Contact shade under the canopies remains visible in diffuse light.
    for(const [x,z,,r] of map.trees){
      ctx.beginPath();ctx.arc(x,z,r*1.12,0,2*PI)
      ctx.fillStyle=winter?'#6681a42e':'#33553238';ctx.fill()
    }
    tex.needsUpdate=true
  }
  draw(false)
  const shape=new T.Shape([[-1140,-1140],[-1140,1140],[1140,1140],[1140,-1140]].map(([x,z])=>v(x,-z)))
  shape.holes=[new T.Path(map.lake.map(([x,z])=>v(x,-z)))]
  const floor=new T.ShapeGeometry(shape)
  const pos=floor.getAttribute('position'),uv=floor.getAttribute('uv')
  for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/size+.5,pos.getY(i)/size+.5)
  floor.rotateX(-PI/2)
  const ground=new T.Mesh(floor,new T.MeshLambertMaterial({map:tex}))
  scene.add(ground);ground.receiveShadow=true
  // All façades use one indexed batch. UV coordinates count individual windows.
  const vertices=[],colors=[],faces=[],windows=[],roofs=[]
  function pt(x,y,z,c,u=0,v=0,s=-1){
    vertices.push(x,y,z);colors.push(c.r,c.g,c.b);windows.push(u,v,s)
  }
  const wallPalette=['#fcf6ea','#d4c3b8','#faf3e9','#d8e1d7','#f9e3cc','#eed6b8','#ebf0f1','#b8c8da','#f6f2e7','#bfc9ce','#eacbb1']
  const lowPalette=['#dfc2a4','#b97153','#e0d7be','#e7d1b5','#b1c3c7','#f5ece3','#b78066','#93a0b0','#d19a79','#f5f2ec','#a86550','#babcb1','#eed2c1','#729799','#ad836c']
  const bluePalette=['#89b4cb','#b2c9d5','#73a4c0','#85b0bc','#76a3b7','#a9bec7']
  const roofPalette=['#dedbd2','#e2ebed','#cdc7bb','#abbfba','#dce1dc','#dce6e5']
  function building(h,t,p,far=false,bottom=0,fixedColor){
    let points=p.map(a=>v(...a))
    if(T.ShapeUtils.isClockWise(points))points.reverse()
    let offset=vertices.length/3
    const cap=new T.Color(fixedColor||(!far?pick(roofPalette):'#d1d8d4'))
    const wall=new T.Color(fixedColor||(t===2?pick(bluePalette):t===1&&h<=30?pick(lowPalette):pick(wallPalette)))
    for(let i=0;i<points.length;i++){
      const {x,y:z}=points[i]
      pt(x,h,z,cap,0,0,-2)
    }
    if(points.length===4&&far) faces.push(offset,offset+2,offset+1,offset+2,offset,offset+3)
    else for(const [a,b,c] of T.ShapeUtils.triangulateShape(points,[]))faces.push(a+offset,c+offset,b+offset)
    const floors=Math.max(1,Math.round((h-bottom)/(t===0?3:3.66)))
    const seed=Math.floor(rnd()*140)*5+1
    for(let i=0;i<points.length;i++){
      const {x,y:z}=points[i],{x:a,y:b}=points[(i+1)%points.length]
      offset=vertices.length/3
      const count=Math.max(1,Math.round(hypot(x-a,z-b)/(t===2?2.2:3.35)))
      const style=fixedColor?-1:t
      pt(x,bottom,z,wall,seed,0,style);pt(x,h,z,wall,seed,floors,style)
      pt(a,h,b,wall,seed+count,floors,style);pt(a,bottom,b,wall,seed+count,0,style)
      faces.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
    }
  }
  function slab(x,z,w,d,h,angle,t=0,base=0,c){
    const a=cos(angle),b=sin(angle)
    const p=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+(u*a-v*b)/2,z+(v*a+u*b)/2])
    building(h,t,p,true,base,c)
  }
  const xDist=p=>hypot(p[0][0],p[0][1]-190)
  for(const [h,t,p] of map.buildings.concat(map.infill)){
    building(h,t,p)
    if(h<8||mobile&&h<20&&(xDist(p)>680))continue
    let x=0,z=0,l=0,angle=0
    p.forEach(([a,b],i)=>{
      x+=a/p.length;z+=b/p.length
      let [u,v]=p[(i+1)%p.length],d=hypot(a-u,b-v)
      if(d>l){l=d;angle=atan2(b-v,a-u)}
    })
    if(rnd()>.18)slab(x,z,Math.min(l*.55,15),Math.min(l*.36,10),h+Math.min(5,h*.12),angle,1,h-.12,pick(roofPalette))
    if(h>55&&t!==2)slab(x,z,Math.min(l*.75,22),Math.min(l*.53,14),h+2,angle,1,h-.1,'#e4e7e5')
  }
  // Beyond the surveyed square: simplified distant skyline and river banks.
  function bank(x){return x<-1020?-749+(-1020-x)*.072:-1430-x*.67}
  const river=[]
  for(let x=-5400;x<4000;x+=100)river.push([x,bank(x)])
  for(let x=4000;x>=-5400;x-=100)river.push([x,bank(x)-1010])
  const surrounding=new T.Mesh(new T.PlaneGeometry(18000,18000),new T.MeshLambertMaterial({color:'#aac4af'}))
  surrounding.rotation.x=-PI/2;surrounding.position.y=-6;scene.add(surrounding)
  const han=new T.Mesh(new T.ShapeGeometry(new T.Shape(river.map(([x,z])=>v(x,-z)))),new T.MeshLambertMaterial({color:'#7db4cd'}))
  han.rotation.x=-PI/2;han.position.y=.66;scene.add(han)
  for(let x=-3350;x<3350;x+=71)for(let z=-3350;z<3350;z+=71){
    if((x>-1110&&x<1090&&z>-1020&&z<1080)||x*x+z*z>3350*3350||(z<bank(x)+65&&z>bank(x)-1070)||rnd()<.45)continue
    slab(x+rnd()*40,z+rnd()*40,30+rnd()*26,24+rnd()*20,12+Math.pow(rnd(),2)*100,-.34,rnd()<.16?2:0,-6)
  }
  for(let i=0;i<3;i++){
    const x=-615+i*1490,z=bank(x)+70
    slab(x-380,z-540,1840,28,14,.96,1,9,'#dfdecc')
    for(let n=0;n<15;n++)slab(x+75-65*n,z+120-92*n,7,20,12,.96,1,-5,'#b4b9b6')
  }
  // Retaining walls of the lake, promenade railings, and the Jamsil Lake Bridge.
  for(let i=0;i<map.lake.length;i++){
    const [x,z]=map.lake[i],[u,v]=map.lake[(i+1)%map.lake.length],a=atan2(v-z,u-x)
    slab((x+u)/2,(z+v)/2,hypot(v-z,u-x)+.5,1.2,bridgeY((x+u)/2,(z+v)/2)>0?.065:.35,a,1,-4,'#c0bbae')
  }
  lakeBridge(scene,slab)
  const data=new T.BufferGeometry()
  for(const [a,b] of Object.entries({position:vertices,color:colors,windowData:windows}))data.setAttribute(a,new T.Float32BufferAttribute(b,3))
  data.setIndex(faces);data.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{night,snow})
    s.vertexShader='attribute vec3 windowData; varying vec3 win;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwin=windowData;')
    s.fragmentShader='varying vec3 win;uniform float night,snow;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        if(win.z< -1.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),snow*.92);
        if(win.z>-.1){
          vec2 f=fract(win.xy);vec2 aliasing=min(fwidth(win.xy),vec2(1.));
          float glass=step(1.8,win.z);
          float streak=fract(sin(dot(floor(win.xy),vec2(13.451,95.41)))*6751.2);
          vec2 opening=vec2(.30+.15*glass,.298+.115*glass);
          vec2 mask=1.-smoothstep(opening-aliasing*.5,opening+aliasing*.5+.001,abs(f-.5));
          float pane=mix(mask.x*mask.y,opening.x*opening.y*4.,max(aliasing.x,aliasing.y));
          if(win.z<.5||win.z>2.5)pane*=mix(.1,1.,step(.5,mod(floor(win.x),5.)));
          vec3 tint=mix(vec3(.08,.16,.22),vec3(.25,.44,.57),glass)*(.68+.56*streak);
          float amount=max(aliasing.x,aliasing.y);
          float nearView=1.-smoothstep(.031,.275,amount);
          if(nearView>.001){
            vec3 outward=inverseTransformDirection(normalize(vNormal),viewMatrix);
            vec3 eyeRay=inverseTransformDirection(normalize(-vViewPosition),viewMatrix);
            vec3 skyRay=reflect(eyeRay,outward);
            float spec=pow(1.-abs(dot(outward,eyeRay)),2.);
            tint=mix(tint,mix(vec3(.04,.13,.18),vec3(.34,.64,.87),smoothstep(-.22,.42,skyRay.y)),.52);
            tint+=spec*vec3(.08,.16,.2);
            float vline=smoothstep(.014,.024,abs(f.x-.5));
            float hline=smoothstep(.011,.024,abs(f.y-.63));
            vec2 bevel=smoothstep(opening-.038,opening-.022,abs(f-.5));
            float frame=max(max(bevel.x,bevel.y),1.-vline*hline);
            tint=mix(tint,vec3(.68,.71,.70),frame*nearView*.74);
            vec2 grid=vec2(win.x*10.,win.y*23.);
            bool brick=win.z>.5&&win.z<1.5&&diffuseColor.r>diffuseColor.b+.088;
            if(brick)grid.x+=mod(floor(grid.y),2.)*.5;
            else grid*=vec2(.4,.22);
            vec2 cell=fract(grid);
            float seam=1.-smoothstep(.02,.088,min(cell.x,cell.y));
            float mottled=fract(sin(dot(floor(grid),vec2(22.,75.1)))*884.4);
            float detail=nearView*(1.-smoothstep(.012,.047,amount));
            diffuseColor.rgb*=1.+(mottled-.5)*(brick?.3:.09)*detail;
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.58,.5),seam*detail*(brick?.59:.22));
            pane*=1.-nearView*frame*.14;
          }
          // Readable balcony edges and bays in the distance, filtered to a
          // single integrated stripe where the railings drop below a pixel.
          if(win.z<.5){
            float ledge=(1.-smoothstep(.045,.092+.17*amount,abs(f.y-.171)))*(1.-smoothstep(.19,.74,amount));
            float bay=smoothstep(.42,.55,abs(f.x-.50));
            diffuseColor.rgb*=1.-.13*bay*(1.-amount);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.905,.83),ledge*.53);
            tint*=.87+.13*step(.36,f.y);
          }
          diffuseColor.rgb=mix(diffuseColor.rgb,tint,pane*.93);
          diffuseColor.rgb*=.68+.32*smoothstep(0.,3.5,win.y);
          totalEmissiveRadiance+=night*pane*mix(step(.605,streak),.22,max(aliasing.x,aliasing.y)*.71)*mix(vec3(1.,.51,.15),vec3(.8,.85,1.),smoothstep(.74,.99,streak))*.9;
        }`)
  }
  const cityMesh=new T.Mesh(data,mat)
  cityMesh.castShadow=cityMesh.receiveShadow=true;scene.add(cityMesh)
  // Seoul Norimadang's distinctive tensile canopy.
  const dome=new T.Mesh(new T.SphereGeometry(1,24,8,0,PI*2,0,PI/2),new T.MeshLambertMaterial({color:'#fffaf0'}))
  dome.scale.set(30,14,31);dome.position.set(-385,0,349);dome.castShadow=true;scene.add(dome)
  const trees=plant(T,scene,map,mobile,loop)
  let prev=0
  return {night,cityMesh,ground,trees,loop,season(s){
    if(s===3||prev===3)draw(s===3)
    prev=s;snow.value=s===3?1:0;trees.setSeason(s)
    surrounding.material.color.set(['#acc69d','#7ba375','#bdab86','#e4ebf7'][s])
  }}
}

import {plant} from './trees.js?v=r88'
