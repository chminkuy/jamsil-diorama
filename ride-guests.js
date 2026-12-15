// Guests share two dynamic instance buffers. The pose is defined at the hip,
// so seated bodies, feet and shoulder positions travel with the ride frame.
// Each guest has three levels of detail: a block figure from afar, jointed limbs
// closer in, and a face, clothing and props when the camera is near.
// Queue lane outside the gate: a three-leg switchback of length L and width W, leg 0 starting
// at the gate (d = distance from the ride's centre along the gate direction, lat = sideways).
export const LANE={L:6,W:1.2};
const laneOut={d:0,lat:0,out:false};
export function lanePoint(G,qR) {
  const {L,W}=LANE;
  let seg=0,g=G;
  while(g>L+W&&seg<2){g-=L+W;seg++}
  const out=seg%2===0;
  laneOut.out=!out;   // walking toward the gate: facing inward on even legs
  if(g<=L){laneOut.d=out?qR+g:qR+L-g;laneOut.lat=seg*W}
  else{laneOut.d=out?qR+L:qR;laneOut.lat=seg*W+(g-L)}
  if(G<0){laneOut.d=qR+G;laneOut.lat=0}
  return laneOut;
}
// Height of the ground at (d,lat): platform deck, the four steps at the gate, or the ground.
export function laneFloor(plat,deck,d,lat) {
  if(Math.hypot(d,lat)<plat-.2)return deck;
  if(Math.abs(lat)<1.6&&d>=plat-.3){
    const i=Math.floor((d-plat-.03)/.37);
    if(i<0)return deck*.96;
    if(i<4)return deck*(4-i)*.24;
  }
  return 0;
}
export function createGuests(T,park,cycles) {
  const {sin,cos,PI,min,max,abs,floor,atan2}=Math,tau=PI*2;
  const mat=new T.MeshLambertMaterial();
  const body=new T.InstancedMesh(new T.BoxGeometry(),mat,16000);
  const round=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat,5000);
  const layers=[body,round],M=T.Matrix4,frame=new M(),basis=new M(),pose=new M(),turn=new M(),headM=new M();
  const col=new T.Color(),v=new T.Vector3(),pivot=new T.Vector3(),part=new T.Object3D(),camLocal=new T.Vector3();
  let density=1,auto=1,frameMs=16,lastNow=0,season=0,night=0,detail=true,elapsed=0,hasCamera=false,fineRange=0,headOn=false;
  const startColors=new Map();
  const shirts=[0xf2c147,0xd95561,0xf9efd7,0x76b8eb,0xa27ecd,0x5f80bb,0xe69951,0x75bda3,0x464559,0xf086a9,0xf3ede5,0x297384];
  const pants=[0x46639b,0x334054,0xa78168,0x41516b,0x4e475b];
  const hair=[0x281e28,0x3a2729,0x63372b,0x1f2130,0x251d1b,0x342729,0x8a6a3a,0xb9b2a8];
  const skin=[0xe3a47b,0xffcc99,0xffdab4,0xd7906f,0xebbb99];
  const shoes=[0xf3efe6,0x2b2a33,0xc34a4a,0x4a6fa5];
  const accents=[0xf3efe6,0x2b2a33,0xd95561,0xf2c147,0x3a8f86];
  const bags=[0x6c4956,0x3f6fa0,0xc2573f,0x4d4a52,0x4f8f5b];
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  // Stable pseudo-random trait for a guest: different salts give independent traits.
  const rnd=(id,salt)=>{const x=sin(id*12.9898+salt*78.233)*43758.5453;return x-floor(x)};
  for(const layer of layers){
    layer.frustumCulled=false;
    layer.receiveShadow=true;
    layer.instanceMatrix.setUsage(T.DynamicDrawUsage);
    layer.count=0;
    park.add(layer);
  }
  function limb(layer,c,x,y,z,w,h,d,ax=0,az=0) {
    if(layer.count>=layer.instanceMatrix.count)return;
    part.position.set(x,y,z);part.scale.set(w,h,d);
    part.rotation.set(ax,0,az);
    part.updateMatrix();
    if(headOn)pose.multiplyMatrices(basis,headM).multiply(part.matrix);
    else pose.multiplyMatrices(basis,part.matrix);
    layer.setMatrixAt(layer.count,pose);
    if(!startColors.has(c))startColors.set(c,col.set(c).clone());
    layer.setColorAt(layer.count++,startColors.get(c));
  }
  // What a guest is feeling right now. Callers set it, person() turns it into a pose.
  const feel={arms:0,armSide:0,grip:0,mouth:0,laugh:0,eyes:1,brow:0,pitch:0,yaw:0,roll:0,lift:0,wave:0,waveSide:1,smile:.6,hop:0,chat:0,holdR:0,holdL:0,push:0,gray:0};
  function calm(smile=.6) {
    Object.assign(feel,{arms:0,armSide:0,grip:0,mouth:0,laugh:0,eyes:1,brow:0,pitch:0,yaw:0,roll:0,lift:0,wave:0,waveSide:1,smile,hop:0,chat:0,holdR:0,holdL:0,push:0,gray:0});
  }
  // Hand props: 1 phone, 2 drink, 3 cotton candy, 4 camera, 5 selfie phone, 6 cane, 7 glow sticks (night).
  function propOf(id,kid) {
    if(kid)return 0;
    const p=rnd(id,14);
    return p<.12?1:p<.22?2:p<.3?3:p<.36?4:0;
  }
  function person(id,x,y,z,angle,size,gait,sit=0,kid=false,prop=0) {
    const shirt=shirts[(id*7)%shirts.length],trouser=pants[(id*13)%5],tone=skin[id%5],hairColor=feel.gray?hair[7]:hair[floor(rnd(id,6)*hair.length)];
    v.set(x,y,z).applyMatrix4(frame);
    const fine=detail&&hasCamera&&v.distanceToSquared(camLocal)<fineRange;
    const idle=sit?0:max(0,1-gait*3);
    const walk=sin(elapsed*7.65+id*.54)*gait;
    const hipY=y+(.824*(1-sit)+abs(walk)*.036+feel.hop*abs(sin(elapsed*6+id))*.12)*size;
    const sway=idle*.025*sin(elapsed*.9+id)*size;
    basis.makeRotationY(angle);
    if(feel.roll){turn.makeRotationZ(feel.roll);basis.multiply(turn)}
    basis.scale(v.setScalar(size)).setPosition(x+sway*cos(angle),hipY,z-sway*sin(angle)).premultiply(frame);

    // Head turns around the neck: idle glances, looking up at a ride, bowing over a phone.
    const phoneLook=prop===1?.4*(1-sit):prop===5?.15:0;
    const pitch=feel.pitch+.03*sin(elapsed*1.7+id)+phoneLook;
    const yaw=feel.yaw+(sit?0:.3*sin(elapsed*.55+id*1.7)*(.4+idle));
    headM.makeRotationY(yaw);
    turn.makeRotationX(pitch);headM.multiply(turn);
    turn.makeRotationZ(feel.wave>0?.08*sin(elapsed*3+id):0);headM.multiply(turn);
    pivot.set(0,.665,0).applyMatrix4(headM);
    headM.setPosition(-pivot.x,.665-pivot.y,-pivot.z);
    const hs=kid?1.2:1;
    // Far away: only the silhouette matters, so draw a torso, a head and two bare legs.
    if(!detail&&!sit){
      limb(body,shirt,0,.302,0,.41,.596,.302);
      headOn=true;
      limb(round,tone,0,.785,.025,.192*hs,.226*hs,.19*hs);
      limb(round,hairColor,0,.884*(hs>1?.99:1),-.03,.214*hs,.175*hs,.205*hs);
      headOn=false;
      for(const sign of [-1,1]){
        const th=-sign*walk*.55*.9;
        limb(body,trouser,sign*.107,-.395*cos(th),-.395*sin(th),.17,.79,.19,th);
      }
      return;
    }

    // Torso and clothes
    limb(body,shirt,0,.302,0,.41,.596,.302);
    const trait=rnd(id,4),warm=season===1,cold=season===3;
    const skirt=!cold&&!kid&&(warm?trait>=.4&&trait<.55:trait>=.18&&trait<.3),shorts=!cold&&(warm?trait<.4:trait<.18);
    if(detail){
      limb(body,tone,0,.64,0,.1,.07,.1);
      // Winter: a puffy jacket and a scarf. Autumn: scarves on some.
      if(cold)limb(body,shirt,0,.302,0,.47,.5,.35);
      if(cold||(season===2&&rnd(id,21)<.4))limb(body,accents[floor(rnd(id,22)*5)],0,.62,0,.21,.08,.21);
      if(fine){
        if(rnd(id,15)<.25)limb(body,accents[floor(rnd(id,16)*5)],0,.33,0,.416,.11,.308);
        if(!skirt)limb(body,0x2b2a33,0,.03,0,.42,.05,.31);
        if(rnd(id,9)<.25)limb(body,bags[floor(rnd(id,17)*5)],0,.33,-.2,.3,.4,.13);
        else if(rnd(id,9)<.4)limb(body,bags[floor(rnd(id,17)*5)],.27,.06,.02,.08,.2,.22);
        if(skirt)limb(body,accents[floor(rnd(id,18)*5)],0,-.04,0,.44,.24,.34);
      }
    }
    // Head
    headOn=true;
    limb(round,tone,0,.785,.025,.192*hs,.226*hs,.19*hs);
    const style=floor(rnd(id,5)*5),cap=rnd(id,7);
    limb(round,hairColor,0,.884*(hs>1?.99:1),-.03,.214*hs,.175*hs,.205*hs);
    if(detail){
      if(style===1)limb(round,hairColor,0,.72,-.11,.19*hs,.3*hs,.1*hs);
      if(style===2)limb(round,hairColor,0,.752+.1*feel.lift,-.153,.177,.222,.145);
      if(style===3)limb(round,hairColor,0,.99,-.03,.1,.09,.1);
      // 1 cap, 2 beanie, 3 wide-brim sun hat. Winter favours beanies, summer sun hats.
      let hat=cap<.14?1:cap<.22?2:cap<.3?3:0;
      if(cold&&cap<.55&&hat!==1)hat=2;else if(warm&&cap>=.3&&cap<.5)hat=3;
      if(hat===1){
        limb(round,shirt,0,.93,-.01,.222,.1,.215);
        limb(body,shirt,0,.9,.18,.2,.02,.13);
      }else if(hat===2)limb(round,accents[floor(rnd(id,19)*5)],0,.95,-.01,.225,.13,.22);
      else if(hat===3)limb(round,0xe9d9a8,0,.93,0,.37,.03,.37);
    }
    if(fine){
      const eyes=feel.eyes*(((elapsed*.4+id*.37)%1)<.04?.15:1),eyeHeight=.034*(.15+eyes)*(1+.35*max(0,feel.brow));
      for(const sign of [-1,1]){
        limb(body,0x1c1920,sign*.055,.797,.2,.034,eyeHeight,.02);
        limb(body,hairColor,sign*.056,.838+.014*feel.brow,.2,.052,.013,.015,0,-sign*.3*feel.brow);
      }
      const open=max(feel.mouth,feel.laugh*(.55+.45*sin(elapsed*12+id)));
      if(open>.08)limb(body,0x6a1f26,0,.728-.012*open,.202,.05+.025*open,.014+.07*open,.015);
      else limb(body,0xa4584f,0,.73,.202,.04+.03*feel.smile,.012,.015);
      if(rnd(id,8)<(warm?.4:.18))limb(body,0x23222a,0,.798,.205,.17,.04,.012);
    }
    headOn=false;
    if(kid&&detail&&id%3===0) {
      const sway2=.08*sin(elapsed*1.92+id);
      limb(body,0xfcefda,.39,1.33,0,.018,1.75,.018,0,-sway2);
      limb(round,id%2?0xff6881:0xffc944,.39+sway2,2.22,0,.286,.358,.282);
    }

    // Legs: thigh turns at the hip, calf at the knee
    const shoeColor=shoes[floor(rnd(id,10)*4)];
    for(const sign of [-1,1]){
      const step=sign*walk*.55,dx=sign*.107;
      const thigh=-step*(1-sit)-1.41*sit;
      const bend=step*.68*(1-sit)+.12*sit;
      const kz=-sin(thigh)*.385,ky=-cos(thigh)*.385;
      const fz=kz+sin(bend)*.385,fy=ky-cos(bend)*.385;
      if(detail||sit>.1) {
        limb(body,skirt?tone:trouser,dx,ky*.5,kz*.5,.17,.42,.2,thigh);
        limb(body,skirt||shorts?tone:trouser,dx,(fy+ky)*.5,(fz+kz)*.5,.154,.395,.17,-bend);
        if(detail)limb(body,shoeColor,dx,fy+.015,fz+.045,.17,.12,.27);
      } else limb(body,trouser,dx,fy*.5,fz*.5,.17,.79,.19,thigh);
    }

    // Arms: shoulder angle a, elbow bend b. Positive a swings the hand backwards.
    const forearm=cold||(!warm&&rnd(id,3)>=.55)?shirt:tone;
    let phoneHand=null;
    for(const sign of [-1,1]){
      const step=sign*walk*.55;
      let a=mix(step*(1-sit),-.35,sit),b=mix(.1+.3*max(0,-step),.5,sit);
      if(feel.grip){a=mix(a,-.75,feel.grip);b=mix(b,.6,feel.grip)}
      if(feel.arms){
        const up=feel.arms*(!feel.armSide||feel.armSide===sign?1:.15);
        a=mix(a,-2.6,up);b=mix(b,.12+.25*sin(elapsed*9+id+sign),up);
      }
      const waving=feel.wave>0&&sign===feel.waveSide;
      if(waving){
        a=mix(a,-2.75,feel.wave);b=mix(b,.5+.6*sin(elapsed*10+id),feel.wave);
      }
      let az=sign*.04;
      const link=sign===1?feel.holdR:feel.holdL,raised=feel.arms>.3&&(!feel.armSide||feel.armSide===sign);
      if(feel.push&&!sit){a=-1.1;b=.35}
      else if(feel.chat>0&&sign===1&&!sit){a=mix(a,-.7+.25*sin(elapsed*3+id),feel.chat);b=mix(b,1.3+.5*sin(elapsed*4.1+id),feel.chat)}
      if(link&&!sit&&!raised&&!waving){a=-.1;b=.2;az=sign*link}
      else if(prop&&!sit&&!waving&&(sign===1||prop===4)){
        const held=prop===1?[-.4,1.95]:prop===2?[-.5,1.45+.4*max(0,sin(elapsed*.7+id))]:prop===3?[-.5,.9+.5*max(0,sin(elapsed*1.6+id))]
          :prop===5?[-1.3,.25]:prop===6?[-.15,.1]:prop===7?[-2.1,.5]:[-1.0,2.1];
        a=held[0];b=held[1];
      }
      const fa=a-b,sx=sign*.254;
      const ey=.529-.27*cos(a),ez=-.27*sin(a),hy=ey-.275*cos(fa),hz=ez-.275*sin(fa);
      if(detail){
        limb(body,shirt,sx,(.529+ey)*.5,ez*.5,.14,.28,.16,a,az);
        limb(body,forearm,sx,(ey+hy)*.5,(ez+hz)*.5,.125,.285,.14,fa,az);
        limb(round,tone,sx,hy-.03*cos(fa),hz-.03*sin(fa),.081,.103,.086);
        if(sign===1)phoneHand=[sx,hy,hz];
      }else limb(body,shirt,sx,(.529+hy)*.5,hz*.5,.137,.536,.157,(a+fa)*.5);
    }
    if(fine&&prop&&!sit&&phoneHand){
      const [px,py,pz]=phoneHand;
      if(prop===1||prop===5)limb(body,0x2a2f3a,px,py+.03,pz+.05,.05,.095,.014);
      else if(prop===6)limb(body,0x7a5a3a,px,py-.36,pz+.02,.022,.82,.022);
      else if(prop===7){
        limb(body,0xff4fd8,px,py+.12,pz,.03,.34,.03,0,.35);
        limb(body,0x4ff3ff,px,py+.12,pz,.03,.34,.03,0,-.35);
      }
      else if(prop===2){
        limb(body,[0xf7f3ea,0xd95561,0x76b8eb][id%3],px,py+.05,pz+.03,.065,.11,.065);
        limb(body,0xffffff,px,py+.11,pz+.03,.07,.02,.07);
      }else if(prop===3){
        limb(body,0xfcefda,px,py+.17,pz,.014,.3,.014);
        limb(round,id%2?0xf7a8c4:0xa9d4f5,px,py+.37,pz,.12,.12,.12);
      }else limb(body,0x23222a,px,py+.01,pz+.05,.12,.075,.07);
    }
  }

  // Seated moods follow what the ride is doing: waiting, tense climb, screaming, relief.
  function rideMood(c,id,t,end) {
    calm(.85);
    const type=floor(rnd(id,1)*4),side=rnd(id,2)<.5?-1:1;
    const e=c.e||0,n=c.nerve||0,r=c.relief||0,down=c.down||0;
    const ph=elapsed*(1.3+rnd(id,3))+id;
    feel.armSide=type===2?side:0;
    if(t<12){
      // Boarded, doors closing: glance around and wave at the queue.
      feel.yaw=.7*sin(elapsed*.5+id);feel.pitch=.05;
      if(type%2===0){feel.wave=smooth((t-end)/.8)*smooth((11.6-t)/.5);feel.waveSide=side}
      return;
    }
    feel.grip=max(n,type===1||type===3?smooth(e*3):0);
    feel.pitch=.35*n;feel.mouth=.25*n;feel.smile=.3;
    if(type===0){feel.arms=smooth(e*1.7);feel.mouth=max(feel.mouth,e);feel.brow=e;feel.pitch-=.3*e}
    else if(type===1){feel.mouth=max(feel.mouth,.8*e);feel.eyes=e>.55?0:1;feel.brow=-.6*e;feel.pitch+=.15*e}
    else if(type===2){feel.arms=.85*e;feel.laugh=e*1.2;feel.brow=.5*e;feel.eyes=1-.4*e}
    else feel.mouth=max(feel.mouth,.2*e);
    feel.roll=.07*e*sin(ph*2.1);
    feel.lift=down;
    if(r>0){
      if(type%2===0){feel.arms=max(feel.arms,r*.9);feel.laugh=max(feel.laugh,r)}
      else{feel.mouth=max(feel.mouth,.3*r);feel.smile=1}
      feel.grip*=1-r;
    }
  }
  // Stepping off: cheer, laugh, then walk away.
  function exitMood(id,t) {
    calm(1);
    const type=floor(rnd(id,1)*4),cheer=1-smooth(t/2.6);
    feel.armSide=type===2?(rnd(id,2)<.5?-1:1):0;
    if(type%2===0){feel.arms=.9*cheer;feel.laugh=cheer}
    else if(type===1)feel.mouth=.4*cheer;
  }
  // Waiting in line: watch the ride overhead and wave at friends on it.
  function queueMood(id,watch,wait=false) {
    calm(.85);
    feel.pitch=-.5*watch;
    if(watch>.25&&rnd(id,12)<.45){feel.wave=smooth((watch-.25)*3);feel.waveSide=rnd(id,13)<.5?-1:1}
    if(watch>.4)feel.mouth=.3*watch;
    // Waiting in a long line: talk to the neighbour, check a phone, look ahead, shift about.
    if(wait&&watch<.25){
      const k=rnd(id,24);
      if(k<.28){feel.chat=.8;feel.yaw=(rnd(id,25)<.5?-1:1)*.6;feel.smile=1;feel.laugh=.35*max(0,sin(elapsed*.7+id))}
      else if(k>=.45&&k<.6)feel.yaw=.6*sin(elapsed*.3+id);
      else if(k>=.6&&k<.7)feel.pitch=.3;
    }
  }
  const queueProp=(id,wait)=>wait&&rnd(id,24)>=.28&&rnd(id,24)<.45?1:propOf(id);
  const wrap=x=>atan2(sin(x),cos(x));
  // Path of a walker around a ring ride: radial from rA to rB at angle a0, an arc at rB to a1,
  // then radial to rC. s is the distance walked; the result is reused between calls.
  const pp={x:0,z:0,h:0,total:0};
  function ringPath(s,a0,rA,rB,a1,rC) {
    const L1=abs(rB-rA),L2=abs(a1-a0)*rB,L3=abs(rC-rB),dir=a1>=a0?1:-1;
    let a=a0,rad=rA,h=rB>=rA?a0:a0+PI;
    if(s<L1){rad=rA+(rB>rA?s:-s)}
    else if(s<L1+L2){a=a0+dir*(s-L1)/rB;rad=rB;h=a+dir*PI/2}
    else{a=a1;rad=rB+(rC>rB?1:-1)*min(L3,s-L1-L2);h=rC>rB?a1:a1+PI}
    pp.x=sin(a)*rad;pp.z=cos(a)*rad;pp.h=h;pp.total=L1+L2+L3;
    return pp;
  }
  // Loading order for a ring ride: the seats farthest from the gate fill (and empty) first,
  // so nobody walks through a seated guest and the two streams never cross.
  const UL0=.6,ULG=.42,UV=2.2,B0=10.2,BG=.5,BV=2.3,QSP=.72,EXTRA=8,ARR0=26;
  const plans=new Map();
  function planOf(c) {
    let plan=plans.get(c);
    if(plan)return plan;
    const n=c.count,far=i=>abs(wrap(tau*i/n-c.entry));
    const order=[...Array(n).keys()].sort((a,b)=>far(b)-far(a)||a-b);
    plan={rank:[],board:[],leave:[]};
    order.forEach((seat,rank)=>{plan.rank[seat]=rank});
    for(let i=0;i<n;i++){
      const pos=tau*i/n,rel=wrap(pos-c.entry),relx=wrap(pos-(c.entry+PI));
      plan.board[i]=(c.r+2.83-(c.r+1.75))+abs(rel)*(c.r+1.75)+1.75;
      plan.leave[i]={len:.8+abs(relx)*(c.r+.8)+7.4,target:pos-relx};
    }
    plans.set(c,plan);
    return plan;
  }
  // After the ride stops, still seated and happy, until it is this guest's turn to leave.
  function afterMood(id,raw) {
    calm(1);
    const type=floor(rnd(id,1)*4);
    if(type%2===0){feel.laugh=.5;feel.arms=.45*(1-smooth(raw/3))}
    else feel.mouth=.25;
  }

  // Four overlapping groups: disembarking, boarding, on board and queuing.
  const seatMatrix=new M();
  function boatRiders(c,k){
    const {base,part:rider,t,entry,count,deck,r,boat}=c;
    base.updateMatrix();rider.updateMatrix();
    seatMatrix.copy(rider.matrix);
    if(rider.parent!==base){
      rider.parent.updateMatrix();
      seatMatrix.premultiply(rider.parent.matrix);
    }
    seatMatrix.premultiply(base.matrix);
    const seats=boat?8:count;
    const watch=c.e||0;
    for(let i=0;i<seats;i++){
      if(c.hide===i)continue;
      const variation=(i*.61803399)%1,scale=.96+.08*variation;
      const id=501+k*300+((c.cycle+30)%20)*31+i;
      const pos=boat?0:tau*i/seats;
      const sx=boat?(i%2?-.5:.5):sin(pos)*r;
      const sz=boat?1.59-1.06*floor(i/2):cos(pos)*r;
      const seatedY=boat?.98:.065;
      const row=floor(i/2),end=3.6+row*1.2+variation*.4+3.4,start=3.6+row*1.2+variation*.4;
      const relative=boat?0:atan2(sin(pos-entry),cos(pos-entry));
      const qAngle=boat?0:entry+relative*.59;
      const qR=boat?0:r+2.83;
      const qx=boat?-59.2+(i%2)*1.04:sin(qAngle)*qR;
      const qz=boat?15.65-1.18*floor(i/2):cos(qAngle)*qR;
      if(t>=end){
        frame.copy(seatMatrix);
        rideMood(c,id,t,end);
        // In free fall the body floats a little off the seat.
        person(id,sx,seatedY+.1*(c.down||0),sz,pos,scale,0,1);
      } else {
        frame.copy(base.matrix);
        const p=smooth((t-start)/(end-start));
        const s=smooth((p-.77)/.23);
        const angle=boat?-PI/2:mix(qAngle,entry+relative,p);
        const dist=boat?0:mix(qR,r,p);
        const x=boat?mix(qx,-62.5+sx,p):dist*sin(angle);
        const z=boat?mix(qz,14+sz,p):dist*cos(angle);
        const direction=boat?-PI/2*(1-s):angle+PI*(1-s);
        const hip=boat?2.54:k===3?2.185:deck+1.085;
        queueMood(id,watch);
        person(id,x,mix(deck,hip,s),z,direction,scale,4*p*(1-p),s,false,propOf(id));
      }
      frame.copy(base.matrix);
      if(t<11.8){
        // Release the old cohort from the last cycle, with each rider retaining clothes.
        const old=501+k*300+((c.cycle+29)%20)*31+i;
        const lag=(3-floor(i/2))*.8+variation*.3;
        const p=smooth((t-lag)/3.6),s=1-smooth(p/.31);
        const walk=smooth((t-2.35-lag)/7.16),exit=entry+PI;
        const offset=boat?0:atan2(sin(pos-exit),cos(pos-exit));
        const a=boat?PI:exit+offset*(1-walk*.91);
        const radius=r+2.08*p+walk*(4.16+variation*1.76);
        // Boat riders step onto the west landing, walk south along it and go down its stairs.
        const x=boat?mix(-62.5+sx,-65.45+(i%2?-.5:.5),p):sin(a)*radius;
        const z=boat?mix(14+sz,5.6,walk):cos(a)*radius;
        const u=(8.9-z)/.41,landing=u<0?deck:max(0,1.6-.3*floor(u));
        const hip=boat?2.54:k===3?2.185:deck+1.085;
        if(walk<1){
          exitMood(old,t-lag);
          person(old,x,mix(boat?landing:deck*(1-smooth((walk-.29)/.32)),hip,s),z,boat?-PI/2-smooth(walk*5)*PI/2:a,scale,1-s,s);
        }
      }
      const arrival=boat?c.period/2+9.72:10.8;
      if(t>arrival){
        const u=(t-arrival)/(c.period-arrival);
        const p=smooth((u-.41*variation)/.45);
        const a=boat?0:mix(entry,qAngle,p);
        const dist=qR+(1-p)*(4+variation*1.12);
        const x=boat?mix(-55.04,qx,p):sin(a)*dist;
        const z=boat?mix(13.08,qz,p):cos(a)*dist;
        const next=501+k*300+((c.cycle+31)%20)*31+i;
        if(p>0){
          queueMood(next,watch);
          person(next,x,deck*smooth((p-.21)/.35),z,boat?-PI/2:a+PI,scale,1-smooth((p-.82)/.18),0,false,propOf(next));
        }
      }
    }
    // Four more people queue behind the front rows, waiting their turn.
    frame.copy(base.matrix);
    for(let j=0;j<4;j++){
      const id=7000+k*10+j;
      queueMood(id,watch,true);
      person(id,-59.2+(j%2)*1.04,deck,15.65+1.18*(1+floor(j/2))+.2*sin(id),PI,.96+.02*j,0,0,false,queueProp(id,true));
    }
  }
  // Ring rides: guests board and leave one after another along the platform. One queue
  // line follows the railing to the gate and shuffles forward as each guest goes in.
  function ringRiders(c,k){
    const {base,part:rider,t,entry,count:N,deck,r}=c,lead=c.lead||0;
    base.updateMatrix();rider.updateMatrix();
    seatMatrix.copy(rider.matrix);
    if(rider.parent!==base){rider.parent.updateMatrix();seatMatrix.premultiply(rider.parent.matrix)}
    seatMatrix.premultiply(base.matrix);
    const raw=t+lead,plan=planOf(c),watch=c.e||0,hip=k===3?2.185:deck+1.085,qR=r+2.83;
    const idOf=(cohort,i)=>501+k*300+((cohort+30)%20)*31+i;
    // How many guests of the boarding cohort have left the queue so far, with a smooth step.
    const u=(raw-B0)/BG,cnt=u<=0?0:min(N,floor(u)+smooth(u-floor(u))),loading=u>0&&u<N+1;
    const queueAt=(id,G,wait,gait,scale)=>{
      const q=lanePoint(G*QSP,qR),sd=c.side||1,se=sin(entry),ce=cos(entry);
      const x=se*q.d+ce*q.lat*sd,z=ce*q.d-se*q.lat*sd;
      frame.copy(base.matrix);
      queueMood(id,watch,wait);
      person(id,x,laneFloor(c.plat,deck,q.d,q.lat),z,entry+(q.out?0:PI),scale,gait,0,false,queueProp(id,wait));
    };
    for(let i=0;i<N;i++){
      if(c.hide===i)continue;
      const variation=(i*.61803399)%1,scale=.96+.08*variation;
      const pos=tau*i/N,sx=sin(pos)*r,sz=cos(pos)*r,b=plan.rank[i],rel=wrap(pos-entry);
      // Boarding cohort: stand in line, walk in through the gate, along the aisle, sit down.
      {
        const id=idOf(c.cycle,i),tb=B0+b*BG,L=plan.board[i],sit=tb+L/BV;
        if(raw>=sit){
          frame.copy(seatMatrix);
          rideMood(c,id,t,sit-lead);
          person(id,sx,.065+.1*(c.down||0),sz,pos,scale,0,1);
        }else if(raw>=tb){
          const w=(raw-tb)*BV,q=ringPath(w,entry,qR,r+1.75,entry+rel,r),down=smooth((w-(L-.9))/.9);
          frame.copy(base.matrix);
          queueMood(id,watch);
          person(id,q.x,mix(deck,hip,down),q.z,q.h+PI*down,scale,1-down,down,false,propOf(id));
        }else queueAt(id,b-cnt,!loading||cnt<b-1.5,loading&&cnt<b?1:0,scale);
      }
      // Previous cohort: still seated and cheerful, then leaving by their own turn through the exit.
      {
        const id=idOf(c.cycle-1,i),tl=UL0+b*ULG,lv=plan.leave[i];
        if(raw<tl){
          frame.copy(seatMatrix);
          afterMood(id,raw);
          person(id,sx,.065,sz,pos,scale,0,1);
        }else{
          const w=(raw-tl)*UV;
          if(w<lv.len){
            const q=ringPath(w,pos,r,r+.8,lv.target,r+8.2),up=1-smooth(w/.8);
            frame.copy(base.matrix);
            exitMood(id,raw-tl);
            // Stand on the deck, step down the gate stairs and walk on along the ground.
            const gy=laneFloor(c.plat,deck,Math.hypot(q.x,q.z),0);
            person(id,q.x,mix(gy,hip,up),q.z,q.h,scale,smooth(w/.5)*(1-up),up);
          }
        }
      }
      // Next cohort: the first few are already in line behind; the rest walk up to the tail.
      {
        const id=idOf(c.cycle+1,i);
        if(b<EXTRA)queueAt(id,N+b-cnt,!loading,loading&&cnt<N?1:0,scale);
        else{
          const ta=ARR0+(b-EXTRA)*.8,p=smooth((raw-ta)/3.2);
          if(raw>ta)queueAt(id,b+(1-p)*6,p>=1,p<1?1:0,scale);
        }
      }
    }
  }
  function riders(c,k){c.boat?boatRiders(c,k):ringRiders(c,k)}
  const routes=[
    [[-81,6.24,-146],[-61,6.24,-104],[-58,6.24,-90],[-12,6.24,-6],[-8,6.24,1]],
    [[-69,.18,-4],[-59,.18,5],[-47,.18,11],[-34,.18,17],[-31,.18,26]],
    [[-23,.73,24],[-32,.73,31],[-29,.18,36],[-17,.18,39],[-9,.18,43],[6,.18,43],[13,.18,40],[26,.18,33],[34,.18,27]],
    [[6,.73,28],[14,.73,42],[19,.18,40],[30,.18,33],[36,.18,24],[42,.18,18],[43,.18,4],[42,.18,-7],[39,.18,-23]],
    [[-6,.18,46],[-13,.18,49],[-13,.18,58],[-10,.18,66],[-4,.18,71],[3,.18,72],[12,.18,78],[29,.18,78]],
    [[-4,.78,-88],[12,.78,-57],[20,.18,-51],[32,.18,-47],[40,.18,-42]],
    [[68,.18,32],[60,.18,39],[56,.18,50],[52,.18,59],[47,.18,65],[42,.18,69]],
    [[-17,.32,6],[-20,.32,14],[-16,.32,23],[-9,.32,27],[2,.32,30],[11,.32,27],[17,.32,18],[19,.32,8],[13,.32,-3]]
  ].map(points=>{
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return {curve,length:curve.getLength()};
  });
  // A pushchair with a baby, drawn in front of the adult who pushes it.
  function stroller(id,x,y,z,angle) {
    basis.makeRotationY(angle).setPosition(x,y,z).premultiply(frame);
    headOn=false;
    const c=[0xd95561,0x3f6fa0,0x3a8f86][id%3];
    limb(body,c,0,.42,0,.4,.18,.55);
    limb(body,0xf3efe6,0,.56,.22,.4,.22,.06);
    limb(round,c,0,.78,.05,.44,.3,.34);
    limb(body,0x2b2a33,0,.88,-.3,.42,.03,.03);
    for(const sx of [-1,1])for(const sz of [-1,1])limb(round,0x23222a,sx*.22,.1,sz*.24,.06,.2,.2);
    limb(round,skin[id%5],0,.6,.1,.17,.17,.17);
  }
  // Every walking party has a purpose. kind: 0 family, 1 couple, 2 friends who stop to chat
  // and take a selfie, 3 grandparent with a grandchild, 4 kids running ahead of a parent,
  // 5 photographer, 6 pair on the phone.
  const partyKind=i=>[0,1,2,0,3,4,5,2,1,6][(i*7+3)%10];
  function roam(seconds,amount) {
    frame.identity();
    for(let i=0;i<amount;i++){
      const {curve,length}=routes[i%routes.length];
      const kind=partyKind(i),count=kind===5?1:kind===3?2:kind===1||kind===6?2:3;
      // Parties that stop: the clock is held for a few seconds every so often.
      const stops=kind===2||kind===5||kind===6;
      const period=26+(i*5)%13,rest=stops?5+(i%3):0;
      const phase=seconds%period,resting=stops&&phase>=period-rest;
      const te=stops?Math.floor(seconds/period)*(period-rest)+Math.min(phase,period-rest):seconds;
      const rest01=resting?smooth(min(phase-(period-rest),period-phase)/.8):0;
      const speed=(1.04+((i*11)%7)*.067)*(kind===3?.62:1);
      const u=((te*speed/length+i*.61803)%2),reverse=u>=1,p=reverse?2-u:u;
      const point=curve.getPointAt(p),tangent=curve.getTangentAt(p);
      const a=atan2(tangent.x,tangent.z)+(reverse?PI:0);
      const gap=kind===0||kind===1||kind===3?.5:.69,pram=kind===1&&i%3===0;
      for(let j=0;j<count;j++){
        const side=(j-(count-1)*.5)*gap+(i%2?.43:-.63);
        const ahead=(kind===4&&j>0?.5+.5*sin(seconds*1.3+j):.26*sin(seconds*.68+j*1.76+i));
        const x=point.x+cos(a)*side+sin(a)*ahead,z=point.z-sin(a)*side+cos(a)*ahead;
        const child=(kind===0&&j===1)||(kind===3&&j===1)||(kind===4&&j>0),id=i*3+j;
        calm(.7);
        let prop=propOf(id,child),turn=0;
        if(kind===0||kind===3){
          // Hold hands in a row: the child takes both, the outer adults one each.
          if(j===0)feel.holdL=.14;else if(j===1){feel.holdR=.14;feel.holdL=.14}else feel.holdR=.14;
          if(kind===3&&j===0){feel.gray=1;prop=6}
          if(kind===3)feel.smile=.9
        }else if(kind===1&&pram){
          if(j===0){feel.push=1;stroller(id,x+sin(a)*.8,point.y,z+cos(a)*.8,a)}
          feel.smile=.9
        }else if(kind===1){
          if(j===0)feel.holdL=.12;else feel.holdR=.12;
          feel.smile=.9;turn=(j?.3:-.3)*sin(seconds*.5+i)
        }else if(kind===4){
          if(child){feel.hop=1;feel.smile=1;feel.laugh=.5;prop=0}
        }else if(kind===2){
          prop=j===1?5:0;
          if(rest01){feel.chat=rest01;feel.smile=1;feel.laugh=.6*rest01;turn=(j===1?0:j?-.8:.8)*rest01;if(j===1){feel.arms=rest01;feel.armSide=1}}
        }else if(kind===5){
          prop=4;
          if(rest01){feel.yaw=0;feel.pitch=0}
        }else if(kind===6){
          prop=1;
          if(rest01)feel.chat=0;
          turn=-.25*rest01
        }
        if(night>.5&&!prop&&!feel.push&&rnd(id,20)<.35)prop=7;
        const walking=1-rest01;
        person(id,x,point.y,z,a+turn+.17*sin(seconds*.9+j+i)*walking,child?.67:.94+.064*j,walking,0,child,prop);
      }
    }
  }
  function update(seconds,camera,quality) {
    elapsed=seconds;
    // Shed walkers when frames get slow, bring them back when there is headroom.
    const now=performance.now(),gap=now-lastNow;lastNow=now;
    if(gap>0&&gap<200){
      frameMs+=(gap-frameMs)*.04;
      if(frameMs>30)auto=max(.5,auto-.004);else if(frameMs<24)auto=min(1,auto+.002);
    }
    const d=camera?camera.position.distanceTo(v.set(-221,14,415)):Infinity;
    const active=d<[463,1020,1570,1850][quality];
    for(const layer of layers)layer.visible=active;
    if(!active)return;
    detail=d<[102,210,318,462][quality];
    hasCamera=!!camera;
    if(camera)camLocal.copy(camera.position).sub(park.position);
    const near=[24,36,48,60][quality];
    fineRange=near*near;
    body.count=round.count=0;
    cycles.forEach(riders);
    roam(seconds,Math.floor([23,39,55,63][quality]*density*auto));
    for(const layer of layers){
      layer.instanceMatrix.clearUpdateRanges();
      layer.instanceMatrix.addUpdateRange(0,layer.count*16);
      layer.instanceColor.clearUpdateRanges();
      layer.instanceColor.addUpdateRange(0,layer.count*3);
      layer.instanceMatrix.needsUpdate=layer.instanceColor.needsUpdate=true;
      // Dynamic instances stay inside Magic Island. Avoid rebuilding bounds per frame.
      if(!layer.boundingSphere)layer.boundingSphere=new T.Sphere(new T.Vector3(0,33,0),198);
    }
  }
  return {update,setSeason:n=>{season=n},setNight:f=>{night=f},setDensity:n=>{density=min(1,max(.2,n))}};
}
