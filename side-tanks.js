// Small wall tanks along the walking hall. Local frame: the glass is the plane
// z=0 facing +z (the visitor), the tank runs along x and its floor is y=0.
import {studio,rng} from './indoor-kit.js'
const {sin,cos,atan2}=Math
export const SIDE_DEPTH=.72
function backdrop(T,g,L,H,D,top,bottom){
  const geo=new T.PlaneGeometry(L,H,1,6),c=new T.Color(),colors=[]
  const pos=geo.attributes.position
  for(let k=0;k<pos.count;k++){
    c.set(bottom).lerp(new T.Color(top),(pos.getY(k)+H/2)/H)
    colors.push(c.r,c.g,c.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true}))
  m.position.set(0,H/2,-D+.004);g.add(m)
}
function water(T,g,L,H,D,tint){
  const m=new T.Mesh(new T.BoxGeometry(L-.02,H*.93,D-.02),
    new T.MeshBasicMaterial({color:tint,transparent:true,opacity:.17,depthWrite:false}))
  m.position.set(0,H*.465,-D/2);m.renderOrder=2;g.add(m)
  // A bright surface line where the water meets the air under the hood.
  const s=new T.Mesh(new T.BoxGeometry(L-.02,.012,D-.02),new T.MeshBasicMaterial({color:0xcff8ff,transparent:true,opacity:.55}))
  s.position.set(0,H*.93,-D/2);g.add(s)
}
function frame(b,L,H,D,trim,wood){
  // Cabinet, hood with a lamp strip and the dark sides around the glass.
  b.box(wood?0x6e4429:0x16283a,0,-.39,-D/2,L+.16,.78,D+.04)
  b.box(wood?0x8d5a35:0x223f55,0,-.02,.01,L+.16,.05,.06)
  b.box(wood?0x5b361f:0x0f1f30,0,H+.13,-D/2,L+.16,.26,D+.04)
  b.box(trim,0,H+.012,-.04,L-.06,.016,.05,0,'lamp')
  for(const s of [-1,1])b.box(wood?0x6e4429:0x10202f,s*(L/2+.04),H/2,-D/2,.08,H+.02,D+.04)
  b.box(0x9fd7e8,0,H/2,0,L,H,.01,0,'glass')
  if(wood){
    // A divided wooden window, like a cabinet of curiosities.
    for(const x of [-L/6,L/6])b.box(0x7a4b2b,x,H/2,.02,.05,H,.04)
    b.box(0x7a4b2b,0,H*.62,.02,L,.04,.04)
    for(const s of [-1,1])b.box(0x5b361f,s*(L/2+.16),(H+.2)/2-.4,-D/2+.06,.16,H+1.2,D-.08)
    b.box(0x5b361f,0,H+.36,-D/2+.06,L+.48,.2,D-.08)
  }
}
function gravel(b,random,L,D,colors,n=140){
  b.box(colors[0],0,.04,-D/2,L-.02,.08,D-.02)
  for(let k=0;k<n;k++){
    const x=(random()-.5)*(L-.08),z=-.04-random()*(D-.08)
    b.ball(colors[k%colors.length],x,.08+random()*.01,z,.012+random()*.014,.008+random()*.008,.012+random()*.014)
  }
}
function stems(b,random,x,z,h,col,n=9){
  // A stem with paired leaves every few centimetres, bent slightly toward the light.
  const lean=(random()-.5)*.08
  for(let k=0;k<n;k++){
    const y=.08+h*k/n,u=x+lean*k/n
    b.beam(0x35602a,[u,y,z],[x+lean*(k+1)/n,y+h/n,z],.0045)
    // Opposite leaves, each pair turned a quarter from the one below.
    const a=k*Math.PI/2+.4,len=.05*(1-.35*k/n)+.012
    for(const d of [-1,1])b.blade('leaf',col,u,y+h/n,z,[d*cos(a)*.85,.5,d*sin(a)*.85],[0,1,0],len,len*.42,'shade')
  }
}
function driftwood(b,x,z,len,yaw,c=0x5a3c25){
  const p=[x,.08,z],q=[x+len*cos(yaw),.08+len*.55,z-len*.25*sin(yaw)]
  b.beam(c,p,q,.035,'wall','twig')
  b.beam(c,[(p[0]+q[0])/2,(p[1]+q[1])/2,z],[x+len*.15,.08+len*.7,z-.1],.018,'wall','twig')
  b.beam(c,q,[q[0]+.18,q[1]+.12,q[2]],.014,'wall','twig')
}
export function sideTank(T,parent,kind,seed,objects){
  const g=new T.Group();parent.add(g)
  const random=rng(4021+seed*31)
  const L=kind==='sturgeon'?4.1:2.9,H=kind==='sturgeon'?.95:.86,D=SIDE_DEPTH-.04
  g.userData.length=L
  // The cabinet lifts the tank to eye level for children and adults alike.
  const tank=new T.Group();tank.position.y=.78;g.add(tank)
  const t=studio(tank)
  frame(t,L,H,D,kind==='planted'?0xf4fff0:0xd8f1ff,kind==='window')
  const swimmers=[],pickables=[]
  const pose=new T.Object3D()
  // Share the tank models and materials, but animate each small school on
  // a tighter ellipse. This keeps the side windows at one draw per species.
  function school(room,name,count,length,speed,low,high){
    const source=objects(room).find(o=>o.userData.species===name)
    const mesh=new T.InstancedMesh(source.userData.shape??source.geometry,source.material,count)
    mesh.userData={species:name,room}
    mesh.frustumCulled=false
    mesh.boundingSphere=new T.Sphere(new T.Vector3(),L)
    tank.add(mesh)
    pickables.push(mesh)
    for(let i=0;i<count;i++){
      swimmers.push({mesh,i,phase:i*6.28/count+random()*.2,speed:speed*(.9+.16*random()),
        length:length*(.9+.16*random()),y:low+(high-low)*random(),lane:-D*(.34+.32*random())})
    }
  }
  if(kind==='sturgeon'){
    backdrop(T,tank,L,H,D,0x2f6a73,0x0c2328)
    water(T,tank,L,H,D,0x3d8f86)
    gravel(t,random,L,D,[0x8b7a5f,0x6f6150,0xa08f70,0x5b5148],190)
    for(let k=0;k<7;k++){
      const x=(random()-.5)*(L-.5),r=.06+random()*.09
      t.put('rock',[0x4e4f4a,0x666356,0x3d4440][k%3],x,.1+r*.3,-D*(.55+random()*.35),r*1.5,r*.8,r,[random(),random()*6,0])
    }
    driftwood(t,-1.2,-D*.75,.8,.3,0x4a3320)
    school(7,'시베리아철갑상어',4,.79,.19,.2,.49)
    school(7,'산천어',9,.25,.32,.53,.76)
  }else if(kind==='planted'){
    backdrop(T,tank,L,H,D,0x7ee0b9,0x163a24)
    water(T,tank,L,H,D,0x74d4a4)
    gravel(t,random,L,D,[0x3b2f24,0x4b3b2c,0x2c241c],120)
    // Carpet in front, rising stem groups behind, a rock ridge in between.
    for(let k=0;k<160;k++)t.put('bud',[0x5fbf3e,0x7fd94a,0x4aa236][k%3],(random()-.5)*(L-.1),.095,-.04-random()*D*.45,.025,.012,.025,[0,random()*6,0])
    for(let k=0;k<5;k++)t.put('rock',0x6f7a78,-L*.3+k*.27,.12,-D*.5,.1+random()*.05,.08+random()*.06,.08,[random(),random()*6,0])
    const cols=[0x4f9b34,0x7cc443,0xc2502b,0x3f8a3a,0x93c84a]
    for(let k=0;k<40;k++)stems(t,random,(random()-.5)*(L-.25),-D*(.6+random()*.32),H*(.55+random()*.33),cols[k%cols.length],8+(k%4))
    school(8,'카디널테트라',18,.11,.42,.28,.59)
    school(8,'러미노즈테트라',18,.105,.46,.36,.68)
  }else{
    backdrop(T,tank,L,H,D,0xc7a465,0x2a1b10)
    water(T,tank,L,H,D,0xc29a5a)
    gravel(t,random,L,D,[0xb59a72,0xc8ae84,0x8f7656],140)
    driftwood(t,-.6,-D*.6,.9,.15);driftwood(t,.5,-D*.7,.7,2.6)
    for(let k=0;k<9;k++){
      const x=(random()-.5)*(L-.3),h=.35+random()*.25
      for(let j=0;j<5;j++)t.put('bud',0x3f7a33,x+.02*j,.08+h*.5,-D*.85,.03,h*.5,.012,[0,0,.3*(j-2)])
    }
    school(7,'디스커스',3,.31,.17,.29,.52)
    school(8,'엔젤피쉬',3,.24,.21,.36,.56)
    school(8,'혈앵무',3,.26,.19,.26,.59)
  }
  t.finish()
  return {pickables,update(time){
    for(const fish of swimmers){
      const angle=time*fish.speed+fish.phase
      const a=(L-fish.length*1.24)*.5
      pose.position.set(a*cos(angle),fish.y+.025*sin(time+fish.phase),fish.lane+.093*sin(angle))
      pose.rotation.y=atan2(-.093*cos(angle),-a*sin(angle))
      pose.scale.setScalar(fish.length)
      pose.updateMatrix()
      fish.mesh.setMatrixAt(fish.i,pose.matrix)
    }
    for(const mesh of pickables)mesh.instanceMatrix.needsUpdate=true
  }}
}
