import * as T from './assets/three.module.min.js'
import {icon} from './icons.js?v=r83'
import {stick} from './joystick.js?v=r83'
const {clamp,lerp,smoothstep}=T.MathUtils
const $=s=>document.querySelector(s)
const stops={
  sky:[['스카이셔틀','elevator',10],['117층 전망대','view',15],['118층 유리 바닥','sky',13],['120층 테라스','tower',15]],
  aqua:[],
  park:[]
}
export function visits({scene,tower,camera,canvas,mobile,start,end,close}){
  const memory={},pointers=new Map(),keys=new Set()
  let parkMap
  const pose={x:0,y:1.65,z:0,pitch:0,yaw:0,fov:70}
  let paused=false,guide,followed,sequence,place='',model,room=0,elapsed=0,auto=false,tap,request=0,step,prev=0,hintUntil=0
  const controls=$('#rooms'),hint=$('#visitHint'),bar=$('.visitBar')
  const back=$('#backWalk'),tracking=$('#endFollow')
  const walking=()=>place==='aqua'&&model.walk.active
  let returnPose=null
  // Eye level in the park: the same thumb stick as the aquarium walk, plus a way back up.
  const toTop=$('#toTop'),pad=stick(()=>{if(place==='park')manual()},()=>place==='park'&&room!==model.top)
  icon(toTop,'map')
  const strolls=i=>place==='park'&&i!==model.top
  toTop.onclick=()=>select(model.top)
  function changeTitle(i){
    room=i;guide.opened(i)
    $('#visitTitle').textContent=stops.aqua[i][0]
  }
  function resumeRoute(){
    if(!returnPose){select(room===5?16:room===4?18:room);return}
    const {spot,p}=returnPose
    stopFollow();setAuto(false);manual();returnPose=null
    Object.assign(pose,p);model.walk.start(spot,pose,true)
    changeTitle(spot);back.hidden=true;elapsed=0
  }
  back.onclick=resumeRoute
  // Observation bar: zoom up to 10x, slow motion and stepping through the
  // other animals of the tank. Everything resets when the close-up ends.
  const bar2=$('#observe'),zoomOut=$('#obsZoom'),slowBtn=$('#obsSlow')
  let slow=false,vt=0
  function setZoom(z){
    const v=Math.min(10,Math.max(1,z))
    model.observe.zoom=v;zoomOut.textContent='×'+(Math.round(v*10)/10)
  }
  function stopFollow(){
    followed=null;tracking.hidden=bar2.hidden=true
    slow=false;slowBtn.setAttribute('aria-pressed','false')
    if(model?.observe){setZoom(1);model.observe.orbit=model.observe.tilt=0}
  }
  $('#obsIn').onclick=()=>setZoom(model.observe.zoom*1.5)
  $('#obsOut').onclick=()=>setZoom(model.observe.zoom/1.5)
  for(const [id,k] of [['obsL',-1],['obsR',1]])$('#'+id).onclick=()=>{
    model.observe.orbit+=k*.5
  }
  slowBtn.onclick=()=>{slow=!slow;slowBtn.setAttribute('aria-pressed',slow)}
  for(const [id,k] of [['obsPrev',-1],['obsNext',1]])$('#'+id).onclick=()=>{
    const names=model.species(room),at=names.indexOf(followed)
    if(names.length>1)follow(names[(at+k+names.length)%names.length],room)
  }
  function follow(label,id=room){
    if(!label){stopFollow();return}
    if(walking()){
      returnPose={spot:room,p:{...pose}}
      model.walk.stop();changeTitle(id)
      model.view(id,label)
    }
    back.hidden=true;followed=label;tracking.hidden=false;hintUntil=0
    bar2.hidden=false;if(model.observe)setZoom(model.observe.zoom)
    tracking.textContent=label+'  ·  전체 보기'
    icon(tracking,'back')
    model.follow(room,label,pose)
  }
  tracking.onclick=()=>returnPose&&sequence.includes(room)?resumeRoute():select(room)
  const fade=$('#fade'),skip=$('#skip')
  function message(text,skippable=false){
    hint.hidden=!text;skip.hidden=!skippable;hint.firstElementChild.textContent=text
  }
  function setAuto(value){
    auto=value
    const el=$('#tour')
    el.textContent=auto?'관람 멈춤':'자동 관람';icon(el,auto?'pause':'play')
    el.setAttribute('aria-pressed',auto)
  }
  function select(i,run=false){
    stopFollow()
    paused=false;room=i;elapsed=0;hintUntil=place==='park'&&i===model.top?1e9:run&&(place==='sky'?i===1:i===0||i===7)?4.25:0;step=tap=null
    pointers.clear();keys.clear();pad.release()
    setAuto(run)
    document.body.classList.toggle('strolling',strolls(i));document.body.classList.toggle('parkwalk',strolls(i));toTop.hidden=!strolls(i)
    if(place==='aqua'){
      model.walk.reset()
      if(sequence.includes(i)){
        returnPose=null;back.hidden=true
        model.walk.start(i,pose)
      }else{
        if(walking())returnPose={spot:model.walk.location.spot.id,p:{...pose}}
        model.walk.stop();back.hidden=false
      }
    }
    const [x,y,z,yaw,pitch,fov]=walking()?[pose.x,pose.y,pose.z,pose.yaw,pose.pitch,pose.fov]:model.view(i)
    Object.assign(pose,{x,y,z,yaw,pitch,fov})
    if(place==='aqua'){
      guide.opened(i)
      message('')
    }else{
      for(const [n,b] of [...controls.children].entries())b.setAttribute('aria-pressed',n===i)
      const current=controls.children[i]
      controls.scrollLeft=current.offsetLeft-controls.clientWidth*.5+current.clientWidth*.5
      message(place==='sky'&&i===0?'스카이셔틀':place==='park'&&i===model.top?'위에서 본 어드벤처 · 보고 싶은 곳을 눌러 내려가 보세요':place==='park'?'조이스틱으로 걷고, 드래그로 둘러보세요':'드래그로 둘러보고 바닥을 두 번 눌러 이동하세요',place==='sky'&&!i)
    }
    $('#visitTitle').textContent=stops[place][i][0]
    fade.hidden=false
    fade.getAnimations().forEach(a=>{a.currentTime=0;a.play()})
  }
  fade.onanimationend=()=>fade.hidden=true
  function leave(){
    request++
    $('#loading').hidden=true
    if(!place)return
    stopFollow();guide?.active(false);model.active(false)
    back.hidden=true;returnPose=null;toTop.hidden=true;pad.release()
    document.body.classList.remove('inside','aquatic','strolling','parkwalk')
    controls.hidden=bar.hidden=hint.hidden=fade.hidden=true
    parkMap?.hide()
    place='';pointers.clear();keys.clear();step=tap=null;prev=0
    close();end()
  }
  async function enter(which,first=0){
    if(place)leave()
    const id=++request
    close()
    $('#loading').hidden=false
    $('#loading').textContent=({sky:'서울스카이',aqua:'아쿠아리움',park:'롯데월드 어드벤처'})[which]+' 준비 중'
    try{
      if(!memory[which]){
        const mod=await (which==='sky'?import('./seoul-sky.js?v=r83'):which==='park'?import('./adventure-indoor.js?v=r83'):import('./aquarium.js?v=r83'))
        if(id!==request)return
        if(which!=='sky')stops[which]=mod.stops
        memory[which]=which==='sky'?mod.createSky(scene,tower):which==='park'?mod.createPark(mobile):mod.createAqua(mobile)
      }
    }catch(e){
      if(id!==request)return
      console.error(e);$('#loading').textContent='불러오지 못했습니다. 다시 눌러 주세요.'
      setTimeout(()=>{if(id===request)$('#loading').hidden=true},3400);return
    }
    if(id!==request)return
    $('#loading').hidden=true
    start(which);place=which;model=memory[place];model.active(true)
    document.body.classList.add('inside');document.body.classList.toggle('aquatic',place==='aqua')
    controls.replaceChildren();controls.hidden=place==='aqua';bar.hidden=false
    sequence=model.itinerary??[0,1,2,3]
    if(place==='aqua'){
      guide??=model.makeGuide(select,()=>{
        manual();tap=null;close();keys.clear();model.walk.reset()
      },follow)
      guide.bind(()=>walking()?model.walk.status():[room,0])
      model.walk.bind({
        interrupt(){guide.hide();manual();close();tap=null},
        ended(){setAuto(false)},leave,
        booklet(){guide.showSheet(true)}
      })
      guide.active(true)
    }else for(const [i,[name,symbol]] of stops[place].entries()){
      const button=document.createElement('button')
      button.dataset.room=i;button.textContent=name;icon(button,symbol)
      button.onclick=()=>select(i,!i&&place!=='park')
      controls.append(button)
    }
    if(which==='park'){parkMap??=(await import('./park-map.js?v=r83')).createParkMap(model.scene);if(id!==request)return;parkMap.show()}
    select(first,which==='sky')
  }
  $('#sky').onclick=()=>enter('sky');$('#aqua').onclick=()=>enter('aqua');$('#park').onclick=()=>enter('park')
  $('#returnCity').onclick=leave
  skip.onclick=()=>select(1,auto)
  $('#tour').onclick=()=>{
    guide?.hide()
    if(walking()){
      if(!auto&&model.walk.meters>=model.walk.distance-.01){select(0,true);return}
      model.walk.reset();keys.clear();setAuto(!auto);return
    }
    if(place==='aqua'&&returnPose){resumeRoute();setAuto(true);return}
    if(auto){setAuto(false);paused=true;return}
    if(paused){paused=false;setAuto(true);return}
    if(place==='sky'&&room===0)setAuto(true)
    else if(place==='aqua'&&(room===4||room===5))select(room===4?18:16,true)
    else if(room===sequence.at(-1)&&elapsed>stops[place][room][2])select(0,true)
    else select(room,true)
  }
  function manual(){
    if(place==='sky'&&room===0)return false
    paused=false
    if(auto)setAuto(false)
    if(place==='aqua'){
      stopFollow();model.free()
      if(!walking())back.hidden=false
    }
    step=null;hintUntil=0;return true
  }
  function zoom(scale){
    if(followed){setZoom(model.observe.zoom/scale);return}
    if(manual())pose.fov=clamp(pose.fov*scale,place==='aqua'?10:29,88)
  }
  function turn(dx,dy){
    if(!manual())return
    const k=pose.fov*.000069
    if(place==='park'&&room===model.top){
      // The overview pans like a map instead of turning the head.
      const s=2*pose.y*Math.tan(pose.fov*Math.PI/360)/innerHeight
      pose.x-=Math.cos(pose.yaw)*dx*s-Math.sin(pose.yaw)*dy*s
      pose.z-=Math.sin(pose.yaw)*dx*s+Math.cos(pose.yaw)*dy*s
      model.limit(room,pose);return
    }
    if(walking())model.walk.turn(-dx*k)
    else pose.yaw-=dx*k
    pose.pitch=clamp(pose.pitch+dy*k,-1.54,1.48)
  }
  function stride(right,front){
    if(walking()){model.walk.stride(right,front);return}
    pose.x+=right*Math.cos(pose.yaw)+front*Math.sin(pose.yaw)
    pose.z+=right*Math.sin(pose.yaw)-front*Math.cos(pose.yaw)
    model.limit(room,pose)
  }
  function moveTo(p){
    if(walking()){model.walk.tapGoal({x:p.x/innerWidth*2-1,y:1-2*p.y/innerHeight},camera);return}
    const ray=new T.Raycaster()
    ray.setFromCamera({x:p.x/innerWidth*2-1,y:1-2*p.y/innerHeight},camera)
    const dist=ray.ray.direction.y<-.1?Math.min(8,1.61/-ray.ray.direction.y):2
    const goal=ray.ray.at(dist,new T.Vector3())
    model.limit(room,goal)
    step={t:elapsed,x:pose.x,z:pose.z,target:goal}
  }
  const pinch=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
  function intercept(el,type,fn){
    el.addEventListener(type,e=>{
      if(!place||$('#leaflet').open||$('#modal').open)return
      e.stopImmediatePropagation();e.preventDefault();fn(e)
    },{capture:true,passive:false})
  }
  // Pointing at an animal shows its name and a hand cursor; clicking opens its card.
  const tip=document.createElement('div')
  tip.style.cssText='position:fixed;z-index:30;pointer-events:none;display:none;padding:5px 11px;border-radius:999px;background:rgba(4,28,40,.86);color:#eafcff;font:600 13px/1.3 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35);border:1px solid rgba(120,230,255,.55);white-space:nowrap;transform:translate(-50%,-135%)'
  document.body.append(tip)
  let hoverAt=0
  function hoverOff(){tip.style.display='none';canvas.style.cursor=''}
  function hover(e){
    if(place!=='aqua'||e.pointerType==='touch'||$('#graphics').hidden===false){hoverOff();return}
    const now=performance.now()
    if(now-hoverAt<50)return
    hoverAt=now
    const point=new T.Vector2(e.clientX/innerWidth*2-1,1-2*e.clientY/innerHeight)
    const picked=walking()?model.walk.pick(point,camera,true):null
    const name=walking()?(picked?.host?null:picked?.name):model.identify(room,point,camera,true)
    if(!name){hoverOff();return}
    tip.textContent=name
    tip.style.left=e.clientX+'px';tip.style.top=e.clientY+'px';tip.style.display='block'
    canvas.style.cursor='pointer'
  }
  canvas.addEventListener('pointerleave',hoverOff)
  intercept(canvas,'pointerdown',e=>{
    hoverOff()
    if(place==='aqua'&&guide.hide()){tap=null;return}
    if(!followed&&!manual())return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,time:performance.now(),travel:0})
    if(pointers.size>1){tap=null;pointers.forEach(p=>p.travel=500)}
  })
  intercept(canvas,'pointermove',e=>{
    const p=pointers.get(e.pointerId)
    if(!p){hover(e);return}
    hoverOff()
    const deltaX=e.clientX-p.x,deltaY=e.clientY-p.y,before=pointers.size===2?pinch():0
    p.x=e.clientX;p.y=e.clientY;p.travel+=Math.hypot(deltaX,deltaY)
    if(before)zoom(before/Math.max(2,pinch()))
    else if(followed){
      // A close-up keeps following the animal; dragging swings the camera round it.
      const o=model.observe
      o.orbit-=deltaX*.008;o.tilt=clamp(o.tilt+deltaY*.006,-1.1,1.1)
    }
    else if(e.buttons===2||e.shiftKey)stride(-deltaX*.014,deltaY*.014)
    else turn(deltaX,deltaY)
  })
  intercept(canvas,'pointerup',e=>{
    const p=pointers.get(e.pointerId);pointers.delete(e.pointerId)
    if(!p||p.travel>8||performance.now()-p.time>370)return
    if(place==='park'&&room===model.top){
      // One click on the overview drops the visitor to that spot (or the nearest ride).
      const ray=new T.Raycaster()
      ray.setFromCamera({x:p.x/innerWidth*2-1,y:1-2*p.y/innerHeight},camera)
      const to=model.dive(ray.ray)
      if(to){
        select(to.room)
        if(to.x!==undefined){Object.assign(pose,{x:to.x,z:to.z,yaw:to.yaw,pitch:to.pitch});model.limit(room,pose)}
      }
      return
    }
    if(tap&&p.time-tap.time<415&&Math.hypot(p.x-tap.x,p.y-tap.y)<27){moveTo(p);tap=null}
    else{
      tap=p
      if(place==='aqua'){
        const point=new T.Vector2(p.x/innerWidth*2-1,1-2*p.y/innerHeight)
        let picked=walking()?model.walk.pick(point,camera):null
        if(!picked&&walking()&&e.pointerType==='touch'){
          // A small fingertip margin for swimming animals. Exact hits take priority.
          for(const [x,y] of [[-8,0],[8,0],[0,7],[0,-7],[-15,0],[15,0]]){
            picked=model.walk.pick({x:point.x+2*x/innerWidth,y:point.y+2*y/innerHeight},camera)
            if(picked)break
          }
        }
        if(picked?.host){model.walk.receive();tap=null;return}
        const name=walking()?picked?.name:model.identify(room,point,camera)
        if(name)setTimeout(()=>{
          if(tap===p&&place==='aqua'&&!pointers.size&&!$('#modal').open&&$('#graphics').hidden)guide.info(name,picked?.id??room)
        },420)
      }
    }
  })
  for(const evt of ['lostpointercapture','pointercancel'])intercept(canvas,evt,e=>pointers.delete(e.pointerId))
  intercept(canvas,'wheel',e=>zoom(Math.exp(clamp(e.deltaY*.0014,-.23,.23))))
  for(const id of ['plus','minus'])intercept($('#'+id),'click',()=>zoom(id==='plus'?.8:1.25))
  window.addEventListener('keydown',e=>{
    if(!place||$('#leaflet').open||$('#modal').open||e.target.tagName==='INPUT'&&e.key!=='Escape')return
    if(e.key==='Escape'&&!$('#graphics').hidden)return
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape','Home','+','-','='].includes(e.key)&&!['KeyW','KeyA','KeyS','KeyD'].includes(e.code))return
    e.preventDefault();e.stopImmediatePropagation()
    if(e.key==='Escape'&&guide?.hide())return
    // Escape only closes the guide; leaving the aquarium takes the back button or Home.
    if(e.key==='Escape')return
    if(e.key==='Home'){leave();return}
    if(followed&&e.key.startsWith('Arrow')){
      const o=model.observe
      if(e.key==='ArrowLeft')o.orbit-=.25;else if(e.key==='ArrowRight')o.orbit+=.25
      else o.tilt=clamp(o.tilt+(e.key==='ArrowUp'?-.15:.15),-1.1,1.1)
      return
    }
    if(e.key==='+'||e.key==='='||e.key==='-'){zoom(e.key==='-'?1.25:.8);return}
    if(manual())keys.add(e.code)
  },true)
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',()=>keys.clear())
  function update(time,quality){
    const dt=prev?clamp(time-prev,0,.1):0;prev=time
    // Animation time slows while the observation bar's slow mode is on.
    vt=vt?vt+dt*(followed&&slow?.25:1):time
    time=vt
    if(!paused&&(place!=='sky'||room!==0||auto))elapsed+=dt
    const list=stops[place],shuttle=place==='sky'&&room===0
    if(!walking()&&elapsed>list[room][2]&&(shuttle||auto)){
      const next=sequence[sequence.indexOf(room)+1]
      if(next===undefined)setAuto(false)
      else select(next,auto)
    }
    const val=key=>+keys.has(key)
    if(walking()){
      if([...keys].some(key=>key.startsWith('Arrow')))turn(311*dt*(val('ArrowLeft')-val('ArrowRight')),211*dt*(val('ArrowUp')-val('ArrowDown')))
      const id=model.walk.update(time,dt,quality,camera,pose,auto,val('KeyD')-val('KeyA'),val('KeyW')-val('KeyS'))
      if(id!==room)changeTitle(id)
    }else if(keys.size){
      turn(250*dt*(val('ArrowLeft')-val('ArrowRight')),250*dt*(val('ArrowUp')-val('ArrowDown')))
      stride((val('KeyD')-val('KeyA'))*dt*2.5,(val('KeyW')-val('KeyS'))*dt*2.5)
    }
    if(place==='park'&&room!==model.top&&(pad.v.x||pad.v.y)){step=null;stride(pad.v.x*dt*3.2,pad.v.y*dt*3.2)}
    if(step){
      const k=smoothstep(elapsed-step.t,0,.79)
      pose.x=lerp(step.x,step.target.x,k);pose.z=lerp(step.z,step.target.z,k)
      model.limit(room,pose)
      if(k===1)step=null
    }
    if(!walking()&&place==='aqua')model.swim(time,camera,quality,room)
    const status=walking()||paused&&place==='aqua'?null:model.update(room,elapsed,pose,auto,followed)
    if(place==='park')parkMap?.update(pose)
    if(status)message(status,true)
    else if(elapsed>=hintUntil)hint.hidden=true
    camera.clearViewOffset()
    camera.fov=pose.fov+(camera.aspect<.8&&!followed?place==='sky'&&room===0?22:10:0)
    camera.near=place==='sky'?.18:place==='park'?.1:.046;camera.far=place==='sky'?12000:place==='park'?400:145
    camera.position.set(pose.x,pose.y,pose.z);camera.rotation.set(pose.pitch,-pose.yaw,0,'YXZ')
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    if(walking()){model.walk.project(camera);guide.progress()}
  }
  document.addEventListener('pointerdown',e=>{
    if(place==='aqua'&&!e.target.closest('#guidePanel,#routeDock,canvas,#leaflet')){tap=null;guide.hide()}
  })
  return {enter,leave,update,select,get place(){return place},get room(){return room},get model(){return model}}
}
