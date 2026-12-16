// Attractions that used to be only a sign: Sinbad's boat ride, the bumper-car
// arena, Kong x Godzilla, Pharaoh's Fury, Across the Dark, the balloon flight
// and the Roti & Rori statues. Stylised from the public descriptions of the
// rides (no photograph or official art is embedded). Frame: x along the hall, z across.
import {sign} from './indoor-kit.js?v=r72'

const {PI,sin,cos}=Math

export function createAttractions(ir,{L,R,FLOOR}){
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
    f.box(0x1f6f95,x,y+.08,z+7.6,14,.12,5)
    f.box(0xc9a347,x,y+.2,z+5.05,14.4,.3,.3);f.box(0xc9a347,x,y+.2,z+10.15,14.4,.3,.3)
    for(const s of [-1,1]){
      f.tube(0x7a5230,x+s*5.5,y+1.8,z+11.4,.14,3.6,.1,6)
      for(let a=0;a<6;a++){const t=a*PI/3;f.beam(0x3f9c6b,[x+s*5.5,y+3.6,z+11.4],[x+s*5.5+cos(t)*1.3,y+3.1,z+11.4+sin(t)*1.3],.12,.3)}
      f.ball(0xffb347,x+s*3,y+2.4,z+11.4,.2,1)
    }
    // stage dolls on the bank: a princess, a sultan and a snake charmer's basket
    f.tube(0xc03a6e,x-4,y+.9,z+5.6,.3,1.5,.2,8);f.ball(0xf0c8a4,x-4,y+1.8,z+5.6,.2);f.ball(0xe0c25d,x-4,y+2.05,z+5.6,.22,1,.12,.22)
    f.tube(0x2a3f8f,x+4.2,y+.9,z+5.6,.34,1.6,.24,8);f.ball(0xf0c8a4,x+4.2,y+1.85,z+5.6,.2);f.ball(0xffffff,x+4.2,y+2.1,z+5.6,.3,0,.2,.3)
    f.tube(0xb8793f,x+.5,y+.35,z+5.7,.35,.7,.3,10);f.ball(0x6aa84f,x+.5,y+1.1,z+5.7,.12,0,.5,.12)
    f.build()
    const boat=node(scene,x,y+.3,z+7.6),b=builder(boat,true)
    b.box(0x8a5a2c,0,0,0,2.8,.45,1.1);b.box(0xe94a40,0,.28,0,2.9,.1,1.2);b.box(0xf2e3c2,1.5,.35,0,.4,.5,.2)
    b.tube(0x6b4420,0,1.1,0,.05,2,.05,5);b.box(0xf2e3c2,.1,1.5,0,.05,1.3,1.4)
    for(let k=0;k<3;k++)guest(b,k+9,-.8+k*.7,.15,0,.55)
    b.build()
    motion.push(t=>{const u=(t*.05)%1;boat.position.x=x-6.4+12.8*Math.abs(2*u-1);boat.rotation.y=u<.5?0:PI;boat.position.y=y+.3+.04*sin(t*2)})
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

  // ---------- Roti and Rori statues by the gate path ----------
  function raccoon(f,x,z,y,face,girl){
    const s=1,body=0x8a8f98,mask=0x2a2a30,cream=0xf4efe4
    f.ball(body,x,y+1.5,z,1.15,0,1.4,1.0);f.ball(cream,x+sin(face)*.8,y+1.4,z+cos(face)*.8,.8,0,1.0,.4)
    f.ball(body,x,y+3.5,z,.95,0,.85,.95)
    f.ball(cream,x+sin(face)*.55,y+3.3,z+cos(face)*.55,.5,0,.4,.4);f.ball(mask,x+sin(face)*.9,y+3.35,z+cos(face)*.9,.18,0,.14,.1)
    for(const e of [-1,1]){
      f.ball(mask,x+cos(face)*e*.5+sin(face)*.7,y+3.7,z-sin(face)*e*.5+cos(face)*.7,.28,0,.2,.12)
      f.ball(0xffffff,x+cos(face)*e*.35+sin(face)*.82,y+3.7,z-sin(face)*e*.35+cos(face)*.82,.11)
      f.ball(body,x+cos(face)*e*.75,y+4.4,z-sin(face)*e*.75,.3,0,.34,.2)
      f.beam(body,[x+cos(face)*e*1.0,y+2.2,z-sin(face)*e*1.0],[x+cos(face)*e*1.35+sin(face)*.5,y+1.4,z-sin(face)*e*1.35+cos(face)*.5],.38)
    }
    for(let k=0;k<5;k++){const t=k*.9;f.ball(k%2?mask:0xb6bac2,x-sin(face)*(1+t*.4),y+.7+t*.55,z-cos(face)*(1+t*.4),.42-k*.02,0,.42,.42)}
    if(girl){f.ball(0xf06aa0,x+cos(face)*.55,y+4.55,z-sin(face)*.55,.3,0,.2,.2);f.ball(0xf06aa0,x+cos(face)*.15,y+4.55,z-sin(face)*.15,.3,0,.2,.2);f.ball(0xffd1e3,x+cos(face)*.35,y+4.55,z-sin(face)*.35,.14)}
    else{f.ball(0x2e86ab,x+sin(face)*.4,y+2.55,z+cos(face)*.4,.28,0,.14,.14)}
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
    f.build()
  }

  function build(scene){sinbad(scene);bumper(scene);kong(scene);pharaoh(scene);dark(scene);balloonFlight(scene);raccoons(scene);renewal(scene)}
  function update(t){for(const m of motion)m(t)}
  return {build,update}
}
