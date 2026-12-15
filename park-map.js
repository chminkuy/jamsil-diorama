// A schematic floor plan of the indoor park, drawn from the numbering of the
// official guide map (not a copy of it). Local frame: x runs along the hall
// (east +x), z across it (lake side +z, drawn downwards).
import {icon} from './icons.js?v=r64'

const GUIDE='https://adventure.lotteworld.com/usage-guide/service/guide-map'
const FLOORS=['1F','2F','3F','4F']
const COLOR=['#2f8f6b','#3a7bc8','#b8791f','#8a4fb5']
// [number, name, floor index, x, z]. Positions are read from an isometric drawing, so they are approximate.
const SPOTS=[
  [6,'신밧드의 모험',0,-92,-19.5],[7,'리뉴얼 오픈 예정',0,-105,0],[8,'후룰라이드',0,-76,30],
  [9,'회전바구니',0,-48,21],[13,'회전목마',0,81,0],[15,'키즈토리아',0,-30,-29],
  [27,'범퍼카',1,30,-29],[26,'후렌치 레볼루션',1,74,-25],
  [28,'콩X고질라 더 라이드',2,-70,-29],[29,'월드모노레일',2,-20,26],
  [31,'파라오의 분노',3,20,-29],[32,'어크로스다크',3,60,30],[30,'풍선비행',3,70,-29]
]
const level=y=>y>16?3:y>10?2:y>4?1:0

export function createParkMap(){
  const bar=document.querySelector('.visitBar'),tour=document.querySelector('#tour')
  const toggle=document.createElement('button')
  toggle.id='parkMapToggle';toggle.hidden=true;toggle.textContent='지도';icon(toggle,'map')
  toggle.setAttribute('aria-controls','parkMap');toggle.setAttribute('aria-expanded','false')
  bar.insertBefore(toggle,tour)
  const panel=document.createElement('section')
  panel.id='parkMap';panel.className='glass';panel.hidden=true;panel.setAttribute('aria-label','어드벤처 실내 지도')
  const spots=SPOTS.map(([n,name,f,x,z])=>`<g class="spot" transform="translate(${x} ${z})"><title>${n}번 ${name} (${FLOORS[f]})</title><circle r="3.6" fill="${COLOR[f]}"/><text y="1.5">${n}</text></g>`).join('')
  panel.innerHTML=`
<div class="pmHead"><b>어드벤처 실내 지도</b><span id="pmFloor"></span></div>
<svg viewBox="-122 -40 244 80" role="img" aria-label="현재 위치를 보여 주는 실내 평면도">
 <path class="hall" d="M-80 -33H80A33 33 0 0 1 80 33H-80A33 33 0 0 1-80-33Z"/>
 <rect class="well" x="-34" y="-17" width="68" height="34" rx="12"/>
 <text class="tag" x="0" y="1.5">아이스링크 B3</text>
 <path class="gate" d="M112 -6V6"/><text class="tag" x="104" y="-8">정문</text>
 <path class="gate" d="M-74 -33H-66"/><text class="tag" x="-70" y="-35.6">매직아일랜드</text>
 ${spots}
 <g id="pmMe"><path d="M0 -6L4 4L0 2L-4 4Z"/></g>
</svg>
<ol class="pmLegend">${FLOORS.map((f,i)=>`<li style="--c:${COLOR[i]}"><b>${f}</b> ${SPOTS.filter(s=>s[2]===i).map(s=>`${s[0]} ${s[1]}`).join(' · ')}</li>`).join('')}</ol>
<a href="${GUIDE}" target="_blank" rel="noopener">공식 가이드맵 보기</a>`
  document.body.append(panel)
  const me=panel.querySelector('#pmMe'),label=panel.querySelector('#pmFloor')
  let last=''
  const setOpen=open=>{panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
  toggle.onclick=()=>setOpen(panel.hidden)
  return {
    show(){toggle.hidden=false;setOpen(innerWidth>760)},
    hide(){toggle.hidden=true;setOpen(false)},
    update(pose){
      const t=`translate(${pose.x.toFixed(1)} ${pose.z.toFixed(1)}) rotate(${(pose.yaw*180/Math.PI).toFixed(0)})`
      if(t===last)return
      last=t;me.setAttribute('transform',t)
      label.textContent=`현재 ${FLOORS[level(pose.y)]}`
    }
  }
}
