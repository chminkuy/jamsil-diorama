// Floor-plan map of the indoor park, rendered from the 3D model itself: an
// orthographic camera looks straight down and a clipping plane cuts the hall
// just above each floor, so every floor gets its own cross-section. Ride
// numbers follow the official guide map. Local frame: x runs along the hall
// (east +x), z across it (lake side +z, drawn downwards).
import * as T from './assets/three.module.min.js'
import {icon} from './icons.js?v=r97'

const GUIDE='https://adventure.lotteworld.com/usage-guide/service/guide-map'
const FLOORS=['1F','2F','3F','4F','B1']
const ORDER=[4,0,1,2,3]                  // tabs read from the bottom up
const CUT=[3.5,10.2,16.7,23.2,-.8]      // clip height above each floor (decks are at 0, 7, 13.5, 20, -3.7)
const COLOR=['#2f8f6b','#3a7bc8','#b8791f','#8a4fb5','#5c7f2e']
const VIEW={x:122,z:40}                  // half extents of the drawn area
const PX=4                               // render pixels per metre
// [number, name, floor index, x, z]. Positions are read from an isometric drawing, so they are approximate.
const KIDS=[[25,'카트라이더'],[24,'어린이동화극장'],[14,'황야의 무법자'],[15,'키즈토리아'],[16,'드래곤 와일드슈팅'],[17,'어린이범퍼카'],
  [18,'햇님달님'],[19,'점핑피쉬'],[20,'언더씨킹덤'],[21,'유레카'],[22,'스윙팡팡'],[23,'매직붕붕카']].map(([n,name],k)=>[n,name,0,27+4.5*k,-29.4,1])
const SPOTS=[
  [6,'신밧드의 모험',0,-92,-19.5],[7,'리뉴얼 오픈 예정',0,-105,0],[8,'후룸라이드',0,-76,30],
  [9,'회전바구니',0,-48,21],[10,'로티트레인',0,50,8],[11,'배틀그라운드',0,101,-18],[12,'플라이벤처',0,101,18],[13,'회전목마',0,81,0],
  ...KIDS,
  [27,'범퍼카',1,30,-29],[26,'후렌치 레볼루션',1,74,-25],
  [28,'콩X고질라 더 라이드',2,-70,-29],[29,'월드모노레일',2,-20,26],['저','민속박물관 저자거리',2,58,30.8],
  [31,'파라오의 분노',3,20,-29],[32,'어크로스다크',3,60,30],[30,'풍선비행',3,70,-29],
  [1,'드림보트',4,0,-15.7],[2,'4D슈팅씨어터',4,-33,9],[3,'와일드밸리',4,-33,3],[4,'와일드정글',4,-33,-3],[5,'와일드윙',4,-33,-9]
]
const level=y=>y<-1?4:y>60?0:y>16?3:y>10?2:y>4?1:0

// Draw each floor once with a temporary renderer, then let the GL context go.
function renderFloors(scene){
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  const w=VIEW.x*2*PX,h=VIEW.z*2*PX
  renderer.setPixelRatio(1);renderer.setSize(w,h,false)
  const cam=new T.OrthographicCamera(-VIEW.x,VIEW.x,-VIEW.z,VIEW.z,.1,400)
  cam.up.set(0,0,-1);cam.position.set(0,150,0);cam.lookAt(0,0,0)
  const {background,fog}=scene
  scene.background=new T.Color(0xe9f3f8);scene.fog=null
  const fill=new T.AmbientLight(0xffffff,2.4);scene.add(fill)
  const urls=CUT.map(y=>{
    renderer.clippingPlanes=[new T.Plane(new T.Vector3(0,-1,0),y)]
    renderer.render(scene,cam)
    return renderer.domElement.toDataURL('image/jpeg',.86)
  })
  scene.remove(fill);scene.background=background;scene.fog=fog
  renderer.dispose();renderer.forceContextLoss()
  return urls
}

