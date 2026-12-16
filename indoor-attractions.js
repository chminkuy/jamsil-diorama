// Attractions that used to be only a sign: Sinbad's boat ride, the bumper-car
// arena, Kong x Godzilla, Pharaoh's Fury, Across the Dark, the balloon flight
// and the Roti & Rori statues. Stylised from the public descriptions of the
// rides (no photograph or official art is embedded). Frame: x along the hall, z across.
import * as T from './assets/three.module.min.js'
import {sign} from './indoor-kit.js?v=r91'

const {PI,sin,cos}=Math

export function createAttractions(ir,{L,R,FLOOR,WELL}){
  const {node,builder,guest}=ir
  const motion=[]

  // ---------- Sinbad (6): an arabian gate with onion domes, a canal and a gliding boat ----------
  function sinbad(scene){
    const x=-92,z=-19.5,y=0
    const f=builder(scene,true)
    // two minarets and a keyhole gate flanking the existing facade
    for(const s of [-1,1]){
      f.tube(0xf2e3c2,x+s*6.4,y+4,z+2.2,.7,8,.55,10);f.tube(0x2f8fa8,x+s*6.4,y+8.6,z+2.2,.85,.5,.85,10)
      f.ball(0x2f8fa8,x+s*6.4,y+9.4,z+2.2,.8,0,1.1,.8);f.ball(0xe0c25d,x+s*6.4,y+10.6,z+2.2,.16,1)
      f.box(0x9a5d38,x+s*6.4,y+6.2,z+2.2,1.7,.18,1.7)
    }
    for(let k=-1;k<=1;k++)f.ball(0xe0c25d,x+k*3.2,y+7.9,z,.22,1)
    f.box(0xb8793f,x-3.4,y+2.2,z+2.55,.5,4.4,.5);f.box(0xb8793f,x+3.4,y+2.2,z+2.55,.5,4.4,.5)
    f.box(0xb8793f,x,y+4.5,z+2.55,7.3,.5,.5)
    for(let k=-3;k<=3;k++)f.ball(0xf0c445,x+k,y+4.1,z+2.55,.12,1)
    // canal in front, tiles beside, palm and lanterns
    // an S-shaped canal: water, gilded banks, two small stone footbridges and arched gates at each end
    const cz=xx=>z+7.6+1.2*Math.sin((xx-(x-7))/14*PI*2),SEG=28
    for(let i=0;i<SEG;i++){
      const xa=x-7+i*.5,xb=xa+.5,za=cz(xa),zb=cz(xb),l=Math.hypot(.5,zb-za),yaw=-Math.atan2(zb-za,.5),mx=(xa+xb)/2,mz=(za+zb)/2
      f.box(0x1f6f95,mx,y+.08,mz,l+.06,.12,3.1,yaw)
      for(const o of [-1.65,1.65]){const nx=-(zb-za)/l*o,nz=.5/l*o;f.box(0xc9a347,mx+nx,y+.2,mz+nz,l+.04,.3,.3,yaw)}
    }
    for(const bx of [x-6.2,x+6.2]){
      const bz=cz(bx)
      f.box(0xe6d6b0,bx,y+.75,bz,1.5,.3,2.2);f.beam(0xe6d6b0,[bx,y+.22,bz-3.2],[bx,y+.75,bz-1.1],1.5,.3);f.beam(0xe6d6b0,[bx,y+.22,bz+3.2],[bx,y+.75,bz+1.1],1.5,.3)
      for(const s of [-.7,.7])f.box(0xc9a347,bx+s,y+1.2,bz,.1,.5,5.2)
    }
    for(const s of [-1,1]){const gx=x+s*7.3;f.box(0xefdcb4,gx,y+1.2,cz(gx)-1.9,.5,2.4,.5);f.box(0xefdcb4,gx,y+1.2,cz(gx)+1.9,.5,2.4,.5);f.ball(0x2f8fa8,gx,y+2.5,cz(gx),.3,0,.5,2.2)}
    for(const s of [-1,1]){
      f.tube(0x7a5230,x+s*5.5,y+1.8,z+11.4,.14,3.6,.1,6)
      for(let a=0;a<6;a++){const t=a*PI/3;f.beam(0x3f9c6b,[x+s*5.5,y+3.6,z+11.4],[x+s*5.5+cos(t)*1.3,y+3.1,z+11.4+sin(t)*1.3],.12,.3)}
      f.ball(0xffb347,x+s*3,y+2.4,z+11.4,.2,1)
    }
    // stage dolls on the bank: a princess, a sultan and a snake charmer's basket
    f.tube(0xc03a6e,x-4,y+.9,z+3.9,.3,1.5,.2,8);f.ball(0xf0c8a4,x-4,y+1.8,z+3.9,.2);f.ball(0xe0c25d,x-4,y+2.05,z+3.9,.22,1,.12,.22)
    f.tube(0x2a3f8f,x+4.2,y+.9,z+3.9,.34,1.6,.24,8);f.ball(0xf0c8a4,x+4.2,y+1.85,z+3.9,.2);f.ball(0xffffff,x+4.2,y+2.1,z+3.9,.3,0,.2,.3)
    f.tube(0xb8793f,x+.5,y+.35,z+3.9,.35,.7,.3,10);f.ball(0x6aa84f,x+.5,y+1.1,z+3.9,.12,0,.5,.12)
    f.build()
    const boat=node(scene,x,y+.3,z+7.6),b=builder(boat,true)
    b.box(0x8a5a2c,0,0,0,2.8,.45,1.1);b.box(0xe94a40,0,.28,0,2.9,.1,1.2);b.box(0xf2e3c2,1.5,.35,0,.4,.5,.2)
    b.tube(0x6b4420,0,1.1,0,.05,2,.05,5);b.box(0xf2e3c2,.1,1.5,0,.05,1.3,1.4)
    for(let k=0;k<3;k++)guest(b,k+9,-.8+k*.7,.15,0,.55)
    b.build()
    motion.push(t=>{const u=(t*.07)%1,bx=x-3.9+7.8*Math.abs(2*u-1),sl=Math.atan2(cz(bx+.1)-cz(bx-.1),.2);boat.position.set(bx,y+.3+.04*Math.sin(t*2),cz(bx));boat.rotation.y=(u<.5?0:PI)-sl})
  }

  // ---------- Bumper cars (27, 2F): a rail arena under a pole grid ----------
  function bumper(scene){
    const x=30,z=-28,y=FLOOR[1],w=18,d=6.4
    const f=builder(scene,true)
    f.box(0x5b6470,x,y+.02,z,w,.05,d)
    for(const sz of [-1,1])f.box(0xe94a40,x,y+.45,z+sz*d/2,w+.4,.5,.3)
    for(const sx of [-1,1])f.box(0xe94a40,x+sx*w/2,y+.45,z,.3,.5,d)
    for(let k=-8;k<=8;k+=2)f.box(0xffffff,x+k,y+.45,z+d/2+.16,.5,.4,.02)
    for(const [px,pz] of [[-1,-1],[1,-1],[-1,1],[1,1]])f.box(0x3b4a8a,x+px*w/2,y+2.2,z+pz*d/2,.3,4.4,.3)
    f.box(0x3b4a8a,x,y+4.3,z,w+.4,.2,d+.4)
    for(let k=-8;k<=8;k+=1.5)for(const sz of [-1,0,1])f.box(0x9aa3ad,x+k,y+4.15,z+sz*2,.05,.2,.05)
    for(let k=-8;k<=8;k+=2)f.ball(0xffd27a,x+k,y+4.5,z+d/2+.1,.14,1)
    f.build()
    const cols=[0xe94a40,0x2e86ab,0xf2c12e,0x3f9c6b,0xe56b9f,0x7b4b94]
    const cars=cols.map((c,k)=>{
      const g=node(scene,x,y+.2,z),b=builder(g,true)
      b.tube(c,0,.2,0,.62,.4,.55,12);b.box(0x2a2a30,0,.46,0,1.0,.1,.9);b.box(c,-.1,.55,0,.5,.35,.7)
      b.tube(0x6f7378,-.3,1.5,0,.03,2.4,.03,4);b.tube(0xe3e6ea,0,.04,0,.7,.08,.7,12)
      guest(b,k+3,.1,.25,0,.5,true)
      b.build();return g})
    motion.push(t=>cars.forEach((g,k)=>{
      const a=t*.5+k*PI/3+sin(t*.7+k)*.4
      g.position.set(x+cos(a)*(w/2-1.4)*(.45+.55*sin(t*.3+k*2)**2),y+.2,z+sin(a)*(d/2-.9));g.rotation.y=-a+PI/2+sin(t+k)*.5
    }))
  }

  // ---------- Kong x Godzilla (28, 3F): a research-base entrance with Kong's face and a clawed hand ----------
  function kong(scene){
    const x=-70,z=-28,y=FLOOR[2]
    const f=builder(scene,true)
    // rock-and-steel base
    f.box(0x3b4046,x,y+2.6,z-1.6,12,5.2,3);f.box(0x2a2f34,x,y+5.4,z-1.6,12.6,.4,3.4)
    for(let k=-5;k<=5;k+=2.5)f.box(0x5a6068,x+k,y+2.6,z-.05,.5,5,.12)
    f.box(0x101418,x,y+1.7,z-.04,3.2,3.4,.12);for(const s of [-1,1])f.box(0xff7a1a,x+s*1.8,y+1.7,z,.18,3.5,.12,0,1)
    // the face of Kong: a dark brow, jaw, tusk-free teeth and two amber eyes
    const fz=z+.6
    f.ball(0x2d2118,x,y+8.4,fz-1.2,3.2,0,3.4,2.2);f.ball(0x3a2b1f,x,y+7.1,fz-.2,2.1,0,1.6,1.4)
    f.box(0x1b140e,x,y+9.2,fz+.9,4.4,.8,1.0);f.ball(0x4a3828,x,y+8.1,fz+1.0,.7,0,.9,.4)
    for(const s of [-1,1]){f.ball(0xffb02e,x+s*1.1,y+8.7,fz+1.35,.28,1,.22,.12);f.ball(0x1b140e,x+s*.35,y+8.0,fz+1.5,.12)}
    f.box(0x101010,x,y+6.7,fz+.95,2.6,.4,.5)
    for(let k=-5;k<=5;k++)f.box(0xf2eadb,x+k*.22,y+6.85,fz+1.2,.14,.28,.08)
    // fist gripping the right pillar, with fingers
    const hx=x+6.6,hz=z+.3
    f.ball(0x2d2118,hx,y+3.6,hz,1.9,0,1.6,1.2);f.box(0x2d2118,hx,y+5.7,hz,1.2,3,1.2)
    for(let k=0;k<4;k++){f.beam(0x3a2b1f,[hx-1.2+k*.8,y+4.7,hz+.8],[hx-1.2+k*.8,y+3.0,hz+1.3],.5);f.ball(0xe3d9c6,hx-1.2+k*.8,y+2.9,hz+1.35,.18,0,.3,.18)}
    // Godzilla's dorsal spines along the left side, glowing blue
    for(let k=0;k<7;k++){const h=3.4-Math.abs(k-3)*.4;f.beam(0x2a3a2c,[x-8.2,y+1+k*.3,z+.2-k*.2],[x-8.2,y+1.1+h+k*.3,z+.2-k*.2],.9,.35);f.beam(0x57d9ff,[x-8.2,y+1.2+k*.3,z+.4-k*.2],[x-8.2,y+1.0+h*.8+k*.3,z+.4-k*.2],.2,.2,1)}
    // queue rails and ground logos
    for(let k=0;k<5;k++)f.box(0xffb02e,x-5+k*2.5,y+.6,z+4,.12,1.2,.12)
    f.box(0xffb02e,x,y+1.2,z+4,10,.1,.1)
    f.build()
    sign(scene,'KONG × GODZILLA','3F · 콩X고질라 더 라이드',6.4,x,y+12.2,z+1.6,0,'#14191d','#ffb02e')
    sign(scene,'MONARCH','비밀 연구기지',3.4,x,y+4.2,z+.1,0,'#0e1317','#57d9ff')
  }

  // ---------- Pharaoh's Fury (31, 4F): an egyptian temple pylon ----------
  function pharaoh(scene){
    const x=20,z=-28.4,y=FLOOR[3],sand=0xd9b877,dark=0xb48d4c
    const f=builder(scene,true)
    for(const s of [-1,1]){
      // sloped pylon towers
      for(let k=0;k<5;k++)f.box(k%2?sand:dark,x+s*4.2,y+.6+k*1.1,z,3.4-k*.18,1.1,2.4-k*.1)
      f.box(0xc9a347,x+s*4.2,y+6.0,z,3.0,.3,2.2)
      // seated colossus
      f.box(0xc7a35a,x+s*7.2,y+.7,z+1.6,1.8,1.4,1.5);f.box(0xc7a35a,x+s*7.2,y+2.2,z+1.6,1.1,1.6,.8);f.ball(0xc7a35a,x+s*7.2,y+3.5,z+1.6,.5,0,.55,.45)
      f.box(0x1f4aa0,x+s*7.2,y+3.8,z+1.6,.9,.3,.7);f.box(0xc9a347,x+s*7.2,y+4.1,z+1.6,.5,.5,.5)
      // obelisk and torches
      f.beam(0xd8c9a0,[x+s*10,y,z+2],[x+s*10,y+5.4,z+2],.7);f.beam(0xc9a347,[x+s*10,y+5.3,z+2],[x+s*10,y+6.0,z+2],.25)
      f.tube(0x6b4420,x+s*2.5,y+1.2,z+1.4,.09,2.4,.09,5);f.ball(0xff8a1a,x+s*2.5,y+2.6,z+1.4,.26,1,.4,.26)
    }
    // lintel with winged sun disc and the dark doorway
    f.box(sand,x,y+5.2,z,5.2,1.6,2.4);f.box(0xc9a347,x,y+6.3,z,5.8,.4,2.6)
    f.box(0x0d0a07,x,y+2.1,z+1.15,3.6,4.2,.12)
    f.ball(0xe94a40,x,y+5.3,z+1.25,.7,1,.7,.1)
    for(const s of [-1,1])f.beam(0x1f4aa0,[x+s*.6,y+5.3,z+1.25],[x+s*2.2,y+5.5,z+1.25],.3,.08)
    // hieroglyph bands
    for(let k=0;k<9;k++)for(const s of [-1,1])f.box(0x6b4a1c,x+s*(1.6+k*.38),y+3.6,z+1.22,.14,.32,.03)
    // queue ruins: broken columns
    for(let k=0;k<4;k++){const px=x-6+k*4;f.tube(sand,px,y+(k%2?.8:1.3),z+5,.45,k%2?1.6:2.6,.4,8);f.box(dark,px,y+.1,z+5,1.1,.2,1.1)}
    f.build()
    sign(scene,'파라오의 분노','4F · 31번',5.6,x,y+7.6,z+1.4,0,'#7a5320','#ffe9a8')
  }

  // ---------- Across the Dark (32, 4F): a neon cinema with a motion pod ----------
  function dark(scene){
    const x=60,z=29.4,y=FLOOR[3]
    const f=builder(scene,true)
    f.box(0x15181f,x,y+3,z,9,6,2.4);f.box(0x0a0c10,x,y+1.6,z-1.25,3,3.2,.1)
    for(const s of [-1,1]){f.box(0x6a4bd0,x+s*4.55,y+3,z-1.1,.12,6,.12,0,1);f.box(0x27d6ff,x+s*3.8,y+3,z-1.2,.1,5.6,.1,0,1)}
    f.box(0x6a4bd0,x,y+6.1,z-1.1,9.2,.12,.12,0,1)
    for(let k=0;k<5;k++)f.box(0x27d6ff,x-3.2+k*1.6,y+5.2,z-1.2,.9,.08,.08,0,1)
    // motion pod rows seen through the doorway
    for(const s of [-1,0,1])f.box(0x3a3f4a,x+s*1.1,y+1.3,z-.2,.8,.9,.9)
    f.build()
    sign(scene,'어크로스다크','4F · 모션 시네마',5.4,x,y+7.2,z-1.3,PI,'#1a1030','#9be7ff')
  }

  // ---------- Balloon flight (30, 4F): a tethered basket over a boarding deck ----------
  function balloonFlight(scene){
    const x=70,z=-28.8,y=FLOOR[3]
    const f=builder(scene,true)
    f.box(0x8a5a2c,x,y+.3,z,7,.6,3.2);f.box(0xc9a347,x,y+.62,z+1.65,7.2,.12,.12)
    for(const s of [-1,1])f.tube(0x6b4420,x+s*3.4,y+1.3,z+1.6,.08,1.3,.08,5)
    f.box(0x6b4420,x,y+1.7,z+1.6,6.8,.08,.08)
    f.build()
    const g=node(scene,x,y+6,z),b=builder(g,true)
    b.box(0x8a5a2c,0,0,0,1.6,.9,1.6);b.hoop(0xc9a347,.9,.46,.05,0,4)
    for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.beam(0x5a4636,[dx*.7,.45,dz*.7],[dx*.55,2.4,dz*.55],.04)
    b.ball(0xe94a40,0,4.2,0,1.9,0,2.3,1.9);for(let k=0;k<4;k++)b.tube(k%2?0xffffff:0xf2c12e,0,3.3+k*.5,0,1.8-Math.abs(k-1.5)*.35,.5,1.8-Math.abs(k-1.5)*.35,12)
    b.ball(0xe94a40,0,5.2,0,1.2,0,.9,1.2)
    guest(b,2,-.3,.3,0,.8,true);guest(b,5,.3,.3,.1,.8)
    b.build()
    motion.push(t=>{g.position.y=y+6+sin(t*.8)*.5;g.rotation.y=sin(t*.3)*.4})
    sign(scene,'풍선비행','4F · 30번',4.2,x,y+4.2,z-.3,0,'#c8553d')
  }


  // ---------- Main-gate arch sign: red arch, cream board, rainbow fan and a castle mark (hand drawn) ----------
  function gateArch(scene){
    const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d')
    const arch=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h);g.closePath()}
    arch(8,8,W-16,H-8,150);g.fillStyle='#c8372f';g.fill();g.lineWidth=10;g.strokeStyle='#f0cd62';g.stroke()
    arch(48,48,W-96,H-48,120);g.fillStyle='#fbf1d6';g.fill();g.lineWidth=6;g.strokeStyle='#d9a931';g.stroke()
    // rainbow fan
    const cx=W/2,cy=250,cols=['#e94b4b','#ff8a2b','#f7c62f','#4fb05a','#3b8fe0','#7a5ad6']
    for(let i=0;i<cols.length;i++){g.beginPath();g.arc(cx,cy,150-i*18,Math.PI,0);g.lineWidth=18;g.strokeStyle=cols[i];g.stroke()}
    // castle mark
    g.fillStyle='#3476c0';g.fillRect(cx-46,cy-52,92,52)
    for(const dx of [-58,34])g.fillRect(cx+dx,cy-82,24,82)
    for(const dx of [-58,34]){g.beginPath();g.moveTo(cx+dx-4,cy-82);g.lineTo(cx+dx+12,cy-116);g.lineTo(cx+dx+28,cy-82);g.closePath();g.fill()}
    g.beginPath();g.moveTo(cx-16,cy-52);g.lineTo(cx,cy-96);g.lineTo(cx+16,cy-52);g.closePath();g.fill()
    g.fillStyle='#fbf1d6';g.beginPath();g.arc(cx,cy-14,12,Math.PI,0);g.fillRect(cx-12,cy-14,24,14);g.fill()
    g.fillStyle='#c8372f';g.font='bold 74px sans-serif';g.textAlign='center'
    g.fillText('롯데월드 어드벤처',cx,375);g.fillStyle='#3476c0';g.font='bold 34px sans-serif';g.fillText('LOTTE WORLD ADVENTURE',cx,430)
    const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
    const m=new T.Mesh(new T.PlaneGeometry(7.6,3.8),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.05}))
    m.position.set(106.4,4.6,0);m.rotation.y=-PI/2;scene.add(m)
    const f=builder(scene,true)
    for(let k=0;k<26;k++){const a=k/25*PI,y=4.6-1.9+2.45*Math.sin(a),z=-3.6*Math.cos(a);f.ball(0xfff1b8,106.3,y,z,.08,1)}
    f.build()
  }

  // ---------- Roti and Rori statues by the gate path ----------
  function raccoon(f,x,z,y,face,girl){
    // Brown bear in a red vest, as the mascots are on the gate banners: no mask, no striped tail
    const fur=0x8a5a38,furLt=0xa87650,muzzle=0xf0dcc0,red=0xd23a2e,sx=sin(face),cz=cos(face)
    const at=(fw,sd,h)=>[x+sx*fw+cz*sd,y+h,z+cz*fw-sx*sd]
    f.ball(fur,x,y+1.5,z,1.2,0,1.4,1.05)
    f.ball(furLt,...at(.78,0,1.35),.75,0,.95,.35)
    f.ball(red,x,y+1.95,z,1.24,0,.85,1.09)                  // vest
    for(const e of [-1,1])f.ball(0xf6d36b,...at(.98,e*.3,2.1),.09)
    f.ball(fur,x,y+3.55,z,1.0,0,.92,.98)                    // head
    f.ball(muzzle,...at(.68,0,3.35),.46,0,.36,.4)
    f.ball(0x2a1b14,...at(1.0,0,3.5),.16,0,.12,.1)          // nose
    for(const e of [-1,1]){
      f.ball(0x1d1512,...at(.82,e*.38,3.8),.1,0,.12,.06)    // eyes
      f.ball(0xffffff,...at(.88,e*.4,3.84),.035)
      f.ball(fur,...at(-.05,e*.78,4.3),.36,0,.34,.2)        // ears
      f.ball(0xe0a58a,...at(.05,e*.78,4.3),.2,0,.2,.1)
      f.ball(0xf0a0a0,...at(.82,e*.62,3.5),.13,0,.08,.04)   // cheeks
      f.beam(fur,at(0,e*1.05,2.5),at(.55,e*1.4,1.35),.4)    // arms
      f.ball(furLt,...at(.62,e*1.42,1.28),.26)
      f.beam(fur,at(0,e*.55,.55),at(.5,e*.6,.1),.46)        // feet
    }
    f.ball(furLt,...at(-1.05,0,.9),.4)                      // little round tail
    if(girl){
      for(const e of [-1,1])f.ball(0xf06aa0,...at(.1,e*.42,4.62),.3,0,.2,.2)   // bow
      f.ball(0xffd1e3,...at(.1,0,4.62),.14)
    }else{
      f.tube(red,...at(0,0,4.35),.5,.3,.5,16);f.tube(0xf4efe6,...at(0,0,4.32),.52,.08,.52,16) // red cap with a white band
      f.ball(0xf6d36b,...at(.46,0,4.5),.08)
    }
  }
  function raccoons(scene){
    const f=builder(scene,true)
    for(const [x,z,face,girl] of [[107,-5.5,-PI/2+.35,false],[107,5.5,-PI/2-.35,true]]){
      f.tube(0xdcc8a6,x,.3,z,1.8,.6,1.8,16);f.tube(0xc9a347,x,.62,z,1.8,.06,1.8,16,1)
      raccoon(f,x,z,.6,face,girl)
    }
    f.build()
    sign(scene,'로티 & 로리','롯데월드 어드벤처',4.2,107,7.4,0,-PI/2,'#e94a40')
  }

  // ---------- Renewal hoarding (7): scaffolding and cranes on top of the existing hoarding ----------
  function renewal(scene){
    const x=-L-R+8.4,f=builder(scene,true)
    for(let k=-6;k<=6;k+=3)for(let h=0;h<3;h++)f.box(0xc7ccd1,x+1.2,1.2+h*2.2,k,.1,.1,3)
    for(let k=-6;k<=6;k+=3)f.box(0xc7ccd1,x+1.2,3.4,k,.1,6.8,.1)
    f.beam(0xf2c12e,[x+2,0,-3],[x+2,12,-3],.6);f.beam(0xf2c12e,[x+2,12,-3],[x-4,13,-3],.4);f.beam(0xf2c12e,[x+2,12,-3],[x+4,12.4,-3],.4)
    f.box(0x444a52,x+2,.5,-3,2,1,2)
    // tidy construction hoarding: a slate wall with hazard-striped skirt, white sheeting above, posts, lamps and cones
    const X=x-5.6
    for(let z=-9;z<9;z+=1.5){
      f.box(0x4a5260,X,1.1,z+.75,.2,2.2,1.5)
      f.box(Math.round(z/1.5)%2?0xf2c12e:0x2a2d34,X+.12,.3,z+.75,.06,.6,1.5)
    }
    f.box(0xf4f1ea,X+.02,3.6,0,.12,2.8,18)
    for(let z=-9;z<=9;z+=3){f.box(0x7b8088,X+.05,2.6,z,.25,5.2,.25);f.ball(0xfff1b8,X+.3,5.4,z,.16,1)}
    for(const z of [-7.5,-2.5,2.5,7.5])f.tube(0xff7a1a,X+.9,.35,z,.28,.7,.1,8)
    f.box(0xf2c12e,X+.14,4.4,0,.05,.5,9)
    for(const z of [-5,5]){f.tube(0x6b8f4f,X+1.4,.5,z,.5,1,.45,10);f.ball(0x7fb069,X+1.4,1.3,z,.55,1)}
    f.build()
  }

  
  // ---------- Plazas after the photographs: a purple-and-cream diamond floor round the
  // carousel, terracotta tiles round the rink well, red rails and little blue-roofed turrets ----------
  function canvasTex(draw,size,repeat){
    const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size)
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
  }
  function plaza(scene){
    const diamonds=canvasTex((g,n)=>{
      g.fillStyle='#efe3cb';g.fillRect(0,0,n,n)
      g.fillStyle='#6a3d72';g.beginPath();g.moveTo(n/2,0);g.lineTo(n,n/2);g.lineTo(n/2,n);g.lineTo(0,n/2);g.closePath();g.fill()
      g.strokeStyle='#d9b45a';g.lineWidth=n/48;g.beginPath();g.moveTo(n/2,n*.12);g.lineTo(n*.88,n/2);g.lineTo(n/2,n*.88);g.lineTo(n*.12,n/2);g.closePath();g.stroke()
      g.fillStyle='#efe3cb';g.beginPath();g.moveTo(n/2,n*.3);g.lineTo(n*.7,n/2);g.lineTo(n/2,n*.7);g.lineTo(n*.3,n/2);g.closePath();g.fill()
      g.strokeStyle='#cdbb96';g.lineWidth=2;g.strokeRect(0,0,n,n)
    },256,[11,11])
    const disc=new T.Mesh(new T.CircleGeometry(23,96),new T.MeshStandardMaterial({map:diamonds,roughness:.38,metalness:.04,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
    disc.rotation.x=-PI/2;disc.position.set(81,.09,0);scene.add(disc)
    const f=builder(scene,true)
    f.hoop(0xd9a931,23,.07,.12,0,128);f.hoop(0x6a3d72,22.4,.06,.3,0,128)
    // terracotta ring round the rink well
    const bricks=canvasTex((g,n)=>{
      g.fillStyle='#b4573f';g.fillRect(0,0,n,n);g.strokeStyle='#8e3f2c';g.lineWidth=3
      for(let r=0;r<4;r++){const y=r*n/4;g.beginPath();g.moveTo(0,y);g.lineTo(n,y);g.stroke();for(let c=0;c<2;c++){const x=(c+(r%2?.5:0))*n/2;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+n/4);g.stroke()}}
      g.fillStyle='rgba(255,230,190,.12)';g.fillRect(0,0,n,n/4)
    },128,[28,14])
    const ox=WELL.x+6,oz=WELL.z+6,shape=new T.Shape()
    shape.moveTo(-ox,-oz);shape.lineTo(ox,-oz);shape.lineTo(ox,oz);shape.lineTo(-ox,oz);shape.closePath()
    const hole=new T.Path();hole.moveTo(-WELL.x,-WELL.z);hole.lineTo(WELL.x,-WELL.z);hole.lineTo(WELL.x,WELL.z);hole.lineTo(-WELL.x,WELL.z);hole.closePath();shape.holes.push(hole)
    const g=new T.ShapeGeometry(shape);const uv=g.attributes.uv,pos=g.attributes.position
    for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/ox/2,pos.getY(i)/oz/2)
    g.rotateX(-PI/2)
    const ring=new T.Mesh(g,new T.MeshStandardMaterial({map:bricks,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
    ring.position.y=.08;scene.add(ring)
    // red rail with white balusters round the well
    const rx=WELL.x+.35,rz=WELL.z+.35
    for(const [x0,z0,x1,z1] of [[-rx,-rz,rx,-rz],[-rx,rz,rx,rz],[-rx,-rz,-rx,rz],[rx,-rz,rx,rz]]){
      f.beam(0xc8372f,[x0,1.22,z0],[x1,1.22,z1],.16,.2);f.beam(0xf4efe6,[x0,.36,z0],[x1,.36,z1],.1,.1)
      const n=Math.round(Math.hypot(x1-x0,z1-z0)/1.2)
      for(let k=0;k<=n;k++){const u=k/n,X=x0+(x1-x0)*u,Z=z0+(z1-z0)*u;f.tube(0xf4efe6,X,.8,Z,.05,.88,.05,6)}
    }
    // turrets: cream drum, tiled band, windows, blue scale cone and a gold finial
    const spots=[[-rx,-rz],[rx,-rz],[-rx,rz],[rx,rz],[0,-rz],[0,rz],[-rx,0],[rx,0],[-rx/2,-rz],[rx/2,-rz],[-rx/2,rz],[rx/2,rz]]
    for(const [x,z] of spots){
      f.tube(0xf0e2c4,x,1.5,z,.78,3,.74,14);f.tube(0xe0a52f,x,2.5,z,.8,.24,.8,14)
      for(let k=0;k<4;k++){const a=k*PI/2+PI/4;f.box(0x3b6fb4,x+.76*cos(a),1.7,z+.76*sin(a),.3,.55,.06,-a+PI/2);f.box(0xffe39a,x+.77*cos(a),1.7,z+.77*sin(a),.18,.4,.05,-a+PI/2,1)}
      f.tube(0xe8d3a8,x,3.15,z,.95,.2,.95,14)
      for(let k=0;k<3;k++)f.tube(k%2?0x2f6fc4:0x3d82d8,x,3.5+k*.45,z,1.0-k*.33,.5,.78-k*.33,14)
      f.tube(0xd9a931,x,4.95,z,.04,.5,.04,5);f.ball(0xf0cd62,x,5.25,z,.1,1)
    }
    f.build()
  }

  function build(scene){plaza(scene);sinbad(scene);bumper(scene);kong(scene);pharaoh(scene);dark(scene);balloonFlight(scene);raccoons(scene);gateArch(scene);renewal(scene)}
  function update(t){for(const m of motion)m(t)}
  return {build,update}
}
