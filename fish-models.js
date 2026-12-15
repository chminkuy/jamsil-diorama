// Fish are modelled relative to the lateral line. The paint and the fin
// meshes use the same coordinates, so markings stay fixed to a flexing body.
//                   height depth  back    flank   belly   fin     eye  scales
const profiles={
  rainbow:   [.115,.067,'3a5045','becbb2','f2eddf','837773',.024,46],
  skygazer:  [.097,.061,'405569','c9dce2','f6f5ed','86969b',.028,44],
  pleco:     [.094,.129,'463830','977956','9d8054','826044',.022,0],
  cariba:    [.225,.112,'3b5357','b2b9ac','f43914','69635b',.046,36],
  frontosa:  [.228,.111,'5364a1','b4d6f2','849fcb','345bb5',.038,37],
  cherry:    [.127,.061,'8d1e10','fa4231','f9b973','f14a32',.047,23],
  platy:     [.189,.091,'ed7d11','ffbb38','fbebb1','ff7d1d',.047,26],
  lungfish:  [.066,.064,'453c2e','958673','dbc5a4','706342',.012,0],
  gourami:   [.244,.119,'4b4d3b','aba37b','edd8b7','b27950',.033,35],
  knifefish: [.129,.052,'505d66','95aab6','e6e7dc','9eacb2',.021,58],
  pangasius: [.129,.109,'173144','6f9dae','d9e1dc','213847',.017,0],
  moray:     [.073,.062,'533624','976946','d19e72','654739',.014,0],
  lookdown:  [.261,.052,'427c93','cce4ea','f7f4eb','afbdc1',.033,50],
  banggai:   [.195,.078,'81858a','e5eff7','fcf9ec','1c2231',.059,28],
  pajama:    [.201,.097,'829678','c7cd9c','efdac3','ddbd99',.065,25],
  cleaner:   [.098,.047,'5180c9','75ceff','effaff','6caffc',.027,42],
  porcupine: [.211,.195,'88673e','c5a47a','fff2d6','dabb7c',.063,0],
  // Reef fish with a rounded fan or a lunate tail, a flexible dorsal edge
  // and their own snout/jaw proportions.
  clown:     [.209,.115,'db4111','ff731b','ffba68','ff6b13',.046,35],
  tang:      [.258,.083,'152676','1064ed','4384fa','162659',.039,44],
  yellow:    [.29,.078,'f2b006','ffe00a','ffe53c','ffdc11',.036,39],
  angel:     [.287,.071,'f8ab1e','fff6e5','faf2c3','ffb828',.038,37],
  parrot:    [.275,.133,'d44a1e','ff7624','ffba5f','ff6635',.042,35],
  discus:    [.332,.089,'ec6f23','f58d43','fab860','2387a1',.039,42],
  piranha:   [.224,.104,'344444','929c8e','f04d1d','7e4636',.042,36],
  cichlid:   [.193,.087,'214886','397cd8','6faff9','3673c7',.038,34]
}
const {sin,cos,PI,sqrt,abs,min,max}=Math
const tau=PI*2
export const modelNames={
  rainbow:'무지개송어',skygazer:'강준치',cariba:'흑점피라냐',
  frontosa:'프론토사',cherry:'체리바브',platy:'플래티',lungfish:'서아프리카폐어',
  knifefish:'로얄광대칼고기',pangasius:'자이언트팡가시우스',
  moray:'대왕곰치',lookdown:'룩다운',banggai:'방가이카디널피시',
  pajama:'파자마카디널피시',cleaner:'청줄청소놀래기'
}
export const isSpecimen=kind=>Object.hasOwn(profiles,kind)
// Each pattern is drawn once. Countershading, reflective scale margins and
// fin rays receive additional light from the tank as the fish turns.
function skinMap(T,kind,mobile){
  if(typeof document==='undefined')return null
  const can=document.createElement('canvas')
  const [h,,dorsum,side,belly]=profiles[kind]
  can.width=mobile?320:512;can.height=h<.16?can.width/2:can.width
  const g=can.getContext('2d')
  g.scale(can.width/1000,can.height/600)
  let seed=23
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const grad=g.createLinearGradient(0,52,0,566)
  grad.addColorStop(0,'#'+dorsum);grad.addColorStop(.44,'#'+side);grad.addColorStop(.58,'#'+side);grad.addColorStop(1,'#'+belly)
  g.fillStyle=grad;g.fillRect(0,0,1000,600)
  function ellipse(x,y,w,d,col,a=0){
    g.beginPath();g.ellipse(x,y,w,d,a,0,tau);g.fillStyle=col;g.fill()
  }
  function line(pts,color,width,closed=false){
    g.beginPath()
    for(let i=0;i<pts.length;i+=2){
      if(i===0)g.moveTo(pts[i],pts[i+1])
      else g.lineTo(pts[i],pts[i+1])
    }
    if(closed){g.closePath();g.fillStyle=color;g.fill()}
    if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
  }
  function band(x,width,color,bend=0,incline=0){
    const pts=[]
    for(let i=0;i<=24;i++){
      const a=i/24
      pts.push(x+bend*sin(PI*a)+incline*(a-.5),a*600)
    }
    line(pts,color,width)
  }
  function spots(n,col,rad,top=40,range=440,x=0,span=1000){
    for(let i=0;i<n;i++){
      const s=rad*(.33+r()*.93)
      ellipse(x+r()*span,top+r()*range,s,s*.5/h*.265,col,r()*.5)
    }
  }
  const black='#0c1221',white='#fcf8f3'
  if(kind==='clown'){
    for(const [x,w,b,l] of [[217,66,15,42],[507,91,47,-13],[807,39,-9,-18]]){
      band(x,w+25,black,b,l);band(x,w,white,b,l)
    }
  }else if(kind==='tang'){
    const blue='#1760df'
    line([240,60,344,179,511,242,685,249,711,280,509,286,449,271,382,296,441,344,631,354,730,326,847,303,900,383,867,7,244,5],black,0,true)
    ellipse(497,203,76,45,blue,.085)
    line([700,314,902,225,915,383], '#ffdb07',0,true)
  }else if(kind==='yellow'){
    line([310,330,685,334,820,301],'#fff4a180',8)
    ellipse(801,302,40,7,'#fffde9')
    for(let i=0;i<8;i++)band(271+i*70,6,'#fff06757',25,35)
  }else if(kind==='angel'){
    band(135,65,black,34,62)
    band(690,85,black,-53,36)
    for(let i=0;i<14;i++){
      const x=104+i*40
      line([x+136,20,x,280,x+268,620],'#84593180',4)
    }
    ellipse(573,135,69,90,'#ffeda8');ellipse(573,135,56,72,'#171b29')
  }else if(kind==='rainbow'){
    ellipse(520,308,530,91,'#fa628343')
    ellipse(555,302,510,49,'#e84d7155')
    ellipse(215,342,76,101,'#d52c563a',-.42)
    spots(191,'#202526df',5,45,272)
    spots(43,'#2c372fc7',4,246,173)
  }else if(kind==='skygazer'||kind==='pangasius'){
    const a=[]
    for(let j=0;j<41;j++)a.push(25+22*j,312+37*sin(j*.128))
    line(a,'#d3fcff94',8);line(a.map((p,i)=>i%2?p+8:p),'#164d6773',4)
    if(kind==='pangasius')ellipse(260,312,65,50,'#091536a4')
  }else if(kind==='pleco'){
    const count=23
    for(let i=0;i<count;i++)for(let j=0;j<7;j++){
      const x=38*i+(j%2)*18+12*r(),y=j*71+r()*22
      ellipse(x,y,13+4*r(),27+6*r(),'#38281e',.21*r())
    }
    spots(124,'#f8c373ad',3)
  }else if(kind==='cariba'||kind==='piranha'){
    spots(152,'#16232a92',5,65,260)
    spots(218,'#e1ffe7a1',3,90,284)
    ellipse(178,370,86,56,'#eca0727f',-.5)
    if(kind==='cariba')ellipse(345,249,38,75,'#12202ce8',.09)
  }else if(kind==='frontosa'){
    for(const x of [125,292,446,577,714,818])band(x,x===125?68:75,'#0a1026ef',12,x===125?39:-19)
    ellipse(137,407,72,38,'#7595f380')
  }else if(kind==='cherry'){
    line([24,301,195,279,385,289,628,291,851,318],'#651b23c7',29)
    line([20,280,195,257,385,272,628,273,845,301],'#ffa560a4',10)
    for(let i=0;i<14;i++)ellipse(132+i*52,288+sin(i*.4)*11,10,16,'#45112192')
  }else if(kind==='platy'){
    ellipse(779,307,38,54,'#131626')
    ellipse(745,253,21,28,'#172334')
    ellipse(747,356,20,29,'#172334')
    ellipse(309,262,65,124,'#ff9d1e5a')
    spots(90,'#f9703486',4)
  }else if(kind==='lungfish'){
    spots(148,'#392f2598',6)
    spots(107,'#211b1a73',3)
  }else if(kind==='gourami'){
    for(let i=0;i<10;i++)band(267+i*54,21,'#35292b4e',13,48)
    ellipse(205,318,40,51,'#f9ebad47')
  }else if(kind==='knifefish'){
    for(let i=0;i<17;i++){
      const x=i*25+462+12*r()
      if(i>6)line([x,367,x+20,325,x+24,254+21*r()],'#293941df',9+r()*7)
    }
    spots(132,'#232629c8',6,186,221,50,560)
  }else if(kind==='moray'){
    spots(217,'#39271bed',9)
    spots(327,'#57332ca8',4)
    spots(125,'#ffbe7f6f',4)
    ellipse(231,314,20,48,'#1d150f')
  }else if(kind==='lookdown'){
    for(let i=0;i<16;i++)band(288+i*32,8,'#458a9e30',19,70)
    ellipse(419,290,188,36,'#ffffff68',.2)
  }else if(kind==='banggai'){
    for(const x of [167,361,565])band(x,72,black,0,x===167?114:4)
    spots(107,white,6)
    for(let i=0;i<5;i++)ellipse(270+i*108,328+30*sin(i),9,11,white)
  }else if(kind==='pajama'){
    g.fillStyle='#ecdbd8';g.fillRect(415,0,585,600)
    band(407,108,'#17202cf5',17,58)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)ellipse(453+i*57+(j%2)*29,j*68,13,16,'#b74450')
    ellipse(189,228,91,80,'#a8342b')
  }else if(kind==='cleaner'){
    line([0,296,115,247,319,246,513,235,799,190,895,147,902,458,642,370,398,343,136,316],black,0,true)
  }else if(kind==='porcupine'){
    spots(158,'#493325',7,17,380)
    ellipse(222,223,83,105,'#58362caa')
    ellipse(408,91,52,112,'#50352eaf')
  }else if(kind==='cichlid'){
    for(let j=0;j<8;j++)band(163+87*j,34,'#0e1e60bd',10,j*2)
    line([25,255,183,176,262,196],'#10deff',13)
  }else if(kind==='discus'){
    for(let i=0;i<8;i++)band(190+i*82,33,'#5b212e79',19,-5)
    for(let j=0;j<24;j++){
      const pts=[]
      for(let k=0;k<64;k++)pts.push(k*14,25*j+16*sin(.38*k+2*sin(.34*j+.1*k))+9*cos(.66*k+.94*j)+13*sin(.26*k+j*.35)+r()*5)
      line(pts,'#27f2dfbe',6)
    }
    band(197,45,'#381429b1',5,70)
  }else if(kind==='parrot'){
    ellipse(161,377,94,61,'#e81a0b55',.5)
    spots(128,'#ffe49d75',5)
  }
  const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=2
  return tex
}