export function createParkMap(scene){
  const bar=document.querySelector('.visitBar'),tour=document.querySelector('#tour')
  const toggle=document.createElement('button')
  toggle.id='parkMapToggle';toggle.hidden=true;toggle.textContent='지도';icon(toggle,'map')
  toggle.setAttribute('aria-controls','parkMap');toggle.setAttribute('aria-expanded','false')
  bar.insertBefore(toggle,tour)
  const panel=document.createElement('section')
  panel.id='parkMap';panel.className='glass';panel.hidden=true;panel.setAttribute('aria-label','어드벤처 실내 지도')
  const spots=SPOTS.map(([n,name,f,x,z,kid])=>`<g class="spot${kid?' kid':''}" data-f="${f}" transform="translate(${x} ${z})"><title>${n}번 ${name} (${FLOORS[f]})</title><circle r="${kid?2.3:3.8}" fill="${COLOR[f]}"/><text y="${kid?1.1:1.6}">${n}</text></g>`).join('')
  panel.innerHTML=`
<div class="pmHead"><b>어드벤처 실내 지도</b><span id="pmFloor"></span></div>
<div class="pmTabs" role="tablist">${ORDER.map(i=>`<button role="tab" data-f="${i}" style="--c:${COLOR[i]}">${FLOORS[i]}</button>`).join('')}</div>
<div class="pmStage">
 <img alt="" draggable="false">
 <svg viewBox="${-VIEW.x} ${-VIEW.z} ${VIEW.x*2} ${VIEW.z*2}" role="img" aria-label="현재 위치를 보여 주는 실내 평면도">
  <text class="tag" x="0" y="-18.5">아이스링크 위</text>
  <text class="tag" x="108" y="-3">정문</text>
  <text class="tag" x="-70" y="-35.4">매직아일랜드 연결(2F)</text>
  ${spots}
  <g id="pmMe"><path d="M0 -7L4.6 4.6L0 2.4L-4.6 4.6Z"/></g>
 </svg>
 <p class="pmWait">지도를 그리는 중…</p>
</div>
<ol class="pmLegend">${ORDER.map(i=>`<li style="--c:${COLOR[i]}"><b>${FLOORS[i]}</b> ${SPOTS.filter(s=>s[2]===i&&!s[5]).map(s=>`${s[0]} ${s[1]}`).concat(i===0?['14–25 키즈 빌리지']:[]).join(' · ')}</li>`).join('')}</ol>
<a href="${GUIDE}" target="_blank" rel="noopener">공식 가이드맵 보기</a>`
  document.body.append(panel)
  const me=panel.querySelector('#pmMe'),label=panel.querySelector('#pmFloor'),img=panel.querySelector('img')
  const stage=panel.querySelector('.pmStage'),tabs=[...panel.querySelectorAll('.pmTabs button')],marks=[...panel.querySelectorAll('.spot')]
  let urls=null,shown=-1,here=0,manual=false,last=''
  function showFloor(f){
    shown=f
    tabs.forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.f===f)))
    marks.forEach(g=>g.style.opacity=+g.dataset.f===f?1:.22)
    me.style.opacity=f===here?1:.3
    if(urls)img.src=urls[f]
  }
  tabs.forEach(b=>b.onclick=()=>{const i=+b.dataset.f;manual=i!==here;showFloor(i)})
  function setOpen(open){
    panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open))
    if(open&&!urls)setTimeout(()=>{
      if(urls||panel.hidden)return
      try{urls=renderFloors(scene);stage.classList.add('ready');showFloor(shown<0?here:shown)}
      catch(e){console.error(e);panel.querySelector('.pmWait').textContent='지도를 그리지 못했습니다.'}
    },30)
  }
  toggle.onclick=()=>setOpen(panel.hidden)
  return {
    show(){manual=false;toggle.hidden=false;showFloor(here);setOpen(innerWidth>760)},
    hide(){toggle.hidden=true;setOpen(false)},
    update(pose){
      const t=`translate(${pose.x.toFixed(1)} ${pose.z.toFixed(1)}) rotate(${(pose.yaw*180/Math.PI).toFixed(0)})`
      if(t===last&&level(pose.y)===here)return
      last=t;me.setAttribute('transform',t)
      const f=level(pose.y)
      if(f!==here){here=f;label.textContent=`현재 ${FLOORS[f]}`;if(!manual)showFloor(f);else showFloor(shown)}
      else if(!label.textContent)label.textContent=`현재 ${FLOORS[f]}`
    }
  }
}
