// Small wall tanks along the walking hall. Local frame: the glass is the plane
// z=0 facing +z (the visitor), the tank runs along x and its floor is y=0.
import {studio,rng} from './indoor-kit.js?v=r61'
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
// Blend two 0xRRGGBB colors.
function mix(a,b,t){
  let o=0
  for(const s of [16,8,0]){const u=a>>s&255,v=b>>s&255;o|=Math.round(u+(v-u)*t)<<s}
  return o
}
function gravel(b,random,L,D,colors,n=140){
  b.box(colors[0],0,.04,-D/2,L-.02,.08,D-.02)
  // Mostly fine grit, some pea gravel and a few pebbles, packed toward the glass.
  for(let k=0;k<n*1.6;k++){
    const x=(random()-.5)*(L-.08),z=-.03-random()**1.5*(D-.08),tier=k%10
    const c=mix(colors[0],colors[k%colors.length],.45+.3*random())
    if(tier<6)b.ball(c,x,.082,z,.006+random()*.004,.004+random()*.003,.006+random()*.004)
    else if(tier<9)b.ball(c,x,.084,z,.011+random()*.008,.007+random()*.005,.011+random()*.008)
    else{const r=.02+random()*.014;b.put('rock',c,x,.08+r*.3,z,r,r*.6,r*.9,[0,random()*6,0])}
  }
}
function stems(b,random,x,z,h,col,n=9){
  // A stem with paired leaves every few centimetres, bent slightly toward the
  // light. Leaves get smaller and paler toward a tip of new growth; red
  // rotala-like stems blush toward the top.
  const lean=(random()-.5)*.08,red=(col>>16&255)>(col>>8&255)*1.3
  const young=red?0xff7a52:0xc8f27c
  for(let k=0;k<n;k++){
    const f=k/n,y=.08+h*f,u=x+lean*f
    b.beam(mix(0x35602a,red?0x8a3a24:0x5d8f33,f),[u,y,z],[x+lean*(k+1)/n,y+h/n,z],.0045*(1-.4*f))
    // Opposite leaves, each pair turned a quarter from the one below.
    const a=k*Math.PI/2+.4,len=.052*(1-.55*f)+.01,c=mix(col,young,f**1.5*(red?.85:.55))
    for(const d of [-1,1])b.blade('leaf',c,u,y+h/n,z,[d*cos(a)*(.85-.4*f),.5+.4*f,d*sin(a)*(.85-.4*f)],[0,1,0],len,len*.42,'drift')
  }
  // A closed bud of new leaves at the tip.
  const top=[x+lean,.08+h,z]
  for(const d of [0,2.1,4.2])b.blade('leaf',young,...top,[.25*cos(d),1,.25*sin(d)],[0,0,1],.022,.009,'drift')
}
// Branching driftwood that tapers toward the tips, with moss on its forks.
function driftwood(b,random,box,x,z,len,yaw,c=0x5a3c25){
  const [L,H,D]=box,moss=[0x4f7a2e,0x6b9a3a,0x3d6a2a,0x86ad45]
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
  function branch(p,dir,l,r,depth){
    const q=[clamp(p[0]+dir[0]*l,-L/2+.05,L/2-.05),clamp(p[1]+dir[1]*l,.09,H*.82),clamp(p[2]+dir[2]*l,-D+.05,-.06)]
    b.beam(c,p,q,r,'wall','twig')
    if(depth===3){
      // Moss and a sprig of leaves where a branch ends.
      for(let m=0;m<4;m++)b.blade('leaf',moss[m],...q,[random()-.5,.8,random()-.5],[0,0,1],.03+.02*random(),.014,'drift')
      return
    }
    if(depth===1)for(let m=0;m<5;m++)b.ball(moss[m%4],q[0]+(random()-.5)*.05,q[1]+.01,q[2]+(random()-.5)*.04,.014+.01*random(),.009,.014+.01*random())
    for(const s of depth?[-1,1]:[-1,.2,1]){
      const d=[dir[0]+s*(.35+.4*random()),dir[1]+.15+.35*random(),dir[2]+(random()-.5)*.6]
      const n=Math.hypot(...d)
      branch(q,d.map(v=>v/n),l*(.55+.15*random()),r*.62,depth+1)
    }
  }
  const d=[cos(yaw),.5,-.3*sin(yaw)],n=Math.hypot(...d)
  branch([x,.08,z],d.map(v=>v/n),len*.6,.038,0)
}
// A rosette of broad leaves on long stalks, like Echinodorus or Anubias.
function rosette(b,random,x,z,h,col){
  const stalk=mix(col,0x9bc46a,.35)
  for(let j=0;j<7;j++){
    const a=j*2.4+random()*.5,rise=h*(.3+.25*random())
    const p=[x+cos(a)*rise*.3,.08+rise,z+sin(a)*rise*.15]
    b.beam(stalk,[x,.08,z],p,.004)
    const len=h*(.32+.18*random())
    b.blade('leaf',mix(col,0x2b5a22,random()*.4),...p,[cos(a)*.7,.75,sin(a)*.35],[sin(a)*.3,.4,1],len,len*.42,'drift')
  }
}
export function sideTank(T,parent,kind,seed,objects){
  const g=new T.Group();parent.add(g)
  const random=rng(4021+seed*31)
  const L=kind==='sturgeon'?4.1:2.9,H=kind==='sturgeon'?.95:.86,D=SIDE_DEPTH-.04
  g.userData.length=L
  // The cabinet lifts the tank to eye level for children and adults alike.
  const tank=new T.Group();tank.position.y=.78;g.add(tank)
  const clock={value:0},t=studio(tank,clock),box=[L,H,D]
  // A big stone settles with a few smaller ones gathered at its foot.
  function boulder(c,x,z,r){
    t.put('rock',c,x,.08+r*.45,z,r*1.5,r*.8,r,[0,random()*6,0])
    for(let k=0;k<4;k++){
      const a=random()*6.28,s=r*(.22+.2*random())
      t.put('rock',mix(c,0x2a2a26,.2*random()),x+cos(a)*r*1.4,.08+s*.3,clampZ(z+sin(a)*r*.9),s,s*.65,s*.9,[0,random()*6,0])
    }
  }
  const clampZ=z=>Math.min(-.06,Math.max(-D+.06,z))
  frame(t,L,H,D,kind==='planted'?0xf4fff0:0xd8f1ff,kind==='window')
  const swimmers=[],pickables=[]
  const pose=new T.Object3D()
  // Share the tank models and materials, but animate each small school on
  // a tighter ellipse. This keeps the side windows at one draw per species.
  function school(room,name,count,length,speed,low,high){
    const source=objects(room).find(o=>o.userData.species===name)
    const mesh=new T.InstancedMesh(source.geometry,source.material,count)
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
    for(let k=0;k<7;k++)boulder([0x4e4f4a,0x666356,0x3d4440][k%3],(random()-.5)*(L-.5),-D*(.55+random()*.35),.06+random()*.09)
    driftwood(t,random,box,-1.2,-D*.75,.8,.3,0x4a3320)
    school(7,'시베리아철갑상어',4,.79,.19,.2,.49)
    school(7,'산천어',9,.25,.32,.53,.76)
  }else if(kind==='planted'){
    backdrop(T,tank,L,H,D,0x7ee0b9,0x163a24)
    water(T,tank,L,H,D,0x74d4a4)
    gravel(t,random,L,D,[0x3b2f24,0x4b3b2c,0x2c241c],120)
    // Carpet in front, rising stem groups behind, a rock ridge in between.
    // The carpet is tufts of two or three tiny leaves that rise into a low mound toward the back.
    for(let k=0;k<120;k++){
      const x=(random()-.5)*(L-.1),back=random(),z=-.04-back*D*.45,s=.014+.026*back*(1-(2*x/L)**2*.5)
      const c=[0x5fbf3e,0x7fd94a,0x4aa236][k%3]
      for(let j=0;j<2+k%2;j++){
        const a=random()*6.28
        t.blade('leaf',mix(c,0xa6e86a,.3*random()),x+.006*cos(a),.082,z+.006*sin(a),[.45*cos(a),1,.45*sin(a)],[0,0,1],s*(.8+.4*random()),s*.55,'drift')
      }
    }
    for(let k=0;k<5;k++)boulder(0x6f7a78,-L*.3+k*.27,-D*.5,.07+random()*.035)
    const cols=[0x4f9b34,0x7cc443,0xc2502b,0x3f8a3a,0x93c84a]
    for(let k=0;k<40;k++)stems(t,random,(random()-.5)*(L-.25),-D*(.6+random()*.32),H*(.55+random()*.33),cols[k%cols.length],8+(k%4))
    school(8,'카디널테트라',18,.11,.42,.28,.59)
    school(8,'러미노즈테트라',18,.105,.46,.36,.68)
  }else{
    backdrop(T,tank,L,H,D,0xc7a465,0x2a1b10)
    water(T,tank,L,H,D,0xc29a5a)
    gravel(t,random,L,D,[0xb59a72,0xc8ae84,0x8f7656],140)
    driftwood(t,random,box,-.6,-D*.6,.9,.15);driftwood(t,random,box,.5,-D*.7,.7,2.6)
    for(let k=0;k<9;k++)rosette(t,random,(random()-.5)*(L-.3),-D*(.78+random()*.12),.35+random()*.25,[0x3f7a33,0x4d8a38,0x355f2c][k%3])
    school(7,'디스커스',3,.31,.17,.29,.52)
    school(8,'엔젤피쉬',3,.24,.21,.36,.56)
    school(8,'혈앵무',3,.26,.19,.26,.59)
  }
  t.finish()
  return {pickables,update(time){
    clock.value=time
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
