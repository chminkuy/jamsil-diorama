import {population} from './schools.js?v=r83'
import {visits} from './visit.js?v=r83'
import {roads} from './roads.js?v=r83'
import * as T from './assets/three.module.min.js'
import {icon} from './icons.js?v=r83'
import {createTower} from './jamsil-landmark.js?v=r83'
import {createAdventure} from './jamsil-adventure.js?v=r83'
import {createIsland} from './jamsil-magic.js?v=r83'
import {createStation} from './jamsil-station.js?v=r83'
import {promenade} from './promenade.js?v=r83'
import {createTraffic} from './jamsil-traffic.js?v=r83'
import {walkers, lights} from './park-life.js?v=r83'
import {environment} from './environment.js?v=r83'
import {optics} from './optics.js?v=r83'
import {weather} from './weather.js?v=r83'
import {city} from './city.js?v=r83'

const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const {min,max,sin,cos,PI,hypot,atan2}=Math
const {clamp,lerp}=T.MathUtils
async function loadMap(){
  for(let attempt=0;attempt<2;attempt++){
    try{
      const response=await fetch('./assets/jamsil.json')
      if(response.ok)return await response.json()
    }catch{}
  }
  $('#loading').textContent='지도를 불러오지 못했습니다. 새로고침해 주세요.'
  throw new Error('Map data unavailable')
}
const map=await loadMap()
const canvas=$('#scene')
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.65,12000)
let renderer
try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
}catch(e){
  $('#loading').textContent='3D 장면을 보려면 브라우저에서 WebGL 2를 활성화해 주세요.'
  throw e
}
const env=environment(scene,renderer,map,mobile)
const town=city(scene,map,mobile)
const landmarks=[createTower(T),createIsland(T),createAdventure(T),createStation(T)]
for(const item of landmarks)scene.add(item.group)
const walkway=promenade(scene,town.loop)
const traffic=createTraffic(T,map)
const streets=roads(T,scene,map,mobile)
const updateWalkers=walkers(scene,town.loop,mobile)
const streetlights=lights(scene,map)
scene.add(traffic.group)
const [tower,island]=landmarks
const rides=island.rides||[]
const snowfall=weather(scene,mobile)
const render=optics(renderer)
let buildingDetails,loadingFacades=false
function loadNearby(){
  if(loadingFacades||camera.position.y>260)return
  loadingFacades=true
  import('./jamsil-facades.js?v=r83').then(({createFacades})=>{
    buildingDetails=createFacades(T,scene,map)
    buildingDetails.setNight(town.night.value);buildingDetails.setSeason(season)
    changed=refresh=true
  }).catch(e=>{loadingFacades=false;console.error(e)})
}
let W,H,portrait,selected=0,changed=true,refresh=true
let mode=3,quality=3,tiltShift=false,precipitation=true
let frames=0,frameStart=0,fastIntervals=0,slowIntervals=0
let t=0,previousTime=0
const settingsKey='jamsil.render.2'
try{
  const config=JSON.parse(localStorage.getItem(settingsKey))
  if(config&&[-1,0,1,2,3].includes(config.mode)){
    // Previous releases saved the defaults on first load, even without a click.
    const legacyDefaults=!config.defaultsUpdated&&config.mode===-1&&(config.school??1)===1
    if(!legacyDefaults){
      mode=config.mode
      quality=mode===-1?(mobile?1:2):mode
      if([0,1,2].includes(config.school))population.mode=config.school
    }
    tiltShift=!!config.tiltShift
    precipitation=config.precipitation!==false
  }
}catch{}
const pairs=[[$('#more'),$('#views')],[$('#tune'),$('#graphics')]]
function closePanels(){
  for(const [button,panel] of pairs){button.setAttribute('aria-expanded','false');panel.hidden=true}
}
for(const [button,panel] of pairs){
  button.onclick=()=>{
    const open=panel.hidden
    closePanels()
    button.setAttribute('aria-expanded',open);panel.hidden=!open
  }
  panel.querySelector('[data-close]').onclick=()=>{closePanels();button.focus()}
}
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.flyout,#more,#tune'))closePanels()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanels()})
function preferences(){
  all('[data-school]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.school===population.mode))
  const name=['가벼움','보통','최고','울트라'][quality]
  all('[data-quality]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.quality===mode))
  $('#tilt').setAttribute('aria-checked',tiltShift);$('#weather').setAttribute('aria-checked',precipitation)
  $('#qualityNote').textContent=mode<0?'현재 ‘'+name+'’ 품질입니다. 움직임이 느려지면 해상도와 세부 묘사를 자동으로 조정합니다.':
    ['해상도와 그리는 거리를 줄여 기기 부담을 낮춥니다.','화질과 움직임의 균형을 맞춥니다.','나무와 그림자, 반사를 세밀하게 보여 줍니다.','먼 거리의 수목과 건물까지 가장 세밀하게 그립니다. 고성능 기기에 권장합니다.'][quality]
  try{localStorage.setItem(settingsKey,JSON.stringify({mode,tiltShift,precipitation,school:population.mode,defaultsUpdated:true}))}catch{}
  changed=refresh=true
}
function setResolution(){
  const pixelBudget=(mobile?[.48,.93,1.96,2.88]:[.89,1.74,3.35,5.8])[quality]*1e6
  renderer.setPixelRatio(min(devicePixelRatio,[1,1.5,2,2.5][quality],Math.sqrt(pixelBudget/(W*H))))
  renderer.setSize(W,H,false)
  renderer.shadowMap.needsUpdate=true
  frameStart=frames=slowIntervals=fastIntervals=0
  preferences()
}
all('[data-quality]').forEach(b=>b.onclick=()=>{
  mode=+b.dataset.quality;quality=mode===-1?(mobile?1:2):mode
  setResolution()
})
all('[data-school]').forEach(b=>b.onclick=()=>{
  population.mode=+b.dataset.school
  preferences()
})
$('#tilt').onclick=()=>{tiltShift=!tiltShift;preferences()}
$('#weather').onclick=()=>{precipitation=!precipitation;preferences()}
rides.forEach((ride,i)=>{
  const b=document.createElement('button')
  b.textContent=ride.name;b.dataset.view=11+i;b.setAttribute('aria-pressed','false')
  $('#rideList').append(b)
})
function adaptive(now){
  if(mode!==-1)return
  if(!frameStart){frameStart=now;frames=0;return}
  frames++
  const elapsed=now-frameStart
  if(elapsed<1900)return
  const fps=frames*1000/elapsed
  slowIntervals=fps<(mobile?26:42)?slowIntervals+1:0
  fastIntervals=fps>(mobile?47:56)?fastIntervals+1:0
  frameStart=now;frames=0
  if(quality>0&&slowIntervals>=2){quality--;setResolution()}
  else if(quality<(mobile?1:2)&&fastIntervals>=7){quality++;setResolution()}
}
let drive=false,driveStart=0,skyline=true,animation=null,walk=false,walkStart=0,play=false,hour=14,season=0
let orbit={x:0,y:0,z:0,d:1000,angle:.55,tilt:.43}
const aim=new T.Vector3()
function fromPath(u,height,dist,turn,tilt){
  const p=town.loop.getPointAt(u),q=town.loop.getTangentAt(u)
  const a=atan2(-q.x,-q.z)+turn
  const r=dist*cos(tilt)
  return [p.x-r*sin(a)+q.z*1.1,height-dist*sin(tilt),p.z-r*cos(a)-q.x*1.1,dist,a,tilt]
}
function view(id){
  // x/y/z denote the orbit centre in local east/up/south metres.
  const positions=[
    [-8,206,195,1160,.475,.39],
    [23,488,1,198,-2.98,.76],
    [185,5,306,97,2.37,.235],
    [-216,19,401,264,.42,.44],
    [-207,4,-83,240,-.38,.68],
    fromPath(.544,3.25,17,.005,.06),
    [-221,18,407,71,-2.65,.19],
    [-222,19,420,228,.33,.44],
    [238.3,1.15,276.24,5.88,-1.64,.165],
    [18.8,5.25,46,26,.18,.035],
    [-10,165,175,1030,.74,.34],
    ...rides.map(r=>r.view)
  ]
  let [x,y,z,d,angle,tilt]=positions[id]
  if(portrait){d*=([1.16,1.05,1.02,1.11,1.07,1,1.09,1.08,1,1.08,1.15][id]||1.03);if(id===0){x=-17;tilt=.46}}
  if(id===0&&!portrait&&H<520){d*=1.082;y+=7}
  if(id===0&&!portrait&&W/H<1.3){x-=35;d*=1.075}
  return {x,y,z,d,angle,tilt}
}
function resize(){
  W=innerWidth;H=innerHeight;portrait=W<=860&&W<H
  setResolution()
  camera.aspect=W/H;camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(23*PI/180)*max(1,(portrait?1.04:1.19)/camera.aspect)))
  camera.clearViewOffset()
  if(portrait)camera.setViewOffset(W,H,0,min(86,H*.11),W,H)
  camera.updateProjectionMatrix()
  if(!animation&&selected>=0)orbit=view(selected)
  changed=refresh=true
}
function setCamera(){
  const {x,y,z,d,angle,tilt}=orbit
  document.body.classList.toggle('near',d<780||tilt>.52)
  const r=d*cos(tilt)
  const near=clamp(d*.003,.17,1.8)
  if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
  aim.set(x,y,z);camera.position.set(x+r*sin(angle),max(1.02,y+d*sin(tilt)),z+r*cos(angle))
  camera.lookAt(aim);camera.updateMatrixWorld()
  $('#compass').style.transform='rotate('+angle+'rad)'
}
function mark(id){
  selected=id
  $('#rideBar').hidden=!drive
  $('#more').classList.toggle('active',id>=5)
  all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.view===id))
  $('#walk').setAttribute('aria-pressed',walk)
  $('#walk span').textContent=walk?'산책 멈춤':'호수 산책'
  icon($('#walk'),walk?'pause':'walk')
}
function manual(){
  if(riding)endRide()
  animation=null
  if(walk||drive||selected!==-1){walk=drive=false;mark(-1)}
  changed=true
}
// First-person ride: the camera is bolted to a seat on the moving machine.
let riding=null,savedRide=null,boardIdx=-1
const lookEuler=new T.Euler(0,0,0,'YXZ'),lookQuat=new T.Quaternion(),seatPos=new T.Vector3(),seatQuat=new T.Quaternion(),seatScale=new T.Vector3()
function nearestRide(){
  if(riding||visit.place||orbit.d>300)return -1
  let best=-1,bestDistance=120
  rides.forEach((r,i)=>{
    if(!r.ride)return
    const d=hypot(orbit.x-r.anchor[0],orbit.z-r.anchor[2])
    if(d<bestDistance){bestDistance=d;best=i}
  })
  return best
}
function showBoard(){
  const i=riding?riding.idx:nearestRide()
  if(i===boardIdx)return
  boardIdx=i
  $('#boardBar').hidden=i<0
  if(i>=0&&!riding)$('#board span').textContent=rides[i].name+' 탑승 체험'
}
function startRide(i){
  const r=rides[i]
  if(!r?.ride||riding)return
  savedRide={orbit:{...orbit},selected,skyline}
  manual();closePanels();skyline=false
  r.ride.board(t)
  riding={idx:i,yaw:0,pitch:0,start:t,seat:r.ride.seat}
  camera.near=.12;camera.updateProjectionMatrix()
  $('#board span').textContent='내리기 (Esc)'
  boardIdx=i;$('#boardBar').hidden=false
  changed=refresh=true
}
function endRide(){
  if(!riding)return
  rides[riding.idx].ride.leave()
  riding=null;boardIdx=-2
  orbit={...savedRide.orbit};skyline=savedRide.skyline;mark(savedRide.selected)
  changed=refresh=true
}
function lookAround(dx,dy){
  riding.yaw=clamp(riding.yaw+dx*.005,-2.4,2.4)
  riding.pitch=clamp(riding.pitch+dy*.005,-1.3,1.3)
}
function fly(to,ms=1350){
  to.angle=orbit.angle+atan2(sin(to.angle-orbit.angle),cos(to.angle-orbit.angle))
  animation={start:performance.now(),from:{...orbit},to,ms}
  changed=true
}
function chooseSeason(i){
  if(season===i)return
  season=i
  all('#season button').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
  streets.setSeason(i);town.season(i);env.season(i);walkway.setSeason?.(i);island.setSeason?.(i);buildingDetails?.setSeason(i)
  for(const item of landmarks)item.setSeason?.(i)
  renderer.shadowMap.needsUpdate=true
  changed=refresh=true
}
function go(id){
  if(visit.place)visit.leave()
  drive=false;closePanels()
  if(id===10){playback(false);setHour(21)}
  if(id===5)chooseSeason(0)
  skyline=id===0||id===10
  walk=false;mark(id)
  fly(view(id),id>=11?1050:1440)
}
function stroll(t){
  const u=(.527+t*.00078)%1
  const p=town.loop.getPointAt(u),ahead=town.loop.getPointAt((u+.008)%1)
  const tangent=town.loop.getTangentAt(u)
  p.x+=tangent.z*1.45;p.z-=tangent.x*1.45
  const a=atan2(p.x-ahead.x,p.z-ahead.z)+.17
  const r=19
  return {x:p.x-r*sin(a),z:p.z-r*cos(a),y:1.47,d:hypot(r,.54),tilt:atan2(.54,r),angle:a}
}
all('[data-view]').forEach(b=>b.onclick=()=>go(+b.dataset.view))
$('#walk').onclick=()=>{
  closePanels()
  if(walk){manual();return}
  drive=skyline=false;walk=true;mark(-1)
  fly(stroll(0),1750)
  walkStart=t+animation.ms*.001
}
$('#drive').onclick=()=>{
  closePanels()
  drive=true;walk=skyline=false;mark(-1)
  fly(traffic.drive(0),1690);driveStart=t+1.69
}
$('#stopDrive').onclick=manual
$('#board').onclick=()=>riding?endRide():startRide(boardIdx)
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
function focus(x,y){
  manual()
  ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},camera)
  const hit=ray.intersectObjects([...landmarks.map(a=>a.group),town.cityMesh],true)[0]
  const land=ray.ray.intersectPlane(plane,new T.Vector3())
  const p=hit&&(!land||hit.distance<=land.distanceTo(camera.position))?hit.point:land
  if(!p)return
  skyline=false
  fly({...orbit,x:clamp(p.x,-1040,1040),y:clamp(p.y,0,555),z:clamp(p.z,-990,1050),d:clamp(orbit.d*.34,6,370),tilt:max(.18,orbit.tilt)},940)
}
function zoom(factor,smooth=false){
  manual()
  const d=clamp(orbit.d*factor,3.2,2320)
  // The aerial composition aims high to include the crown. Bring that
  // target down to eye level during zoom, preserving a picked landmark.
  const y=skyline?clamp(1.45+(orbit.y-1.45)*d/orbit.d,1.45,320):orbit.y
  if(smooth)fly({...orbit,d,y},330)
  else {orbit.d=d;orbit.y=y}
}
function move(dx,dy){
  const {d,angle}=orbit
  const factor=d*Math.tan(camera.fov*PI/360)*2/H
  orbit.x=clamp(orbit.x-(dx*cos(angle)+dy*sin(angle))*factor,-1040,1040)
  orbit.z=clamp(orbit.z-(dy*cos(angle)-dx*sin(angle))*factor,-990,1050)
}
function rotate(dx,dy){
  orbit.angle-=dx*.005
  orbit.tilt=clamp(orbit.tilt+dy*.0044,Math.max(-.95,Math.asin(clamp((1.08-orbit.y)/orbit.d,-1,1))),1.53)
}
const pointers=new Map()
const pinch=()=>{const [a,b]=pointers.values();return hypot(a.x-b.x,a.y-b.y)}
let tap=null
canvas.onpointerdown=e=>{
  if(!riding)manual();canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),travel:0})
  if(pointers.size>1){tap=null;pointers.forEach(p=>p.travel=100)}
}
canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y,dist=pointers.size===2?pinch():0
  p.x=e.clientX;p.y=e.clientY;p.travel+=hypot(dx,dy)
  if(riding){if(pointers.size===1)lookAround(dx,dy);changed=true;return}
  if(dist>0){zoom(dist/max(pinch(),2));move(dx/2,dy/2)}
  else if(e.buttons===2||e.shiftKey)move(dx,dy)
  else if(pointers.size===1)rotate(dx,dy)
  changed=true
}
canvas.onpointerup=e=>{
  const p=pointers.get(e.pointerId);pointers.delete(e.pointerId)
  if(!p||riding||p.travel>7||performance.now()-p.t>320||e.button!==0)return
  if(tap&&p.t-tap.t<390&&hypot(p.x-tap.x,p.y-tap.y)<24){focus(p.x,p.y);tap=null}
  else {
    tap=p
    if(orbit.d<1700&&camera.position.y>1){
      ray.setFromCamera({x:p.x/W*2-1,y:1-p.y/H*2},camera)
      const hit=ray.intersectObject(tower.group,true)[0],hall=ray.intersectObject(landmarks[2].group,true)[0]
      if(hit||hall){
        const {x,y,z}=(hit&&(!hall||hit.distance<hall.distance)?hit:hall).point
        const venue=hall&&(!hit||hall.distance<hit.distance)?'park':y>157&&Math.abs(x-16)<49?'sky':x>57&&x<300&&z<91&&z>-226&&y>3?'aqua':''
        if(venue){
          const link=tap
          setTimeout(()=>{if(tap===link&&!pointers.size&&!visit.place&&!dlg.open){tap=null;visit.enter(venue)}},405)
        }
      }
    }
    if(orbit.d<400&&rides.length){
      ray.setFromCamera({x:p.x/W*2-1,y:1-p.y/H*2},camera)
      let nearest=Infinity,index=-1
      for(let j=0;j<rides.length;j++){
        const root=rides[j].objects
        const hit=root&&ray.intersectObjects(root,true)[0]
        if(hit&&hit.distance<nearest){nearest=hit.distance;index=j}
      }
      if(index>=0){tap=null;go(11+index)}
    }
  }
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.oncontextmenu=e=>e.preventDefault()
canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  if(riding)return
  zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?.025:e.ctrlKey?.008:.0015),-.27,.27)))
},{passive:false})
$('#plus').onclick=()=>zoom(.71,true)
$('#minus').onclick=()=>zoom(1.4,true)
$('#north').onclick=()=>{manual();fly({...orbit,angle:0},750)}
window.addEventListener('keydown',e=>{
  if($('#modal').open||e.target.tagName==='INPUT')return
  if(e.key==='Escape'&&riding){endRide();return}
  if(e.key==='Home')go(0)
  if(e.key==='+'||e.key==='=')zoom(.85)
  if(e.key==='-')zoom(1.16)
  if(e.key.startsWith('Arrow')&&riding){
    e.preventDefault();lookAround(({ArrowLeft:30,ArrowRight:-30})[e.key]||0,({ArrowUp:-24,ArrowDown:24})[e.key]||0);changed=true;return
  }
  if(e.key.startsWith('Arrow')){
    manual();e.preventDefault()
    rotate(({ArrowLeft:16,ArrowRight:-16})[e.key]||0,({ArrowUp:14,ArrowDown:-14})[e.key]||0)
  }
})
const points=[
 ['롯데월드타워',16,440,0,1,33],
 ['매직아일랜드',-222,45,411,3,25],
 ['잠실역 사거리',-210,1,-78,4,55],
 ['동호',238,0,146,-1],
 ['서호',-284,0,527,-1],
 ...rides.map((r,i)=>[r.name,...r.anchor,i+11,21])
].map(([label,x,y,z,id,h])=>{
  const el=document.createElement(id<0?'span':'button')
  el.textContent=label;el.className=id<0?'lake':id===1?'marker tower':'marker'
  if(id>=0){
    if(id>=11){el.classList.add('rideTag');icon(el,'wheel')}
    el.onclick=()=>go(id);el.style.setProperty('--stem',h+'px')
  }
  $('#labels').append(el)
  return {el,pos:new T.Vector3(x,y,z),id,h:h||0}
})
function updateOverlay(){
  const occupied=[]
  for(const {el,pos,id,h} of points){
    const p=pos.clone().project(camera)
    const x=(p.x+1)*W/2+(id===1?(portrait?61:95):0),y=(1-p.y)*H/2-(id===1?-15:h)
    const left=id<0?26:48
    const visible=(!portrait||id!==1||x<W-72)&&p.z<1&&p.z>0&&x>left&&x<W-47&&y<(portrait?H-184:H-(H<520?64:88))&&y>(portrait?88:54)&&
      !(portrait&&id===4)&&(id>=11?orbit.d<=450&&orbit.d>123&&selected!==id&&aim.distanceTo(pos)<241:orbit.d>460)&&!walk&&!drive&&
      !(x<(W<861?146:190)&&!portrait&&y>H*.24&&y<H*.72)&&
      !occupied.some(o=>Math.abs(o.x-x)<(id<0?55:96)&&Math.abs(o.y-y)<(id<0?20:41))
    el.hidden=!visible;el.style.display=visible?'':'none'
    if(!visible)continue
    occupied.push({x,y})
    el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,'+(id<0?'-50%':'-100%')+')'
  }
  const m=2*orbit.d*Math.tan(camera.fov*PI/360)/H
  const scale=[1,2,5,10,20,50,100,200,500].reduce((n,a)=>Math.abs(a/m-78)<Math.abs(n/m-78)?a:n)
  $('#metric').textContent=scale+' m';$('.scale i').style.width=(scale/m)+'px'
}
$('#pins').onclick=()=>{
  $('#labels').hidden=!$('#labels').hidden
  $('#pins').setAttribute('aria-pressed',!$('#labels').hidden)
}
function setHour(h){
  hour=h
  const {night,dusk}=env.setTime(h)
  town.night.value=night;walkway.setNight(night);buildingDetails?.setNight(night)
  streets.setNight(night);traffic.setNight(night);streetlights(night)
  for(const item of landmarks)item.setNight(night,dusk)
  document.body.classList.toggle('dark',night>.45)
  const minutes=Math.round(h*60)
  const value=String(Math.floor(minutes/60)).padStart(2,0)+':'+String(minutes%60).padStart(2,0)
  $('#hour').value=minutes
  $('#hour').setAttribute('aria-valuetext',value)
  $('output').textContent=value
  const clock=$('.clock'),symbol=night>.45?'moon':'sun'
  if(clock.dataset.icon!==symbol){clock.dataset.icon=symbol;icon(clock,symbol)}
  changed=refresh=true
}
function playback(state){
  play=state
  const btn=$('#play')
  btn.setAttribute('aria-pressed',play)
  btn.title=play?'타임랩스 일시정지':'타임랩스 재생'
  btn.setAttribute('aria-label',btn.title)
  icon(btn,play?'pause':'play')
}
$('#play').onclick=()=>playback(!play)
$('#hour').oninput=e=>{playback(false);setHour(+e.target.value/60)}
all('#season button').forEach((b,i)=>b.onclick=()=>chooseSeason(i))
const dlg=$('#modal')
for(const id of ['info','help'])$('#'+id).onclick=()=>{
  const info=id==='info'
  $('#sources').hidden=!info;$('#instructions').hidden=info
  $('#modal h2').textContent=info?'제작 기준':'조작 방법'
  dlg.showModal()
}
$('.dialogHead button').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
const fs=$('#expand')
if(document.fullscreenEnabled){
  fs.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  document.onfullscreenchange=()=>{
    const active=!!document.fullscreenElement
    fs.title=active?'전체 화면 종료':'전체 화면'
    fs.setAttribute('aria-label',fs.title);icon(fs,active?'collapse':'expand')
  }
}else fs.style.display='none'
let savedCity
const visit=visits({scene,tower,camera,canvas,mobile,close:closePanels,
  start(which){
    savedCity={orbit:{...orbit},selected:animation?-1:selected,skyline,playing:play}
    manual();pointers.clear();tap=null
    if(which!=='sky')playback(false)
    renderer.shadowMap.needsUpdate=true;refresh=changed=true
  },
  end(){
    orbit={...savedCity.orbit};skyline=savedCity.skyline
    mark(savedCity.selected);playback(savedCity.playing)
    camera.far=12000;camera.rotation.order='XYZ';resize()
    orbit={...savedCity.orbit};renderer.shadowMap.needsUpdate=true
  }
})
window.addEventListener('resize',resize)
resize();setHour(14)
let last=0,reflectionTime=0,lightTime=0
const frustum=new T.Frustum(),combined=new T.Matrix4(),waterBounds=new T.Box3(new T.Vector3(-406,-4,-55),new T.Vector3(430,0,610))
function animate(now){
  requestAnimationFrame(animate)
  if(document.hidden||dlg.open){last=previousTime=now;frameStart=0;return}
  if(mobile&&now-last<14&&!changed)return
  t+=previousTime?clamp((now-previousTime)*.001,0,.1):0;previousTime=now
  if(play&&now-lightTime>=55){
    setHour((hour+min(140,now-lightTime)*.00054)%24);lightTime=now
  }else if(!play)lightTime=now
  if(animation){
    const {from,to,start,ms}=animation
    const f=clamp((now-start)/ms,0,1),k=f*f*(3-2*f)
    for(const key in orbit)orbit[key]=lerp(from[key],to[key],k)
    if(ms>=900)orbit.d+=sin(k*PI)*min(180,hypot(to.x-from.x,to.z-from.z)*.21)
    if(f===1)animation=null
    changed=true
  }else if(walk){orbit=stroll(max(0,t-walkStart));changed=true}
  else if(drive){orbit=traffic.drive(max(0,t-driveStart));changed=true}
  adaptive(now)
  if(visit.place){
    visit.update(t,quality)
    if(visit.place==='aqua'||visit.place==='park'){
      render(visit.model.scene,camera,quality,visit.place==='park'?.3:.26,false,12)
      last=now;changed=false;return
    }
  }
  const inSky=visit.place==='sky',range=inSky?542:riding?150:orbit.d
  if(riding){
    island.update(t,camera,quality)
    riding.seat.updateWorldMatrix(true,false)
    riding.seat.matrixWorld.decompose(seatPos,seatQuat,seatScale)
    lookQuat.setFromEuler(lookEuler.set(riding.pitch,riding.yaw,0))
    camera.position.copy(seatPos);camera.quaternion.copy(seatQuat).multiply(lookQuat);camera.updateMatrixWorld()
    aim.copy(seatPos)
    frustum.setFromProjectionMatrix(combined.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    if(t-riding.start>rides[riding.idx].ride.duration)endRide()
    changed=true
  }else if(changed||inSky){
    if(inSky)aim.set(16,0,0)
    else {setCamera();updateOverlay()}
    frustum.setFromProjectionMatrix(combined.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  }
  const lakeVisible=frustum.intersectsBox(waterBounds)
  loadNearby()
  const night=town.night.value
  env.configure(quality,aim,range,t)
  streets.update(t,camera,quality,hour)
  traffic.update(t,hour);updateWalkers(t,camera,range,hour,quality,season)
  walkway.update(camera,quality)
  town.trees.update(t,camera,quality)
  buildingDetails?.update(t,camera,quality)
  island.setDensity?.(.28+.72*T.MathUtils.smoothstep(hour,6,10)*(1-T.MathUtils.smoothstep(hour,20,24)))
  for(const item of landmarks)if(!(riding&&item===island))item.update?.(t,camera,quality,hour)
  showBoard()
  snowfall.update(t,camera,season,night,quality,precipitation&&!inSky)
  env.prepare(camera,t,range)
  if(lakeVisible&&(refresh||now-reflectionTime>(changed||inSky?[135,80,50,34]:[740,290,165,95])[quality])){
    const wasVisible=snowfall.field.visible;snowfall.field.visible=false
    env.reflect(camera);env.prepare(camera,t,range)
    snowfall.field.visible=wasVisible;reflectionTime=now;refresh=false
  }
  if(!inSky&&t>.22&&quality>0){
    env.capture(t,hour,season,[tower.group,snowfall.field])
    env.prepare(camera,t,range)
  }
  render(scene,camera,quality,night,tiltShift&&!inSky&&!riding,range)
  last=now;changed=false
}
animate(performance.now())
$('#loading').hidden=true
canvas.addEventListener('webglcontextrestored',()=>{
  renderer.shadowMap.needsUpdate=true
  changed=refresh=true
})
