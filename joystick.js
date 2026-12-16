import * as T from './assets/three.module.min.js'
const $=q=>document.querySelector(q)
const {clamp}=T.MathUtils
const {hypot}=Math

// Pointer capture is local to the stick, so the other thumb remains free to
// pan the camera, pick a fish or zoom. Release on blur as well as pointerup.
export function stick(interrupt,enabled=()=>true){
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
  pad.addEventListener('pointerdown',e=>{
    if(finger!=null||!enabled())return
    const b=pad.getBoundingClientRect()
    ox=b.x+b.width*.5;oy=b.y+b.height*.5;r=b.width*.324
    finger=e.pointerId;pad.setPointerCapture(finger);pad.classList.add('held')
    interrupt();drag(e)
  })
  pad.addEventListener('pointermove',drag)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,release)
  window.addEventListener('blur',release)
  document.addEventListener('visibilitychange',release)
  return {v,release}
}
