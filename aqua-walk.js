import * as T from './assets/three.module.min.js'
import {halls} from './aqua-halls.js?v=r61'
import {stops} from './aqua-guide.js?v=r61'
const $=q=>document.querySelector(q)
const {clamp,lerp,smoothstep}=T.MathUtils
const {sin,cos,PI,abs,max,min,hypot}=Math

// Pointer capture is local to the stick, so the other thumb remains free to
// pan the camera, pick a fish or zoom. Release on blur as well as pointerup.
function stick(interrupt){
  const pad=$('#joystick'),cap=pad.querySelector('b'),v={x:0,y:0}
  let finger,ox,oy,r
  function drag(e){
    if(finger!==e.pointerId)return
    const x=e.clientX-ox,y=e.clientY-oy,d=hypot(x,y)||.0001
    const t=clamp((d/r-.095)/.905,0,1)
    v.x=t*x/d;v.y=-t*y/d
    cap.style.transform='translate('+v.x*r+'px,'+(-v.y*r)+'px)'
    e.preventDefault()
  }
  function release(e){
    if(e?.pointerId!=null&&e.pointerId!==finger)return
    finger=null;v.x=v.y=0;cap.style.transform='';pad.classList.remove('held')
  }
  pad.onpointerdown=e=>{
    if(finger!=null)return
    const b=pad.getBoundingClientRect()
    ox=b.x+b.width*.5;oy=b.y+b.height*.5;r=b.width*.324
    finger=e.pointerId;pad.setPointerCapture(finger);pad.classList.add('held')
    interrupt();drag(e)
  }
  pad.onpointermove=drag
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=release
  window.addEventListener('blur',release)
  document.addEventListener('visibilitychange',release)
  return {v,release}
}
export function makeWalk({mount,restore,objects,identify,build}){
  const scene=new T.Scene(),light=new T.DirectionalLight(0xfff6e5,1.83)
  light.position.set(3,9,3)
  scene.add(light,new T.HemisphereLight(0xd8f4ff,0x7b91b6,1.39))
  scene.background=new T.Color(0x061526)
  scene.fog=new T.Fog(0x07192b,8,26)
  const path=halls(scene,objects),badge=$('#getGuide'),pad=$('#joystick')
  const steer=$('#steer'),home=$('#lookAhead'),stepLabel=$('#walkLabel')
  const ray=new T.Raycaster(),pt=new T.Vector3()
  let d=3,u=-.64,angle=0,bob=0,trail=true,given=false,active=false
  let loc,activeSections=[],callbacks,goal=null,recenter=false,manualView=false
  let previous='';const joystick=stick(()=>{callbacks.interrupt();manualView=false;recenter=trail})
  function updateMode(){
    steer.setAttribute('aria-pressed',trail)
    steer.textContent=trail?'길 따라 걷기':'자유 걷기'
    steer.title=trail?'시선을 기준으로 걷기':'길을 따라 걷기'
  }
  steer.onclick=()=>{callbacks.interrupt();trail=!trail;updateMode()}
  home.onclick=()=>{callbacks.interrupt();manualView=true;recenter=true}
  updateMode()
  function receive(){
    if(!active)return
    given=true;previous='';badge.hidden=true;document.body.classList.add('hasMap')
    callbacks.booklet()
  }
  badge.onclick=receive
  function reset(){joystick.release();goal=null;recenter=false}
  function start(id,pose,returning=false){
    reset();active=true
    document.body.classList.add('strolling')
    document.body.classList.toggle('hasMap',given)
    if(!returning){
      manualView=false
      const spot=path.places.find(s=>s.id===id)||path.places[0]
      d=spot.center;u=0
      if(!id){u=-.59;d=3.26}
      if(id===21&&innerWidth<innerHeight)u=-1.48
      if(id===18)d=spot.start+1.06
      if(id===3)d=spot.start+2.45
      loc=path.location(d)
      angle=!id?-.184:spot.side*PI*.5
      pose.pitch=!id?-.073:spot.side?(id===21?-.035:id===13||id===14?-.14:id===2?.183:id===5?.15:.086):.04
      pose.fov=!id?62:id===21?(innerWidth<innerHeight?79:56):72
      previous=''
    }
    loc=path.location(d)
    build(id)
  }
  function stop(){
    if(!active)return
    reset();active=false;restore();badge.hidden=true
    document.body.classList.remove('strolling','hasMap')
  }
  function move(right,front,relative){
    const advance=relative?front*cos(angle)-right*sin(angle):front
    const cross=relative?right*cos(angle)+front*sin(angle):right
    const next=clamp(d+advance,.83,path.end)
    // The lobby kiosk has an accessible aisle on its right.
    let lane=path.clampSide(next,u+cross)
    if(next<11.85&&next>3.9){
      if(next<7.9)lane=max(lane,-.018-max(0,5.57-next)*.72)
      if(next>7.15)lane=clamp(lane,-.74-max(0,8.92-next),.74+max(0,8.92-next))
    }
    bob+=hypot(next-d,lane-u)*3.97;d=next;u=lane
    loc=path.location(d)
  }
  function tapGoal(point,camera){
    ray.setFromCamera(point,camera)
    const dir=ray.ray.direction
    const length=dir.y<-.08?min(7,1.59/-dir.y):2.3
    const yaw=loc.yaw
    goal={d:clamp(d+(dir.x*sin(yaw)-dir.z*cos(yaw))*length,.83,path.end),
      u:clamp(u+(dir.x*cos(yaw)+dir.z*sin(yaw))*length,-2,2),left:3.4}
  }
  function update(t,dt,q,camera,pose,auto,keyX,keyY){
    const x=joystick.v.x+keyX,y=joystick.v.y+keyY,mag=hypot(x,y)
    let walking=false
    const ease=1-Math.exp(-dt*4.36)
    if(auto){
      const s=loc.section
      const near=abs(s.center-d)
      const pass=s.side?1-smoothstep(near,1.2,s.len*.45):0
      const target=s.side*pass*1.275
      angle=lerp(angle,target,ease*.49)
      pose.pitch=lerp(pose.pitch,s.rise?Math.sign(s.rise)*.235:s.id===3?.31:s.id===2?.145:0,ease)
      pose.fov=lerp(pose.fov,72,ease)
      move(-u*ease,(s.rise?2.18:2.87-pass*1.67)*dt,false)
      walking=true
      if(d>=path.end-.01)callbacks.ended()
    }else if(mag>.02){
      const factor=dt*3.44/max(mag,1)
      move(x*factor,y*factor,!trail);walking=true
      if(trail&&!manualView&&y>.015){
        const s=loc.section
        const pass=s.side?1-smoothstep(abs(d-s.center),1.4,s.len*.46):0
        angle=lerp(angle,pass*s.side*(camera.aspect<.8?1.025:.66),ease*.52)
        pose.pitch=lerp(pose.pitch,s.id===2?.16:0,ease*.32)
        recenter=false
      }
    }else if(goal){
      const a=goal.d-d,b=goal.u-u,r=hypot(a,b)
      const f=min(1,dt*4.36/max(.01,r))
      move(b*f,a*f,false);goal.left-=dt
      if(r<.05||goal.left<0||abs(a)<.04&&abs(goal.u-u)>.08&&goal.left<2.86)goal=null
      walking=true
    }
    if(recenter){
      angle=lerp(angle,0,ease)
      pose.pitch=lerp(pose.pitch,0,ease);pose.fov=lerp(pose.fov,72,ease)
      if(abs(angle)+abs(pose.pitch)<.012)recenter=false
    }
    const s=loc.section
    if(s.rise&&walking&&!auto)pose.pitch=lerp(pose.pitch,Math.sign(s.rise)*.245,ease)
    if(!s.rise&&walking&&!auto&&trail&&!manualView&&abs(pose.pitch)>.169)pose.pitch=lerp(pose.pitch,0,ease*.31)
    pose.x=loc.x+u*cos(loc.yaw);pose.z=loc.z+u*sin(loc.yaw)
    pose.y=loc.y+1.58+(walking?.022*sin(bob):0)+(s.id===3?.056:0)
    pose.yaw=loc.yaw+angle
    activeSections=path.visible(d)
    mount(activeSections,t,camera,q)
    for(const s of activeSections)s.update?.(t)
    if(d<22)path.greeter.agent.update(t,given)
    const current=loc.spot.id,idx=path.places.indexOf(loc.spot)
    const next=path.places[idx+1]
    const label=d>path.end-3?'출구 · 도시로 돌아가기':
      given&&d<5?'조이스틱을 위로 밀어 출발하세요':s.rise?s.rise<0?'B2로 내려가는 중':'B1로 올라가는 중':next?'다음  '+stops[next.id][0].split(' · ').at(-1):'출구'
    if(label!==previous){
      stepLabel.textContent=label;previous=label
      stepLabel.classList.toggle('exit',d>path.end-3)
      stepLabel.setAttribute('aria-label',d>path.end-3?'출구에서 도시로 돌아가기':label+' · 진행 방향 보기')
    }
    return current
  }
  function project(camera){
    const {desk}=path.greeter
    if(!given&&d<8.6){
      pt.set(.11,1.216,.567);desk.localToWorld(pt);pt.project(camera)
      const w=innerWidth,h=innerHeight
      badge.hidden=pt.z>1||abs(pt.x)>1.18||abs(pt.y)>1.09
      if(!badge.hidden){
        badge.style.left=clamp((1+pt.x)*w*.5,97,w-97)+'px'
        badge.style.top=clamp((1-pt.y)*h*.5+44,106,h-(w<700?202:134))+'px'
      }
    }else badge.hidden=true
  }
  function pick(point,camera,peek=false){
    ray.setFromCamera(point,camera)
    if(d<11&&ray.intersectObject(path.greeter.desk,true).length)return {host:true}
    if(loc.section.id===18){
      const name=identify(18,point,camera,peek)
      return name?{name,id:18}:null
    }
    const visible=activeSections.filter(s=>s.start<d+10&&s.end>d-10)
    for(const s of visible){
      if(s.sideFish){
        const fish=ray.intersectObjects(s.sideFish,false)[0]?.object.userData
        if(fish)return {name:fish.species,id:fish.room}
      }
      const hit=ray.intersectObjects(objects(s.id),false)[0]
      if(hit&&hit.distance<20){
        const name=identify(s.id,point,camera,peek)
        if(name)return {name,id:s.id}
      }
    }
    return null
  }
  stepLabel.onclick=()=>{if(d>path.end-3)callbacks.leave();else home.click()}
  return {scene,start,stop,update,project,pick,receive,reset,tapGoal,
    bind(fn){callbacks=fn},
    turn(yaw){manualView=true;angle+=yaw;angle=Math.atan2(sin(angle),cos(angle));recenter=false},
    stride(x,y){move(x,y,true)},
    status(){return [loc.last.id,loc.fraction]},
    get active(){return active},get location(){return loc},get meters(){return d},
    get distance(){return path.end},get received(){return given}}
}
