import * as T from './assets/three.module.min.js'
import {studio,tau,sign,tiles} from './indoor-kit.js?v=r96'
const {sin,cos,PI}=Math
const cream=0xe8e4da,graphite=0x293342,aluminium=0xa9b6c3,navy=0x1c3955,gold=0xffdfa1
const glassMaterial=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,
  vertexShader:`varying vec3 P;varying vec3 N;
  void main(){P=(modelMatrix*vec4(position,1.)).xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
  fragmentShader:`varying vec3 P;varying vec3 N;
  void main(){
    vec3 view=normalize(cameraPosition-P);
    vec3 r=reflect(-view,normalize(N));
    float plane=abs(dot(view,normalize(N)));
    float fresnel=pow(1.-plane,3.);
    float line=1.-smoothstep(.003,.012,abs(abs(r.y)-.18));
    float band=1.-smoothstep(.02,.18,abs(fract(atan(r.z,r.x)*3.4)-.55));
    vec3 reflection=mix(vec3(.055,.26,.36),vec3(.84,.95,1.),line*.8+band*.37);
    gl_FragColor=vec4(reflection,.057+.20*fresnel+line*.064+band*.05);
    #include <colorspace_fragment>
  }`
})
function ring(root,r1,r2,y,material,offset=0,end=tau){
  const g=new T.RingGeometry(r1,r2,96,1,-PI*.5-offset-end,end)
  g.rotateX(-PI/2)
  const obj=new T.Mesh(g,material);obj.position.y=y;root.add(obj)
}
function radius(a,r,y){return [sin(a)*r,y,cos(a)*r]}
function deck(type){
  const g=new T.Group(),{box,ball,rod,beam,person,finish}=studio(g)
  const terrace=type===3,base=type===2?22:19.8
  const skydeck=type===2
  const floor=tiles(terrace?0xaea392:0xd4d7dc,1.15)
  const back=new T.MeshLambertMaterial({color:navy,side:T.DoubleSide})
  if(skydeck){
    ring(g,.01,14,0,floor)
    ring(g,14,base,0,floor,PI*.33,PI*1.34)
    ring(g,14,base,-.008,glassMaterial,-PI*.33,PI*.66)
    for(let i=-5;i<=5;i++){
      const a=i*PI*.066
      beam(aluminium,radius(a,14,-.047),radius(a,base,-.047),.079,'wall','box')
      beam(0x243a4a,radius(a,14,-.16),radius(a,base,-.16),.12,'wall','box')
    }
    for(const r of [14,16.52,19.33,21.98]){
      for(let i=-10;i<10;i++)beam(0x719ba6,radius(i*PI*.033,r,-.031),radius((i+1)*PI*.033,r,-.031),.044)
    }
  }else ring(g,.01,base,0,floor)
  const lid=terrace?10:base+.12
  ring(g,0,lid,4.68,back)
  const glass=new T.Mesh(new T.CylinderGeometry(base,base,terrace?1.95:4.7,80,1,true),glassMaterial)
  glass.position.y=terrace?.975:2.35;g.add(glass)
  for(let i=0;i<48;i++){
    const a=(i+.5)*tau/48,b=a+tau/48
    const edge=(r,y)=>radius(a,r,y)
    const hoop=(c,r,y,w,m)=>beam(c,edge(r,y),radius(b,r,y),w,m)
    hoop(aluminium,base-.23,.061,.083)
    hoop(0x152530,base-.04,.126,.094)
    hoop(0x75dff9,base-.31,.029,.018,'lamp')
    if(!terrace){
      box(aluminium,...edge(base-.077,2.32),i%6===0?.245:.119,4.72,.158,a)
      box(0x4c6576,...edge(base-.168,2.33),.048,4.66,.043,a)
      hoop(graphite,base-.17,4.51,.196)
      hoop(cream,base-1.45,4.463,.178)
      if(i%6===0)box(cream,...edge(base-1.24,2.32),.4,4.64,.4,a)
    }else hoop(aluminium,base,1.96,.045)
    for(const r of [lid-2,lid-4.6,lid-8.2])if(r>6){
      hoop(gold,r,4.54,.04,'lamp')
      hoop(aluminium,r+.1,4.601,.028)
    }
    if(!terrace||i%2===0){
      box(0x7994a9,...edge(base-.63,.49),.055,.98,.063,a)
      if(!terrace)box(0x49798a,...edge(base-.59,.55),.052,1,.045,a)
    }
    hoop(terrace?graphite:aluminium,base-.63,.996,.046)
    hoop(aluminium,base-.63,.26,.016)
    if(i%2===0)ball(0xffead1,...edge(lid-2.96,4.6),.126,.052,.126,0,'lamp')
  }
  rod(0x25394e,0,2.29,0,6.15,4.58)
  for(let i=0;i<72;i++){
    const a=tau*i/72
    box(i%3===0?0x886f51:0xb09067,...radius(a,6.23,2.3),.138,4.6,.11,a)
    beam(0xffdc9c,radius(a,6.35,4.19),radius(a+tau/72,6.35,4.19),.024,'lamp')
  }
  for(const d of [-1,1]){
    for(let i=0;i<3;i++){
      const a=d*(.55+i*.83)
      const [x,,z]=radius(a,base-2,.0)
      rod(graphite,x,.61,z,.073,1.22)
      rod(aluminium,x,.12,z,.32,.13)
      beam(navy,[x-.28*sin(a),1.38,z-.28*cos(a)],[x+.31*sin(a),1.36,z+.31*cos(a)],.168)
      ball(0x86cbe3,x+.36*sin(a),1.36,z+.36*cos(a),.136,.136,.136,0,'lamp')
      if(!terrace){
        box(graphite,...radius(a,9,.22),2.8,.45,.74,a)
        box(0xb9976a,...radius(a,9,.509),3,.116,.81,a)
      }
      person(x+d*1.23,z-.14,a,i%2?0x455599:0xbb665a,d===1?1.03:.944,true)
      person(x+d*1.99,z-.41,a-.5,0xd0b486,.91)
    }
  }
  if(!skydeck){
    person(-4.34,16.42,-.43,0x486179,1.02,true)
    person(-5.07,16.12,-.53,0xc37558,.94)
    person(5.56,16.1,.44,0x396b66,.87,true)
  }
  for(const a of [0,PI,-PI/2,PI/2]){
    const title=skydeck?'118   스카이데크':terrace?'120   스카이테라스':'117   서울스카이'
    sign(g,title,skydeck?'SKY DECK   ·   478 M':terrace?'SKY TERRACE':'SEOUL SKY',3.6,...radius(a,6.48,2.48),a)
  }
  finish();return g
}
function elevator(){
  const room=new T.Group()
  const {box,finish}=studio(room)
  box(0x222d47,0,1.68,-1.4,3.63,3.4,.16)
  box(navy,0,.04,0,3.66,.08,3.7);box(graphite,0,3.37,0,3.66,.14,3.7)
  for(const i of [-1,1]){
    box(0x152037,i*1.79,1.69,0,.12,3.4,3.68)
    box(0x1a2237,i*1.42,1.7,1.73,.85,3.4,.14)
    box(aluminium,i*1.041,1.4,1.68,.079,2.81,.24)
    box(gold,i*1.72,1.03,0,.072,.043,3.51,0,'lamp')
    for(let j=-3;j<4;j++){
      box(j%2?0x89eaff:0x6792ec,i*1.72,1.74,.45*j,.035,3.2,.023,0,'lamp')
      box(0x9fd3ff,0,3.281,j*.45,3.4,.03,.03,0,'lamp')
    }
  }
  box(0x182c43,0,3.035,1.73,2.28,.65,.15)
  const display=sign(room,'서울스카이','SKY SHUTTLE',1.96,0,2.99,1.63,PI)
  const doors=[]
  for(const i of [-1,1]){
    const door=new T.Group(),b=studio(door)
    b.box(0x283c59,0,1.398,0,1.043,2.79,.079)
    for(let j=-5;j<=5;j++)b.box(0x416384,j*.089,1.398,-.048,.015,2.73,.012)
    b.box(0x95e9ff,i*.509,1.398,-.061,.019,2.73,.019,0,'lamp')
    b.finish();doors.push(door);room.add(door)
  }
  const stars=new T.BufferGeometry(),pts=[]
  for(let i=0;i<260;i++)pts.push(((.5+i*.618)%1-.5)*3.4,3.25*(i*.233%1),1.45-(i%7)*.141)
  stars.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  const lights=new T.Points(stars,new T.PointsMaterial({color:0x91e5ff,size:.019,transparent:true,depthWrite:false}))
  room.add(lights);finish()
  let last=-99
  function update(elapsed){
    const k=T.MathUtils.smoothstep(elapsed,.4,5.65),f=Math.round(118*k)-1
    if(last!==f){
      const {ctx,map}=display;ctx.fillStyle='#071831';ctx.fillRect(0,0,1024,288)
      ctx.fillStyle='#b5f6ff';ctx.font='bold 122px JamsilDiorama,sans-serif'
      ctx.fillText((f<1?'B1':f+'F')+'   ·   '+Math.round(k*474)+' m',512,148)
      map.needsUpdate=true;last=f
    }
    const open=T.MathUtils.smoothstep(elapsed,5.7,7.13)
    doors.forEach((d,j)=>d.position.set((j*2-1)*(.521+open*1.081),0,1.729))
    lights.position.y=-(elapsed*1.8%1.3);lights.material.opacity=1-open
    return [Math.max(1,f),Math.round(k*474)]
  }
  return {room,update}
}

export function createSky(scene,tower){
  const root=new T.Group(),lift=elevator(),rooms=[lift.room,deck(1),deck(2),deck(3)]
  const heights=[474,474,478,486]
  rooms.forEach((g,i)=>{root.add(g);g.position.set(16,heights[i],i?0:8.6)})
  root.visible=false;scene.add(root)
  // Local light only affects the deck and its visitors.
  const light=new T.PointLight(0xffdfad,39,16,1.65);light.position.set(16,477,12);root.add(light)
  // Keep the shopping mall and tower below the observation decks visible.
  const shell=[]
  tower.group.traverse(m=>{
    const g=m.geometry
    if(!g?.index)return
    const pos=g.attributes.position,arr=g.index.array
    if(!g.boundingBox)g.computeBoundingBox()
    if(g.boundingBox.max.y<467)return
    const keep=[]
    for(let j=0;j<arr.length;j+=3){
      if(Math.max(pos.getY(arr[j]),pos.getY(arr[j+1]),pos.getY(arr[j+2]))<=467)keep.push(arr[j],arr[j+1],arr[j+2])
    }
    shell.push([g,g.index,new T.BufferAttribute(new arr.constructor(keep),1)])
  })
  function active(on){
    root.visible=on
    for(const [g,outside,inside] of shell)g.setIndex(on?inside:outside)
  }
  function view(i){
    return [
      [16,475.58,8,PI,.172,74],
      [16,475.68,18.71,-PI+.143,-.471,72],
      [16,479.61,19.1,-PI+.076,-1.033,82],
      [16,487.68,-18.93,-.317,-.389,71]
    ][i]
  }
  function update(i,clock,pose,auto){
    rooms.forEach((g,j)=>g.visible=j===i||!i&&j===1)
    light.position.y=heights[i]+3;light.position.z=i===3?-13:12
    if(i===0){
      const k=T.MathUtils.smoothstep(clock,7.17,9.9)
      pose.z=8+10.71*k;pose.pitch=.172-k*.643;pose.yaw=PI+.143*k
      const [f,h]=lift.update(clock)
      return (f<=1&&h<3?'B1':f+'층')+'  ·  '+h+' m'
    }
    if(auto){
      const p=view(i),turn=clock/(i===2?13:15)
      pose.yaw=p[3]+.64*sin(tau*turn)
      pose.pitch=p[4]-.156*sin(turn*PI)
      pose.x=16+1.85*sin(turn*PI)
    }
    return ''
  }
  function limit(i,p){
    const x=p.x-16,z=p.z,r=Math.max(.0001,Math.hypot(x,z))
    const clamped=T.MathUtils.clamp(r,7.63,i===2?20.91:19.065)
    p.x=16+x/r*clamped;p.z=z/r*clamped
  }
  return {view,active,update,limit,root}
}
