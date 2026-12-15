// Guests share two dynamic instance buffers. The pose is defined at the hip,
// so seated bodies, feet and shoulder positions travel with the ride frame.
// Each guest has three levels of detail: a block figure from afar, jointed limbs
// closer in, and a face, clothing and props when the camera is near.
export function createGuests(T,park,cycles) {
  const {sin,cos,PI,min,max,abs,floor,atan2}=Math,tau=PI*2;
  const mat=new T.MeshLambertMaterial();
  const body=new T.InstancedMesh(new T.BoxGeometry(),mat,16000);
  const round=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat,5000);
  const layers=[body,round],M=T.Matrix4,frame=new M(),basis=new M(),pose=new M(),turn=new M(),headM=new M();
  const col=new T.Color(),v=new T.Vector3(),pivot=new T.Vector3(),part=new T.Object3D(),camLocal=new T.Vector3();
  let density=1,detail=true,elapsed=0,hasCamera=false,fineRange=0,headOn=false;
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
  // Hand props: 1 phone, 2 drink, 3 cotton candy, 4 camera, 5 selfie phone, 6 cane.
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

    // Torso and clothes
    limb(body,shirt,0,.302,0,.41,.596,.302);
    const trait=rnd(id,4),skirt=trait>=.18&&trait<.3&&!kid,shorts=trait<.18;
    if(detail){
      limb(body,tone,0,.64,0,.1,.07,.1);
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
      if(cap<.14){
        limb(round,shirt,0,.93,-.01,.222,.1,.215);
        limb(body,shirt,0,.9,.18,.2,.02,.13);
      }else if(cap<.22)limb(round,accents[floor(rnd(id,19)*5)],0,.95,-.01,.225,.13,.22);
      else if(cap<.3)limb(round,0xe9d9a8,0,.93,0,.37,.03,.37);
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
      if(rnd(id,8)<.18)limb(body,0x23222a,0,.798,.205,.17,.04,.012);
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
    const forearm=rnd(id,3)>=.55?shirt:tone;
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
          :prop===5?[-1.3,.25]:prop===6?[-.15,.1]:[-1.0,2.1];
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
  function queueMood(id,watch) {
    calm(.85);
    feel.pitch=-.5*watch;
    if(watch>.25&&rnd(id,12)<.45){feel.wave=smooth((watch-.25)*3);feel.waveSide=rnd(id,13)<.5?-1:1}
    if(watch>.4)feel.mouth=.3*watch;
  }

  // Four overlapping groups: disembarking, boarding, on board and queuing.
  const seatMatrix=new M();
  function riders(c,k){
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
      const end=9.16+variation*1.78,start=4.25+variation*1.85;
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
        const p=smooth((t-variation*.8)/3.6),s=1-smooth(p/.31);
        const walk=smooth((t-2.35-variation*.7)/7.16),exit=entry+PI;
        const offset=boat?0:atan2(sin(pos-exit),cos(pos-exit));
        const a=boat?PI:exit+offset*(1-walk*.91);
        const radius=r+2.08*p+walk*(4.16+variation*1.76);
        const x=boat?mix(-62.5+sx,-65.1,p)-walk*.14:sin(a)*radius;
        const z=boat?14+sz-4.26*walk:cos(a)*radius;
        const hip=boat?2.54:k===3?2.185:deck+1.085;
        if(walk<1){
          exitMood(old,t-variation*.8);
          person(old,x,mix(deck,hip,s)*(1-smooth((walk-.29)/.32)),z,boat?-PI/2-walk*PI/2:a,scale,1-s,s);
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
  }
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
      const gap=kind===0||kind===1||kind===3?.5:.69;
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
        const walking=1-rest01;
        person(id,x,point.y,z,a+turn+.17*sin(seconds*.9+j+i)*walking,child?.67:.94+.064*j,walking,0,child,prop);
      }
    }
  }
  function update(seconds,camera,quality) {
    elapsed=seconds;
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
    roam(seconds,Math.floor([23,39,55,63][quality]*density));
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
  return {update,setDensity:n=>{density=min(1,max(.2,n))}};
}
