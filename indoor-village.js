// The storybook village of Lotte World Adventure: pastel half-timbered shop
// fronts on every floor, a roofline of gables, turrets and stepped gables above
// 4F that shows against the glass vault, orange outline bulbs along their edges,
// and the rink's centrepiece (a white globe on a fountain, a hanging tassel,
// street trees and a footbridge). Shapes only; no photograph is embedded.
// Frame: x along the hall (east +x), z across it.
import * as T from './assets/three.module.min.js'

const {PI,sin,cos,abs,sqrt,atan2}=Math,tau=2*PI

export function createVillage(ir,{course,L,R,FLOOR,EDGE,WELL,vaultY}){
  const {builder}=ir
  const GLOW=0xffb347,TIMBER=0x6b4a34
  const wallCols=[0xfde7c8,0xfad0d9,0xcfe8f5,0xe3f2cb,0xfff0a8,0xe6d8f5]
  const roofCols=[0xe8826d,0x6fa8d6,0x9b7fd1,0x58b894,0xf0b84a,0xd9677d]
  const shutters=[0x3f9c6b,0x2e86ab,0xc8553d,0x7b4b94,0xe56b9f]
  const prism=(()=>{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);s.closePath()
    const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g})()
  const sphere=new T.SphereGeometry(1,24,16)

  function build(scene){
    const f=builder(scene,true)
    const line=(a,b,w=.085)=>f.beam(GLOW,a,b,w,w,1)
    const at=[0,0,0]
    const wall=course(L,R-.55)

    // ---------- fronts of the shops on every floor ----------
    for(let fl=0;fl<4;fl++){
      const y=FLOOR[fl],h=fl?4.4:5.3,ped=[.65,.9,.9,1.3][fl]
      for(let s=4,k=0;s<wall.total-4;s+=9.5,k++){
        wall.at(s,at)
        const [x,z,hd]=at
        if(fl===1&&abs(x+70)<9&&z<0)continue
        const P=(u,o)=>[x+cos(hd)*u+sin(hd)*o,z+sin(hd)*u-cos(hd)*o]
        const rot=-hd,sh=shutters[(k+fl)%shutters.length]
        for(const sg of [-1,1]){
          const [px,pz]=P(sg*4.4,.5);f.box(TIMBER,px,y+h/2,pz,.34,h,1.5,rot)
          const [sx,sz]=P(sg*3.4,.66);f.box(sh,sx,y+1.5,sz,.5,2.3,.08,rot)
        }
        const [wx,wz]=P(0,.64)
        f.box(TIMBER,wx,y+2.78,wz,6.4,.18,.2,rot);f.box(TIMBER,wx,y+.28,wz,6.4,.14,.2,rot)
        f.box(TIMBER,wx,y+1.5,wz,.1,2.4,.06,rot);f.box(TIMBER,wx,y+1.5,wz,6.2,.1,.06,rot)
        // a gable over the sign band, outlined in bulbs
        const [qx,qz]=P(0,.4)
        f.add(prism,roofCols[(k*2+fl)%roofCols.length],qx,y+h,qz,6.8,ped,.5,rot)
        const [ax,az]=P(-3.4,.7),[bx,bz]=P(3.4,.7),[cx,cz]=P(0,.7)
        line([ax,y+h,az],[cx,y+h+ped,cz],.06);line([cx,y+h+ped,cz],[bx,y+h,bz],.06)
      }
    }

    // ---------- the roofline above 4F ----------
    const y0=FLOOR[3]+4.4
    const CLOCK=new Set([6,34]),WIND=new Set([21,41])
    for(let s=4,k=0;s<wall.total-4;s+=9.5,k++){
      wall.at(s,at)
      const [x,z,hd]=at
      const P=(u,o)=>[x+cos(hd)*u+sin(hd)*o,z+sin(hd)*u-cos(hd)*o]
      const rot=-hd,wc=wallCols[k%wallCols.length],rc=roofCols[(k*5+1)%roofCols.length]
      const kind=CLOCK.has(k)?4:WIND.has(k)?5:k%4
      if(kind===0){                                   // jettied house, gable facing the hall
        const [bx,bz]=P(0,.65)
        f.box(wc,bx,y0+1.1,bz,6.4,2.2,2.4,rot)
        for(const sg of [-1,1]){
          const [px,pz]=P(sg*3.1,1.85);f.box(TIMBER,px,y0+1.1,pz,.25,2.2,.25,rot)
          const [cx,cz]=P(sg*2.6,.9);f.box(TIMBER,cx,y0-.25,cz,.35,.5,1.9,rot)
        }
        const [wx,wz]=P(0,1.9)
        f.box(0xfff0cf,wx,y0+1.2,wz,2.4,1.2,.06,rot,1)
        f.box(TIMBER,wx,y0+1.2,wz,.1,1.2,.06,rot);f.box(TIMBER,wx,y0+1.2,wz,2.4,.1,.06,rot)
        f.add(prism,rc,bx,y0+2.2,bz,7.4,2.4,2.8,rot)
        const [ax,az]=P(-3.7,2.05),[cx,cz]=P(0,2.05),[ex,ez]=P(3.7,2.05)
        line([ax,y0+2.2,az],[cx,y0+4.6,cz]);line([cx,y0+4.6,cz],[ex,y0+2.2,ez]);line([ax,y0+2.2,az],[ex,y0+2.2,ez])
      }else if(kind===1){                             // round turret with a cone cap
        const [tx,tz]=P(0,1)
        f.tube(wc,tx,y0+1.1,tz,1.55,2.2,1.55,16)
        f.tube(rc,tx,y0+2.2+1.3,tz,1.95,2.6,.04,16)
        f.ball(GLOW,tx,y0+5.05,tz,.17,1)
        for(let a=0;a<14;a++)f.ball(GLOW,tx+1.6*cos(a/14*tau),y0+2.25,tz+1.6*sin(a/14*tau),.09,1)
        for(let a=0;a<6;a++){
          const an=a/6*tau,rx=tx+1.9*cos(an),rz=tz+1.9*sin(an)
          line([rx,y0+2.25,rz],[tx,y0+4.95,tz],.05)
        }
        for(const a of [-.55,0,.55]){
          const dx=sin(hd)*cos(a)+cos(hd)*sin(a),dz=-cos(hd)*cos(a)+sin(hd)*sin(a)
          f.box(0xfff0cf,tx+1.56*dx,y0+1.1,tz+1.56*dz,.5,1,.06,atan2(-dx,-dz),1)
        }
      }else if(kind===2){                             // stepped gable
        const steps=[7.4,5.6,3.8,2],[bx,bz]=P(0,.3)
        steps.forEach((w,i)=>{
          f.box(wc,bx,y0+.475+i*.95,bz,w,.95,.7,rot)
          const [ax,az]=P(-w/2,.66),[ex,ez]=P(w/2,.66)
          line([ax,y0+.95*(i+1),az],[ex,y0+.95*(i+1),ez],.07)
        })
        f.tube(rc,bx,y0+4.3,bz,.4,1,.03,10);f.ball(GLOW,bx,y0+4.85,bz,.14,1)
        const [wx,wz]=P(0,.7)
        f.box(0xfff0cf,wx,y0+1.4,wz,1.3,1.5,.06,rot,1);f.box(TIMBER,wx,y0+1.4,wz,.08,1.5,.06,rot)
      }else if(kind===4){                             // clock tower
        const [tx,tz]=P(0,1.1)
        f.box(wc,tx,y0+1.8,tz,2.6,3.6,2.6,rot)
        for(const sg of [-1,1]){const [cx,cz]=P(sg*1.3,1.1);f.box(TIMBER,cx,y0+1.8,cz,.3,3.6,.3,rot)}
        const [fx,fz]=P(0,1.1+1.33),[l1x,l1z]=P(-1.33,1.1),[r1x,r1z]=P(1.33,1.1)
        f.box(0xfff6dc,fx,y0+2.5,fz,1.5,1.5,.06,rot,1);f.box(0xfff6dc,l1x,y0+2.5,l1z,.06,1.5,1.5,rot,1);f.box(0xfff6dc,r1x,y0+2.5,r1z,.06,1.5,1.5,rot,1)
        f.box(TIMBER,fx,y0+2.6,fz+0,.08,.55,.08,rot);f.box(TIMBER,fx,y0+2.5,fz,.45,.08,.08,rot)
        f.add(prism,rc,tx,y0+3.6,tz,2.9,1.7,2.9,rot);f.add(prism,rc,tx,y0+3.6,tz,2.9,1.7,2.9,rot+PI/2)
        f.ball(GLOW,tx,y0+5.4,tz,.14,1)
        const [b1x,b1z]=P(-1.45,2.4),[b2x,b2z]=P(1.45,2.4);line([b1x,y0+3.6,b1z],[b2x,y0+3.6,b2z],.07)
      }else if(kind===5){                             // windmill
        const [tx,tz]=P(0,1.2)
        f.tube(wc,tx,y0+1.3,tz,1.7,2.6,1.1,14)
        f.tube(rc,tx,y0+3.1,tz,1.35,1.2,.05,14)
        const hub=y0+2.9,[hx,hz]=P(0,2.3)
        f.ball(0xf0e2c8,hx,hub,hz,.28)
        for(let a=0;a<4;a++){
          const an=.45+a*PI/2,[ex,ez]=P(1.65*cos(an),2.3)
          f.beam(0xf3ecd9,[hx,hub,hz],[ex,hub+1.65*sin(an),ez],.34,.06)
          line([hx,hub,hz],[ex,hub+1.65*sin(an),ez],.05)
        }
        for(let a=0;a<12;a++)f.ball(GLOW,tx+1.36*cos(a/12*tau),y0+2.65,tz+1.36*sin(a/12*tau),.08,1)
      }else{                                          // long roof with a dormer and chimney
        const [bx,bz]=P(0,.9)
        f.box(wc,bx,y0+.8,bz,8,1.6,1.8,rot)
        f.add(prism,rc,bx,y0+1.6,bz,2.8,1.9,8.6,rot+PI/2)
        const [dx,dz]=P(-1.8,1.7)
        f.box(wc,dx,y0+2.4,dz,1.4,1,.8,rot);f.add(prism,rc,dx,y0+2.9,dz,1.7,.7,1.2,rot)
        const [cx,cz]=P(2.4,.8);f.box(0xb8654a,cx,y0+3,cz,.7,1.4,.7,rot)
        const [e1x,e1z]=P(-4.3,.9-1.4),[e2x,e2z]=P(4.3,.9-1.4),[e3x,e3z]=P(-4.3,.9+1.4),[e4x,e4z]=P(4.3,.9+1.4)
        line([e1x,y0+1.6,e1z],[e2x,y0+1.6,e2z]);line([e3x,y0+1.6,e3z],[e4x,y0+1.6,e4z])
        const [r1x,r1z]=P(-4.3,.9),[r2x,r2z]=P(4.3,.9);line([r1x,y0+3.5,r1z],[r2x,y0+3.5,r2z])
      }
    }

    // ---------- the rink: a globe on a fountain, street trees, a footbridge ----------
    const gx=27.5
    f.tube(0xefe8dc,gx,-3.8,0,2.2,14.4,1.9,24)
    f.tube(0xe8dccb,gx,3.85,0,5.2,.9,4.6,36);f.tube(0x7fd0f0,gx,4.35,0,4.7,.12,4.7,36,.25)
    for(let a=0;a<36;a++)f.ball(GLOW,gx+5.25*cos(a/36*tau),4.1,5.25*sin(a/36*tau),.1,1)
    f.add(sphere,0xf2f6ff,gx,7.6,0,3.3,3.3,3.3,0,.3)
    for(const yy of [-1.4,0,1.4]){const rr=sqrt(3.3*3.3-yy*yy)+.05;for(let a=0;a<24;a++)f.ball(GLOW,gx+rr*cos(a/24*tau),7.6+yy,rr*sin(a/24*tau),.09,1)}
    f.beam(0x8d96a0,[gx,vaultY(gx,0),0],[gx,36.5,0],.06)
    for(let i=0;i<7;i++){const r=1.5-.17*i;f.tube([0xd23a2e,0xffffff,0x2f9a5a][i%3],gx,36-i*1.05,0,r,1.05,r-.17,14,.45)}
    f.add(sphere,0xf2c12e,gx,28.4,0,.9,.9,.9,0,.8)

    const greens=[0x3f9c4f,0x56b062,0x2f7d44]
    const tree=(tx,tz,k)=>{
      f.box(0xc8a98a,tx,.2,tz,.9,.4,.9);f.tube(0x6a4a2c,tx,.9,tz,.12,1.1,.09,7)
      f.ball(greens[k%3],tx,2,tz,.85,0,.9,.85);f.ball(greens[(k+1)%3],tx+.35,1.75,tz+.15,.6,0,.6,.6);f.ball(greens[(k+2)%3],tx-.3,2.3,tz-.15,.55,0,.55,.55)
      for(let a=0;a<7;a++)f.ball(a%2?0xfff1c4:GLOW,tx+.95*cos(a*2.4)*(.4+.6*((a*.37)%1)),1.7+.6*((a*.61)%1),tz+.95*sin(a*2.4)*(.4+.6*((a*.37)%1)),.06,1)
    }
    let tk=0
    for(let x=-31.5;x<=31.5;x+=9)for(const sz of [-1,1])if(abs(x)>6||sz<0)tree(x,sz*(WELL.z+.9),tk++)
    for(const sx of [-1,1])for(let z=-9;z<=9;z+=9)tree(sx*(WELL.x+.9),z,tk++)

    const bx=-7.5,by=-3.9
    f.box(0xcdbfa8,bx,by,0,3,.3,2*WELL.z-3)
    for(const sg of [-1,1]){
      const rx=bx+sg*1.5
      f.beam(0xc9a347,[rx,by+1.15,-WELL.z+1.5],[rx,by+1.15,WELL.z-1.5],.08)
      f.beam(0x3a3f4a,[rx,by+.15,-WELL.z+1.5],[rx,by+.15,WELL.z-1.5],.12)
      for(let z=-WELL.z+1.5;z<WELL.z-1.4;z+=2.5){
        f.beam(0x3a3f4a,[rx,by+.15,z],[rx,by+1.15,z+1.25],.06);f.beam(0x3a3f4a,[rx,by+1.15,z+1.25],[rx,by+.15,z+2.5],.06)
        f.ball(GLOW,rx,by+1.22,z+1.25,.1,1)
      }
    }
    // ---------- red and white bands on the gallery edges ----------
    const ed=[0,0,0]
    for(let fl=1;fl<4;fl++){
      const c=course(L,EDGE[fl])
      for(let s=0,k=0;s<c.total-3;s+=3,k++){
        c.at(s+1.5,ed)
        const [x,z,hd]=ed,nx=sin(hd)*.19,nz=-cos(hd)*.19
        f.box(k%2?0xf4efe6:0xc8372f,x+nx,FLOOR[fl]-.5,z+nz,3,.8,.06,-hd)
      }
    }
    // ---------- balloon lamps hanging over the rink ----------
    const lampCols=[0xff6b6b,0xffd166,0x6bcb77,0x4d96ff,0xc77dff]
    for(let i=0,x=-33;x<22;x+=7.5,i++)for(const sz of [-1,1]){
      const z=sz*(3.5+(i%2)*2),y=33.5+((i*3)%4)
      f.beam(0x8d96a0,[x,y+1.1,z],[x,vaultY(x,z),z],.03)
      f.ball(lampCols[(i+(sz>0?2:0))%5],x,y,z,.85,.7,1.05,.85)
    }
    f.build()
  }
  return {build}
}