// Silhouettes use metre fractions along the lateral line. Only the flank
// carries the skin texture. Fins, jaws and eyes keep their own pigments.
export function specimen(T,b,kind,mobile){
  const [height,depth,,, ,finCode,eye,scaleCount]=profiles[kind]
  const fin=parseInt(finCode,16)
  const eel=kind==='moray'||kind==='lungfish'
  const knife=kind==='knifefish'
  const cardinal=kind==='banggai'||kind==='pajama'
  const steep=kind==='lookdown'
  const fork=cardinal||steep||['rainbow','skygazer','pangasius','cherry','cariba','piranha'].includes(kind)
  const shape=eel||knife?
    [[.51,0,.08,.12],[.486,.1,.69,.74],[.408,.09,.99,1],[.23,.02,1,.94],[-.13,0,.88,.68],[-.35,-.08,.6,.4],[-.58,-.13,.02,.03]]:
    [[.5,steep?-.62:kind==='skygazer'?.34:0,.02,.02],[.46,steep?-.48:.02,.32,.43],[.34,steep?-.12:.04,.74,.82],[.17,.06,1,1],[-.04,0,.94,.93],[-.24,0,.65,.64],[-.37,0,.24,.23],[-.416,0,.15,.12]]
  const discus=kind==='discus',clown=kind==='clown',tang=kind==='tang'
  if(discus)shape.splice(0,shape.length,[.415,-.025,.01,.01],[.392,.015,.29,.374],[.304,.02,.69,.735],[.148,.014,.998,.96],[.015,0,1.1,1],[-.147,0,1,.88],[-.286,0,.69,.55],[-.355,0,.27,.28],[-.389,0,.16,.11])
  if(clown)shape[2]=[.34,.09,.82,.89]
  if(tang)shape[1]=[.466,-.012,.21,.28]
  if(kind==='cherry'||kind==='platy')shape[1]=[.456,.018,.35,.48]
  if(kind==='skygazer')shape[0]=[.525,.4,.016,.03]
  if(kind==='pangasius')shape[1]=[.457,-.01,.41,.68]
  if(kind==='piranha'||kind==='cariba')shape[0]=[.482,.16,.06,.16]
  if(steep)shape[3]=[.11,.16,1.15,1]
  if(kind==='frontosa')shape[2]=[.34,.18,.83,.82]
  b.loft(shape.map(([x,y,h,d])=>[x,y*height,h*height,d*depth]),0xffffff,36,20)
  const rays=(u,v)=>new T.Color(fin).multiplyScalar(.8+.27*v+.07*cos(63*u))
  if(!eel&&!knife){
    const h=height*(discus?.5:steep?.6:cardinal?1.3:fork?1.26:.74)
    const tip=fork?-.467:-.6
    const edge=clown?0x1c1514:0x0b2459
    const border=(u,v)=>v>.92?edge:rays(u,v)
    if(clown||discus||tang){
      const points=tang?[[-.614,h,0],[-.554,.09,0],[-.529,0,0],[-.554,-.09,0],[-.614,-h,0]]:
        [[-.444,h*.86,0],[-.55,h*.86,0],[-.589,0,0],[-.55,-h*.86,0],[-.444,-h*.86,0]]
      b.patch([[-.353,.17*height,0],[-.38,0,0],[-.353,-.17*height,0]],points,
        (u,v)=>tang?(u<.065||u>.935||v>.92?edge:0xffd510):clown?border(u,v):rays(u,v),32,12)
      for(const side of [-1,1]){
        const start=side>0?.284:discus?.14:-.015
        const crest=discus?1.24:clown?1.31:1.19
        const line=(x,y)=>[x,y*height*side,0]
        const root=[line(start,.62),line(start-.06,.72),line(-.223,.56),line(-.35,.13)]
        const rim=side<0&&!discus
          ?[line(start,.86),line(-.11,1.09),line(-.239,1.01),line(-.33,.49),line(-.35,.16)]
          :[line(start,.75),line(start-.106,crest*.91),line(-.041,crest),line(-.216,crest*.88),line(-.335,.57),line(-.35,.16)]
        b.patch(root,rim,(u,v)=>clown?border(u,v):discus?(v>.91?0xfe8746:rays(u,v)):v>.89?0x102756:0x1857bb,36,12)
      }
    }else{
    b.patch([[-.35,.17*height,0],[-.4,0,0],[-.35,-.17*height,0]],
      [[-.55,h,0],[tip,0,0],[-.55,-h,0]],rays,24,4)
    const peak=steep||cardinal?2.12:kind==='pangasius'?2.3:1.3
    const end=fork&&!cardinal&&!steep?-.11:-.35
    b.patch([[.18,.82*height,0],[end,.22*height,0]],
      [[.16,height,0],[steep?-.28:-.04,peak*height,0],[end,.76*height,0],[end-.04,.22*height,0]],rays,24,4)
    b.patch([[0,-.72*height,0],[-.34,-.14*height,0]],
      [[-.05,-.94*height,0],[-.25,-height*(steep?1.86:1.04),0],[-.36,-.21*height,0]],rays,18,3)
    }
    if(cardinal)b.patch([[.21,.7*height,0],[.04,.8*height,0]],[[.19,height,0],[.045,height*1.63,0],[.04,height,0]],fin)
  }else{
    for(const s of [-1,1]){
      if(knife&&s===1)continue
      b.patch([[.24,0,0],[-.57,0,0]],[[.24,.9*s*height,0],[-.06,1.39*s*height,0],[-.38,.86*s*height,0],[-.58,-.13*height,0]],rays,28,4)
    }
  }
  const eyeX=discus?.295:eel||knife?.409:.34
  const eyeY=height*(steep?-.1:eel?.34:.23)
  b.eye(eyeX,eyeY,depth*(discus?.707:clown?.866:eel||knife?.96:.79),eye,kind==='pajama'||discus?0xe83423:0xe5bd78)
  for(const s of [-1,1]){
    const mouth=shape[0][1]*height
    if(!eel&&!knife){
      const lipX=shape[0][0],lipY=discus?-.009:mouth
      const lipColor=new T.Color(parseInt(profiles[kind][3],16)).multiplyScalar(.71)
      b.thread([[lipX+.001,lipY-.008,0],[lipX-.021,lipY-.016,depth*.27*s],[lipX-.055,lipY-.023,depth*.49*s]],.008,lipColor,7,5,0,.71)
    }
    if(discus){
      b.thread([[.414,-.009,0],[.397,-.014,.037*s],[.374,-.015,.047*s]],.0038,0x492125,8,5)
      b.thread([[.172,-.23,s*.054],[.119,-.354,s*.091],[.029,-.419,s*.074]],.008,0xf68950,10,5,1,.9)
    }else b.thread([[shape[0][0],mouth,0],[.464,mouth-.012,.38*depth*s],[eel?.37:.425,mouth-.018,(eel?1:.59)*depth*s]],.004,0x402c2a,9,4)
    if(kind==='moray'){
      b.thread([[.499,.012,.03*s],[.43,-.004,.064*s],[.35,-.006,.064*s]],.005,0x1f1008,10,5)
      b.thread([[.476,.032,.033*s],[.501,.04,.04*s]],.006,fin,4,5,0,.34)
      continue
    }
    if(kind==='lungfish'){
      for(const x of [.29,-.24])b.thread([[x,0,.8*depth*s],[x-.075,-.077,.13*s],[x-.21,-.09,.17*s]],.009,fin,9,5,1,.88)
    }else b.patch([[.21,0,.91*depth*s],[.165,-.36*height,depth*s]],
      [[.107,-.088*height,1.5*depth*s],[-.019,-.19*height,1.82*depth*s],[-.036,-.49*height,1.85*depth*s],[.021,-.76*height,1.67*depth*s],[.138,-.52*height,1.42*depth*s]],(u,v)=>clown&&v>.91?0x271817:tang&&v>.68?0xfad72e:rays(u,v),17,9,1)
    if(kind==='gourami')b.thread([[.17,-.14,.05*s],[.04,-.245,.06*s],[-.37,-.33,.1*s]],.004,fin)
  }
  return {geometry:b.done(),texture:skinMap(T,kind,mobile),height,scaleCount}
}
