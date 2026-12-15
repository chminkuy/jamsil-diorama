// Original schematic in a common 940 × 640 grid. A stop has two points:
// the button is over the exhibit, the moving cursor on the visitor side.
// The numbered buttons follow the tour list, not the venue’s tank numbers.
const layout={
  1:{
    floor:'M17 107H179L231 77H312V181H240V197H277V254H249V297L273 315H312L330 326H509V429H674L701 390L675 350L704 327H794L827 350V326H911V407H900V538L865 552H729L651 595H303V523H20V488H206V452H17Z',
    water:[
      'M18 300Q45 300 50 322Q51 271 87 277Q113 279 122 319H142V447H18Z',
      'M150 319H237L259 332H293L321 347V447H150Z',
      'M350 356H432V385L421 397V444H350Z',
      'M459 362H483V414Q482 443 459 427Z',
      'M64 198Q56 179 86 177L136 162H205V254H114ZM108 199L137 222H170V199Z',
      'M242 199H274V248H242Z',
      'M142 112H186Q184 137 162 137Q142 136 142 112Z',
      'M693 348L707 332H791L823 352V374H801L786 357H710Z',
      'M632 431H678L699 398H745V438H701L661 454H630Z',
      'M789 469H898V534H802ZM857 415H898V460H857Z',
      'M308 497H334V581H308Z'
    ],
    partitions:'M17 265H42V155H17M242 199V248H277M320 351V450M331 329V347L348 356M483 330V348H507M328 494H376V445M393 447V495H465V455H438V415M516 464H637V523H516ZM674 492Q673 545 728 545M778 492Q794 529 764 544M556 537V595M309 526V491M488 533H512',
    stops:{
      0:[742,543,738,489],
      7:[854,504,803,475],
      8:[872,414,815,406],
      21:[803,315,788,371],
      9:[703,337,716,390],
      12:[574,502,574,447],
      10:[380,386,440,362],
      16:[252,376,255,319],
      5:[76,390,90,292],
      13:[148,268,202,249],
      14:[164,90,183,149],
      1:[96,199,81,146],
      6:[315,518,367,541],
      20:[455,565,524,562]
    },
    bends:{
      0:[753,476],
      7:[814,464],
      8:[814,379],
      21:[760,372,746,391],
      9:[689,447],
      12:[491,447,448,427],
      10:[440,324,319,324,288,319],
      16:[211,313,150,300],
      5:[170,288],
      13:[225,224,225,170],
      1:[39,145,39,210],
      6:[414,529,456,506,497,507],
      20:[524,605]
    },
    down:[39,235],up:[386,441],
    arrive:[386,502],
    landmarks:[
      [747,617,'입구'],[582,629,'출구'],[244,66,'씨테이블'],
      [69,388,'벨루가'],[213,437,'디 오션'],[541,395,'안내소'],
      [802,258,'악어 수조'],[78,76,'↓ B2'],[411,295,'B2에서']
    ],
    icons:[[72,130,0],[39,282,1],[422,447,2]]
  },
  2:{
    floor:'M22 97H441V40H525V188H452V373H542V398H881V481H915V531H886V576H783L614 606H447V565H131V483L78 399V347H22Z',
    water:[
      'M152 98H184L210 233V274L165 195H182L155 153H172Z',
      'M215 98H445V292H216Z',
      'M117 409H222L271 436V524H157Z',
      'M277 449H562V563H480V525H277Z',
      'M588 451H641V513H675V477H710V563H588Z',
      'M711 484H914V528H881V570H711Z'
    ],
    partitions:'M24 274H135V229M132 97V164H108M24 181H110M72 274V314M443 97H522M224 405V378H282Q326 378 355 347V395Q278 393 277 430M539 405H562M588 508V574M706 486V577',
    stops:{
      17:[74,224,94,164],
      15:[180,268,159,213],
      18:[331,199,328,142],
      2:[410,466,410,408],
      3:[315,496,302,557],
      19:[631,516,616,459],
      11:[805,518,803,458]
    },
    bends:{
      17:[128,164,128,209],
      15:[195,211,231,228,233,142],
      18:[409,142,409,257,263,257,263,321,407,321],
      2:[319,408,283,427,225,386,118,387,107,415,171,557],
      3:[456,557,456,591,575,591,575,459],
      19:[639,421,735,421,735,458],
      11:[825,432,789,411,694,411]
    },
    down:[37,115],up:[666,462],
    arrive:[37,166],
    landmarks:[
      [148,69,'B1에서'],[332,127,'물빛정원'],[303,364,'카페 디오션'],
      [214,480,'벨루가'],[489,519,'디 오션'],[691,378,'B1 ↑']
    ],
    icons:[[79,131,0],[79,50,1],[711,491,2],[852,432,0]]
  }
}
function rounded(numbers){
  let d='M'+numbers.slice(0,2)
  for(let i=2;i<numbers.length-2;i+=2){
    const [x,y]=numbers.slice(i,i+2)
    const edge=k=>{
      const dx=numbers[i+k]-x,dy=numbers[i+k+1]-y
      const t=Math.min(.45,16/(Math.hypot(dx,dy)||1))
      return [x+dx*t,y+dy*t]
    }
    d+='L'+edge(-2)+'Q'+x+','+y+' '+edge(2)
  }
  return d+'L'+numbers.slice(-2)
}
function icon([x,y,k]){
  const drawing=[
    '<rect x="-12" y="-13" width="24" height="26" rx="3"/><path d="M0 -13V13M-8 -19L-4 -24L0 -19M3 -24L7 -19L11 -24"/>',
    '<path d="M-10 -24H10M-10 -16H10M-10 -8H10M-10 0H10M-10 8H10M-10 16H10M-10 24H10"/>',
    '<path d="M-15 8H-8L6 -8H14Q22 -8 17 0H10L-4 16H-15Q-22 12 -15 8Z M-6 5V-7M-6 -13V-14"/>'
  ]
  return '<g transform="translate('+x+' '+y+')" fill="none" stroke="#507791" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+drawing[k]+'</g>'
}
export function visitorPlan(floor,route,choose){
  const cfg=layout[floor],element=document.createElement('div')
  element.className='floorPlan'
  element.setAttribute('role','group')
  element.setAttribute('aria-label','지하 '+floor+'층 관람 동선')
  const segments=[]
  function line(index,points,start=0,end=1){
    segments.push({index,start,end,d:rounded(points)})
  }
  const coord=id=>cfg.stops[id]?.slice(2)
  for(let i=0;i<route.length;i++){
    const id=route[i][0],next=route[i+1]?.[0]
    const p=coord(id),q=coord(next)
    if(p){
      const bend=cfg.bends[id]||[]
      if(q)line(i,[...p,...bend,...q])
      else if(next!=null)line(i,[...p,...bend,...(floor===1?cfg.down:cfg.up)],0,.5)
      else if(bend.length)line(i,[...p,...bend])
    }else if(q) line(i,[...(floor===1?cfg.up:cfg.down),...cfg.arrive,...q],.5)
  }
  const track=segments.map(s=>s.d).join(' ')
  const legendX=floor===1?565:619
  element.innerHTML=`<svg viewBox="0 0 940 640" aria-hidden="true">
    <path d="${cfg.floor}" fill="#fdfefe" stroke="#7ea8bc" stroke-width="5" stroke-linejoin="round"/>
    <g fill="#98dcec" stroke="#6ebbd4" stroke-width="3" fill-rule="evenodd" stroke-linejoin="round">
      ${cfg.water.map(d=>'<path d="'+d+'"/>').join('')}
    </g>
    <path d="${cfg.partitions}" stroke="#a4c3d0" stroke-width="5" fill="none"/>
    ${cfg.icons.map(icon).join('')}
    <g fill="#25566d" font-size="28" font-weight="690" text-anchor="middle">
      ${cfg.landmarks.map(([x,y,text])=>'<text x="'+x+'" y="'+y+'">'+text+'</text>').join('')}
    </g>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round">
      <path stroke="white" stroke-width="19" d="${track}"/>
      <path stroke="#14708d" stroke-width="8" stroke-dasharray="12 15" d="${track}"/>
      ${segments.map(s=>'<path class="travelled" stroke="#e36035" stroke-width="8" d="'+s.d+'"/>').join('')}
    </g>
    <g transform="translate(${legendX} 105)" fill="#365b75" font-weight="620" font-size="30">
      <circle r="15" fill="#ed3344" stroke="#fff" stroke-width="5"/>
      <text x="36" y="10">현재 위치</text>
      <path stroke="#14708d" stroke-width="7" stroke-dasharray="10 5" d="M-19 57H21"/>
      <text x="36" y="67">이동 경로</text>
      <rect x="-14" y="98" width="29" height="29" rx="6" fill="#98dcec" stroke="#6ebbd4" stroke-width="2"/>
      <text x="36" y="123">전시 수조</text>
    </g>
  </svg>`
  const buttons=new Map()
  for(const [i,[id,f,name]] of route.entries()){
    if(f!==floor||!cfg.stops[id])continue
    const [x,y]=cfg.stops[id],btn=document.createElement('button')
    btn.type='button'
    btn.style.maxWidth='8.8%'
    btn.dataset.waypoint=id
    btn.title=name
    btn.setAttribute('aria-label',(i+1)+'번 '+name)
    btn.setAttribute('aria-pressed','false')
    btn.textContent=i+1
    btn.style.left=x/9.4+'%'
    btn.style.top=y/6.4+'%'
    btn.onclick=()=>choose(id)
    buttons.set(id,btn)
    element.append(btn)
  }
  const dot=document.createElement('span')
  dot.setAttribute('aria-hidden','true')
  dot.style.cssText='position:absolute;z-index:3;pointer-events:none;width:3.95%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:2px solid white;background:#ed3344;box-shadow:0 1px 3px #8b231c75'
  dot.hidden=true
  element.append(dot)
  const paths=element.querySelectorAll('.travelled')
  segments.forEach((s,i)=>{
    s.path=paths[i]
    s.len=s.path.getTotalLength()
    s.path.style.strokeDasharray=s.len+' '+s.len
    s.path.style.visibility='hidden'
  })
  let active=null
  function update(room,progress=0){
    const index=route.findIndex(r=>r[0]===room)
    if(room!==active){
      active=room
      for(const [id,btn] of buttons)btn.setAttribute('aria-pressed',String(id===room))
    }
    let point=null
    for(const s of segments){
      const ratio=Math.min(1,Math.max(0,(index+progress-s.index-s.start)/(s.end-s.start)))
      if(s.last!==ratio){
        s.last=ratio
        s.path.style.visibility=ratio>0?'visible':'hidden'
        s.path.style.strokeDashoffset=s.len*(1-ratio)
      }
      if(index===s.index&&progress>=s.start&&progress<=s.end)
        point=s.path.getPointAtLength(s.len*ratio)
    }
    dot.hidden=!point
    if(point){
      dot.style.left=point.x/9.4+'%'
      dot.style.top=point.y/6.4+'%'
    }
  }
  return {element,update}
}
