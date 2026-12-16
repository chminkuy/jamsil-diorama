// Indoor rides built with the same batched, vertex-coloured kit as the outdoor
// Magic Island rides (ride-kit.js): each moving part is one merged mesh, and the
// lamps (bulb = 1) glow warmly under the vault.
import {createKit} from './ride-kit.js?v=r66'

const {PI,sin,cos}=Math,tau=PI*2
const SKIN=[0xe2b08f,0xc98c64,0xf0c8a4,0x9a6a48],SHIRT=[0xd84a4a,0xf0c445,0x3d7fd1,0x4caf7a,0xf28fb3,0xffffff,0x6a5acd,0xff8a3d]

export function createIndoorRides(T){
  const night={value:.85}
  const {node,builder}=createKit(T,night)
  const pick=(a,k)=>a[Math.abs(k)%a.length]

  // A seated or standing guest, drawn into builder `h` at world-ish (x,y,z), y = hip height.
  function guest(h,k,x,y,z,sz=1,arms=false){
    h.box(pick(SHIRT,k*3+1),x,y+.3*sz,z,.3*sz,.46*sz,.26*sz)
    h.ball(pick(SKIN,k),x,y+.72*sz,z,.15*sz)
    h.box(k%3?0x3a2a22:0x16120f,x,y+.8*sz,z-.02*sz,.3*sz,.1*sz,.3*sz)
    if(arms)for(const s of [-1,1])h.beam(pick(SHIRT,k*3+1),[x,y+.45*sz,z+s*.15*sz],[x+.05*sz,y+.95*sz,z+s*.28*sz],.07*sz)
  }

  // ---------- Carousel (13) ----------
  function horse(h,px,py,pz,th,coat,saddle,sz,k){
    const c=cos(th),s=sin(th)
    const P=(dx,dy,dz)=>[px+(dx*c+dz*s)*sz,py+dy*sz,pz+(-dx*s+dz*c)*sz]
    const at=(dx,dy,dz,w,hh,d,col)=>{const p=P(dx,dy,dz);h.box(col,p[0],p[1],p[2],w*sz,hh*sz,d*sz,th)}
    const mane=coat===0x2c2018?0xe8d9b0:0x2c2018
    at(0,0,0,1.25,.52,.46,coat);at(-.55,.04,0,.5,.5,.44,coat);at(.52,.08,0,.5,.58,.46,coat)
    h.beam(coat,P(.55,.2,0),P(.92,.72,0),.26*sz)
    at(1.02,.78,0,.5,.26,.22,coat);at(1.28,.72,0,.2,.2,.18,0xe9c6b0)
    for(const dz of [-.08,.08]){const p=P(.85,1.0,dz*2);h.box(coat,p[0],p[1],p[2],.08*sz,.16*sz,.06*sz,th)}
    h.beam(mane,P(.45,.4,0),P(.82,.9,0),.12*sz,.07*sz);h.beam(mane,P(-.62,.25,0),P(-.9,-.4,0),.14*sz,.08*sz)
    for(const [dx,dz] of [[.46,-.17],[.46,.17],[-.46,-.17],[-.46,.17]]){
      const a=P(dx,-.2,dz),b2=P(dx+(dx>0?.08:-.1),-.88,dz);h.beam(coat,a,b2,.1*sz);h.box(0x3a2a22,b2[0],b2[1]-.03,b2[2],.14*sz,.07*sz,.12*sz,th)
    }
    at(0,.3,0,.55,.1,.56,saddle);at(.15,.36,0,.16,.12,.58,0xe8c766)
    if(k%4===0){const p=P(0,.55,0);guest(h,k,p[0],p[1],p[2],.8*sz)}
  }
  function carousel(scene,x,z){
    const root=node(scene,x,0,z),fixed=builder(root,true)
    fixed.tube(0x7a5a38,0,.1,0,9.6,.2,9.6,40);fixed.tube(0xb89560,0,.28,0,9.1,.16,9.1,40)
    fixed.hoop(0xc9a347,9.7,1.05,.05,0,64);fixed.hoop(0xc9a347,9.7,.5,.04,0,64)
    for(let k=0;k<32;k++){const a=k/32*tau;fixed.tube(0xc9a347,9.7*cos(a),.6,9.7*sin(a),.05,1.1,.05,5);if(k%2===0)fixed.ball(0xfff1b8,9.7*cos(a),1.2,9.7*sin(a),.1,1)}
    for(let k=0;k<5;k++)fixed.tube(0xd7c19a,10.3+k*.0,.07+k*.05,0,.1,.14+k*.06,.1,4)  // threshold plank
    fixed.build()
    const spin=node(root,0,.36,0),s=builder(spin,true)
    s.tube(0xf1e0b5,0,.05,0,8.5,.2,8.5,40);s.hoop(0x9b2f3f,8.5,.2,.14,0,64)
    for(let k=0;k<60;k++){const a=k/60*tau;s.ball(0xfff1b8,8.45*cos(a),.28,8.45*sin(a),.09,1)}
    s.tube(0xf3e2b8,0,3.3,0,1.6,6.2,1.6,20);s.hoop(0xc9a347,1.65,1.2,.07,0,24);s.hoop(0xc9a347,1.65,5.2,.07,0,24)
    for(let k=0;k<12;k++){const a=k/12*tau;s.box(k%2?0xcfe7f2:0xf6e7c0,1.62*cos(a),3.2,1.62*sin(a),.9,3.6,.1,-a+PI/2,1);s.tube(0xc9a347,1.66*cos(a+.26),3.2,1.66*sin(a+.26),.06,3.8,.06,5)}
    s.tube(0xd84a5a,0,7.45,0,8.9,.5,8.9,40);s.tube(0xf3e2b8,0,8.3,0,8.6,1.2,2.2,40)
    s.tube(0xd84a5a,0,9.2,0,2.4,.5,1.6,24);s.tube(0xf2c12e,0,10.1,0,1.2,1.4,.25,20);s.ball(0xfff1b8,0,11,0,.3,1)
    for(let k=0;k<36;k++){const a=k/36*tau;s.ball(k%2?0xd84a5a:0xf2c12e,8.95*cos(a),7.1,8.95*sin(a),.34,0,.5,.34)}
    for(let k=0;k<12;k++){const a=k/12*tau;s.beam(0xc9a347,[1.3*cos(a),9.4,1.3*sin(a)],[8.7*cos(a),7.6,8.7*sin(a)],.08)}
    for(let k=0;k<48;k++){const a=k/48*tau;s.ball(0xfff1b8,8.55*cos(a),6.6,8.55*sin(a),.12,1)}
    for(const r of [2.6,5.2,7.2])for(let k=0;k<24;k++){const a=k/24*tau;s.ball(0xfff1b8,r*cos(a),6.7,r*sin(a),.1,1)}
    for(let k=0;k<12;k++){const a=k/12*tau;s.box(0xfff3d6,8.3*cos(a),5.6,8.3*sin(a),1.6,.8,.08,-a+PI/2,1)}   // painted scenes on the rim
    const bob=[node(spin,0,0,0),node(spin,0,0,0)],hb=[builder(bob[0],true),builder(bob[1],true)]
    const coats=[0xfaf6ee,0x8b5a3a,0x2c2018,0xe2b25c,0xc9c4c0],saddles=[0xd23a2e,0x2f6fc4,0x3f9c6b,0x7b4b94]
    let n=0
    for(const [r,cnt,y0,sz] of [[7.3,16,2.5,1.15],[5.5,12,2.3,1.05],[3.7,8,2.1,.95]])for(let k=0;k<cnt;k++){
      const a=(k+(r===5.5?.5:0))/cnt*tau,px=r*cos(a),pz=r*sin(a)
      s.tube(0xe8c766,px,3.35,pz,.055,6.2,.055,5);s.ball(0xfff1b8,px,6.5,pz,.09,1)
      horse(hb[k%2],px,y0,pz,-(a+PI/2),coats[(k+n)%5],saddles[(k+n)%4],sz,k+n)
    }
    s.build();hb[0].build();hb[1].build()
    return {root,spin,bob}
  }

  // ---------- Spinning baskets (9) ----------
  const BASKET=[0xf2a541,0xe56b9f,0x3f9c6b,0x2e86ab,0xc8553d,0x7b4b94]
  function cups(scene,x,z){
    const root=node(scene,x,0,z),f=builder(root,true)
    f.tube(0x5a93b8,0,.15,0,6.6,.3,6.6,36);f.tube(0xcfe3f0,0,.34,0,6.0,.1,6.0,36);f.hoop(0xc9a347,6.7,1.0,.05,0,56)
    for(let k=0;k<24;k++){const a=k/24*tau;f.tube(0xc9a347,6.7*cos(a),.55,6.7*sin(a),.05,1,.05,5);f.ball(0xfff1b8,6.7*cos(a),1.1,6.7*sin(a),.09,1)}
    f.tube(0x2d6a8f,0,.6,0,1.5,.6,1.1,16);f.build()
    const spin=node(root,0,.4,0),s=builder(spin,true)
    s.tube(0xe8e3d8,0,1.9,0,.55,3.4,.45,14);s.tube(0xf2a541,0,3.9,0,1.7,.4,1.0,18);s.tube(0xd84a5a,0,4.4,0,1.2,.7,.2,18);s.ball(0xfff1b8,0,5,0,.2,1)
    for(let k=0;k<6;k++){
      const a=k/6*tau,ex=4*cos(a),ez=4*sin(a)
      s.beam(0x6aa3c8,[0,.55,0],[ex,.55,ez],.22,.3);s.beam(0xc9a347,[0,3.7,0],[ex,1.6,ez],.07)
      s.ball(0xfff1b8,ex*.5,.72,ez*.5,.09,1)
    }
    for(let k=0;k<18;k++){const a=k/18*tau;s.ball(k%2?0xfff1b8:0xff9a6a,1.62*cos(a),3.75,1.62*sin(a),.09,1)}
    s.build()
    const baskets=[]
    for(let k=0;k<6;k++){
      const g=node(spin,4*cos(k/6*tau),.55,4*sin(k/6*tau)),b=builder(g,true),col=BASKET[k]
      b.tube(0x6f5a3a,0,.12,0,1.0,.24,1.0,18);b.tube(col,0,.62,0,1.0,.85,1.28,18);b.hoop(0xfff4e0,1.28,1.05,.07,1,28);b.hoop(0xffffff,1.15,.7,.05,0,28)
      b.tube(0xc9a347,0,.9,0,.09,1.5,.09,6);b.tube(0xcdb48a,0,.55,0,.5,.14,.5,12)
      for(let q=0;q<3;q++){const a=q/3*tau+.4;b.box(0xe9d8bb,.7*cos(a),.55,.7*sin(a),.55,.2,.55,-a)
        guest(b,k*3+q,.72*cos(a),.62,.72*sin(a),.95,true)}
      b.build();baskets.push(g)
    }
    return {root,spin,baskets}
  }

  // ---------- Flume (8) ----------
  const FZ=30.2
  function flumeSet(scene){
    const f=builder(scene,true),wood=0x6f4a2c,plank=0x8b5a2b
    for(let x=-90;x<=-62;x+=4){
      for(const z of [FZ-1.5,FZ+1.5]){f.box(wood,x,1.9,z,.5,3.8,.5)}
      f.beam(wood,[x,.4,FZ-1.5],[x+4,3.6,FZ+1.5],.14);f.beam(wood,[x,.4,FZ+1.5],[x+4,3.6,FZ-1.5],.14)
    }
    f.box(plank,-76,3.95,FZ,30,.4,3.6);for(const z of [-1.7,1.7])f.box(plank,-76,4.55,FZ+z,30,.8,.22)
    f.box(0x4aa0cf,-76,4.25,FZ,29.6,.25,2.8,0,1)
    for(let x=-90;x<=-62;x+=2)for(const z of [-1.7,1.7])f.ball(0xfff1b8,x,5.1,FZ+z,.1,1)
    for(let k=0;k<2;k++){f.beam(plank,[-62,4,FZ+(k?1.6:-1.6)],[-54,.7,FZ+(k?1.6:-1.6)],.28,.3)}
    f.beam(0x4aa0cf,[-62,4.25,FZ],[-54.5,1.0,FZ],2.9,.24,1)
    for(let k=0;k<5;k++)f.beam(wood,[-61+k*1.6,3.4-k*.55,FZ-1.4],[-61+k*1.6,.2,FZ-1.4],.2)
    f.tube(0x2a6f95,-50,.18,FZ,6,.36,6,28);f.tube(0x4aa0cf,-50,.4,FZ,5.6,.14,5.6,28,1)
    for(let k=0;k<9;k++){const a=k/9*tau;f.ball(pick([0x8a8d92,0x6f7378,0xa4a7ac],k),-50+5.8*cos(a),.5,FZ+5.8*sin(a)*.8,.5+.15*(k%3),0,.6,.5)}
    f.box(wood,-91.5,3.2,FZ,.6,6.4,4);f.box(0xe8c766,-91.6,6.6,FZ,.5,.5,4.4)
    f.build()
  }
  function logBoat(scene,k){
    const g=node(scene),b=builder(g,true),col=[0x3f8f9f,0xc8553d,0xe0a53a][k%3]
    b.box(0x6b3a1f,0,.2,0,3.2,.4,1.4);b.box(col,0,.55,0,3.0,.3,1.5);b.ball(col,1.7,.5,0,.5,.45,.75);b.box(0x4a2a14,-1.6,.5,0,.2,.6,1.5)
    for(const x of [-.9,0,.9])b.box(0xd7c19a,x,.8,0,.4,.1,1.3)
    for(let q=0;q<3;q++)guest(b,k*3+q,-.9+q*.9,.85,0,.95,true)
    b.build();return g
  }

  // ---------- Monorail (29) ----------
  function monorailCar(scene,k,last){
    const g=node(scene),b=builder(g,true),blue=0x2f6fc4
    b.box(0xffffff,0,.6,0,5.4,.8,2.3);b.box(blue,0,1.45,0,5.3,.9,2.2);b.box(0xf2c12e,0,.95,0,5.42,.07,2.32)
    b.box(0xcff0ff,0,1.7,0,4.6,.62,2.26,0,1);b.box(0xf2f4f6,0,2.15,0,5.2,.2,1.9)
    for(const x of [-1.2,1.2])b.box(0xd6dde3,x,2.4,0,1,.25,.9)
    for(let x=-2.0;x<=2.0;x+=1.0)for(const z of [-1.13,1.13])b.box(blue,x,1.7,z,.07,.66,.06)
    b.box(0x1f2b3a,0,.12,0,3.8,.3,1.1);for(const x of [-1.5,1.5])for(const z of [-.9,.9])b.box(0x15191f,x,.15,z,.55,.35,.18)
    for(let q=0;q<5;q++)for(const z of [-.7,.7])b.ball(pick(SKIN,q*2+k+(z>0)),-1.8+q*.9,1.62,z,.14)
    for(const s of [-1,1]){
      if((s>0&&k===0)||(s<0&&last)){
        b.ball(blue,s*2.75,1.15,0,.65,0,.95,1.1);b.ball(0x1f3b66,s*3.0,1.35,0,.3,0,.35,.8);b.ball(0xfff6cc,s*3.1,.95,.6,.14,1);b.ball(0xfff6cc,s*3.1,.95,-.6,.14,1)
      }else b.box(0x23242a,s*2.72,1.1,0,.1,1.5,1.9)
    }
    b.build();return g
  }

  // ---------- Balloon flight (30) ----------
  function balloon(scene,k,hue){
    const g=node(scene),b=builder(g,true)
    b.box(0x8a5a2c,0,0,0,1.3,.9,1.3);b.hoop(0xc9a347,.8,.46,.05,0,4)
    for(const s of [-.65,.65]){b.box(0x6b4420,s,.1,0,.1,.9,1.3);b.box(0x6b4420,0,.1,s,1.3,.9,.1)}
    b.tube(0x4a3320,0,-.48,0,.7,.12,.7,8)
    for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.beam(0x5a4636,[dx*.6,.45,dz*.6],[dx*.5,1.5,dz*.5],.04)
    for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.beam(0x5a4636,[dx*.5,1.5,dz*.5],[dx*.62,2.0,dz*.62],.04)
    b.tube(0x6f7378,0,1.1,0,.1,.5,.1,6);b.ball(0xffb02e,0,1.5,0,.14,1,.3,.14)
    guest(b,k,-.3,.3,0,.8,true);guest(b,k+4,.3,.3,.1,.8)
    const bands=[[1.9,.8,.6,1.2],[2.7,.8,1.2,1.75],[3.5,.8,1.75,2.0],[4.3,.8,2.0,1.95],[5.1,.8,1.95,1.55],[5.9,.8,1.55,.8]]
    bands.forEach(([y,h,r0,r1],i)=>b.tube(i%2?0xffffff:hue,0,y+.2,0,r0,h,r1,16))
    b.hoop(0xfff1b8,2.0,3.85,.06,1,20);b.ball(hue,0,6.5,0,.55,0,.4,.55);b.tube(0xc9a347,0,6.35,0,.12,.4,.12,6)
    b.tube(0xc9a347,0,6.8,0,.04,.6,.04,4);b.box(0xe94a40,.25,6.95,0,.5,.3,.04)
    b.build();return g
  }

  // ---------- French Revolution train (26) ----------
  function coasterCar(scene,k){
    const g=node(scene),b=builder(g,true),body=k?0xf2c12e:0xd23a2e
    b.box(0x23242a,0,.1,0,2.2,.2,1.7);for(const x of [-.7,.7])for(const z of [-.8,.8])b.box(0x15191f,x,.1,z,.4,.34,.14)
    b.box(body,0,.5,0,2.1,.55,1.5);b.box(0xffffff,0,.38,.76,1.9,.1,.02);b.box(0xf6f0e4,0,.82,-.0,.14,.3,1.6)
    for(const [dx,row] of [[-.55,0],[.35,1]])for(const sz of [-.4,.4]){
      b.box(0x3a3f4a,dx-.18,1.05,sz,.14,.7,.5)
      guest(b,k*7+row*2+(sz>0),dx,.7,sz,.95,true)
      b.beam(0xc9ccd2,[dx+.3,.85,sz-.2],[dx+.3,.85,sz+.2],.06)
    }
    if(!k){b.ball(0xd23a2e,1.2,.5,0,.5,0,.4,.85);b.ball(0xfff6cc,1.55,.55,.35,.12,1);b.ball(0xfff6cc,1.55,.55,-.35,.12,1)}
    for(const z of [-.78,.78])b.box(0xfff3d6,0,.62,z,1.8,.06,.03,0,1)
    b.build();return g
  }
  return {node,builder,carousel,cups,flumeSet,logBoat,monorailCar,balloon,coasterCar,night,guest}
}
