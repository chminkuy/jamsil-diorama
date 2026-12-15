// Local Y is up. Each segment starts at (0,0,0) facing -Z. Section length is
// independent of the printed diagram, which gives order, not survey distances.
import * as T from './assets/three.module.min.js'
import {studio,rng,sign,tiles} from './indoor-kit.js'
import {visitors} from './gallery-people.js'
import {host} from './aquahost.js'
import {amenities} from './aqua-amenities.js'
import {stops} from './aqua-guide.js'
import {sideTank,SIDE_DEPTH} from './side-tanks.js'
const {sin,cos,PI,abs,min,max}=Math
const R=5.5,W=2.83,H=4.76,ink=0x112439,trim=0x32829b,steel=0x7896a1,blue=0x79fafa
const dimensions={21:[8,2.7],7:[14,3.5],8:[14,3.5],9:[14,3.5],12:[13,3.5],10:[14,3.5,2],16:[25,7,4.92],5:[18,6],13:[13,3.5],14:[14,3.5],1:[13,3],17:[16,9],15:[14,3.5],2:[25,7],19:[14,3.5],11:[14,3.5],6:[14,3.5],20:[16,9]}
const name=i=>stops[i][0].split(' · ').at(-1)
const tint=i=>[7,8,9,12,13,21].includes(i)?0x9ce8b2:[14,1,15].includes(i)?0xffc873:blue
const heading={21:'MALAYAN GHARIAL',5:'BELUGA',7:'NATURE ZONE',8:'LIFE ZONE',9:'RAINFOREST RIVER',12:'SMALL-CLAWED OTTERS',10:'SEA LIONS',16:'THE OCEAN',13:'CAPYBARA',14:'PLAY OCEAN',1:'CORAL REEF GARDEN',17:'PLAY ZONE',15:'OCEAN GALLERY',18:'AQUA GALLERY',2:'THE OCEAN',3:'OCEAN TUNNEL',19:'SEA LIONS',11:'SEA TURTLES',6:'POLAR ZONE',20:'AQUA SHOP'}
function pathMark(b,x,y,z,yaw=0,color=blue){
  const p=(a,d)=>[x+cos(yaw)*a+sin(yaw)*d,y,z+sin(yaw)*a-cos(yaw)*d]
  for(let n=0;n<2;n++)for(const s of [-1,1])b.beam(color,p(s*.23,n*.22),p(0,n*.22+.14),.024,'lamp','box')
}
function base(g,b,len,color=0x253b50,h=H){
  const plane=new T.Mesh(new T.PlaneGeometry(W*2+.04,len+.003).rotateX(-PI/2),tiles(color,.8))
  plane.position.set(0,0,-len/2);g.add(plane)
  b.box(ink,0,h+.086,-len*.5,2*W+.27,.17,len+.008)
  for(const s of [-1,1]){
    b.box(0x477e8a,.82*s,.005,-len*.5,.024,.01,len,0,'lamp')
    b.box(0x162f48,s*1.8,h-.055,-len*.5,.27,.12,len)
    b.box(0x68c7dc,s*1.8,h-.123,-len*.5,.079,.019,len,0,'lamp')
  }
  for(let t=2;t<len;t+=4){
    pathMark(b,0,.023,-t)
    b.box(0x577184,0,h-.04,-t,.37,.08,1)
    b.box(0xfff1d6,0,h-.087,-t,.303,.018,.932,0,'lamp')
  }
}
function wall(b,s,z,len,shade=ink,h=H){
  b.box(shade,s*(W+.095),h*.5,z,.19,h+.08,len+.035)
  b.box(0x32506a,s*(W-.045),.191,z,.114,.38,len)
  b.box(trim,s*(W-.108),.26,z,.026,.041,len,0,'lamp')
  for(let j=.29;j<len;j+=.46)b.box(0x1c3650,s*(W-.036),h*.5,z+len*.5-j,.072,h,.07)
}
function elbow(g,b,dir){
  // The floor and the two walls have independent radii, so adjacent panels
  // meet without opening cracks even around the inside of a bend.
  const angle=PI/2,N=26
  for(let j=0;j<N;j++){
    const a=(j+.5)*angle/N,step=angle/N
    function ring(x,y,thick,height,c,lit){
      const r=R-dir*x
      b.box(c,dir*(R-r*cos(a)),y,-r*sin(a),thick,height,2*(r+thick/2)*Math.tan(step/2)+.007,-dir*a,lit?'lamp':'wall')
    }
    ring(0,-.083,2*W+.01,.166,0x20394e)
    ring(0,H+.09,2*W+.01,.18,ink)
    for(const side of [-1,1]){
      ring(side*(W+.103),H/2,.21,H,0x142d44)
      ring(side*.82,.005,.024,.01,0x477e8a,true)
      ring(side*(W-.02),.28,.068,.034,blue,true)
      ring(side*(W-.02),3.31,.068,.026,0x6ea1a8,true)
      ring(side*1.8,H-.08,.083,.04,blue,true)
    }
    if(j%9===3)pathMark(b,dir*R*(1-cos(a)),.024,-R*sin(a),dir*a)
    if(j%4===0){
      const r=R+W-.15
      for(let k=0;k<6;k++){
        const u=a+k*.009,y=1.3+.64*sin(4*a+.58*k)
        b.ball(k%3?0x468ab1:0x64cfce,dir*(R-r*cos(u)),y,-r*sin(u),.028,.061,.153,-dir*u,'lamp')
      }
    }
  }
}
function landing(g,b,len,dy){
  const n=33,h=dy/n,depth=len/n
  for(let j=0;j<n;j++){
    const z=-(j+.5)*depth,y=(j+.5)*h
    b.box(0x425e70,0,y-.143,z,2*W,.285,depth+.018)
    b.box(0xffcf63,0,y+.002,z-depth*.437,3.73,.012,.036,0,'lamp')
    for(const s of [-1,1]){
      if(j%3===1){
        b.box(0x31647d,s*(W-.138),y+2.27,z,.043,1.67,.26)
        b.box(0x63d0e8,s*(W-.17),y+2.18,z,.026,1.41,.035,0,'lamp')
      }
      b.box(ink,s*W,y+1.7,z,.2,6.3,depth+.018)
      b.box(0x567382,s*1.92,y+.31,z,.147,1.01,depth+.018)
      b.box(0x258097,s*2.656,y+.34,z,.36,1.09,depth+.018)
    }
  }
  for(const s of [-1,1])for(const y of [.55,.98,3.8]){
    const x=s*(y===3.8?2.64:1.92)
    b.beam(y===.98?0x152837:blue,[x,y,0],[x,dy+y,-len],y===.98?.097:.034,y===.98?'wall':'lamp')
  }
  b.box(0x0e2541,0,dy*.5+5.2,-len*.5,6,3.07,len*1.08,[-Math.atan2(-dy,len),0,0])
  sign(g,dy<0?'B2  플레이존':'B1  극지방존',dy<0?'PLAY ZONE':'POLAR ZONE',3.19,0,3.32,-.125)
  sign(g,dy<0?'지하 2층':'지하 1층','LOTTE WORLD  AQUARIUM',2.95,0,dy+3.21,-len+.13)
}
function foyer(g,b,len){
  base(g,b,len,0xd6bba2)
  const desk=new T.Group()
  desk.position.set(-1.25,0,-6.3);desk.rotation.y=.255;g.add(desk)
  const agent=host(T,desk)
  b.box(0x163259,0,2.36,.15,6,4.83,.3)
  sign(g,'롯데월드몰','LOTTE WORLD MALL',3.32,0,2.51,-.04,PI)
  for(const s of [-1,1]){
    wall(b,s,-len/2,len,0x163866)
    for(let j=0;j<16;j++)b.box(0x569cbe,s*2.718,1.77+.53*sin(j*.65),-1-j*.75,.062,.56,.093)
    b.box(0x15325b,s*2.13,2.27,-10.41,1.46,4.61,.48)
    b.box(0x2a93af,s*1.45,1.36,-10.13,.08,2.71,.06,0,'lamp')
    b.box(0x175773,s*1.224,.484,-9.93,.354,.971,1.4)
    b.box(0x59e4c4,s*1.224,.986,-9.93,.37,.041,1.4,0,'lamp')
    b.box(ink,s*1.214,1.071,-9.64,.241,.079,.39,[.22,0,0])
    for(let i=0;i<9;i++)b.ball([0xff8e53,0xe6bd65,0x56c8ce][i%3],s*(1.74+i*.123),.7,-10.138,.103,.68+sin(i*.74)*.46,.071,[0,0,.1*s],'lamp')
  }
  b.box(0x112d54,0,3.77,-10.4,5.6,2.01,.43)
  sign(g,'롯데월드 아쿠아리움','LOTTE WORLD   AQUARIUM',4.45,0,3.47,-10.145,0,'#122c58')
  sign(g,'입장','ENTRANCE',1.21,0,2.73,-10.1)
  for(let k=0;k<23;k++){
    const x=-2.45+.216*k,y=3.51+.36*cos(k*.5),z=-3.8-.56*sin(k*.48)
    b.ball(k%2?0x8addf6:0xffcb77,x,y,z,.137,.062,.05,0,'lamp')
    b.put('cone',0xaaf1fa,x-.151,y,z,.066,.094,.034,[0,0,-PI/2],'lamp')
  }
  return {desk,agent}
}
function gallery(g,b,id,len,side,extra,tanks,objects){
  const [width,edge,lift=0]=dimensions[id],floor=[7,8,9,12,13,21].includes(id)?0x343f37:id===17||id===20?0x5c798c:0x20364b
  const gap=(len-width)/2,tone=tint(id),z=-len/2,shop=id===17||id===20
  const h=id===2||id===5?8.1:H
  base(g,b,len,floor,h)
  const portal=new T.Group()
  portal.position.set(side*(W+edge),-lift,z)
  portal.rotation.y=-side*PI/2;g.add(portal)
  if(extra){
    const alcove=new T.Group()
    alcove.position.set(-side*W,0,z);alcove.rotation.y=side*PI/2;g.add(alcove)
    amenities(T,alcove,extra)
    for(const e of [-1,1])wall(b,-side,z+e*(len+6.9)*.25,(len-6.9)/2,ink,h)
    b.box(ink,-side*W,(h+3.24)/2,z,.21,h-3.22,7)
  }else wall(b,-side,z,len,ink,h)
  for(const s of [-1,1]){
    wall(b,side,z+s*(width+gap)*.5,gap,ink,h)
    b.box(0x31556a,side*(W-.058),h*.5,z+s*width*.5,.151,h,.136)
    b.box(tone,side*(W-.14),h*.5,z+s*width*.5,.025,h,.061,0,'lamp')
  }
  const top=min(h,shop?4.7:id===16?3.025:id===10?2.93:id===2?7.78:id===5?7.2:4.47)
  b.box(ink,side*W,(top+h)/2,z,.227,h-top+.055,width+.02)
  b.box(tone,side*(W-.086),top-.019,z,.084,.028,width,0,'lamp')
  if(!shop){
    for(const y of [.106,.281])b.box(y>.2?tone:ink,side*(W-.085),y,z,.185,y>.2?.033:.297,width,0,y>.2?'lamp':'wall')
    const rail=side*(W-.36)
    b.beam(steel,[rail,.74,z-width/2],[rail,.74,z+width/2],.031)
    for(let j=-width*.5;j<=width*.5;j+=1.97)b.rod(steel,rail,.37,z+j,.024,.73)
  }
  // Banner, lintel and the back of the sign, read in either direction.
  b.box(0x132f4b,0,3.245,-.915,3.24,.877,.14)
  for(const e of [-1,1])b.rod(steel,e*1.25,(h+3.61)/2,-.915,.021,h-3.6)
  sign(g,name(id),heading[id],3.18,0,3.24,-.835,0,'#0b2940')
  sign(g,name(id),heading[id],3.18,0,3.24,-.994,PI,'#0b2940')
  b.box(tone,0,2.77,-.909,3.25,.035,.168,0,'lamp')
  // A choice of side panels and recessed viewing lights. Keep the walking lane clear.
  if(!extra){
    const a=side*PI/2
    sign(g,name(id),heading[id],3.51,-side*(W-.153),2.12,z,a,'#183d54')
    for(let j=-1;j<=1;j+=2){
      const t=z+j*width*.325
      // Nature keeps a sturgeon tank opposite the main window; Life has a
      // wooden display window and a planted tank where the benches would be.
      const kind=id===7?(j>0?'sturgeon':''):id===8?(j<0?'window':'planted'):''
      if(kind){
        const holder=new T.Group()
        holder.position.set(-side*(W-.07-SIDE_DEPTH),0,t);holder.rotation.y=side*PI/2;g.add(holder)
        tanks.push(sideTank(T,holder,kind,id*2+j,objects))
        continue
      }
      b.box(0x0d1a2a,-side*2.47,.25,t,.53,.44,2.34)
      for(let l=0;l<4;l++)b.box(0xab8264,-side*(2.247+.131*l),.51,t,.116,.067,2.41)
      for(let k=0;k<4;k++)b.ball(tone,-side*2.691,1.49+.4*k,t+.24*sin(k*2.4),.035,.049,.17,[.34,0,0],'lamp')
    }
  }
  if(id===7||id===8||id===12||id===13){
    const random=rng(id+384)
    for(let j=0;j<9;j++){
      const t=-1-j*1.94
      for(let k=0;k<24;k++){
        const f=random()*6.28,u=random()*1.46
        b.put('bud',[0x23633e,0x567b43,0x507936,0x227059][k%4],side*(W-.48+u*cos(f)),4.32-random()*.49,t+u*sin(f),.43,.22,.35,[random(),f,random()])
      }
      for(let k=0;k<7;k++)b.put('bud',0x468047,side*(W-.39+.085*sin(k)),4.18-k*.165,t,.116,.135,.157,[.3,k,.5])
    }
  }
  if(id===9){
    for(let x=0;x<6;x++){
      const at=k=>[2.77*cos(k*PI/22),.817+2.72*sin(k*PI/22),-2.51-2.72*x]
      for(let k=0;k<22;k++)b.beam(0x2b414e,at(k),at(k+1),.062)
    }
  }
  return portal
}
function door(b,z,w,h,height=H){
  for(let s of [-1,1]){
    b.box(ink,s*(W+w)*.5,height/2,z,W-w+.02,height+.15,.147)
    b.box(trim,s*w,h/2,z,.114,h,.2)
    b.box(blue,s*(w-.062),h*.5,z,.019,h,.057,0,'lamp')
  }
  b.box(ink,0,(height+h)/2,z,w*2+.15,height-h+.14,.18)
  b.box(blue,0,h-.02,z,w*2,.037,.2,0,'lamp')
}
function passage(g,b,id,len){
  const root=new T.Group();g.add(root)
  const ocean=id===3
  root.position.z=ocean?-14.5:-6
  for(const z of [0,-len])door(b,z,ocean?2.08:1.3,ocean?2.29:2.92)
  for(let k=2;k<len;k+=4)pathMark(b,0,ocean?.089:.023,-k,0,ocean?blue:0x91c4e4)
  sign(g,name(id),heading[id],2.82,0,ocean?2.89:3.434,.101)
  sign(g,name(id),heading[id],2.82,0,ocean?2.89:3.434,-len-.103,PI)
  return root
}
function endWall(g,b,len){
  base(g,b,len)
  for(const s of [-1,1])wall(b,s,-len*.5,len)
  b.box(0x14526c,0,2.43,-len,6,5,.2)
  for(let s of [-1,1]){
    b.box(0x1b3551,s*.89,1.37,-len+.18,1.76,2.74,.139)
    b.box(0x69ffea,s*1.78,1.37,-len+.263,.026,2.74,.034,0,'lamp')
  }
  sign(g,'출구   ·   롯데월드몰','EXIT',3.55,0,3.29,-len+.26)
}
export function halls(scene,objects){
  const sections=[],places=[]
  let x=0,y=0,z=0,yaw=0,end=0,greeter
  function add(id,len,turn=0,rise=0,side=0,extra=''){
    const g=new T.Group()
    g.position.set(x,y,z);g.rotation.y=-yaw;scene.add(g)
    const start=end
    end+=len
    const s={id,g,x,y,z,yaw,start,end,len,turn,rise,side,extra,center:start+len*.5,slot:null}
    sections.push(s)
    if(id>=0)places.push(s)
    const p=sample(s,end)
    x=p.x;y=p.y;z=p.z;yaw=p.yaw
    return s
  }
  function sample(s,d){
    const v=T.MathUtils.clamp(d-s.start,0,s.len),a=s.turn*v/R
    const dx=s.turn*R*(1-cos(a)),dz=s.turn?R*s.turn*sin(a):v
    const r=s.yaw
    return {x:s.x+dx*cos(r)+dz*sin(r),y:s.y+s.rise*v/s.len,z:s.z+dx*sin(r)-dz*cos(r),yaw:r+a}
  }
  function exhibit(id,side,extra){
    const len=id===18?33.4:id===3?29:dimensions[id][0]+4
    return add(id,len,0,0,side,extra)
  }
  const bend=d=>add(-1,R*PI*.5,d),stairs=d=>add(-2,14,0,d*5.2)
  add(0,14).center=3.26
  bend(1);exhibit(7,-1);bend(-1);exhibit(8,1);exhibit(21,1);bend(-1)
  exhibit(9,-1);exhibit(12,-1,'info');exhibit(10,-1);exhibit(16,-1);exhibit(5,-1)
  bend(1);exhibit(13,1);exhibit(14,1,'sea');bend(-1);exhibit(1,1)
  bend(-1);stairs(-1);exhibit(17,1);bend(-1)
  exhibit(15,1);exhibit(18,0);bend(1);exhibit(2,-1,'coffee')
  bend(1);exhibit(3,0);bend(-1);add(-4,6.4);bend(-1)
  exhibit(19,1,'photo');exhibit(11,1);bend(-1);stairs(1)
  bend(-1);exhibit(6,-1);bend(-1);exhibit(20,1,'photo');add(-3,6)
  function build(s){
    if(s.built)return
    s.built=true
    const {id,g,len,side,extra}=s,b=studio(g),tanks=[]
    if(id===0)greeter=foyer(g,b,len)
    else if(id===-1)elbow(g,b,s.turn)
    else if(id===-2)landing(g,b,len,s.rise)
    else if(id===-3)endWall(g,b,len)
    else if(id===-4){
      base(g,b,len)
      for(const side of [-1,1]){
        wall(b,side,-len*.5,len)
        sign(g,'바다사자 수중','SEA LIONS',2.92,side*(W-.135),2.28,-len/2,-side*PI/2)
      }
    }
    else if(id===3||id===18)s.slot=passage(g,b,id,len)
    else s.slot=gallery(g,b,id,len,side,extra,tanks,objects)
    if([7,9,10,16,14,1,2,11,6].includes(s.id)){
      s.family=s.start+s.len*.736
      s.update=visitors(T,g,s.side,-s.len*.736,s.id)
    }
    if(tanks.length){
      s.sideFish=tanks.flatMap(tank=>tank.pickables)
      const people=s.update
      s.update=t=>{people?.(t);for(const k of tanks)k.update(t)}
    }
    b.finish()
  }
  const at=d=>sections.find(s=>d<s.end)||sections.at(-1)
  function location(d){
    const section=at(d),p=sample(section,d)
    const k=Math.max(0,places.findLastIndex(s=>s.center<=d))
    const last=places[k],next=places[k+1]
    const fraction=next?T.MathUtils.clamp((d-last.center)/(next.center-last.center),0,1):0
    const spot=section.id>=0?section:next&&fraction>=.5?next:last
    return {...p,k,last,next,spot,fraction,section}
  }
  function visible(d){
    const active=[]
    for(const s of sections){
      const gap=max(s.start-d,d-s.end)
      s.g.visible=gap<26
      if(s.g.visible){
        build(s)
        if(s.slot)active.push(s)
      }
    }
    return active
  }
  // A narrow cross section prevents walking through the handrails and tanks.
  function clampSide(d,u){
    const s=at(d),v=d-s.start
    let right=2.02,left=2.02
    if(s.id===0){
      if(v>5.09&&v<7.53)left=.028
      if(v>8.59&&v<11.14)left=right=.746
    }
    if(s.id===18)left=right=v<4.7||v>31.4?1.04:v<20.5?.94:.676
    if(s.id===3)left=right=1.75
    if(s.id===-2)left=right=1.55
    if(s.family){
      const gap=abs(d-s.family)
      if(gap<1.46){
        const limit=1.43+.72*T.MathUtils.smoothstep(gap,.78,1.46)
        if(s.side<0)left=limit;else right=limit
      }
    }
    // Blend into narrower sections before crossing the jamb.
    for(const t of sections){
      if(t.id!==18&&t.id!==3&&t.id!==-2)continue
      const gap=max(t.start-d,d-t.end)
      if(gap>0&&gap<1.7)left=right=min(left,(t.id===18?1.04:1.52)+gap*.6)
    }
    return T.MathUtils.clamp(u,-left,right)
  }
  return {location,visible,clampSide,places,end:end-2.38,get greeter(){return greeter}}
}
