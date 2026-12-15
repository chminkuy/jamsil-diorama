// A visitor's first point of contact in the aquarium. All coordinates are
// relative to the host's parent. No controls or interaction handlers here.
import {studio,tau} from './indoor-kit.js?v=r62'
export function host(T,root){
  const {sin,cos,PI,max,min,abs,sqrt}=Math,V=T.Vector3
  const pt=(...a)=>new V(...a),up=pt(0,1,0),b=studio(root)
  const navy=0x143558,ink=0x0c2541,blue=0x1e5474,teal=0x0db7be,ice=0xddfcff,coral=0xf88176,brass=0xffcd6c
  const skin=0xffbf93,blush=0xf6927a,mouth=0x832f34,dark=0x241d29,hair=0x30212a,hair2=0x392731
  const point=pt(.092,1.19,.528)
  function canvas(w,h,draw){
    const page=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h})
    const c=page.getContext('2d')
    c.textAlign='center';c.textBaseline='middle';c.lineCap='round';c.lineJoin='round'
    draw(c,w,h)
    const tex=new T.CanvasTexture(page);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    return tex
  }
  function write(c,s,x,y,h,col){
    c.fillStyle=col;c.font='800 '+h+'px JamsilDiorama, "Apple SD Gothic Neo", sans-serif';c.fillText(s,x,y)
  }
  function panel(tex,w,h,x,y,z,rx=0,ry=0,rz=0){
    const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
    p.position.set(x,y,z);p.rotation.set(rx,ry,rz);root.add(p);return p
  }
  function whale(c,x,y,size){
    c.save();c.translate(x,y);c.scale(size,size)
    c.fillStyle='#fffdee'
    c.beginPath()
    c.moveTo(-112,-3);c.bezierCurveTo(-113,-63,-26,-71,8,-38)
    c.bezierCurveTo(64,9,95,13,104,-17)
    c.quadraticCurveTo(86,-22,77,-44);c.quadraticCurveTo(105,-45,109,-32)
    c.quadraticCurveTo(117,-51,146,-53);c.quadraticCurveTo(140,-25,117,-19)
    c.bezierCurveTo(99,70,-118,82,-112,-3);c.fill()
    c.fillStyle='#0c3751';c.beginPath();c.arc(-69,-7,5.5,0,tau);c.fill()
    c.fillStyle='#a6ebf5';c.beginPath();c.ellipse(-3,28,12,28,-.8,0,tau);c.fill()
    c.strokeStyle='#c9f6ff';c.lineWidth=5
    c.beginPath();c.moveTo(-51,-69);c.quadraticCurveTo(-57,-95,-73,-89);c.stroke()
    c.beginPath();c.moveTo(-38,-68);c.quadraticCurveTo(-34,-93,-21,-82);c.stroke()
    c.restore()
  }
  const map=canvas(1200,864,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#072a69');gradient.addColorStop(.69,'#05669c');gradient.addColorStop(1,'#0098a3')
    c.fillStyle=gradient;c.fillRect(0,0,w,h)
    for(let i=0;i<27;i++){
      c.fillStyle='rgba(117,245,255,.35)'
      c.beginPath();c.arc(24+(i*137)%365,354+(i*71)%457,4+i%4*2,0,tau);c.fill()
    }
    write(c,'AQUARIUM',198,102,55,'#ffffff');write(c,'관람 안내도',198,195,65,'#ffffff')
    write(c,'GUIDE MAP',198,264,40,'#8bfffc')
    whale(c,184,523,1.18)
    for(let j=0;j<3;j++){
      c.fillStyle=['#1b9ec3','#45c5cf','#90edeb'][j]
      c.beginPath();c.moveTo(0,h)
      for(let i=0;i<=400;i++)c.lineTo(i,695+j*43+33*sin(.012*i+j*.72))
      c.lineTo(400,h);c.fill()
    }
    for(let k=0;k<2;k++){
      const x=400*(k+1)
      c.fillStyle=k?'#fff3dc':'#ebfbff';c.fillRect(x,0,400,h)
      c.fillStyle=k?'#0d4675':'#028b9a';c.fillRect(x,0,400,110)
      write(c,k?'B2   바다 속으로':'B1   강에서 바다로',x+200,58,35,'#ffffff')
      const path=new Path2D()
      for(let i=0;i<7;i++){
        const cx=x+200+101*sin(i*1.31+k),cy=180+i*89
        if(i===0)path.moveTo(cx,cy);else path.lineTo(cx,cy)
        c.fillStyle=['#84d9dc','#79bae1','#9bdec1'][i%3]
        c.beginPath();c.ellipse(cx,cy,67,57,i*.71,0,tau);c.fill()
      }
      c.strokeStyle='#ffffff';c.lineWidth=22;c.stroke(path)
      c.strokeStyle='#1278a6';c.lineWidth=7;c.setLineDash([9,11]);c.stroke(path);c.setLineDash([])
      for(let i=0;i<7;i++){
        const cx=x+200+101*sin(i*1.31+k),cy=180+i*89
        c.fillStyle=i%3?'#0a6089':'#fa8465';c.beginPath();c.arc(cx,cy,23,0,tau);c.fill()
        write(c,String(i+1+k*7),cx,cy+2,25,'#ffffff')
      }
      write(c,k?'THE OCEAN':'RIVER & SEA',x+200,803,31,'#225582')
      c.fillStyle='#0a2e5726';c.fillRect(x,0,7,h)
    }
  })
  const cover=map.clone();cover.repeat.x=1/3;cover.needsUpdate=true
  const front=canvas(1280,352,(c,w,h)=>{
    c.fillStyle='#12355a';c.fillRect(0,0,w,h)
    whale(c,232,191,1.04)
    write(c,'관람 안내',789,129,132,'#ffffff')
    write(c,'I N F O R M A T I O N',789,250,49,'#7df3ff')
  })
  // Rounded counter with light-strip, fluted teal side panels and map racks.
  function counter(col,y,w,h,d,m){
    const radius=.15
    b.box(col,0,y,.278,w-radius*2,h,d,0,m)
    for(const s of [-1,1]){
      const x=s*(w/2-radius)
      b.box(col,x+s*radius*.491,y,.278,radius,h,d-radius*2,0,m)
      for(const v of [-1,1])b.rod(col,x,y,.278+v*(d/2-radius),radius,h,m)
    }
  }
  counter(ink,.065,1.78,.13,.572)
  counter(0x5af5f8,.129,1.793,.022,.559,'lamp')
  counter(navy,.523,1.886,.766,.596)
  for(const s of [-1,1])for(let j=0;j<7;j++)b.rod(j===6?teal:blue,s*(.483+j*.046),.531,.576,.014,.731)
  counter(teal,.903,1.945,.052,.616)
  counter(0xc4fdff,.936,1.985,.024,.628,'lamp')
  counter(0xd4e8ed,.983,2.04,.072,.665)
  panel(front,.897,.247,0,.545,.579)
  b.box(blue,0,.545,.575,.927,.278,.007)
  for(const side of [-1,1]){
    const x=.749*side
    b.box(0xe7f9ff,x,1.041,.198,.411,.043,.246)
    for(let j=-1;j<=1;j++){
      const xx=x+.122*j
      b.box(0x2476a1,xx,1.184,.208,.113,.249,.035,[-.217,0,0])
      panel(cover,.111,.241,xx,1.188,.227,-.217)
      b.box([coral,brass,teal][j+1],xx,1.292,.207,.109,.017,.009,[-.217,0,0],'lamp')
    }
    b.box(0xb1f1ff,x,1.111,.292,.412,.132,.01,0,'glass')
    b.box(teal,x,1.064,.298,.415,.052,.018)
    for(let j=0;j<2;j++){
      const xx=side*(.385+.168*j),z=.377+j*.047
      for(let k=0;k<6;k++)b.box(k%2?ice:0x9ac2d4,xx,1.024+k*.009,z,.14,.009,.242,0)
      panel(cover,.139,.241,xx,1.075,z,-PI/2)
    }
  }
  b.rod(ink,-.894,1.046,.073,.081,.05)
  b.rod(0x7fabb9,-.894,1.494,.073,.016,.881)
  b.beam(0x2fd8e5,[-.857,1.836,.069],[-.857,1.836,.121],.165,'lamp')
  b.beam(0x135080,[-.857,1.836,.119],[-.857,1.836,.137],.147)
  b.box(0xffffff,-.857,1.801,.139,.036,.108,.014,0,'lamp')
  b.ball(0xffffff,-.857,1.903,.141,.022,.022,.009,0,'lamp')
  b.finish()
  // Joint attachment hierarchy lives off-scene. Each visible shape is
  // submitted as an instanced mesh directly beneath the pickable root.
  const actor=new T.Object3D(),parts=new Map()
  const sphere=new T.SphereGeometry(1,22,16),tiny=new T.SphereGeometry(1,12,9)
  const tube=new T.CylinderGeometry(1,1,1,15),taper=new T.CylinderGeometry(.8,1,1,15),cube=new T.BoxGeometry()
  const frame=(parent,x=0,y=0,z=0)=>{
    const t=new T.Object3D();parent.add(t);t.position.set(x,y,z);return t
  }
  function part(parent,geo,col,x,y,z,w,h,d,a=0){
    const p=frame(parent,x,y,z);p.scale.set(w,h,d)
    if(Array.isArray(a))p.rotation.set(...a)
    else p.rotation.y=a
    if(!parts.has(geo))parts.set(geo,[])
    parts.get(geo).push({p,col});return p
  }
  function dot(parent,col,x,y,z,w,h=w,d=w,a=0){
    return part(parent,w<.034?tiny:sphere,col,x,y,z,w,h,d,a)
  }
  function line(o,p,q,width){
    o.position.copy(p).lerp(q,.5)
    o.scale.set(width,p.distanceTo(q),width)
    o.quaternion.setFromUnitVectors(up,pt().subVectors(q,p).normalize())
  }
  function segment(parent,col,p,q,width,thin=false){
    const o=part(parent,thin?taper:tube,col,0,0,0,1,1,1)
    line(o,pt(...p),pt(...q),width);return o
  }
  function profile(parent,col,rings){
    const n=36,xyz=[],indices=[]
    for(let j=0;j<rings.length;j++){
      const [y,rx,rz,z=0]=rings[j]
      for(let k=0;k<n;k++){
        const a=tau*k/n
        xyz.push(rx*sin(a),y,rz*cos(a)+z)
        if(j){
          const u=(j-1)*n+k,v=(j-1)*n+(k+1)%n
          indices.push(u,v,u+n,v,v+n,u+n)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(indices);geo.computeVertexNormals()
    return part(parent,geo,col,0,0,0,1,1,1)
  }
  const body=frame(actor,0,.929,-.226)
  for(const s of [-1,1]){
    segment(actor,ink,[s*.094,.946,-.268],[s*.126,.089,-.306],.087,true)
    dot(actor,dark,s*.125,.068,-.253,.084,.066,.154)
  }
  profile(body,navy,[[0,.168,.123],[.124,.157,.116],[.237,.179,.127],[.336,.19,.136],[.411,.199,.106],[.441,.129,.073],[.462,.064,.051]])
  segment(body,skin,[0,.405,0],[0,.526,.009],.058)
  for(const s of [-1,1]){
    segment(body,teal,[s*.061,.455,.039],[s*.026,.379,.126],.026,true)
    segment(body,ice,[s*.067,.445,.053],[s*.049,.39,.12],.011)
    segment(body,teal,[s*.159,.426,.044],[s*.187,.39,.075],.012)
    segment(body,blue,[s*.141,.207,.081],[s*.141,.27,.087],.004)
  }
  dot(body,teal,.038,.339,.142,.023,.049,.023,[.21,0,.48])
  segment(body,teal,[.003,.386,.136],[.053,.306,.144],.023,true)
  dot(body,teal,0,.377,.135,.027,.027,.021)
  dot(body,brass,0,.378,.151,.013,.014,.009)
  for(let j=0;j<3;j++)dot(body,brass,0,.313-j*.067,.135-j*.004,.007)
  part(body,cube,0xfff8d7,-.095,.301,.122,.094,.046,.01,[0,-.371,0])
  part(body,cube,teal,-.096,.315,.129,.085,.008,.004,[0,-.371,0])
  const badge=panel(canvas(320,118,(c,w,h)=>{
    c.fillStyle='#fff8e4';c.fillRect(0,0,w,h)
    c.fillStyle='#168d9a';c.fillRect(0,0,w,27)
    write(c,'안내 직원',159,74,60,'#102542')
  }),.092,.037,0,0,0)
  const tag=frame(body,-.095,.301,.130)
  tag.rotation.y=-.371
  const face=frame(body,0,.596,.031)
  profile(face,skin,[[-.119,.01,.01,.047],[-.109,.05,.059,.034],[-.089,.082,.081,.022],[-.061,.105,.094,.019],[-.029,.12,.103,.016],[.016,.123,.118,.001],[.055,.119,.11,.008],[.104,.105,.099],[.137,.063,.063],[.15,.005,.005]])
  dot(face,hair,0,.054,-.044,.139,.144,.126)
  dot(face,hair,0,.114,-.014,.132,.079,.123)
  dot(face,hair2,.046,.109,-.156,.082,.077,.08)
  dot(face,teal,.042,.096,-.134,.079,.079,.034)
  for(let j=0;j<6;j++){
    const f=j/5
    dot(face,j%2?hair:hair2,-.044-.016*f,.112-.047*f,.064+.029*f,.099-.027*f,.044-.019*f,.045-.022*f,[0,-.138,.298+.343*f])
  }
  dot(face,hair2,.091,.08,.063,.068,.043,.054,[0,.109,-.945])
  const eyes=[]
  for(const s of [-1,1]){
    dot(face,skin,s*.122,-.022,-.001,.023,.035,.025)
    dot(face,blush,s*.127,-.022,.011,.012,.019,.016)
    dot(face,brass,s*.128,-.049,.015,.008)
    dot(face,hair,s*.117,.039,.019,.024,.077,.047,[.231,.14*s,.198*s])
    dot(face,0xff9f86,s*.076,-.041,.091,.022,.008,.004,[0,s*.574,0])
    const eye=frame(face,.052*s,-.006,.11)
    eye.rotation.y=.35*s;eyes.push(eye)
    dot(eye,0xfff7ee,0,0,-.002,.026,.014,.006)
    dot(eye,0x4c3026,0,0,.002,.015,.016,.004)
    dot(eye,dark,0,.003,.005,.011,.013,.003)
    dot(eye,0xffffff,-.004,.008,.009,.0046)
    dot(eye,0xffe4ac,.005,-.006,.01,.002)
    for(let i=0;i<8;i++){
      const lash=k=>[s*(k-4)*.0065,.013-.00071*(k-4)**2,.006]
      const brow=k=>[s*(.03+k*.0065),.03+.009*sin(k*.402),.119-k*.00288]
      segment(eye,dark,lash(i),lash(i+1),.0029)
      segment(face,hair,brow(i),brow(i+1),.0036)
    }
  }
  dot(face,0xffb387,0,-.036,.118,.011,.012,.011)
  dot(face,mouth,0,-.067,.11,.034,.011,.004)
  dot(face,0xfff5e7,0,-.064,.114,.031,.0039,.002)
  for(let i=0;i<=16;i++){
    const f=(i-8)/8
    dot(face,mouth,f*.038,-.069+.011*f*f,.111-.006*f*f,.0039,.003+.009*(1-f*f),.003)

  }
  // Elbows are solved between the shoulders and the moving wrists.
  const arms=[-1,1].map(s=>{
    const arm=frame(actor),hand=frame(arm)
    const upper=part(arm,taper,navy,0,0,0,1,1,1)
    const cuff=part(arm,tube,teal,0,0,0,1,1,1)
    const trim=part(arm,tube,ice,0,0,0,1,1,1)
    const fore=part(arm,taper,skin,0,0,0,1,1,1)
    const elbow=dot(arm,skin,0,0,0,.047)
    const shoulder=dot(arm,navy,0,0,0,.077)
    const band=part(arm,tube,blue,0,0,0,1,1,1)
    const wrist=dot(arm,skin,0,0,0,.036)
    dot(hand,skin,0,.047,0,.048,.061,.024)
    for(let i=-1.5;i<2;i++){
      const x=i*.021,h=.157-.017*abs(i)
      const tip=[i*.033,h,.014],knuckle=[x,.089,.004]
      segment(hand,skin,knuckle,tip,.012,true);dot(hand,skin,...tip,.0097)
    }
    segment(hand,skin,[-.024*s,.031,.012],[-.069*s,.083,.027],.016,true)
    dot(hand,skin,-.069*s,.083,.027,.013)
    for (const side of [-1,1])dot(hand,skin,side*.017,.064,0,.028,.046,.02)
    return (should,palm,dir)=>{
      const mid=should.clone().lerp(palm,.49)
      const d=should.distanceTo(palm),offset=sqrt(max(.0001,.352*.352-d*d*.25))
      const unit=palm.clone().sub(should).normalize()
      dir.addScaledVector(unit,-dir.dot(unit)).normalize()
      mid.addScaledVector(dir,offset)
      shoulder.position.copy(should);elbow.position.copy(mid)
      const e=should.clone().lerp(mid,.957),end=should.clone().lerp(mid,.82)
      line(upper,should,e,.076);line(cuff,end,e,.064)
      line(trim,should.clone().lerp(mid,.78),end,.065)
      line(fore,mid,palm,.044);line(band,mid.clone().lerp(palm,.77),mid.clone().lerp(palm,.86),.039)
      wrist.position.copy(palm);hand.position.copy(palm)
      return hand
    }
  })
  // Folded brochure has two actual hinges, printed with one continuous map.
  const geo=new T.PlaneGeometry(.306,.211,3,1)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++)pos.setZ(i,i%2===0?-.013:.013)
  geo.computeVertexNormals()
  const paper=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  paper.name='접이식 관람 안내도';root.add(paper)
  const batches=[]
  const fabric=new T.MeshLambertMaterial({emissive:0x101215})
  fabric.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', `
      outgoingLight+=diffuseColor.rgb*(.21+.24*max(0.,normal.z));
      #include <opaque_fragment>
    `)
  }
  const tint=new T.Color()
  for(const [geometry,items] of parts){
    const m=new T.InstancedMesh(geometry,fabric,items.length)
    m.frustumCulled=false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    for(let j=0;j<items.length;j++)m.setColorAt(j,tint.set(items[j].col))
    root.add(m);batches.push({m,items})
  }
  let last=-1,withdraw=0
  function update(t,given=false){
    const dt=last<0?.03:min(.08,abs(t-last));last=t
    withdraw+=(Number(!!given)-withdraw)*(1-Math.exp(-dt*5))
    const f=withdraw,offer=.5+.5*cos(1.75*t)
    body.position.z=-.224+.068*(1-f)
    body.position.y=.929+.005*sin(t*2)
    body.rotation.x=.088-.039*f+.021*sin(t*1.93)
    face.rotation.set(-.114+.043*sin(t*1.75)+f*.104,.074*sin(t*1.39),.045*sin(t*1.29))
    const blink=1-.94*Math.pow(max(0,cos(1.74*t+1.48)),152)
    for(const o of eyes)o.scale.y=blink
    const wave=sin(6.4*t)*(.18+.27*max(0,cos(t*.671)))
    const left=arms[0](pt(-.196,1.315,body.position.z+.029),pt(-.399-.087*wave,1.489+.032*cos(t*2.08),.101),pt(-.081,-1,.04))
    left.rotation.set(-.178,.14,wave+.21)
    const x=.177+.093*f,y=1.139+.016*offer-.042*f,z=.405+.047*offer-.259*f
    const right=arms[1](pt(.185,1.32,body.position.z+.033),pt(x,y,z),pt(.85-.59*f,-.54-.5*f,-.07-.44*f))
    right.rotation.set(1.18+.44*f,-.36-.58*f,-.13-.22*f)
    point.set(x-.068,y+.056,z+.104)
    paper.position.copy(point);paper.position.z+=.035;paper.position.y+=.019
    point.copy(paper.position)
    paper.rotation.set(-.442+.035*sin(1.75*t),-.175,-.092)
    paper.visible=!given
    actor.updateMatrixWorld(true)
    badge.matrixAutoUpdate=false;badge.matrix.copy(tag.matrixWorld);badge.matrixWorldNeedsUpdate=true
    for(const {m,items} of batches){
      for(let j=0;j<items.length;j++)m.setMatrixAt(j,items[j].p.matrixWorld)
      m.instanceMatrix.needsUpdate=true;m.boundingSphere=null;m.boundingBox=null
    }
  }
  update(1,false)
  return {update,point}
}
