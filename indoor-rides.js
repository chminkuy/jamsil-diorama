// Indoor rides built with the same batched, vertex-coloured kit as the outdoor
// Magic Island rides (ride-kit.js): each moving part is one merged mesh, and the
// lamps (bulb = 1) glow warmly under the vault.
import {createKit} from './ride-kit.js?v=r97'

const {PI,sin,cos}=Math,tau=PI*2
const SKIN=[0xe2b08f,0xc98c64,0xf0c8a4,0x9a6a48],SHIRT=[0xd84a4a,0xf0c445,0x3d7fd1,0x4caf7a,0xf28fb3,0xffffff,0x6a5acd,0xff8a3d]

export function createIndoorRides(T){
  const night={value:.85}
  const {node,builder,cube,gem}=createKit(T,night)
  const pick=(a,k)=>a[Math.abs(k)%a.length]

  // A seated or standing guest, drawn into builder `h` at world-ish (x,y,z), y = hip height.
  function guest(h,k,x,y,z,sz=1,arms=false){
    h.box(pick(SHIRT,k*3+1),x,y+.3*sz,z,.3*sz,.46*sz,.26*sz)
    h.ball(pick(SKIN,k),x,y+.72*sz,z,.15*sz)
    h.box(k%3?0x3a2a22:0x16120f,x,y+.8*sz,z-.02*sz,.3*sz,.1*sz,.3*sz)
    if(arms)for(const s of [-1,1])h.beam(pick(SHIRT,k*3+1),[x,y+.45*sz,z+s*.15*sz],[x+.05*sz,y+.95*sz,z+s*.28*sz],.07*sz)
  }

  // A finer guest: hair or cap, shirt with sleeves, trousers, shoes and sometimes a backpack. Raised arms for ride seats.
  const HAIR=[0x2a1d14,0x5a3a22,0x1c1c1c,0xc9a24a,0x7a3b22,0x8a8a8a],PANTS=[0x2b3a55,0x3a3f48,0x6b5a3c,0x2f5f7a,0x4a3b5e],SHOE=[0xf2f2f2,0x2b2b2b,0xc8453a]
  function bodyParts(h,k,x,y,z,sz,seated,noLimbs){
    const s=sz,sk=pick(SKIN,k),sh=pick(SHIRT,k*3+1),pa=pick(PANTS,k+2),hair=pick(HAIR,k*5+1),leg=seated?.0:.34*s
    if(seated){h.box(pa,x+.12*s,y+.08*s,z-.09*s,.32*s,.12*s,.11*s);h.box(pa,x+.12*s,y+.08*s,z+.09*s,.32*s,.12*s,.11*s);h.box(pa,x+.3*s,y-.1*s,z-.09*s,.11*s,.3*s,.11*s);h.box(pa,x+.3*s,y-.1*s,z+.09*s,.11*s,.3*s,.11*s)}
    else if(!noLimbs)for(const d of [-1,1]){h.box(pa,x,y+.17*s,z+d*.09*s,.11*s,.34*s,.11*s);h.box(pick(SHOE,k+d),x+.03*s,y+.03*s,z+d*.09*s,.17*s,.07*s,.12*s)}
    const ty=y+leg+(seated?.1*s:0)
    h.box(sh,x,ty+.23*s,z,.28*s,.46*s,.3*s)
    h.box(0xffffff,x,ty+.47*s,z,.2*s,.04*s,.18*s)
    h.ball(sk,x,ty+.6*s,z,.075*s)
    h.ball(sk,x,ty+.74*s,z,.14*s)
    h.ball(hair,x-.035*s,ty+.78*s,z,.14*s)
    if(k%4===1)h.box(hair,x-.14*s,ty+.66*s,z,.07*s,.2*s,.08*s)
    if(k%5===2){h.box(pick(SHIRT,k+4),x,ty+.88*s,z,.28*s,.07*s,.28*s);h.box(pick(SHIRT,k+4),x+.18*s,ty+.86*s,z,.14*s,.04*s,.2*s)}
    if(k%3===0)h.box(pick(SHIRT,k+5),x-.18*s,ty+.28*s,z,.1*s,.3*s,.22*s)
    return ty
  }
  function rider(h,k,x,y,z,sz=1){
    const ty=bodyParts(h,k,x,y,z,sz,true),sh=pick(SHIRT,k*3+1),sk=pick(SKIN,k)
    for(const d of [-1,1]){const up=(k+d)%2?1:.4;h.beam(sh,[x,ty+.42*sz,z+d*.17*sz],[x+.05*sz,ty+(.62+.34*up)*sz,z+d*(.26+.1*up)*sz],.08*sz);h.ball(sk,x+.05*sz,ty+(.66+.34*up)*sz,z+d*(.26+.1*up)*sz,.06*sz)}
  }
  // An animatable walker: legs and arms are their own nodes, so they swing while the guest moves.
  function walker(scene,k){
    const g=node(scene),b=builder(g,true);bodyParts(b,k,0,0,0,1,false,true);b.build()
    const pa=pick(PANTS,k+2),sh=pick(SHIRT,k*3+1),sk=pick(SKIN,k),limbs={legs:[],arms:[]}
    for(const d of [-1,1]){
      const l=node(g,0,.34,d*.09),lb=builder(l,true);lb.box(pa,0,-.17,0,.11,.34,.11);lb.box(pick(SHOE,k+d),.03,-.31,0,.17,.07,.12);lb.build();limbs.legs.push(l)
      const a=node(g,0,.76,d*.19),ab=builder(a,true);ab.box(sh,0,-.13,0,.08,.26,.08);ab.ball(sk,0,-.29,0,.05);ab.build();limbs.arms.push(a)
    }
    // phase: walking cycle; amp 0 = standing (a slight breathing sway)
    g.pose=(ph,amp,t=0)=>{
      const sw=Math.sin(ph)*.7*amp
      limbs.legs[0].rotation.z=sw;limbs.legs[1].rotation.z=-sw
      limbs.arms[0].rotation.z=-sw*.8+(amp?0:.03*Math.sin(t*1.7+k));limbs.arms[1].rotation.z=sw*.8
      g.children[0].position.y=amp?.03*Math.abs(Math.sin(ph)):.008*Math.sin(t*1.7+k)
    }
    return g
  }

  // ---------- Carousel (13) ----------
  // After the photographs of the Adventure carousel: white horses with gold bridles,
  // gold poles, a blue-and-cream starred canopy under a gold rococo cornice with oval
  // mirrors, a blue onion spire, and a white wrought-iron fence with brass medallions.
  const GOLD=0xd9a931,GOLD2=0xf0cd62,BLUE=0x2f6fc4,CREAM=0xf6ecd2
  // One smooth fibreglass horse, as in the photographs: every part is a rounded ellipsoid
  // that overlaps its neighbours, so there are no boxy edges or sticking-out blocks.
  const SPH=new T.SphereGeometry(1,12,8),qa=new T.Quaternion(),qb=new T.Quaternion(),UP=new T.Vector3(0,1,0),ZA=new T.Vector3(0,0,1)
  const COATS=[0xfdfcf8,0xf6efe0,0xfbe6ea,0xe6f1fa,0xf7ecc8,0xe9e6df]
  const BLANKET=[0xe8552a,0x1f4aa0,0xd23a2e,0x1f8f7a,0x7a3fa0,0xe89a22]
  const MANES=[0xe9c46a,0xf2e9d0,0xf08aa8,0x6fb0e0,0xd9a931,0xffffff]
  function horse(h,px,py,pz,th,coat,saddle,sz,k){
    const c=cos(th),s=sin(th)
    const P=(dx,dy,dz)=>[px+(dx*c+dz*s)*sz,py+dy*sz,pz+(-dx*s+dz*c)*sz]
    // E: ellipsoid centred at local (dx,dy,dz) with semi-axes rx,ry,rz; its long axis tilted by `tilt` in the side view
    const E=(dx,dy,dz,rx,ry,rz,col,tilt=0,l=0)=>{
      const p=P(dx,dy,dz);qa.setFromAxisAngle(UP,th);qb.setFromAxisAngle(ZA,tilt)
      h.add(SPH,col,p[0],p[1],p[2],rx*sz,ry*sz,rz*sz,qa.clone().multiply(qb),l)
    }
    // S: a tapered limb between two side-view points
    const S=(x1,y1,x2,y2,dz,r,col)=>{
      const L=Math.hypot(x2-x1,y2-y1);E((x1+x2)/2,(y1+y2)/2,dz,L/2+r*1.15,r,r,col,Math.atan2(y2-y1,x2-x1))
    }
    const mane=MANES[(k*5+(k>>2))%6],blanket=BLANKET[(k*3+(k>>1))%6],trim=k%5===2?0xd23a2e:GOLD
    // body: deep chest, slim waist, rounded croup
    E(0,.02,0,.6,.31,.27,coat);E(.4,.1,0,.34,.38,.28,coat);E(-.46,.08,0,.34,.34,.28,coat)
    // arched neck, thick at the shoulder and fine under the head
    E(.6,.4,0,.3,.21,.21,coat,.75);E(.8,.56,0,.27,.17,.17,coat,.9);E(.95,.7,0,.2,.14,.14,coat,1.0)
    // head: broad brow, cheek, long tapering muzzle, flared nostril and a dark eye
    E(1.08,.84,0,.2,.15,.14,coat,-.35);E(1.27,.72,0,.25,.1,.1,coat,-.75);E(1.41,.6,0,.12,.082,.08,0xf1e2d2,-.75)
    E(1.46,.57,.06,.02,.025,.02,0x7a4a42);E(1.46,.57,-.06,.02,.025,.02,0x7a4a42)
    for(const z of [-.1,.1]){E(1.2,.83,z*1.1,.045,.045,.022,0x241610);E(1.0,1.0,z*.8,.03,.1,.03,coat,.15);E(1.01,.99,z*.8,.014,.06,.014,0xf3b9a8,.15)}
    // mane: layered locks down the crest, spilling to both sides, and a forelock
    for(let i=0;i<7;i++){const t=i/6,x=.52+t*.46,y=.5+t*.4
      for(const z of [-.09,.09])E(x-.11,y-.03,z,.1,.11,.045,mane,.6+t*.3)
      E(x-.08,y+.04,0,.09,.1,.05,mane,.6)}
    E(1.12,.98,0,.07,.09,.05,mane,.6)
    // tail: a full plume swept back in an arc
    E(-.78,.14,0,.17,.085,.085,mane,.45);E(-.95,-.04,0,.17,.08,.08,mane,.9);E(-1.03,-.27,0,.17,.075,.075,mane,1.3);E(-1.04,-.5,0,.16,.065,.065,mane,1.45);E(-1.0,-.7,0,.09,.05,.05,mane,1.2)
    // legs: slender, bent at knee and fetlock, with dark hooves; the near fore is lifted
    const hoof=0x4a2f1c,leg=(x0,y0,x1,y1,x2,y2,z,r)=>{S(x0,y0,x1,y1,z,r,coat);S(x1,y1,x2,y2,z,r*.62,coat);E(x2-.01,y2-.05,z,.06,.045,.06,hoof)}
    for(const z of [-.15,.15])leg(-.44,-.05,-.55,-.42,-.42,-.8,z,.115)
    leg(.42,-.05,.5,-.4,.45,-.82,-.15,.105)
    leg(.42,-.05,.78,-.2,.7,-.58,.15,.105)
    // saddle blanket with gold edge, saddle, pommel and the blue chest strap
    E(0,.25,0,.36,.09,.22,trim);E(0,.27,0,.34,.085,.21,blanket);E(-.1,.35,0,.2,.05,.16,0xa8552a);E(.22,.37,0,.07,.08,.08,GOLD2)
    E(.43,.08,0,.06,.3,.29,0x1f4aa0)
    // bridle: gold nose band and brow band, red rosettes, thin reins
    E(1.2,.71,0,.045,.11,.1,GOLD);E(1.04,.9,0,.03,.1,.12,GOLD2)
    for(const z of [-.12,.12])E(1.04,.88,z,.05,.05,.03,0xe0452f)
    h.beam(0xd13a2a,P(1.14,.78,.11),P(.62,.68,.1),.022*sz);h.beam(0xd13a2a,P(1.14,.78,-.11),P(.62,.68,-.1),.022*sz)
  }
  function carousel(scene,x,z){
    const root=node(scene,x,0,z),fixed=builder(root,true)
    // plinth and a white wrought-iron fence with a gold rail, scrolls and brass medallions
    fixed.tube(0x7a5a38,0,.1,0,9.9,.2,9.9,48);fixed.tube(0xb89560,0,.28,0,9.4,.16,9.4,48)
    // fence: rails and posts all round, with a gap at angle 0 for the gate
    const GAP=.14
    for(let k=0;k<96;k++){
      const a=k/96*tau,a2=(k+1)/96*tau,X=9.95*cos(a),Z=9.95*sin(a),X2=9.95*cos(a2),Z2=9.95*sin(a2)
      if(a<GAP||a2>tau-GAP)continue
      for(const [col,y,w] of [[GOLD,1.12,.05],[0xf7f4ee,.32,.04],[0xf7f4ee,.9,.025]])fixed.beam(col,[X,y,Z],[X2,y,Z2],w)
      fixed.tube(0xf7f4ee,X,.7,Z,.022,.78,.022,4)
      if(k%2===0)fixed.ball(0xf7f4ee,X,.62,Z,.055,0,.09,.055)        // scroll
      if(k%6===0)fixed.tube(GOLD,X,1.06,Z,.07,.2,.04,6)
    }
    for(const sg of [-1,1]){const a=sg*.2,X=9.95*cos(a),Z=9.95*sin(a);fixed.tube(GOLD,X,.7,Z,.1,1.4,.09,10);fixed.ball(GOLD2,X,1.46,Z,.14,1)}
    // circular queue lane outside the fence: brass stanchions and red velvet rope, winding round from the gate
    for(const R of [10.75,12.65]){
      let prev=null
      for(let a=.16;a<=2.95;a+=.12){
        const X=R*cos(a),Z=R*sin(a)
        fixed.tube(GOLD,X,.45,Z,.045,.9,.05,8);fixed.tube(0x6b4a2a,X,.03,Z,.13,.06,.13,10);fixed.ball(GOLD2,X,.93,Z,.07,0)
        if(prev)fixed.beam(0xb3222f,[prev[0],.82,prev[1]],[X,.78,Z],.035)
        prev=[X,Z]
      }
    }
    for(let k=0;k<12;k++){const a=(k+.5)/12*tau;fixed.tube(GOLD2,10.0*cos(a),.64,10.0*sin(a),.17,.04,.17,16)}
    for(let k=0;k<5;k++)fixed.tube(0xd7c19a,10.3,.07+k*.05,0,.1,.14+k*.06,.1,4)
    fixed.build()
    const spin=node(root,0,.36,0),s=builder(spin,true)
    // wooden floor with plank rings, red rim and bulbs
    s.tube(0xc98a4a,0,.05,0,8.7,.2,8.7,48);for(const r of [3,4.5,6,7.4])s.hoop(0xa8692f,r,.17,.025,0,64)
    s.hoop(0x9b2f3f,8.7,.2,.14,0,64);s.hoop(GOLD,8.45,.26,.05,0,64)
    for(let k=0;k<64;k++){const a=k/64*tau;s.ball(0xfff1b8,8.55*cos(a),.3,8.55*sin(a),.08,1)}
    // centre drum: cream panels, each with a gold-framed oval mirror ringed by warm bulbs, as in the photographs
    const DR=2.1
    s.tube(0xf3e2b8,0,3.3,0,DR,6.2,DR,36)
    for(const y of [1.2,5.4,6.3])s.hoop(GOLD,DR+.05,y,y===6.3?.07:.08,0,36)
    for(let k=0;k<12;k++){const a=k/12*tau,yaw=-a+PI/2,ca=cos(a),sa=sin(a),tx=sa,tz=-ca
      const at=(o,y,m=0)=>[(DR+o)*ca+tx*m,y,(DR+o)*sa+tz*m]
      s.box(GOLD,...at(.015,3.3),1.06,4.4,.04,yaw);s.box(0xfbf3dc,...at(.03,3.3),.98,4.3,.04,yaw)
      s.add(SPH,GOLD,...at(.05,3.3),.49,1.02,.03,yaw)                         // gilded oval frame
      s.add(SPH,0xcfe6ef,...at(.075,3.3),.42,.94,.03,yaw,.5)                    // the mirror
      s.add(SPH,0xeaf6fa,...at(.095,3.5),.14,.5,.02,yaw,.8)                     // a soft streak of light on the glass
      for(let j=0;j<20;j++){const q=j/20*tau,p=at(.1,3.3+1.08*sin(q),.55*cos(q));s.ball(0xfff1b8,p[0],p[1],p[2],.06,1)}
      for(const sgn of [-1,1]){const p=at(.06,5.55,.3*sgn);s.ball(GOLD,p[0],p[1],p[2],.1,0,.1,.04)}
      s.tube(GOLD,(DR+.06)*cos(a+PI/12),3.3,(DR+.06)*sin(a+PI/12),.06,4.6,.06,6)}
    // all the poles are gold, as in the photographs: a wrapped band at mid-height
    // canopy: radial stripes of blue and cream, two sags per stripe, gold piping
    const N=24,y0=7.6,rr=9.2,top=12.4
    // a domed canopy: the height follows a rounded profile, so the roof bulges like the one in the photographs
    const prof=r=>y0+(top-y0)*Math.pow(Math.max(0,1-(r/rr)**2),.62)
    const rings=[rr,8.9,8.5,8,7.4,6.7,5.9,5,4.1,3.2,2.3,1.5]
    const qy=new T.Quaternion(),qz=new T.Quaternion(),zAx=new T.Vector3(0,0,1),yAx=new T.Vector3(0,1,0)
    function panel(col,a,r0,yA,r1,yB,wid,light=.5){
      const dr=r1-r0,dy=yB-yA,len=Math.hypot(dr,dy),th=Math.atan2(dy,dr),rc=(r0+r1)/2
      qz.setFromAxisAngle(zAx,th);qy.setFromAxisAngle(yAx,-a).multiply(qz)
      s.add(cube,col,rc*cos(a),(yA+yB)/2,rc*sin(a),len+.08,.07,wid,qy.clone(),light)
    }
    for(let k=0;k<N;k++){
      const a=(k+.5)/N*tau,col=k%2?CREAM:BLUE,lin=k%2?0xffffff:0xffe9b0   // glowing gilded lining under the stripes
      for(let i=0;i<rings.length-1;i++){
        const ro=rings[i],ri=rings[i+1],w=tau*(ro+ri)/2/N*1.05
        panel(col,a,ri,prof(ri),ro,prof(ro),w);panel(lin,a,ri,prof(ri)-.14,ro-(i?0:.2),prof(ro)-.14,w,1.5)
      }
      if(k%2===0)for(const r of [3.2,5.9,7.4,8.5])s.ball(0xfff2b0,r*cos(a),prof(r)+.09,r*sin(a),.12,1,.03,.12)  // stars on the blue stripes
      const b=k/N*tau   // gold piping on every seam
      for(let i=0;i<rings.length-1;i++)s.beam(GOLD2,[rings[i]*cos(b),prof(rings[i])+.04,rings[i]*sin(b)],[rings[i+1]*cos(b),prof(rings[i+1])+.04,rings[i+1]*sin(b)],.07,.07)
    }
    // scalloped hem: a gold bead hanging at the rim of every stripe
    for(let k=0;k<N;k++){const a=(k+.5)/N*tau;s.add(SPH,k%2?CREAM:BLUE,(rr+.05)*cos(a),y0-.08,(rr+.05)*sin(a),.3,.2,.3,0)}
    // rococo cornice: alternating oval mirrors and lion medallions, scrolls and a bead chain
    s.hoop(0x1f8f6a,rr+.12,7.35,.17,0,96);s.hoop(GOLD,rr+.2,7.1,.1,0,96);s.hoop(GOLD,rr+.16,7.62,.08,0,96) // hollow rings: a solid tube would leave a brown disc under the canopy
    for(let k=0;k<12;k++){
      const a=k/12*tau,rx=rr+.3
      s.add(SPH,GOLD,rx*cos(a),7.35,rx*sin(a),1.25,.4,.06,-a+PI/2)
      s.add(SPH,0xdcecf2,(rx+.03)*cos(a),7.35,(rx+.03)*sin(a),1.05,.3,.07,-a+PI/2,1)   // oval mirror
      s.ball(GOLD2,(rx+.06)*cos(a+.55),7.35,(rx+.06)*sin(a+.55),.24,1,.26,.1)                          // gold lion boss
      for(const o of [-.2,.2]){const b=a+o;s.ball(GOLD,(rx+.05)*cos(b),7.08,(rx+.05)*sin(b),.18,0,.22,.1)}
    }
    for(let k=0;k<12;k++){const a=(k+.5)/12*tau;s.ball(GOLD,(rr+.35)*cos(a),7.4,(rr+.35)*sin(a),.3,0,.4,.14);s.ball(0xe0452f,(rr+.42)*cos(a),7.4,(rr+.42)*sin(a),.1,0,.14,.1)}
    for(let k=0;k<96;k++){const a=k/96*tau;s.ball(0xfff1b8,(rr+.06)*cos(a),6.98,(rr+.06)*sin(a),.09,1)}
    // finials at the canopy edge: gold balls on stems
    for(let k=0;k<12;k++){const a=k/12*tau;s.tube(GOLD,(rr-.1)*cos(a),y0+.35,(rr-.1)*sin(a),.04,.7,.04,5);s.ball(GOLD2,(rr-.1)*cos(a),y0+.75,(rr-.1)*sin(a),.14,1)}
    // spire: star band, blue onion dome, gold finial
    s.tube(0xd9a931,0,top+.1,0,1.5,.3,1.35,24);s.tube(0x1f3f8f,0,top+.45,0,1.4,.5,1.3,24)
    for(let k=0;k<10;k++){const a=k/10*tau;s.ball(0xfff2b0,1.36*cos(a),top+.45,1.36*sin(a),.1,1,.1,.04)}
    s.tube(GOLD2,0,top+.78,0,1.35,.14,1.2,24)
    s.ball(BLUE,0,top+1.9,0,1.0,0,1.5,1.0);s.ball(0x1f5fb0,0,top+2.9,0,.55,0,.9,.55);s.tube(GOLD,0,top+1.55,0,.8,.1,.8,18)
    s.tube(GOLD,0,top+3.7,0,.07,.9,.04,6);s.ball(GOLD2,0,top+4.2,0,.2,1)
    for(let k=0;k<8;k++){const a=k/8*tau;s.ball(GOLD,.95*cos(a),top+1.1,.95*sin(a),.12,1)}
    // inner rounding board: cream panels with gold mouldings and a gold-framed oval mirror ringed by bulbs, as in the photographs
    {const Rb=8.85
      s.hoop(GOLD,Rb,7.55,.1,0,96);s.hoop(GOLD,Rb,6.2,.1,0,96)
      for(let k=0;k<12;k++){
        const a=(k+.5)/12*tau,ca=cos(a),sa=sin(a),yaw=-a+PI/2,tx=-sa,tz=ca,w=tau*Rb/12
        const at=(o,y,m=0)=>[(Rb-o)*ca+tx*m,y,(Rb-o)*sa+tz*m]
        s.box(GOLD,...at(0,6.88),w*.96,1.4,.05,yaw);s.box(0xfbf3dc,...at(.03,6.88),w*.92,1.3,.05,yaw)
        for(const f of [1,-1]){
          s.box(GOLD,...at(.06*f,6.88),w*.84,1.1,.03,yaw);s.box(0xf6ead0,...at(.08*f,6.88),w*.8,1.04,.03,yaw)
          s.add(SPH,GOLD,...at(.1*f,6.88),1.0,.52,.03,yaw)
          s.add(SPH,0xcfe6ef,...at(.12*f,6.88),.9,.44,.03,yaw,.5)
          s.add(SPH,0xeaf6fa,...at(.14*f,6.98),.34,.1,.02,yaw,.8)
          for(let j=0;j<22;j++){const q=j/22*tau,p=at(.16*f,6.88+.5*sin(q),1.07*cos(q));s.ball(0xfff1b8,p[0],p[1],p[2],.07,1)}
          for(const sg of [-1,1]){const p=at(.1*f,6.88,w*.4*sg);s.ball(GOLD2,p[0],p[1],p[2],.16,0,.2,.06)}
        }
      }}
    // underside: warm lights in concentric rings
    for(const r of [2.6,5.2,7.2,8.5])for(let k=0;k<Math.round(r*4);k++){const a=k/Math.round(r*4)*tau;s.ball(0xfff1b8,r*cos(a),6.7,r*sin(a),.1,1)}
    for(let k=0;k<12;k++){const a=k/12*tau;s.beam(GOLD,[1.6*cos(a),prof(1.6)-.1,1.6*sin(a)],[8.6*cos(a),prof(8.6)-.1,8.6*sin(a)],.07)}
    // sunlit-looking ceiling under the canopy: unlit striped lining so the underside never goes brown
    {
      const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d')
      for(let k=0;k<N;k++){g.fillStyle=k%2?'#fbf1d6':'#e9c46a';g.fillRect(k*512/N,0,512/N+1,64)}
      g.fillStyle='rgba(120,70,20,.18)';g.fillRect(0,48,512,16)
      const tx=new T.CanvasTexture(cv);tx.wrapS=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace
      const pts=rings.map(r=>new T.Vector2(r===rr?rr-.18:r,prof(r)-.2))
      const lm=new T.Mesh(new T.LatheGeometry(pts,N*2),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide,color:0xd8c9a8}))
      spin.add(lm)
    }
    const bob=[node(spin,0,0,0),node(spin,0,0,0)],hb=[builder(bob[0],true),builder(bob[1],true)]
    const coats=[0xfdfcf8,0xfdfcf8,0xf5f0e6,0xfdfcf8,0xe9e6df],saddles=[0xe8552a,0x1f4aa0,0xd23a2e,0x2f6fc4]
    let n=0;const seats=[]
    for(const [r,cnt,y0,sz] of [[7.3,16,2.5,1.15],[5.5,12,2.3,1.05],[3.7,8,2.1,.95]])for(let k=0;k<cnt;k++){
      const a=(k+(r===5.5?.5:0))/cnt*tau,px=r*cos(a),pz=r*sin(a)
      s.tube(GOLD,px,3.35,pz,.06,6.2,.06,6);s.tube(0xa8742f,px,y0+1.2,pz,.085,.9,.085,6)  // brown leather wrap on the gold pole
      s.ball(GOLD2,px,6.5,pz,.1,1)
      seats.push({a,r,y0,sz,g:k%2})
      horse(hb[k%2],px,y0,pz,PI/2-a,COATS[(k*7+n+(k>>2))%6],0,sz,k+n)
    }
    s.build();hb[0].build();hb[1].build()
    return {root,spin,bob,seats}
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
    f.box(plank,-76,3.95,FZ,30,.4,3.6);f.box(plank,-76,4.55,FZ+1.7,30,.8,.22);f.box(plank,-74.75,4.55,FZ-1.7,27.5,.8,.22)
    f.box(0x4aa0cf,-76,4.25,FZ,29.6,.25,2.8,0,1)
    for(let x=-90;x<=-62;x+=2)for(const z of [-1.7,1.7])f.ball(0xfff1b8,x,5.1,FZ+z,.1,1)
    for(let k=0;k<2;k++){f.beam(plank,[-62,4,FZ+(k?1.6:-1.6)],[-54,.7,FZ+(k?1.6:-1.6)],.28,.3)}
    f.beam(0x4aa0cf,[-62,4.25,FZ],[-54.5,1.0,FZ],2.9,.24,1)
    for(let k=0;k<5;k++)f.beam(wood,[-61+k*1.6,3.4-k*.55,FZ-1.4],[-61+k*1.6,.2,FZ-1.4],.2)
    f.tube(0x2a6f95,-50,.18,FZ,6,.36,6,28);f.tube(0x4aa0cf,-50,.4,FZ,5.6,.14,5.6,28,1)
    for(let k=0;k<9;k++){if(k===5)continue;const a=k/9*tau;f.ball(pick([0x8a8d92,0x6f7378,0xa4a7ac],k),-50+5.8*cos(a),.5,FZ+5.8*sin(a)*.8,.5+.15*(k%3),0,.6,.5)}
    // return channel (z 27.4) from the pool to the foot of the lift, then the chain lift up to the trough
    const RZ=27.4
    f.box(0x2a6f95,-62,.15,RZ,14,.3,2.4);f.box(0x4aa0cf,-62,.32,RZ,14,.1,2.0,0,1)
    for(const dz of [-1.25,1.25])f.box(plank,-62,.5,RZ+dz,14,.5,.2)
    for(let x=-88.5;x<=-69;x+=2.5){
      const h=.65+(x+69)/-20*3.9
      for(const dz of [-1.0,1.0])f.box(wood,x,h/2-.1,RZ+dz,.3,h-.2,.3)
    }
    f.beam(plank,[-69,.35,RZ],[-89,4.25,RZ],2.0,.26);f.beam(0xc9a347,[-69,.55,RZ],[-89,4.45,RZ],.12,.12)
    for(const dz of [-1.15,1.15]){f.beam(plank,[-69,.8,RZ+dz],[-89,4.7,RZ+dz],.18,.45)}
    for(let k=0;k<20;k++){const u=k/20;f.box(0x3a3f4a,-69.5-u*19.5,.5+u*3.9,RZ,.12,.14,1.6,0)}
    f.box(plank,-89.8,4.35,RZ+.7,4.2,.3,3.8);f.box(plank,-91.1,4.75,RZ+.7,.2,.8,3.8)
    f.box(0xe8c766,-89,5.9,RZ,.3,2.6,.3)
    f.box(wood,-91.5,3.2,FZ,.6,6.4,4);f.box(0xe8c766,-91.6,6.6,FZ,.5,.5,4.4)
    f.build()
  }
  function logBoat(scene,k){
    const g=node(scene),b=builder(g,true),col=[0x3f8f9f,0xc8553d,0xe0a53a][k%3]
    b.box(0x6b3a1f,0,.2,0,3.2,.4,1.4);b.box(col,0,.55,0,3.0,.3,1.5);for(const sz of [-.77,.77]){b.box(0x3b7fd0,0,.5,sz,3.0,.07,.05);b.box(0xf4ecd2,0,.62,sz,3.0,.05,.05)};b.ball(col,1.7,.5,0,.5,.45,.75);b.box(0x4a2a14,-1.6,.5,0,.2,.6,1.5)
    for(const x of [-.9,0,.9])b.box(0xd7c19a,x,.8,0,.4,.1,1.3)
    for(let q=0;q<3;q++)rider(b,k*3+q+5,-1.0+q*.9,.82,0,.95)
    b.build();return g
  }

  // ---------- Monorail (29) ----------
  function monorailCar(scene,k,last){
    const g=node(scene),b=builder(g,true),blue=0xd23a2e   // red cars with a panda nose, after the park's monorail
    b.box(0xffffff,0,.6,0,5.4,.8,2.3);b.box(blue,0,1.45,0,5.3,.9,2.2);b.box(0xf2c12e,0,.95,0,5.42,.07,2.32)
    b.box(0xcff0ff,0,1.7,0,4.6,.62,2.26,0,1);b.box(0xf2f4f6,0,2.15,0,5.2,.2,1.9)
    for(const x of [-1.2,1.2])b.box(0xd6dde3,x,2.4,0,1,.25,.9)
    for(let x=-2.0;x<=2.0;x+=1.0)for(const z of [-1.13,1.13])b.box(blue,x,1.7,z,.07,.66,.06)
    b.box(0x1f2b3a,0,.12,0,3.8,.3,1.1);for(const x of [-1.5,1.5])for(const z of [-.9,.9])b.box(0x15191f,x,.15,z,.55,.35,.18)
    for(let q=0;q<5;q++)for(const z of [-.7,.7])b.ball(pick(SKIN,q*2+k+(z>0)),-1.8+q*.9,1.62,z,.14)
    for(const s of [-1,1]){
      if((s>0&&k===0)||(s<0&&last)){
        b.ball(blue,s*2.75,1.15,0,.65,0,.95,1.1);b.ball(0x1f3b66,s*3.0,1.35,0,.3,0,.35,.8);b.ball(0xfff6cc,s*3.1,.95,.6,.14,1);b.ball(0xfff6cc,s*3.1,.95,-.6,.14,1)
        // panda face on the nose
        b.ball(0xfafafa,s*3.12,1.3,0,.62,0,.62,.8)
        for(const e of [-1,1]){
          b.ball(0x1b1b1f,s*3.0,1.95,e*.62,.22,0,.22,.2)            // ears
          b.ball(0x1b1b1f,s*3.6,1.42,e*.3,.15,0,.2,.12)             // eye patches
          b.ball(0xffffff,s*3.68,1.45,e*.3,.05)
          b.ball(0xff9eb5,s*3.62,1.12,e*.48,.09,0,.08,.1)           // cheeks
        }
        b.ball(0x1b1b1f,s*3.74,1.18,0,.09,0,.07,.11);b.ball(0x1b1b1f,s*3.66,.98,0,.05,0,.03,.14)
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
    const g=node(scene),b=builder(g,true),body=k%2?0xf2c12e:0xf08a24
    b.box(0x23242a,0,.1,0,2.2,.2,1.7);for(const x of [-.7,.7])for(const z of [-.8,.8])b.box(0x15191f,x,.1,z,.4,.34,.14)
    b.box(body,0,.5,0,2.1,.55,1.5);b.box(0xffffff,0,.38,.76,1.9,.1,.02);b.box(0xf6f0e4,0,.82,-.0,.14,.3,1.6)
    for(const [dx,row] of [[-.55,0],[.35,1]])for(const sz of [-.4,.4]){
      b.box(0x3a3f4a,dx-.18,1.05,sz,.14,.7,.5)
      guest(b,k*7+row*2+(sz>0),dx,.7,sz,.95,true)
      b.beam(0xc9ccd2,[dx+.3,.85,sz-.2],[dx+.3,.85,sz+.2],.06)
    }
    if(!k){b.ball(0xf08a24,1.2,.5,0,.5,0,.4,.85);b.ball(0xfff6cc,1.55,.55,.35,.12,1);b.ball(0xfff6cc,1.55,.55,-.35,.12,1)}
    for(const z of [-.78,.78])b.box(0xfff3d6,0,.62,z,1.8,.06,.03,0,1)
    b.build();return g
  }
  return {node,builder,carousel,cups,flumeSet,logBoat,monorailCar,balloon,coasterCar,night,guest,rider,walker}
}
