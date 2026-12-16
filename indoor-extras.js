// Rides and areas that the 2026 guide map shows but the first model left out:
// 1F Roti Train (10), Battleground (11), Flyventure (12), the kids' village
// (14-25), the Folk Museum street on 3F and the B1F Underland ring (1-5).
// Positions are approximate. Frame: x along the hall (east +x), z across it.
import * as T from './assets/three.module.min.js'
import {sign} from './indoor-kit.js?v=r98'
import {createPeople} from './people-kit.js?v=r98'

const {PI,sin,cos,abs,atan2}=Math,tau=PI*2

export function createExtras(ir,{WELL,R,L,course}){
  const {node,builder,guest}=ir
  const motion=[]                                   // (t) => void
  const tilt=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),a)
  const pick=(a,k)=>a[Math.abs(k)%a.length]

  // ---------- Roti Train (10): a toy train on the loop that rings the rink, with a painted blue dashed lane ----------
  function rotiTrain(scene){
    const c=course(40,20.2),at=[0,0,0],nx=[0,0,0],root=node(scene,0,0,0),f=builder(root,true)
    for(let s=0;s<c.total;s+=2.4){c.at(s,at);f.box(0x2f6fc4,at[0],.03,at[1],1.3,.02,.28,-at[2])}
    for(let s=0;s<c.total;s+=1.8){
      c.at(s,at);c.at(s+1.8,nx)
      f.box(0x6f4a2c,at[0],.07,at[1],.32,.08,1.5,-at[2])
      for(const o of [-.55,.55]){
        const ox=-sin(at[2])*o,oz=cos(at[2])*o,px=-sin(nx[2])*o,pz=cos(nx[2])*o
        f.beam(0xb9bec6,[at[0]+ox,.2,at[1]+oz],[nx[0]+px,.2,nx[1]+pz],.07,.07)
      }
    }
    for(let s=0;s<c.total;s+=9.6){c.at(s,at);f.tube(0x3a3f4a,at[0]-sin(at[2])*1.4,.7,at[1]+cos(at[2])*1.4,.05,1.4,.05,6);f.ball(0xfff1b8,at[0]-sin(at[2])*1.4,1.45,at[1]+cos(at[2])*1.4,.12,1)}
    // a small red station on the north straight
    f.box(0xc8553d,8,1.3,-23.6,7,2.6,2.6);f.box(0xf2c12e,8,2.75,-23.6,7.6,.3,3.2);f.box(0xfff0cf,8,1.3,-22.28,5,1.3,.06,0,1)
    f.build()
    const cars=[0,1,2,3].map(k=>{
      const g=node(root),b=builder(g,true),col=[0xd23a2e,0xf2c12e,0x3d7fd1,0x4caf7a][k]
      if(!k){b.box(0x23242a,0,.45,0,1.6,.5,.95);b.box(0x2f6fc4,.35,.95,0,1,.9,.9);b.box(0xc9a347,-.45,1.3,0,.7,.7,.9);b.box(0x1f2b3a,-.45,1.75,0,.9,.1,1.0);b.tube(0x23242a,.7,1.55,0,.16,.7,.16,8);b.ball(0xfff6cc,.95,.55,0,.16,1)}
      else{b.box(0x23242a,0,.25,0,1.5,.2,.9);b.box(col,0,.65,0,1.4,.55,.95);b.box(0xffffff,0,.95,0,1.5,.08,1.0);for(let q=0;q<2;q++)guest(b,k*3+q,-.35+q*.7,.55,0,.8,true)}
      for(const x of [-.5,.5])for(const z of [-.46,.46])b.box(0x15191f,x,.15,z,.3,.3,.08)
      b.build();return g
    })
    motion.push(t=>cars.forEach((g,k)=>{
      c.at(t*3-k*2.1+100,at);g.position.set(at[0],0,at[1]);g.rotation.y=-at[2]
    }))
  }

  // ---------- the rink's golden centrepiece: orbiting rings round a glowing sphere, as on the guide map ----------
  function armillary(scene,gx=27.5,gy=7.6){
    const root=node(scene,gx,gy,0)
    const rings=[[3.6,.12,0xf2c12e],[4.1,.1,0xd9a931],[4.6,.09,0xf6dc8a]].map(([r,w,col],k)=>{
      const n=node(root,0,0,0),b=builder(n,true);b.hoop(col,r,0,w,.5,56)
      for(let q=0;q<4;q++){const a=q/4*tau;b.ball(0xfff1b8,r*cos(a),0,r*sin(a),.16,1)}
      b.build();return n
    })
    motion.push(t=>rings.forEach((n,k)=>{n.rotation.set(1.0+k*.55+.2*sin(t*.3+k),t*(.5+.2*k)*(k%2?-1:1),k*.9)}))
  }

  // ---------- A small piazza of red-roofed houses, as in the map's old-town corner ----------
  const roofGeo=new T.ConeGeometry(.7071,1,4);roofGeo.rotateY(PI/4)
  function piazza(scene){
    const f=builder(scene,true),WALLS=[0xf6e1b4,0xf4c9a8,0xe8d5a5,0xf2d9c2,0xe9c4a0],ROOFS=[0xc8553d,0xb4472f,0xd8683f]
    const house=(x,z,w,d,h,sg,k)=>{
      const wc=WALLS[k%5],rc=ROOFS[k%3],fz=z+sg*d/2
      f.box(wc,x,h/2,z,w,h,d);f.add(roofGeo,rc,x,h+1.0,z,w+.8,2.0,d+.8,0)
      f.box(0x8a6a4a,x+w*.28,h+1.6,z-sg*d*.15,.7,1.4,.7)                       // chimney
      f.box(0x6f4a2c,x-w*.22,1.1,fz+sg*.04,1.0,2.2,.08)                         // door
      for(const wx of [.18,.34]){
        f.box(0x4a6fa5,x+w*wx,h*.62,fz+sg*.04,.8,1.1,.06);f.box(0xffe9a8,x+w*wx,h*.62,fz+sg*.07,.6,.9,.04,0,1)
        f.box(0x3f9c6b,x+w*wx-.55,h*.62,fz+sg*.06,.3,1.1,.05);f.box(0x3f9c6b,x+w*wx+.55,h*.62,fz+sg*.06,.3,1.1,.05)
        f.box(0xd8683f,x+w*wx,h*.62-.7,fz+sg*.2,.9,.2,.3);f.ball(0xe94a6a,x+w*wx,h*.62-.5,fz+sg*.25,.18)
      }
      f.box(0xf2c12e,x-w*.22,h*.62,fz+sg*.05,.7,1,.05)
    }
    const row=[[-80,5.4,4.4],[-74,5,5.4],[-68,5.4,4.0]]
    row.forEach(([x,w,h],k)=>{house(x,-13.6,w,4,h,1,k);house(x+1.2,-4.4,w,4,h*.95,-1,k+2)})
    // campanile at the west end, fountain in the middle, trees and festoon lights
    f.box(0xf0dcc0,-85,6,-9,2.6,12,2.6);f.add(roofGeo,0xb4472f,-85,13.4,-9,3.4,3.6,3.4,0)
    for(const y of [8,10])for(const q of [-1,1])f.box(0x3a2f26,-85,y,-9+q*1.31,.7,1.1,.05)
    f.ball(0xf2c12e,-85,15.5,-9,.2,1)
    f.tube(0xd8cdbd,-72,.3,-9,1.9,.6,1.9,20);f.tube(0x6ec3e6,-72,.62,-9,1.7,.08,1.7,20,.2);f.tube(0xd8cdbd,-72,1.1,-9,.3,1.4,.3,10);f.tube(0xd8cdbd,-72,1.8,-9,1,.15,.7,14)
    for(const [tx,tz] of [[-77,-9],[-67,-9]]){f.tube(0x6a4a2c,tx,.9,tz,.14,1.8,.1,6);f.ball(0x3f9c4f,tx,2.4,tz,.9,0,1.0,.9)}
    for(let x=-83;x<=-65;x+=1.4){const y=4.8-.7*Math.sin((x+83)/18*PI)*.5;f.ball(0xffb347,x,y,-9+Math.sin(x)*.3,.09,1)}
    f.box(0xdcc8a6,-74,.02,-9,22,.03,11)                                        // paved piazza
    f.build()
  }

  // ---------- Kart circuit: a winding grey track with red and white kerbs, a start gantry and racing karts ----------
  function circuit(scene){
    const f=builder(scene,true)
    const curve=new T.CatmullRomCurve3([[-84,-26],[-80,-29.5],[-72,-28.4],[-67.5,-29.4],[-65.8,-25.5],[-69.5,-22],[-74,-24.2],[-79,-21.6],[-83.4,-22.6]].map(([x,z])=>new T.Vector3(-51+(x+74.9)*.62,0,(z+25.6)*1.4)),true)
    const N=96,len=curve.getLength()
    f.box(0x6d8a55,-51,.02,0,14,.02,13)                                   // grass infield
    for(let i=0;i<N;i++){
      const a=curve.getPointAt(i/N),b=curve.getPointAt((i+1)/N),dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),yaw=-atan2(dz,dx)
      const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2
      f.box(0x4b4e55,mx,.06,mz,l+.08,.06,2.4,yaw)
      for(const o of [-1.25,1.25]){const nx=-dz/l*o,nz=dx/l*o;f.box(i%2?0xe94a40:0xffffff,mx+nx,.09,mz+nz,l+.02,.08,.3,yaw)}
      if(i%12===0){f.box(0xffffff,mx,.1,mz,.12,.02,2.2,yaw)}
    }
    // start gantry with a chequered banner, tyre walls and flags
    const g=curve.getPointAt(.02),gt=curve.getTangentAt(.02),gy=-atan2(gt.z,gt.x)
    for(const o of [-1.6,1.6]){const nx=-gt.z*o,nz=gt.x*o;f.tube(0x2a2d34,g.x+nx,1.6,g.z+nz,.12,3.2,.12,8)}
    f.box(0xffffff,g.x,3.3,g.z,.25,.7,3.6,gy);f.box(0x1a1a1a,g.x,3.3,g.z,.27,.35,3.6,gy)
    f.box(0xd23a2e,g.x,3.8,g.z,.3,.25,3.8,gy)
    for(let i=0;i<N;i+=8){const a=curve.getPointAt(i/N),t=curve.getTangentAt(i/N);const o=i%16?2.1:-2.1;f.tube(i%16?0xd23a2e:0x2f6fc4,a.x-t.z*o,.2,a.z+t.x*o,.34,.4,.34,10)}
    f.build()
    sign(scene,'카트라이더 서킷','1F · 25번',5,-51,3.2,-8.6,0,'#2b2f3a')
    const karts=[0xe94a40,0xf2c12e,0x3b8fe0,0x46b37a,0xe56b9f].map((c,k)=>{
      const n=node(scene),b=builder(n,true)
      b.box(c,0,.25,0,1.1,.3,.7);b.box(0x23242a,-.45,.3,0,.3,.4,.8);b.box(c,.5,.2,0,.4,.2,.5);b.box(0xffffff,0,.45,0,.5,.1,.5)
      guest(b,k+3,-.1,.4,0,.5,true)
      for(const x of [-.4,.4])for(const z of [-.4,.4])b.box(0x15191f,x,.14,z,.28,.28,.14)
      b.build();return n
    })
    const P=new T.Vector3(),Tn=new T.Vector3()
    motion.push(t=>karts.forEach((n,k)=>{
      const u=((t*(2.7+.25*k)/len+k/5)%1+1)%1
      curve.getPointAt(u,P);curve.getTangentAt(u,Tn)
      n.position.set(P.x,0,P.z);n.rotation.y=atan2(-Tn.z,Tn.x)
    }))
  }

  // ---------- Stepped open-air seating south of the rink: red seats on cream tiers with gilded pylons ----------
  function stands(scene){
    const f=builder(scene,true),z0=-3.6,z1=3.6,zc=0,w=z1-z0
    for(let i=0;i<6;i++){
      const xc=-72.5-1.2*i,h=.45*(i+1)
      f.box(0xf1e4c8,xc,h/2,zc,1.2,h,w)
      f.box(0xd9c9a6,xc+.55,h+.01,zc,.1,.03,w)
      for(let z=z0+.9;z<z1-.5;z+=1.0)f.box(i%2?0xc8453a:0xa83a3a,xc-.05,h+.22,z,.5,.4,.6)
    }
    for(const s of [-1,1]){
      const Z=(s<0?z0:z1)+s*.4
      f.box(0xefdcb4,-76.6,1.9,Z,7.4,3.8,.8);f.box(0xc9a347,-76.6,3.95,Z,7.8,.25,1.1)
      f.tube(0xc9a347,-72.6,4.4,Z,.12,.9,.12,6);f.ball(0xf2c12e,-72.6,5.0,Z,.2,1)
    }
    for(let z=z0+1.2;z<=z1-1.2;z+=2.4){f.tube(0xefe3c6,-81.2,3.4,z,.28,6.8,.24,10);f.box(0xc9a347,-81.2,6.8,z,.8,.2,.8)}
    f.box(0xefe3c6,-81.2,7.1,zc,.8,.5,w-1.2);f.box(0xc9a347,-81.2,7.45,zc,.9,.14,w-.8)
    for(let z=z0+1;z<z1;z+=1.3)f.ball(0xfff1b8,-80.7,6.8,z,.09,1)
    f.build()
  }

  // ---------- Hullu (Flume) ride: jungle with dinosaurs, timber portals, waterfall and mist, boarding dock and queue ----------
  function fluming(scene){
    const f=builder(scene,true),Z=30.2,rnd=(k)=>{const v=Math.sin(k*127.1+311.7)*43758.5453;return v-Math.floor(v)}
    for(const x of [-83,-71]){
      for(const s of [-1,1]){f.box(0x6f4a2c,x,6.0,Z+s*2.15,.45,3.4,.45);f.ball(0xf2c12e,x,7.9,Z+s*2.15,.2,1)}
      f.box(0x8b5a2b,x,7.8,Z,.5,.5,5.2);f.ball(0xffb347,x,7.2,Z,.28,1)
      f.box(0xc9a347,x,8.3,Z,.4,.3,3)
    }
    // foam round the splash pool
    for(let a=0;a<14;a++){const t=a/14*tau;if(cos(t)<0&&abs(Z+5.6*sin(t)-27.4)<1.3)continue;f.ball(0xffffff,-50+5.6*cos(t),.55,Z+5.6*sin(t),.38,.2,.38)}
    // jungle: palms, ferns and boulders along the trough (north side, where the floor is open)
    const palm=(x,z,h)=>{
      f.tube(0x7a5230,x,h/2,z,.22,h,.14,7)
      for(let k=0;k<7;k++){const t=k/7*tau;f.beam(0x3f9c6b,[x,h,z],[x+cos(t)*1.9,h-.7,z+sin(t)*1.9],.2,.5)}
      f.ball(0x6b4a2a,x,h-.1,z,.25)
    }
    const fern=(x,z)=>{for(let k=0;k<6;k++){const t=k/6*tau;f.beam(0x4fae6a,[x,.1,z],[x+cos(t)*.9,.8,z+sin(t)*.9],.12,.28)}}
    for(let i=0;i<9;i++){const x=-92+i*4.3+rnd(i)*1.5;if(x>-74&&x<-58)continue;palm(x,23.0+rnd(i+9)*.8,4.6+rnd(i+3)*2);fern(x+1.6,24.0+rnd(i+5)*1.0)}
    for(let i=0;i<6;i++){const x=-88+i*6+rnd(i+20)*2;f.ball(pick([0x8a8d92,0x6f7378,0xa4a7ac],i),x,.5,32.2,1.1+rnd(i)*.5,0,.8,.9)}
    // dinosaurs
    const brachio=(x,z,yaw)=>{
      const g=node(scene,x,0,z),b=builder(g,true),c=0x6fae5a
      b.ball(c,0,2.1,0,2.1,0,1.3,1.1);for(const [lx,lz] of [[-1.2,-.6],[-1.2,.6],[1.2,-.6],[1.2,.6]])b.tube(0x5d9a4b,lx,.9,lz,.38,1.8,.34,8)
      b.beam(c,[1.6,2.6,0],[3.4,5.6,0],.55,.5);b.beam(c,[3.4,5.6,0],[3.9,6.1,0],.42,.4);b.ball(c,4.3,6.2,0,.5,0,.36,.34);b.ball(0xffffff,4.5,6.35,.3,.09);b.ball(0x1a1a1a,4.56,6.35,.33,.05)
      b.beam(c,[-2,2.2,0],[-4.6,1.3,0],.6,.5);b.beam(c,[-4.6,1.3,0],[-6,.8,0],.3,.3)
      for(let k=0;k<5;k++)b.ball(0x4f8a42,-.8+k*.6,3.2-.05*k,0,.22,0,.3,.14)
      b.build();g.rotation.y=yaw;return g}
    const trex=(x,z,yaw)=>{
      const g=node(scene,x,0,z),b=builder(g,true),c=0xc8693f,d=0xa8532f
      b.ball(c,0,2.6,0,1.7,0,1.2,.9);b.beam(c,[-1.2,2.5,0],[-4,1.5,0],.9,.7);b.beam(c,[-4,1.5,0],[-5.6,.9,0],.45,.35)
      b.beam(c,[1,3.1,0],[1.9,4.2,0],1,.8);b.box(c,2.5,4.3,0,1.6,.9,.9,0);b.box(d,2.5,3.9,0,1.5,.35,.8,0)
      for(let k=0;k<4;k++)b.box(0xffffff,2.0+k*.45,3.78,.34,.12,.2,.05);b.ball(0xfff1b8,2.55,4.65,.45,.14);b.ball(0x1a1a1a,2.6,4.65,.52,.07)
      for(const z2 of [-.55,.55]){b.beam(d,[0,2.1,z2],[.2,.9,z2],.5,.4);b.box(0x3b3328,.5,.1,z2,1,.2,.5)}
      b.beam(c,[1.3,2.6,-.7],[1.8,2.3,-.7],.2,.2);b.beam(c,[1.3,2.6,.7],[1.8,2.3,.7],.2,.2)
      b.build();g.rotation.y=yaw;return g}
    const dinos=[brachio(-34,24.0,0),trex(-82,24.2,PI),brachio(-21,24.4,.1)]
    motion.push(t=>{dinos[1].rotation.y=PI+.18*sin(t*.7);dinos[0].children[0]&&0})
    // egg nest
    f.tube(0x6b4a2a,-56,.2,24.2,1.1,.4,.9,14);for(let k=0;k<4;k++)f.ball(pick([0xf4ecd2,0xdfe9c4,0xf1d9b8],k),-56+.5*cos(k*1.6),.7,24.2+.5*sin(k*1.6),.34,0,.45,.34)
    // waterfall: rock cliff beside the drop and a falling sheet
    for(let k=0;k<7;k++)f.ball(pick([0x8a8d92,0x6f7378,0xa4a7ac],k),-61+k*1.1,2.4-k*.2,Z-5.7+rnd(k)*.5,1.6-k*.12,0,1.5,1.3)
    f.box(0xdff3ff,-55.3,1.6,Z-1.2,.12,2.8,1.1,0,1)
    // boarding station on the return channel: platform north of the water, queue lanes, entrance and exit gates
    const RZ=27.4,SX=-65
    f.box(0x8b5a2b,SX,.25,25.9,6.6,.5,1.6);f.box(0xd9c9a6,SX,.52,25.9,6.4,.04,1.5)
    for(const x of [SX-3.2,SX+3.2])f.tube(0xe8c766,x,1.6,26.5,.08,2.2,.08,6)
    f.box(0xe8c766,SX,2.7,26.5,6.8,.2,.2);f.box(0xc8553d,SX,3.0,25.7,7,.12,2.4)
    f.box(0x8b5a2b,-68.4,.25,24.0,11,.5,2.6);f.box(0xd9c9a6,-68.4,.52,24.0,10.8,.04,2.4)
    // queue lanes: a north rail the whole way, a south rail only up to the boarding opening, so guests can step onto the platform
    for(let x=-73.5;x<=-63;x+=1.5){f.tube(0xb8bcc4,x,1.0,22.8,.05,1,.05,6);f.ball(0xf2c12e,x,1.55,22.8,.09,1);if(x<-69.5){f.tube(0xb8bcc4,x,1.0,25.0,.05,1,.05,6);f.ball(0xf2c12e,x,1.55,25.0,.09,1)}}
    for(let x=-73.5;x<-63;x+=1.5)f.ball(0x7be04a,x+.75,1.45,22.8,.07,1)
    for(let x=-73.5;x<-69.5;x+=1.5)f.ball(0x7be04a,x+.75,1.45,25.0,.07,1)
    // exit corridor: from the east end of the platform north to the plaza, with rails on both sides
    f.box(0x8b5a2b,-61,.25,24.0,1.7,.5,5.6);f.box(0xd9c9a6,-61,.52,24.0,1.5,.04,5.4)
    for(let z=22.6;z<=25.4;z+=1.4)for(const x of [-61.9,-60.1]){f.tube(0xb8bcc4,x,1.0,z,.05,1,.05,6);f.ball(0xf2c12e,x,1.55,z,.09,1)}
    const gate=(x,z,c,along)=>{for(const d of [-1,1])f.box(c,along?x:x+d,1.6,along?z+d:z,.22,3.2,.22);f.box(c,x,3.3,z,along?.3:2.5,.3,along?2.5:.3)}
    gate(-74.4,23.9,0x2f9c5a,true);gate(-61,21.9,0xc8453a,false)
    f.build()
    sign(scene,'입구','후룸라이드 대기',1.9,-74.5,4.0,23.9,-PI/2,'#2f9c5a');sign(scene,'입구','후룸라이드 대기',1.9,-74.3,4.0,23.9,PI/2,'#2f9c5a')
    sign(scene,'출구','후룸라이드',1.9,-61,4.0,21.8,PI,'#c8453a');sign(scene,'출구','후룸라이드',1.9,-61,4.0,22.0,0,'#c8453a')
    // guests: queue shuffles forward, boarders step onto the docked boat, riders climb out and leave by the exit corridor
    const crowd=createPeople(scene,28)
    const person=k=>({visible:false,position:new T.Vector3(),rotation:{y:0},walk:null,t:crowd.make({mode:'walk'}),pose(ph,amp){this.walk=amp?ph:null}})
    const FL=.54,wait=[-66.2,-65.2,-64.2]
    const along=(pts,d)=>{let r=d;for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(r<=l){const u=r/l;return [a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u,Math.atan2(c[0]-a[0],c[1]-a[1])]}r-=l}return null}
    const plen=pts=>{let l=0;for(let i=1;i<pts.length;i++)l+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return l}
    const SP=1.3
    const boarders=wait.map((x,k)=>({g:person(k),x,k,st:'wait',d:0,pts:null,pl:0}))
    const leavers=[0,1,2].map(k=>({g:person(k+3),k,st:'off',d:0,pts:[[-65+(k-1)*.9,27.0],[-65+(k-1)*.9,25.9],[-61,25.9],[-61,21.2]],pl:0}))
    leavers.forEach(w=>w.pl=plen(w.pts))
    const queueFill=[0,1].map(k=>({g:person(k+6),k,st:'off',d:0,pts:null,pl:0}))
    boarders.forEach(w=>{w.g.visible=true;w.g.position.set(w.x,FL,24.1);w.g.rotation.y=0})
    const dockEvent=()=>{
      boarders.forEach((w,k)=>{if(w.st==='wait'){w.st='board';w.d=-k*.5*SP;w.pts=[[w.x,24.1],[w.x,26.0],[w.x,26.9]];w.pl=plen(w.pts)}})
      leavers.forEach((w,k)=>{w.st='go';w.d=-(1.0+k*.5)*SP;w.g.visible=false})
    }
    // continuous loop: trough, chute, splash pool, U-turn, return channel, station, chain lift, top U-turn. The boats keep their size.
    const path=[],pt=(x,y,z)=>path.push([x,y,z])
    for(let x=-89;x<-62;x+=.5)pt(x,4.55,Z)
    for(let u=0;u<1;u+=.05)pt(-62+7.6*u,4.55-3.3*u,Z)
    for(let u=0;u<1;u+=.1)pt(-54.4+5.4*u,1.25-.6*u,Z)
    for(let k=0;k<=12;k++){const ph=k/12*PI;pt(-49+1.4*sin(ph),.65,28.8+1.4*cos(ph))}
    for(let x=-49;x>-69;x-=.5)pt(x,.65,RZ)
    for(let u=0;u<1;u+=.025)pt(-69-20*u,.65+3.9*u,RZ)
    for(let k=0;k<=12;k++){const ph=k/12*PI;pt(-89-1.4*sin(ph),4.55,28.8-1.4*cos(ph))}
    const n=path.length,seg=[0];for(let i=1;i<=n;i++){const a=path[i-1],b=path[i%n];seg.push(seg[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]))}
    const LEN=seg[n]
    const at=(s,g)=>{s=((s%LEN)+LEN)%LEN;let lo=0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;seg[m]<=s?lo=m:hi=m}
      const a=path[lo],b=path[(lo+1)%n],f2=(s-seg[lo])/Math.max(1e-6,seg[lo+1]-seg[lo]),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
      g.position.set(a[0]+dx*f2,a[1]+dy*f2,a[2]+dz*f2);g.rotation.set(0,Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)))}
    let stationS=0;for(let i=0;i<n;i++)if(path[i][1]<.7&&Math.abs(path[i][0]-SX)<.3&&path[i][2]===RZ){stationS=seg[i];break}
    const boats=Array.from({length:5},(_,k)=>({g:ir.logBoat(scene,k),s:k*LEN/5,hold:0,riders:[0,1,2].map(q=>Object.assign(crowd.make({mode:'sit',hat:false}),{cheer:(k+q)%3===0?0:(k+q)%3===1?.6:1}))}))
    boats.forEach(b=>at(b.s,b.g))
    const qy=new T.Quaternion(),sc=new T.Vector3(),sp=new T.Vector3(),mm=new T.Matrix4(),UPV=new T.Vector3(0,1,0)
    let last=null
    motion.push(t=>{
      const dt=last==null?0:Math.min(.1,Math.max(0,t-last));last=t
      boats.forEach((b,k)=>{
        const ahead=boats[(k+1)%boats.length],gap=((ahead.s-b.s)%LEN+LEN)%LEN
        const u=((b.s%LEN)+LEN)%LEN,y=path[Math.min(n-1,Math.floor(u/LEN*n))][1]
        let v=u<seg[Math.floor(n*.31)]?3.6:u<stationS?2.2:1.7
        if(b.hold>0){b.hold-=dt;v=0}
        if(gap<5.6)v=0
        const ns=b.s+v*dt,u2=((ns%LEN)+LEN)%LEN,pu=u
        if(v>0&&pu<stationS&&u2>=stationS&&u2-pu<5){b.s=stationS;b.hold=5;dockEvent()}else b.s=ns
        at(b.s,b.g)
      })
      for(const w of boarders){
        w.g.pose(w.d*4.74,w.st==='wait'?0:1,t)
        if(w.st==='board'){w.d+=SP*dt;if(w.d>=0){const r=along(w.pts,Math.min(w.d,w.pl));if(r){w.g.position.set(r[0],FL+.45*Math.max(0,(w.d-(w.pl-.9))/.9),r[1]);w.g.rotation.y=r[2]}if(w.d>=w.pl){w.g.visible=false;w.st='tail';w.d=0;w.pts=[[-73.3,23.6],[w.x,24.1]];w.pl=plen(w.pts)}}}
        else if(w.st==='tail'){w.d+=SP*.8*dt;if(w.d>=0){w.g.visible=true;const r=along(w.pts,Math.min(w.d,w.pl));w.g.position.set(r[0],FL,r[1]);w.g.rotation.y=r[2];if(w.d>=w.pl){w.st='wait';w.g.rotation.y=0}}}
      }
      for(const w of leavers){
        w.g.pose(w.d*4.74,w.st==='go'?1:0,t)
        if(w.st==='go'){w.d+=SP*dt;if(w.d>=0){w.g.visible=true;const r=along(w.pts,Math.min(w.d,w.pl));w.g.position.set(r[0],FL+.45*Math.max(0,1-w.d/.9),r[1]);w.g.rotation.y=r[2];if(w.d>=w.pl){w.g.visible=false;w.st='off'}}}
      }
      // draw every figure: the walkers by their own position, the riders by their boat seat (so they climb the lift with it)
      crowd.begin()
      for(const w of [...boarders,...leavers]){
        if(!w.g.visible)continue
        qy.setFromAxisAngle(UPV,w.g.rotation.y);sc.setScalar(w.g.t.height)
        mm.compose(w.g.position,qy,sc);crowd.draw(w.g.t,t,mm,w.g.walk)
      }
      for(const b of boats){
        b.g.updateMatrix()
        b.riders.forEach((r,q)=>{
          qy.setFromAxisAngle(UPV,PI/2);sc.setScalar(r.height);sp.set(-1.0+q*.9,.4,0)
          mm.compose(sp,qy,sc).premultiply(b.g.matrix);crowd.draw(r,t,mm,null)
        })
      }
      crowd.end()
    })
    const mist=Array.from({length:8},(_,k)=>{const m=new T.Mesh(new T.SphereGeometry(.5,8,6),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));scene.add(m);return m})
    motion.push(t=>mist.forEach((m,k)=>{const u=((t*.4+k/8)%1),a=k*.8;m.position.set(-52.4+1.6*cos(a)+u*.6,1+u*3,Z+1.6*sin(a));m.scale.setScalar(.5+u*1.1);m.material.opacity=.38*(1-u)}))
  }

  // ---------- Spanish pirate galleon (the landmark the Hullu and Sinbad directions are given from) ----------
  function galleon(scene){
    const x=-92,z=8,f=builder(scene,true)
    f.tube(0x2a6f95,x,.15,z,9,.3,6,32);f.tube(0x4aa0cf,x,.35,z,8.6,.12,5.7,32,1)
    for(let i=0;i<6;i++){const u=i/5,w=3.2-1.2*Math.pow(Math.abs(u-.45),1.6)*2,xx=x-6+u*12
      f.box(0x6b3a1f,xx,1.4,z,2.1,1.8,Math.max(1.6,w))}
    f.box(0x8b5a2b,x,2.45,z,12.6,.25,3.0);f.box(0xe8c766,x,2.2,z,12.4,.2,3.2)
    f.box(0x5a2e1b,x-5.4,3.6,z,2.4,2.4,3);f.box(0x7a4a28,x-5.4,5.0,z,2.6,.3,3.2)
    f.beam(0x6b3a1f,[x+6,2,z],[x+8.8,3.4,z],.5,.5);f.ball(0x6b3a1f,x+8.9,3.4,z,.3)
    for(const m of [[x-1.5,10],[x+2.5,8.5],[x-5.2,6.5]]){
      f.tube(0x4a2a14,m[0],m[1]/2+1.5,z,.22,m[1],.16,8)
      const h=m[1]*.55;f.box(0xf4eedc,m[0]+.3,m[1]-h/2-.4,z,.08,h,3.4*(m[1]/10+.4));f.box(0xc8453a,m[0]+.35,m[1]-h/2-.4,z,.09,.3,3.5*(m[1]/10+.4))
    }
    f.box(0x15151a,x-1.5,11.6,z+.3,.05,.9,1.3);f.ball(0xffffff,x-1.5,11.6,z+.3,.3,0,.3,.05)
    for(let i=0;i<5;i++)for(const s of [-1,1]){f.tube(0x23242a,x-3.8+i*2.1,2.9,z+s*1.7,.28,.5,.2,8);f.ball(0xffd27a,x-3.8+i*2.1,3.3,z+s*1.7,.12,1)}
    for(let i=0;i<12;i++)f.ball(0xfff1b8,x-5.5+i,2.9,z+1.55,.08,1)
    f.build()
    sign(scene,'스페인해적선','1F · 인근',5.5,x,6,z-4.2,0,'#7a3a22')
  }

  // ---------- 3D Wild West outlaw theatre (황야의 무법자 Ⅱ): saloon facade with a false front and a clock ----------
  function saloon(scene){
    const x=92,z=-29.4,f=builder(scene,true)
    f.box(0x8b5a2b,x,2.6,z,9,5.2,2.2);f.box(0xa8714a,x,6.2,z+.1,9.4,2.6,.3);f.box(0xc8453a,x,7.8,z+.1,10,.5,.5)
    for(let k=0;k<5;k++)f.box(0x6f4a2c,x-4+k*2,2.6,z+1.15,.12,5.2,.1)
    f.box(0x3a2418,x,1.5,z+1.2,1.8,2.8,.1);for(const s of [-.5,.5])f.box(0xc9a347,x+s,1.6,z+1.3,.9,1.7,.08)
    for(const s of [-3,3]){f.box(0xf2d98a,x+s,3.3,z+1.2,1.6,1.4,.1,0,1);f.box(0x3a2418,x+s,3.3,z+1.28,1.8,.1,.1)}
    f.box(0xe8c766,x,5.7,z+1.1,5.6,1.2,.15);f.box(0x7a2a1a,x,5.7,z+1.2,5.2,.9,.1)
    f.box(0x6f4a2c,x,.5,z+2.4,9,.25,1.8);for(const s of [-4.2,4.2])f.tube(0x6f4a2c,x+s,1.7,z+3.1,.12,3.4,.12,6)
    f.box(0x8b5a2b,x,3.4,z+3.1,9.2,.3,1.4,tilt(-.25))
    f.tube(0xe8e3d8,x+4.9,8.6,z,.9,1.6,.9,16);f.ball(0xfff6cc,x+4.9,8.6,z+.55,.5,1,.5,.1)
    f.tube(0x6f4a2c,x-4.6,.9,z+4,.55,1.8,.55,10);f.tube(0x6f4a2c,x+4.6,.9,z+4,.55,1.8,.55,10)
    f.build()
    sign(scene,'3D 황야의 무법자 Ⅱ','1F · 만남의 광장 우측',6.5,x,9.6,z+1.7,0,'#7a3a22')
  }

  // ---------- 가든스테이지: open-air stage at the west end, with the 칠링스테이션 snack bar beside the Hullu dock ----------
  function gardenStage(scene){
    const x=0,z=0,root=node(scene,-88,0,18.2);root.rotation.y=PI/2;const f=builder(root,true)
    f.box(0x8b6a4a,x,.4,z,5.4,.8,8.6);f.box(0xd9c79a,x,.85,z,5.2,.1,8.4)
    f.box(0x2f5f8f,x-2.4,3.6,z,.5,5.6,8.6);f.box(0xf4ecd2,x-2.1,3.6,z,.2,4.8,7.2,0,1)
    for(const s of [-1,1]){f.box(0xe8d6a8,x-1.7,3.4,z+s*4.1,.9,5.2,.7);f.box(0xc9a347,x-1.7,6.2,z+s*4.1,1.1,.4,.9)}
    f.box(0xc9a347,x-1.7,6.4,z,1.2,.5,9)
    for(let k=0;k<9;k++){const a=k/8*PI;f.ball([0xf28fb3,0xf2c12e,0x7bd0e8,0xe94b4b,0x7fc87a][k%5],x-1.6,5.6+.9*sin(a)*.8,z-3.6+k*.9,.3,1)}
    for(const s of [-1,1]){f.tube(0x3a3f4a,x+2.2,2.8,z+s*3.9,.08,3.6,.08,6);f.ball(0xfff1b8,x+2.2,4.7,z+s*3.9,.22,1)}
    for(const s of [-1,0,1]){f.tube(0xb85c3a,x+1.9,1.15,z+s*3.2,.3,.6,.22,8);f.ball(pick([0xe94b4b,0xf28fb3,0xf2c12e],s+1),x+1.9,1.65,z+s*3.2,.4,1)}
    f.build()
    sign(root,'가든스테이지','1F · 후룸라이드 뒤',4.6,x+2.8,7.2,z,PI/2,'#2f5f8f')
    // 칠링스테이션: a small snack bar with a striped awning and stools
    const cx=0,cz=0,sroot=node(scene,-77,0,19.2);sroot.rotation.y=PI;const g=builder(sroot,true)
    g.box(0xf4ecd2,cx,.8,cz,3.6,1.6,1.8);g.box(0x7bd0e8,cx,1.65,cz+.1,3.8,.15,2.2)
    g.box(0x7a5a3a,cx,1.0,cz+.95,3.4,.15,.5)
    for(let k=0;k<8;k++)g.box(k%2?0xffffff:0x2f9ec4,cx-1.6+k*.46,3.3,cz+.55,.46,.1,1.9,0,0)
    g.box(0x2f9ec4,cx,3.05,cz+1.5,3.7,.3,.1)
    for(const s of [-1.7,1.7])g.tube(0x7b8088,cx+s,2.4,cz+1.4,.06,1.7,.06,6)
    g.box(0x2a3a44,cx,2.2,cz-.88,2.6,1.1,.06);g.box(0xfff6cc,cx,2.2,cz-.84,2.3,.8,.04,0,1)
    g.ball(0xf6c1d6,cx+1.3,3.55,cz,.3,0,.3);g.ball(0xf2c12e,cx+1.3,3.9,cz,.2,1)
    for(let k=0;k<3;k++){g.tube(0xc8453a,cx-1.2+k*1.2,.3,cz+2.3,.28,.6,.05,8);g.tube(0xc8453a,cx-1.2+k*1.2,.62,cz+2.3,.35,.12,.35,8)}
    g.build()
    sign(sroot,'칠링스테이션','1F · 후룸라이드 인근',3.2,cx,4.4,cz+.9,0,'#2f9ec4')
  }

  // ---------- 크리스탈팰리스 (a glass pavilion) and the clock tower that make up the gate plaza ----------
  function gatePlaza(scene){
    const px=107.5,pz=9,f=builder(scene,true)
    f.box(0xe8e3d8,px,.25,pz,6.6,.5,6.6)
    for(const sx of [-1,1])for(const sz of [-1,1]){f.tube(0xe8c766,px+sx*3,2.5,pz+sz*3,.16,4,.16,8)}
    f.box(0xe8c766,px,4.55,pz,6.4,.2,6.4);f.box(0xe8c766,px,.55,pz,6.4,.1,6.4)
    f.tube(0xbfe6f0,px,5.6,pz,2.9,2.2,.3,16,1);f.tube(0xe8c766,px,4.9,pz,3.3,.2,3.3,16)
    f.beam(0xe8c766,[px,6.6,pz],[px,8.4,pz],.12,.12);f.ball(0xffd27a,px,8.5,pz,.22,1)
    for(let k=0;k<8;k++){const a=k/8*tau;f.beam(0xe8c766,[px+2.7*cos(a),4.6,pz+2.7*sin(a)],[px+.3*cos(a),6.7,pz+.3*sin(a)],.07,.07)}
    f.ball(0xfff3c4,px,2.4,pz,.6,1);f.beam(0xe8c766,[px,.6,pz],[px,2,pz],.12,.12)
    for(const sx of [-1,1])f.tube(0x6b8f4f,px+sx*2.2,1.0,pz+2.4,.5,1.0,.4,10),f.ball(0x7fb069,px+sx*2.2,1.7,pz+2.4,.55,1)
    f.build()
    const glass=new T.MeshStandardMaterial({color:0xcfeaf5,transparent:true,opacity:.28,roughness:.1,side:T.DoubleSide,depthWrite:false})
    for(const [dx,dz,w,d] of [[0,-3,6,.05],[0,3,6,.05],[-3,0,.05,6],[3,0,.05,6]]){const m=new T.Mesh(new T.BoxGeometry(w,3.9,d),glass);m.position.set(px+dx,2.5,pz+dz);scene.add(m)}
    sign(scene,'크리스탈팰리스','1F · 키즈토리아 옆',4.2,px-3.4,5.2,pz,-PI/2,'#2d7aa8')
    // clock tower
    const tx=107.5,tz=-9,g=builder(scene,true)
    g.box(0xcfc3ad,tx,.4,tz,4,.8,4);g.box(0xe3d8c2,tx,5.4,tz,2.6,9.2,2.6)
    for(const y of [2.2,6.2,9.2])g.box(0xb8a98a,tx,y,tz,2.9,.25,2.9)
    g.box(0xf4ecd2,tx,8.5,tz,3.0,3.0,3.0);for(const s of [-1,1]){g.tube(0xfff6e0,tx+s*1.52,8.5,tz,1.1,.1,1.1,20);}
    g.tube(0x3a6f9a,tx,11.5,tz,2.4,2.6,.15,8);g.beam(0xc9a347,[tx,12.8,tz],[tx,14.6,tz],.1,.1);g.ball(0xffd27a,tx,14.7,tz,.25,1)
    for(const dz of [-1,1])for(const dx of [-1,1])g.tube(0xc9a347,tx+dx*1.3,10.4,tz+dz*1.3,.12,.5,.12,6)
    g.box(0x3a2418,tx-1.31,1.8,tz,.1,2,1.1)
    g.build()
    const hands=[-1,1].map(s=>{const n=node(scene,tx+s*1.62,8.5,tz),h=builder(n,true);h.box(0x2a2018,0,.55,0,.06,1.1,.1);h.box(0x2a2018,0,0,.4,.06,.08,.8);h.build();return n})
    motion.push(t=>hands.forEach((n,k)=>{n.rotation.x=-(t*.4)*(k?-1:1)}))
    sign(scene,'시계탑 광장','1F · 정문',3.4,tx-1.6,4,tz,-PI/2,'#6a4a2c')
  }

  // ---------- Kids' zone: the remaining little rides ----------
  function kidsMore(scene){
    // 언더씨킹덤 (20): a bubbling shell ride
    {
      const root=node(scene,KX(8),0,-23.4),f2=builder(root,true)
      f2.tube(0x2a6f95,0,.1,0,2.2,.2,2.2,22);f2.tube(0xf4ecd2,0,1.2,0,.25,2.4,.25,8);f2.build()
      const arm=node(root,0,.2,0),a=builder(arm,true),cols=[0xf28fb3,0xf2c12e,0x46b37a,0x9b7ede]
      cols.forEach((c,k)=>{const t=k/4*tau,x=1.5*cos(t),z=1.5*sin(t);a.ball(c,x,.5,z,.55,0,.38,.55);a.box(0xffffff,x,.9,z,.3,.05,.3)})
      a.build();motion.push(t=>{arm.rotation.y=t*.7})
    }
    // 유레카 (21): a spinning teacup pad
    {
      const root=node(scene,KX(9),0,-23.4),f2=builder(root,true)
      f2.tube(0x7b4fa6,0,.1,0,2.4,.2,2.4,24);f2.tube(0xf2c12e,0,.6,0,.3,1.2,.3,8);f2.ball(0xe94a40,0,1.35,0,.4,1);f2.build()
      const cups=[0x3b8fe0,0xe94a40,0x46b37a].map((c,k)=>{const t=k/3*tau,g=node(root,1.4*cos(t),.4,1.4*sin(t)),b=builder(g,true);b.tube(c,0,.1,0,.6,.5,.45,14);b.ball(0xffffff,0,.5,0,.3,0,.12,.3);guest(b,k+5,0,.45,0,.45);b.build();return g})
      motion.push(t=>cups.forEach((g,k)=>{g.rotation.y=-t*1.6+k}))
    }
    // 매직붕붕카 (23): bobbing little cars on a circular track
    {
      const root=node(scene,KX(11),0,-23.4),a=builder(root,true)
      a.tube(0x4a5568,0,.05,0,2.6,.1,2.6,24);a.tube(0xf2c12e,0,.12,0,1.9,.04,1.9,24);a.tube(0x4a5568,0,.15,0,1.8,.1,1.8,24);a.build()
      const cars=[0xf28fb3,0x3b8fe0,0xf2c12e].map((c,k)=>{const g=node(root),b=builder(g,true);b.box(c,0,.3,0,.9,.3,.6);b.ball(c,.5,.32,0,.22,0,.2,.3);b.ball(0xe2b08f,0,.7,0,.14);b.ball(0xfff6cc,.55,.34,0,.07,1);b.build();return g})
      motion.push(t=>cars.forEach((g,k)=>{const u=t*.8+k*2.1;g.position.set(2.1*cos(u),.05*abs(sin(t*4+k)),2.1*sin(u));g.rotation.y=-(u+PI/2)}))
    }
    // 드래곤 와일드슈팅 (16): a dragon head and cannon targets
    {
      const root=node(scene,KX(4),0,-23.4),f2=builder(root,true)
      f2.box(0x2f6e4f,0,.4,0,5,.8,2.6);f2.ball(0x3f9c6b,-1.2,1.6,0,1.1,0,.9,.9);f2.box(0x3f9c6b,.6,1.7,0,1.6,.8,.8);f2.ball(0xffd27a,1.4,1.7,.4,.14,1);f2.ball(0xe94a40,1.7,1.45,0,.3,1)
      for(let k=0;k<4;k++)f2.beam(0xc9a347,[-2.2+k*.9,2.3,0],[-1.9+k*.9,2.9,0],.25,.2)
      f2.tube(0x4a5568,1.8,.95,1.1,.22,.5,.16,8);f2.tube(0x4a5568,1.8,.95,-1.1,.22,.5,.16,8)
      f2.build()
    }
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
    const f=builder(scene,true),z0=-29.4
    // a pastel play-yard floor under the whole cluster, and bunting strung between the booths
    for(let i=0;i<19;i++)for(let j=0;j<4;j++)f.box((i+j)%2?0xf9e3ec:0xe3f1fb,28.5+i*3,.025,-31+j*3,3,.02,3)
    KIDS.forEach(([n,name,col],k)=>{
      const x=KX(k),z=z0+(k%2)*1.9,tall=k%3===0?1.7:1,H=3.8*tall
      f.box(col,x,H/2,z,4,H,1.6);f.box(0xfff3d6,x,H+.15,z+.2,4.4,.3,2.1);f.box(pick([0xf2c12e,0xe94a40,0x3b8fe0],k),x,H+.6,z+.2,3,.5,1.5)
      if(k%3===0){f.tube(pick([0xe94a40,0x3b8fe0,0x9b59b6,0xf2a541],k),x,H+2.0,z+.2,1.9,2.2,.12,12);f.ball(0xf2c12e,x,H+3.3,z+.2,.18,1)}
      else if(k%3===1)f.ball(pick([0xf28fb3,0x7bd0e8,0xf2c12e],k),x,H+1.1,z+.2,1.5,.9,1.0)
      f.box(0xfff0cf,x,1.4,z+.82,2.2,1.8,.06,0,1)
      for(const s of [-1.6,1.6])f.ball(0xfff1b8,x+s,3.7,z+1.0,.12,1)
      sign(scene,name,`1F · ${n}번`,3.5,x,3.0,z+.86,0,'#'+col.toString(16).padStart(6,'0'))
      if(k){const px=KX(k-1),pz=z0+((k-1)%2)*1.9,ph=3.8*((k-1)%3===0?1.7:1);const y1=ph+.5,y2=H+.5
        f.beam(0xffffff,[px+1,y1,pz+1],[x-1,y2,z+1],.03,.03)
        for(let q=1;q<5;q++){const u=q/5;f.ball(pick([0xe94a40,0xf2c12e,0x3b8fe0,0x46b37a],k+q),px+1+(x-px-2)*u,y1+(y2-y1)*u-.32*Math.sin(u*PI)-.25,pz+1+(z-pz)*u,.2,0,.28,.06)}}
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
      rotiTrain(scene);armillary(scene);piazza(scene);circuit(scene);stands(scene);fluming(scene);galleon(scene);saloon(scene);kidsMore(scene);gardenStage(scene);gatePlaza(scene);battleground(scene,101,-18);flyventure(scene,101,18)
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
