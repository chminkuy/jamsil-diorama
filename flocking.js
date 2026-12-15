// Schools keep their existing depth and itinerary. Local steering adds a damped
// displacement relative to the course, so a split group can rejoin on either side.
import {Vector3} from './assets/three.module.min.js'
const {floor,min,max,sin,cos,atan2,hypot}=Math
const key=(x,z)=>floor(x/1.25)+64*floor(z/1.25)
const clamp=(x,lo,hi)=>min(hi,max(lo,x))
function agent(group){
  return {group,p:new Vector3(),v:new Vector3(),offset:new Vector3(),push:new Vector3(),
    heading:new Vector3(),flee:new Vector3(),length:0,active:false,next:null,
    fear:0,calm:0,alarm:-1,effort:0}
}
export function schoolDynamics(room,batches,mobile){
  const swimmers=[],large=[],grid=new Map()
  for(const b of batches){
    if(b.school){
      b.flock=Array.from({length:b.count},()=>agent(b))
      swimmers.push(...b.flock)
    }else if(b.cruise&&b.dims.x>.6){
      b.obstacle=agent(b)
      large.push(b.obstacle)
    }
  }
  if(!swimmers.length)return null
  const width=room===2?12.5:room===3?9:room===1?6.5:7
  const depth=room===2?7:room===3?14.5:room===1?3:3.5
  const top=room===2||room===3?8:room===10?3.35:5
  const diff=new Vector3(),center=new Vector3(),alignment=new Vector3()
  let last=-Infinity,step=0,nextScan=0,scans=0
  // A C-start: a fast bend and burst sideways, away from the threat.
  const FRIGHT=.55
  function startle(a,away,strength){
    a.fear=FRIGHT*strength;a.alarm=scans
    a.flee.copy(away).setY(away.y*.4)
    if(a.flee.lengthSq()<1e-6)a.flee.set(-a.heading.z,0,a.heading.x)
    a.flee.normalize()
  }
  function scan(a){
    a.push.setScalar(0);center.setScalar(0);alignment.setScalar(0)
    let weight=0
    const k=key(a.p.x,a.p.z),reach=clamp(a.length*3,.62,1.25)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      for(let b=grid.get(k+i+j*64);b;b=b.next){
        if(a===b)continue
        diff.subVectors(a.p,b.p)
        const d2=diff.lengthSq()
        if(d2>reach*reach||d2<1e-9)continue
        const d=Math.sqrt(d2),gap=.43*(a.length+b.length)
        if(d<gap)a.push.addScaledVector(diff,6.8*(1-d/gap)/d)
        if(b.group!==a.group)continue
        // Fright passes from fish to fish, one neighbour per scan.
        if(b.fear>.3&&b.alarm<scans&&a.fear<=0&&a.calm<=0)startle(a,b.flee,.85)
        const influence=1-d/reach
        center.addScaledVector(diff,-influence)
        alignment.addScaledVector(b.heading,influence)
        weight+=influence
      }
    }
    if(weight>.001){
      a.push.addScaledVector(center,1.7/weight)
      a.push.addScaledVector(alignment,1.35/weight).addScaledVector(a.heading,-1.35)
    }
    // Test an elongated volume shifted towards the approaching animal's nose.
    for(const b of large){
      if(!b.active||b.length<a.length*1.32)continue
      diff.subVectors(a.p,b.p)
      const axial=clamp(diff.dot(b.heading),-.26*b.length,.57*b.length)
      diff.addScaledVector(b.heading,-axial)
      const r=clamp(.51+b.length*.29,.72,1.82),d=diff.length()
      if(d<r)a.push.addScaledVector(diff,14*(1-d/r)/max(.028,d))
      if(d<r*1.25&&axial>0&&a.fear<=0&&a.calm<=0)startle(a,diff,1)
    }
    a.push.clampLength(0,11)
  }
  function begin(t){
    const elapsed=t-last
    last=t
    if(elapsed>.5||elapsed<0){
      for(const a of swimmers)a.active=false
      for(const a of large)a.active=false
      nextScan=t
    }
    step=clamp(elapsed,0,.08)
    // Read only the last completed frame. Keep the expensive neighbour pass
    // independent of refresh rate and reuse the same grid and vectors.
    if(t<nextScan)return
    nextScan=t+(mobile?1/18:1/27)
    grid.clear()
    for(const a of swimmers){
      if(!a.active)continue
      const k=key(a.p.x,a.p.z)
      a.next=grid.get(k);grid.set(k,a)
    }
    for(const a of swimmers)if(a.active)scan(a)
    scans++
  }
  function apply(a,rig){
    const rot=rig.rotation,p=rig.position
    a.length=a.group.dims.x*rig.scale.x
    if(!a.active){
      a.offset.setScalar(0);a.v.setScalar(0);a.push.setScalar(0);a.fear=0;a.effort=0
    }else if(a.group.school&&step){
      const scared=a.fear>0
      if(scared){
        a.v.addScaledVector(a.flee,38*step*a.fear/FRIGHT)
        a.fear-=step
        if(a.fear<=0)a.calm=2.2
      }else if(a.calm>0)a.calm-=step
      a.v.addScaledVector(a.push,step).addScaledVector(a.offset,-4.1*step)
        .multiplyScalar(Math.exp(-3.25*step)).clampLength(0,scared?2.9:1.35)
      // How hard the tail is working beyond the cruise: steering and fright.
      a.effort=min(1,a.v.length()/1.1)+(scared?1:0)
      a.offset.addScaledVector(a.v,step).clampLength(0,min(1.12,.46+a.length))
      const limit=room===10?.26:.95
      a.offset.y=clamp(a.offset.y,-min(.49*a.group.school[1],limit),min(.49*a.group.school[1],limit))
      a.offset.x=clamp(a.offset.x,-limit,limit)
      a.offset.z=clamp(a.offset.z,-limit,limit)
      p.add(a.offset)
      const margin=min(.83,a.length*.55)
      p.x=clamp(p.x,margin-width,width-margin)
      p.z=clamp(p.z,margin-depth,depth-margin)
      p.y=clamp(p.y,.04+margin*.59,top-margin*.66)
      if(room===3&&hypot(p.x,p.y)<3.45+margin){
        const f=(3.45+margin)/max(.01,hypot(p.x,p.y))
        p.x*=f;p.y*=f
      }
      // Use actual displacement for yaw, banking and pitch, with angle wrapping.
      diff.subVectors(p,a.p)
      const speed=diff.length()/step
      if(speed>.035){
        const yaw=atan2(-diff.z,diff.x),turn=atan2(sin(yaw-a.yaw),cos(yaw-a.yaw))
        const rate=step*(scared?26:6)
        rot.y=a.yaw+clamp(turn,-rate,rate)
        rot.x+=clamp(turn,-.24,.24)*(scared?1.3:.65)
        const pitch=clamp(atan2(diff.y,hypot(diff.x,diff.z)),-.46,.46)
        rot.z=a.pitch+(pitch-a.pitch)*(1-Math.exp(-10*step))
      }else{
        rot.y=a.yaw;rot.z=a.pitch
      }
      a.activity=min(1,speed/.65)
    }else if(a.group.school){
      p.copy(a.p);rot.y=a.yaw;rot.z=a.pitch
    }
    if(!a.active)a.activity=1
    a.active=true;a.yaw=rot.y;a.pitch=rot.z
    a.p.copy(p)
    a.heading.set(cos(rot.y)*cos(rot.z),sin(rot.z),-sin(rot.y)*cos(rot.z)).multiplyScalar(a.activity)
  }
  return {begin,apply}
}
