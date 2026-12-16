// The carousel's visitors. A circular queue winds round the carousel outside the fence;
// every 80 s the ride stops, the riders get off through the gate and walk away, the
// queue files in through the same gate and mounts a horse each, then the carousel
// starts again. Two pools of guests take turns, so each guest queues, rides, and leaves.
const {sin,cos,PI,hypot,atan2,min,max}=Math,tau=PI*2
const PERIOD=80,SPEED=1.5,LANE=11.7,SPIN=.42,FENCE=10
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

export function createCarouselGuests({crowd,merry,cx,cz,random,mobile}){
  const seats=merry.seats
  const slotAngle=r=>.3+r*.077            // queue slot of rank r along the lane (radians round the carousel)
  const ENTRY=3.05                         // where newcomers join the far end of the queue
  const pools=[[],[]]
  const order=()=>{const o=seats.map((_,i)=>i).filter(()=>random()<(mobile?.6:.88))
    for(let i=o.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}
    return o}
  for(let q=0;q<2;q++)order().forEach((seat,rank)=>{
    const p=crowd.add({...crowd.look(random()<.14),gait:0,pace:SPEED/1.27,x:cx,z:cz,y:0,hide:true})
    pools[q].push({p,seat,rank,q})
  })
  let ang=0,lastT=null,T0=null,w=0

  // ----- paths (world x,z polylines) -----
  const spinXZ=(x,z,th)=>[cx+x*cos(th)+z*sin(th),cz-x*sin(th)+z*cos(th)]
  const seatXZ=(s,th)=>spinXZ(seats[s].r*cos(seats[s].a),seats[s].r*sin(seats[s].a),th)
  const edgeXZ=(s,th)=>spinXZ(8.9*cos(seats[s].a),8.9*sin(seats[s].a),th)
  const lane=(from,to)=>{const pts=[],n=Math.max(1,Math.ceil(Math.abs(from-to)/.1))
    for(let i=0;i<=n;i++){const a=from+(to-from)*i/n;pts.push([cx+LANE*cos(a),cz+LANE*sin(a)])}
    return pts}
  const gateIn=[[cx+11.2,cz-.55],[cx+10,cz-.55],[cx+9.3,cz-.55]]
  const pathLoad=(e)=>[...lane(slotAngle(e.rank),.14),...gateIn,edgeXZ(e.seat,ang),seatXZ(e.seat,ang)]
  const pathQueue=(e)=>lane(ENTRY,slotAngle(e.rank))
  const pathOut=(e)=>{const side=e.rank%2?-1:1
    return [seatXZ(e.seat,ang),edgeXZ(e.seat,ang),[cx+9.3,cz+.55],[cx+10.2,cz+.55],[cx+14,cz+.8+side*1.2],[cx+18,cz+side*6]]}
  const lengthOf=pts=>{let L=0;for(let i=1;i<pts.length;i++)L+=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return L}
  const out={x:0,z:0,dx:0,dz:1}
  function along(pts,d){
    for(let i=1;i<pts.length;i++){
      const sx=pts[i][0]-pts[i-1][0],sz=pts[i][1]-pts[i-1][1],l=hypot(sx,sz)
      if(d<=l||i===pts.length-1){const k=l?min(1,d/l):1;out.x=pts[i-1][0]+sx*k;out.z=pts[i-1][1]+sz*k;if(l){out.dx=sx/l;out.dz=sz/l}return out}
      d-=l
    }
    return out
  }
  // height of the ground under a walker: carousel floor, plinth, steps, then the hall floor
  const floorAt=(x,z)=>{const r=hypot(x-cx,z-cz);return r<8.8?.46:r<10?.38:r<10.9?.38*(10.9-r)/.9:0}
  function stand(p,x,z,dx,dz){p.x=x;p.z=z;p.y=floorAt(x,z);p.rot=atan2(dx,dz);p.gait=0;p.sit=false;p.hide=false}
  function walk(p,pt){p.x=pt.x;p.z=pt.z;p.y=floorAt(pt.x,pt.z);p.rot=atan2(pt.dx,pt.dz);p.gait=1;p.sit=false;p.hide=false}
  function seated(e,t){
    const s=seats[e.seat],[x,z]=seatXZ(e.seat,ang),p=e.p
    const bob=.32*w*sin(t*2.1+s.g*PI)
    p.x=x;p.z=z;p.y=.36+bob+s.y0+.36*s.sz-.52*p.size
    // the horse faces the way the carousel turns (towards decreasing angle)
    const tx=sin(s.a),tz=-cos(s.a)
    p.rot=atan2(tx*cos(ang)+tz*sin(ang),-tx*sin(ang)+tz*cos(ang))
    p.gait=0;p.sit=true;p.hide=false
  }
  function place(e,Tm,t){
    const v=(Tm+PERIOD*e.q)%(PERIOD*2),p=e.p
    if(v<PERIOD){                                 // this guest is boarding the coming ride
      const arrive=14+.65*e.rank,path=pathLoad(e),len=lengthOf(path),dep=arrive-len/SPEED
      if(v<dep){const a=slotAngle(e.rank);stand(p,cx+LANE*cos(a),cz+LANE*sin(a),sin(a),-cos(a))}
      else if(v<arrive)walk(p,along(path,(v-dep)*SPEED))
      else seated(e,t)
    }else{                                        // this guest rode and now gets off
      const u=v-PERIOD,start=.45*e.rank,path=pathOut(e),dur=lengthOf(path)/SPEED
      const back=36+e.rank,pq=pathQueue(e),inDur=lengthOf(pq)/SPEED
      if(u<start)seated(e,t)
      else if(u<start+dur)walk(e.p,along(path,(u-start)*SPEED))
      else if(u<back)p.hide=true
      else if(u<back+inDur)walk(p,along(pq,(u-back)*SPEED))
      else{const a=slotAngle(e.rank);stand(p,cx+LANE*cos(a),cz+LANE*sin(a),sin(a),-cos(a))}
    }
  }
  // advance the machine and place every guest
  function update(t){
    if(T0===null){T0=t-44;lastT=t}        // start part-way through a ride, riders aboard
    const dt=min(.1,t-lastT);lastT=t
    const Tm=t-T0,u=Tm%PERIOD
    w=u<32?0:u<36?smooth((u-32)/4):u<72?1:1-smooth((u-72)/8)
    ang+=dt*SPIN*w
    merry.spin.rotation.y=ang
    merry.bob.forEach((g,k)=>g.position.y=.32*w*sin(t*2.1+k*PI))
    for(const q of pools)for(const e of q)place(e,Tm,t)
  }
  return {update}
}
