// Guests share two dynamic instance buffers. The pose is defined at the hip,
// so seated bodies, feet and shoulder positions travel with the ride frame.
export function createGuests(T,park,cycles) {
  const {sin,cos,PI,min,max,abs,floor,atan2}=Math,tau=PI*2;
  const mat=new T.MeshLambertMaterial();
  const body=new T.InstancedMesh(new T.BoxGeometry(),mat,6500);
  const round=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat,2300);
  const layers=[body,round],M=T.Matrix4,frame=new M(),basis=new M(),pose=new M();
  const col=new T.Color(),v=new T.Vector3(),part=new T.Object3D();
  let density=1,detail=true,elapsed=0;
  const startColors=new Map();
  const shirts=[0xf2c147,0xd95561,0xf9efd7,0x76b8eb,0xa27ecd,0x5f80bb,0xe69951,0x75bda3,0x464559,0xf086a9,0xf3ede5,0x297384];
  const pants=[0x46639b,0x334054,0xa78168,0x41516b,0x4e475b];
  const hair=[0x281e28,0x3a2729,0x63372b,0x1f2130,0x251d1b,0x342729];
  const skin=[0xe3a47b,0xffcc99,0xffdab4,0xd7906f,0xebbb99];
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;
  for(const layer of layers){
    layer.frustumCulled=false;
    layer.receiveShadow=true;
    layer.instanceMatrix.setUsage(T.DynamicDrawUsage);
    layer.count=0;
    park.add(layer);
  }
  function limb(layer,c,x,y,z,w,h,d,ax=0,az=0) {
    part.position.set(x,y,z);part.scale.set(w,h,d);
    part.rotation.set(ax,0,az);
    part.updateMatrix();pose.multiplyMatrices(basis,part.matrix);
    layer.setMatrixAt(layer.count,pose);
    if(!startColors.has(c))startColors.set(c,col.set(c).clone());
    layer.setColorAt(layer.count++,startColors.get(c));
  }
  function person(id,x,y,z,angle,size,gait,sit=0,thrill=0,kid=false) {
    const shirt=shirts[(id*7)%shirts.length],trouser=pants[(id*13)%5],head=skin[id%5];
    const walk=sin(elapsed*7.65+id*.54)*gait;
    const nod=.014*sin(elapsed*2.3+id);
    const hipY=y+(.824*(1-sit)+abs(walk)*.036)*size;
    basis.makeRotationY(angle).scale(v.setScalar(size)).setPosition(x,hipY,z).premultiply(frame);
    limb(body,shirt,0,.302,0,.41,.596,.302);
    limb(round,head,0,.785+nod,.025,.192,.226,.19);
    limb(round,hair[id%6],0,.884+nod,-.03,.214,.175,.205);
    if(detail&&id%5===1)limb(round,shirt,0,.984+nod,.036,.22,.124,.244);
    if(detail&&id%3===2)limb(round,hair[id%6],0,.752+nod,-.153,.177,.222,.145);
    if(detail&&sit<.2&&id%4===0)limb(body,0x6c4956,0,.31,-.206,.296,.415,.185);
    for(const sign of [-1,1]){
      const step=sign*walk*.55,dx=sign*.107;
      // Rotate each thigh at the hip, then each calf at its knee.
      const thigh=-step*(1-sit)-1.41*sit;
      const bend=step*.68*(1-sit)+.12*sit;
      const kz=-sin(thigh)*.385,ky=-cos(thigh)*.385;
      const fz=kz+sin(bend)*.385,fy=ky-cos(bend)*.385;
      if(detail||sit>.1) {
        limb(body,trouser,dx,ky*.5,kz*.5,.17,.42,.2,thigh);
        limb(body,trouser,dx,(fy+ky)*.5,(fz+kz)*.5,.154,.395,.17,-bend);
        if(detail)limb(body,0xf3efe6,dx,fy+.015,fz+.045,.17,.12,.27);
      } else limb(body,trouser,dx,fy*.5,fz*.5,.17,.79,.19,thigh);
      const lift=thrill*(id%3===0?2.53:id%3===1&&sign===1?2.44:0);
      const arm=step*(1-sit)-.5*sit-lift;
      const handY=.529-.545*cos(arm),handZ=-.545*sin(arm);
      limb(body,shirt,sign*.254,(.529+handY)*.5,handZ*.5,.137,.536,.157,arm,sign*lift*.089);
      if(detail)limb(round,head,sign*(.254+.042*lift),handY,handZ,.081,.103,.086);
    }
    if(kid&&detail&&id%3===0) {
      const sway=.08*sin(elapsed*1.92+id);
      limb(body,0xfcefda,.39,1.33,0,.018,1.75,.018,0,-sway);
      limb(round,id%2?0xff6881:0xffc944,.39+sway,2.22,0,.286,.358,.282);
    }
  }

  // Four overlapping groups: disembarking, boarding, on board and queuing.
  const seatMatrix=new M(),axis=new M();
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
        const thrill=smooth((t-12.7)/2)*smooth((c.period-t-1.04)/2);
        person(id,sx,seatedY,sz,pos,scale,0,1,thrill);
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
        person(id,x,mix(deck,hip,s),z,direction,scale,4*p*(1-p),s);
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
        if(walk<1)person(old,x,mix(deck,hip,s)*(1-smooth((walk-.29)/.32)),z,boat?-PI/2-walk*PI/2:a,scale,1-s,s);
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
        if(p>0)person(next,x,deck*smooth((p-.21)/.35),z,boat?-PI/2:a+PI,scale,1-smooth((p-.82)/.18));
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
  function roam(seconds,amount) {
    frame.identity();
    for(let i=0;i<amount;i++){
      const {curve,length}=routes[i%routes.length];
      const speed=1.04+((i*11)%7)*.067;
      const u=((seconds*speed/length+i*.61803)%2),reverse=u>=1,p=reverse?2-u:u;
      const point=curve.getPointAt(p),tangent=curve.getTangentAt(p);
      const a=atan2(tangent.x,tangent.z)+(reverse?PI:0);
      const family=i%3===0||i%5===1,count=family?3:2;
      for(let j=0;j<count;j++){
        const side=(j-(count-1)*.5)*.69+(i%2?.43:-.63);
        const ahead=.26*sin(seconds*.68+j*1.76+i);
        const x=point.x+cos(a)*side+sin(a)*ahead,z=point.z-sin(a)*side+cos(a)*ahead;
        const child=family&&j===1;
        person(i*3+j,x,point.y,z,a+.17*sin(seconds*.9+j+i),child?.67:.94+.064*j,1,0,0,child);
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
