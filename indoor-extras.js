// Rides and areas that the 2026 guide map shows but the first model left out:
// 1F Roti Train (10), Battleground (11), Flyventure (12), the kids' village
// (14-25), the Folk Museum street on 3F and the B1F Underland ring (1-5).
// Positions are approximate. Frame: x along the hall (east +x), z across it.
import * as T from './assets/three.module.min.js'
import {sign} from './indoor-kit.js?v=r71'

const {PI,sin,cos,abs,atan2}=Math,tau=PI*2

export function createExtras(ir,{WELL,R}){
  const {node,builder,guest}=ir
  const motion=[]                                   // (t) => void
  const tilt=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
  const pick=(a,k)=>a[Math.abs(k)%a.length]

  // ---------- Roti Train (10): a toy train on an oval track ----------
  function rotiTrain(scene,cx,cz){
    const A=9,B=5,root=node(scene,cx,0,cz),f=builder(root,true)
    const at=u=>[A*cos(u),B*sin(u)]
    for(let k=0;k<72;k++){
      const u=k/72*tau,[x,z]=at(u),[x2,z2]=at(u+tau/72),h=atan2(z2-z,x2-x)
      f.box(0x6f4a2c,x,.08,z,.5,.1,1.5,-h+PI/2)
      for(const s of [-.55,.55]){const nx=-sin(h)*s,nz=cos(h)*s;f.box(0xb9bec6,x+nx,.2,z+nz,(2*PI*A/72)*1.05,.08,.08,-h)}
      if(k%6===0)f.ball(0xfff1b8,x*1.12,.5,z*1.28,.1,1)
    }
    f.box(0xe9dcc0,0,.04,0,A*2.4,.03,B*2.8)       // a strip of painted ground
    f.box(0xc8553d,A+2.4,1.2,-1,2.6,2.4,3);f.box(0xf2c12e,A+2.4,2.6,-1,3,.3,3.4);f.box(0xfff0cf,A+1.08,1.3,-1,.06,1.2,2,0,1)
    f.build()
    const cars=[0,1,2,3].map(k=>{
      const g=node(root),b=builder(g,true),col=[0xd23a2e,0xf2c12e,0x3d7fd1,0x4caf7a][k]
      if(!k){b.box(0x23242a,0,.45,0,1.6,.5,.95);b.box(0x2f6fc4,.35,.95,0,1,.9,.9);b.box(0xc9a347,-.45,1.3,0,.7,.7,.9);b.box(0x1f2b3a,-.45,1.75,0,.9,.1,1.0);b.tube(0x23242a,.7,1.55,0,.16,.7,.16,8);b.ball(0xfff6cc,.95,.55,0,.16,1);b.ball(0xfff6cc,.95,.55,0,.1,1)}
      else{b.box(0x23242a,0,.25,0,1.5,.2,.9);b.box(col,0,.65,0,1.4,.55,.95);b.box(0xffffff,0,.95,0,1.5,.08,1.0);for(let q=0;q<2;q++)guest(b,k*3+q,-.35+q*.7,.55,0,.8,true)}
      for(const x of [-.5,.5])for(const z of [-.46,.46])b.box(0x15191f,x,.15,z,.3,.3,.08)
      b.build();return g
    })
    motion.push(t=>cars.forEach((g,k)=>{
      const u=t*.28-k*.32,[x,z]=at(u),[x2,z2]=at(u+.01)
      g.position.set(x,0,z);g.rotation.y=atan2(-(z2-z),x2-x)
    }))
  }

  // ---------- Battleground (11): a walk-through shooting theatre ----------
  function battleground(scene,cx,cz){
    const g=node(scene,cx,0,cz),b=builder(g,true)
    b.box(0x5d6b4a,0,2.4,0,9,4.8,6);b.box(0x4a5640,0,5,0,9.4,.4,6.4)
    for(const s of [-1,1])b.box(0x8a9a6a,s*4.7,2.6,0,.4,5.2,6.2)
    b.box(0xfff0cf,0,2,3.05,3,3,.1,0,1)
    for(let k=0;k<12;k++)b.box(k%2?0xb89a6a:0xa88a5a,-5.5+k*1,.35,4.2+(k%3)*.05,.9,.6,.7)   // sandbags
    for(const x of [-6,6]){b.box(0x6b6f55,x,3.2,-1,1.6,6.4,1.6);b.box(0x4a5640,x,6.6,-1,2.2,.3,2.2);b.beam(0xc9a347,[x,6.2,-1],[x,6.2,0.2],.08);b.ball(0xfff6cc,x,6.0,.3,.2,1)}
    for(let k=0;k<4;k++)b.tube(k%2?0xc8553d:0x8a8f5a,-3+k*2,.55,5.4,.4,1.1,.4,10)
    for(const dz of [-1.4,1.4])b.box(0xd23a2e,4.2,3.6,dz,.1,.5,.9,0,1)
    b.build()
    sign(scene,'배틀그라운드','1F · 11번',5.6,cx,6.3,cz+3.3,0,'#3c4a2a')
  }

  // ---------- Flyventure (12): flying machines on a tower ----------
  function flyventure(scene,cx,cz){
    const root=node(scene,cx,0,cz),f=builder(root,true)
    f.tube(0x6a5acd,0,.2,0,4.2,.4,4.2,28);f.hoop(0xc9a347,4.2,.6,.06,0,40)
    f.tube(0xe8e3d8,0,3.6,0,.5,7,.4,14);f.tube(0xf2c12e,0,7.3,0,.9,.6,.5,14)
    for(let k=0;k<16;k++){const a=k/16*tau;f.ball(0xfff1b8,4.3*cos(a),.7,4.3*sin(a),.09,1)}
    f.build()
    const arm=node(root,0,7.6,0),a=builder(arm,true)
    a.tube(0x6a5acd,0,0,0,.8,.5,.6,14);a.ball(0xfff1b8,0,.5,0,.22,1)
    const planes=[]
    for(let k=0;k<5;k++){
      const ang=k/5*tau,x=3.6*cos(ang),z=3.6*sin(ang)
      a.beam(0xc9a347,[0,0,0],[x,-.4,z],.14)
      const p=node(arm,x,-1.5,z),b=builder(p,true),col=[0xe94a40,0xf2c12e,0x3b8fe0,0x46b37a,0xf07ab2][k]
      b.beam(0x9aa3ad,[0,1.3,0],[0,.2,0],.05)
      b.box(col,0,0,0,1.5,.45,.55);b.ball(col,.85,0,0,.3,0,.28,.28);b.box(0xffffff,-.2,.1,0,.5,.12,2.6);b.box(col,-.75,.28,0,.35,.4,.1);b.box(0xffffff,-.7,.2,0,.3,.08,1.0)
      b.ball(0xdddddd,1.15,0,0,.08,0,.5,.08)
      guest(b,k,.1,.05,0,.55)
      b.build();p.rotation.y=-ang;planes.push(p)
    }
    a.build()
    motion.push(t=>{arm.rotation.y=t*.7;planes.forEach((p,k)=>{p.rotation.z=.25*sin(t*1.3+k)})})
    sign(scene,'플라이벤처','1F · 12번',5.2,cx,9.8,cz-4.6,0,'#4a3c9a')
  }

  // ---------- Kids' village (14-25): booths and four small rides ----------
  const KIDS=[[25,'카트라이더',0xf2a541],[24,'어린이동화극장',0xe56b9f],[14,'황야의 무법자',0xb8793f],[15,'키즈토리아',0xa8467a],
    [16,'드래곤 와일드슈팅',0x3f9c6b],[17,'어린이범퍼카',0x2e86ab],[18,'햇님달님',0xf2c12e],[19,'점핑피쉬',0x3b8fe0],
    [20,'언더씨킹덤',0x2a6f95],[21,'유레카',0x7b4b94],[22,'스윙팡팡',0xe94a40],[23,'매직붕붕카',0x46b37a]]
  const KX=k=>27+4.5*k
  function kids(scene){
    const f=builder(scene,true),z=-29.4
    KIDS.forEach(([n,name,col],k)=>{
      const x=KX(k)
      f.box(col,x,1.9,z,4,3.8,1.6);f.box(0xfff3d6,x,3.95,z+.2,4.4,.3,2.1);f.box(pick([0xf2c12e,0xe94a40,0x3b8fe0],k),x,4.4,z+.2,3,.5,1.5)
      f.box(0xfff0cf,x,1.4,z+.82,2.2,1.8,.06,0,1)
      for(const s of [-1.6,1.6])f.ball(0xfff1b8,x+s,3.7,z+1.0,.12,1)
      sign(scene,name,`1F · ${n}번`,3.5,x,3.0,z+.86,0,'#'+col.toString(16).padStart(6,'0'))
    })
    f.build()
    // 어린이범퍼카 (17): little cars bumping around a ring
    {
      const x=KX(5),root=node(scene,x,0,-23.4),a=builder(root,true)
      a.tube(0x4a5568,0,.05,0,2.7,.1,2.7,24);a.hoop(0xe94a40,2.7,.35,.12,0,32)
      a.build()
      const cars=[0xe94a40,0xf2c12e,0x3b8fe0,0x46b37a].map((c,k)=>{const g=node(root),b=builder(g,true);b.box(c,0,.3,0,.9,.3,.6);b.box(0xffffff,0,.5,0,.5,.1,.45);b.ball(0xe2b08f,0,.7,0,.14);b.ball(0xfff6cc,.46,.32,0,.08,1);b.build();return g})
      motion.push(t=>cars.forEach((g,k)=>{const u=t*(.9+.15*k)+k*1.6,r=1.4+.5*sin(t*.5+k);g.position.set(r*cos(u),0,r*sin(u));g.rotation.y=-(u+PI/2)}))
    }
    // 햇님달님 (18): a sun and a moon on a balanced arm
    {
      const root=node(scene,KX(6),0,-23.4),f2=builder(root,true)
      f2.tube(0x6f4a2c,0,1.4,0,.2,2.8,.2,10);f2.tube(0xf2c12e,0,.1,0,1.2,.2,1.2,16);f2.build()
      const arm=node(root,0,2.8,0),a=builder(arm,true)
      a.beam(0xc9a347,[-1.8,0,0],[1.8,0,0],.16);a.ball(0xf2c12e,-1.9,-.2,0,.7,1);a.ball(0xcfd8ff,1.9,-.2,0,.55,0);a.ball(0xf2c12e,-1.9,.45,0,.15,1);a.build()
      motion.push(t=>{arm.rotation.z=.6*sin(t*.9);arm.rotation.y=t*.5})
    }
    // 점핑피쉬 (19): fish that hop up and down on a mast
    {
      const root=node(scene,KX(7),0,-23.4),f2=builder(root,true)
      f2.tube(0x2a6f95,0,.1,0,1.9,.2,1.9,20);f2.tube(0xe8e3d8,0,2,0,.2,4,.2,10);f2.ball(0xfff1b8,0,4.2,0,.2,1)
      f2.build()
      const arm=node(root,0,0,0),fish=[0xf28fb3,0xf2c12e,0x3b8fe0,0x46b37a].map((c,k)=>{
        const a=k/4*tau,g=node(arm,1.5*cos(a),.9,1.5*sin(a)),b=builder(g,true)
        b.ball(c,0,0,0,.5,0,.32,.26);b.box(c,-.55,0,0,.3,.4,.08,0,0);b.ball(0xffffff,.3,.1,.2,.09);guest(b,k,0,.05,0,.5)
        b.build();g.rotation.y=-a;return g
      })
      motion.push(t=>{arm.rotation.y=t*.8;fish.forEach((g,k)=>{g.position.y=1.2+.7*sin(t*2.2+k*1.57)})})
    }
    // 스윙팡팡 (22): a swinging gondola
    {
      const root=node(scene,KX(10),0,-23.4),f2=builder(root,true)
      for(const s of [-1,1]){f2.beam(0xe94a40,[s*2.4,0,-.7],[0,3.8,-.4],.16);f2.beam(0xe94a40,[s*2.4,0,.7],[0,3.8,.4],.16)}
      f2.beam(0xc9a347,[0,3.8,-.45],[0,3.8,.45],.2);f2.build()
      const sw=node(root,0,3.8,0),b=builder(sw,true)
      b.beam(0x9aa3ad,[-.8,0,0],[-.8,-2.4,0],.05);b.beam(0x9aa3ad,[.8,0,0],[.8,-2.4,0],.05)
      b.box(0xf2c12e,0,-2.5,0,2.4,.35,1.1);b.box(0xe94a40,0,-2.2,.55,2.4,.4,.08)
      for(let q=0;q<3;q++)guest(b,q+9,-.7+q*.7,-2.2,0,.7,true)
      b.build()
      motion.push(t=>{sw.rotation.z=.6*sin(t*1.5)})
    }
  }

  // ---------- Folk museum street on 3F ----------
  function hanok(scene,cx,y,cz,k){
    const b=builder(scene,true)
    b.box(0xa89f94,cx,y+.2,cz,6.8,.4,2.4);b.box(0xf1ead8,cx,y+1.8,cz+.7,6,2.8,.3)
    for(const dx of [-3,-1,1,3])b.box(0x7a3a22,cx+dx,y+1.9,cz-.3,.28,3,.28)
    b.box(0x5a2e1b,cx,y+3.4,cz-.3,6.6,.3,.4)
    b.box(0x3b3f46,cx,y+4.05,cz-.55,7.8,.3,2.3,tilt(-.38));b.box(0x2b2e33,cx,y+4.75,cz+.55,7.8,.25,.35)
    b.box(0x3b3f46,cx,y+4.1,cz+.8,7.8,.3,1.2,tilt(.5))
    for(const s of [-1,1])b.ball(0x3b3f46,cx+s*4,y+3.7,cz-1.5,.3,0,.18,.4)
    b.box(0xffe2a8,cx,y+1.7,cz+.52,1.7,2.1,.06,0,1)
    for(let q=-3;q<=3;q++)b.box(0x7a3a22,cx+q*.24,y+1.7,cz+.46,.05,2.1,.05)
    for(let q=0;q<4;q++)b.box(0x7a3a22,cx,y+.8+q*.55,cz+.46,1.7,.05,.05)
    for(const dx of [-2.1,2.1]){b.box(0xe8d6a8,cx+dx,y+1.8,cz+.52,1.1,1.0,.06,0,1);b.beam(0x7a3a22,[cx+dx,y+1.3,cz+.46],[cx+dx,y+2.3,cz+.46],.05)}
    for(const dx of [-2.2,0,2.2])b.ball(0xd23a2e,cx+dx,y+3.0,cz-.9,.3,1,.4,.3)
    for(let q=0;q<3;q++)b.tube(pick([0x9a5b3a,0x8a4a2a,0xb26a44],q+k),cx-2.6+q*.7,y+.7,cz-1.4,.28,.6,.2,8)
    if(k%2)b.box(0xc9a347,cx+2.4,y+.45,cz-1.4,.9,.5,.8)
    b.build()
  }
  function folkStreet(scene,y){
    for(let k=0;k<5;k++)hanok(scene,38+k*8,y,30.8,k)
    sign(scene,'롯데월드 민속박물관 저자거리','3F',9,34,y+4.6,29.2,0,'#5a2e1b')
  }

  // ---------- B1F Underland: a green ring inside the well ----------
  const DECK=-3.7
  function underland(scene){
    const f=builder(scene,true)
    const wx=WELL.x,wz=WELL.z
    for(const sz of [-1,1])f.box(0x6f9a5a,0,DECK-.15,sz*(wz-1.3),2*wx,.3,2.6)
    for(const sx of [-1,1])f.box(0x6f9a5a,sx*(wx-1.8),DECK-.15,0,3.6,.3,2*wz-5)
    for(const sz of [-1,1])f.box(0x4d7a3d,0,DECK-.5,sz*(wz-.1),2*wx,.5,.2)
    for(const x of [-30,-15,0,15,30])for(const sz of [-1,1])f.box(0xd8cdbd,x,(DECK-11)/2,sz*(wz-2.7),.7,DECK+11,.7)
    for(let x=-wx+1;x<wx;x+=2){f.box(0xc9a347,x,DECK+1.1,wz-2.6,2,.07,.07)
      if((x|0)%4===0)f.box(0xbfe6f0,x,DECK+.6,wz-2.6,2,1,.04,0,0)}
    for(let x=-wx+3;x<wx-2;x+=3.2){
      const n=((x*5)|0)%3
      f.tube(0x6a4a2c,x,DECK+.9,wz-2.1+(n-1)*.2,.18,1.8,.14,6)
      f.tube(0x2f7d44,x,DECK+2.4,wz-2.1+(n-1)*.2,.9,1.6,.05,8);f.tube(0x3d9456,x,DECK+3.2,wz-2.1+(n-1)*.2,.6,1.0,.05,8)
    }
    // 드림보트 (1): a canal along the north ledge with lanterns
    f.box(0x1b6a8a,0,DECK+.12,-(wz-1.3),2*wx-6,.1,1.5,0,1)
    for(const dz of [-.85,.85])f.box(0x6f9a5a,0,DECK+.3,-(wz-1.3)+dz,2*wx-6,.4,.2)
    for(let x=-wx+4;x<wx-3;x+=3){f.tube(0x6a4a2c,x,DECK+1.1,-(wz-.35),.1,2.2,.1,6);f.ball(0xffb02e,x,DECK+2.3,-(wz-.35),.25,1)}
    // portals on the west wall for 4D shooting theatre (2), 와일드밸리 (3), 와일드정글 (4), 와일드윙 (5)
    const portals=[[2,'4D 슈팅씨어터',0xc9a347,9],[3,'와일드밸리',0x3f9c6b,3],[4,'와일드정글',0x2f7d44,-3],[5,'와일드윙',0x2e86ab,-9]]
    portals.forEach(([,,col,z])=>{
      f.box(col,-wx+.45,DECK+2,z,.5,4.3,3.6);f.box(0x1f1a14,-wx+.75,DECK+1.6,z,.1,3.2,2.4)
      f.box(0xfff0cf,-wx+.8,DECK+1.6,z,.06,2.9,2,0,1)
    })
    f.build()
    portals.forEach(([n,name,col,z])=>sign(scene,name,`B1F · ${n}번`,3.4,-wx+.9,DECK+4.1,z,PI/2,'#'+col.toString(16).padStart(6,'0')))
    sign(scene,'와일드투어 게이트','B1F',3.8,-wx+.9,DECK+5.7,0,PI/2,'#7a3d1f')
    const boats=[0,1,2,3].map(k=>{
      const g=node(scene),b=builder(g,true),col=[0xf28fb3,0xf2c12e,0x7bd0e8,0xb48cf0][k]
      b.box(col,0,.2,0,1.5,.25,.7);b.ball(col,.85,.3,0,.3,0,.25,.3);b.box(0xffffff,0,.4,0,1.2,.06,.6)
      guest(b,k+2,-.2,.35,0,.6);b.ball(0xfff6cc,1.1,.35,0,.08,1)
      b.build();return g
    })
    motion.push(t=>boats.forEach((g,k)=>{
      const span=2*wx-8,u=(((t*1.2+k*span/4)%span)+span)%span
      g.position.set(-wx+4+u,DECK+.2,-(wz-1.3));g.scale.setScalar(Math.max(.001,Math.min(1,u/2,(span-u)/2)))
    }))
  }

  return {
    build(scene){
      rotiTrain(scene,50,8);battleground(scene,101,-18);flyventure(scene,101,18)
      kids(scene);folkStreet(scene,13.5);underland(scene)
    },
    update(t){for(const m of motion)m(t)},
    // keep a B1F guest on the ring: outside the rink box and off the canal side
    limitB1(p){
      const rx=WELL.x-3.7,rz=WELL.z-2.7
      p.x=Math.max(-WELL.x+.6,Math.min(WELL.x-.6,p.x));p.z=Math.max(-rz,Math.min(WELL.z-.6,p.z))
      if(abs(p.x)<rx&&p.z<rz)(rx-abs(p.x))<(rz-p.z)?p.x=Math.sign(p.x||1)*rx:p.z=rz
    }
  }
}
