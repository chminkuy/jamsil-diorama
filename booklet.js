// The official sheet is intentionally separate from the playable schematic.
// Native PDF downloads live on the venue's site. The page preview is lazy.
export function booklet(showPosition){
  const $=s=>document.querySelector(s)
  const modal=$('#leaflet'),field=$('#paperView'),page=field.querySelector('img')
  const pointers=new Map()
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
  let zoom=1,x=0,y=0,width=0,height=0
  function paint(){
    const w=Math.max(0,(zoom*width-field.clientWidth)/2)
    const h=Math.max(0,(zoom*height-field.clientHeight)/2)
    x=clamp(x,-w,w);y=clamp(y,-h,h)
    page.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')'
    $('#paperMinus').disabled=zoom<=1;$('#paperPlus').disabled=zoom>=6
    $('#paperFit').textContent=zoom===1?'맞춤':Math.round(100*zoom)+'%'
  }
  function fit(){
    if(!modal.open)return
    const aspect=page.naturalWidth?page.naturalWidth/page.naturalHeight:2/3
    width=Math.min(field.clientWidth-6,(field.clientHeight-6)*aspect)
    height=width/aspect
    page.style.width=width+'px';page.style.height=height+'px'
    x=0;y=0;zoom=1;paint()
  }
  function resize(r,a=0,b=0){
    const z=clamp(zoom*r,1,6)
    x=a+(x-a)*z/zoom;y=b+(y-b)*z/zoom;zoom=z;paint()
  }
  function point(e){
    const rect=field.getBoundingClientRect()
    return [e.clientX-rect.x-rect.width/2,e.clientY-rect.y-rect.height/2]
  }
  function pair(){
    const [a,b]=pointers.values()
    return [Math.hypot(a[0]-b[0],a[1]-b[1])||1,(a[0]+b[0])/2,(a[1]+b[1])/2]
  }
  page.onload=fit
  field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e))}
  field.onpointermove=e=>{
    const old=pointers.get(e.pointerId)
    if(!old)return
    const before=pointers.size===2?pair():null,p=point(e)
    pointers.set(e.pointerId,p)
    if(before){
      const [length,a,b]=pair()
      x+=a-before[1];y+=b-before[2];resize(length/before[0],a,b)
    }else{x+=p[0]-old[0];y+=p[1]-old[1];paint()}
  }
  field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>pointers.delete(e.pointerId)
  field.ondblclick=e=>resize(zoom<2?2.4:1/zoom,...point(e))
  field.onwheel=e=>{e.preventDefault();resize(Math.exp(-e.deltaY*.0024),...point(e))}
  $('#paperPlus').onclick=()=>resize(1.58)
  $('#paperMinus').onclick=()=>resize(1/1.58)
  $('#paperFit').onclick=fit
  const close=()=>{pointers.clear();if(modal.open)modal.close()}
  $('#foldMap').onclick=$('#walkOn').onclick=close
  $('#openPlan').onclick=()=>{close();showPosition()}
  modal.onclick=e=>{if(e.target===modal)close()}
  window.addEventListener('resize',fit)
  return {close,open(fromHost){
    if(!page.src)page.src='./assets/visitor-guide-2026.jpg'
    $('#walkOn').textContent=fromHost?'걷기 시작':'접어 두기'
    modal.showModal();fit()
  }}
}
