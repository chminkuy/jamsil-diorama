import {studio,rng,tau} from './indoor-kit.js?v=r68'

// One recessed shop per group. The promenade runs along its open, +Z face.
export function amenities(T,parent,kind){
  const shop=new T.Group()
  parent.add(shop)
  const sea=kind==='sea',photo=kind==='photo',info=kind==='info',coffee=kind==='coffee'
  const [title,sub,bg,accent,trim]=({
    sea:['씨테이블','S E A   T A B L E',0x0c3c57,0xf65439,0xffbc48],
    coffee:['카페 디오션','C A F É   T H E   O C E A N',0x123c41,0xb77742,0xebbc79],
    photo:['포토샵','P H O T O   S H O P',0x163362,0x4369bf,0xff9d67],
    info:['관람 안내','I N F O R M A T I O N',0x0c3e54,0x16a890,0x94e6c6]
  })[kind]
  shop.name=title
  const {box,rod,ball,put,person,beam,finish}=studio(shop)
  const cream=0xffedc3,white=0xfff9ed,ink=0x142333,aqua=0x5ae5dc,steel=0x9faeae
  const {PI,sin,cos}=Math,random=rng(82+title.length)
  const css=c=>'#'+c.toString(16).padStart(6,'0')
  // Text and drawings share one texture atlas, including small counter labels.
  const sheet=document.createElement('canvas')
  sheet.width=1536;sheet.height=1024
  const ctx=sheet.getContext('2d'),points=[],indices=[],uv=[]
  function panel(x,y,z,w,h,u,v,W,H,draw){
    ctx.save();ctx.translate(u,v);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
    draw(W,H);ctx.restore()
    const n=points.length/3
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      points.push(x+(a-.5)*w,y+(b-.5)*h,z)
      uv.push((u+2+(W-4)*a)/1536,1-(v+2+(H-4)*(1-b))/1024)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function rect(x,y,w,h,c){ctx.fillStyle=css(c);ctx.fillRect(x,y,w,h)}
  function circle(x,y,r,c){ctx.fillStyle=css(c);ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
  function text(s,x,y,size,c=cream,w=1400){
    ctx.font='800 '+size+'px JamsilDiorama, sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=css(c);ctx.fillText(s,x,y,w)
  }
  function fish(x,y,r,c){
    ctx.fillStyle=css(c);ctx.beginPath();ctx.ellipse(x,y,r,r*.528,0,0,tau);ctx.fill()
    ctx.beginPath();ctx.moveTo(x-r*.68,y);ctx.lineTo(x-r*1.49,y-r*.563);ctx.lineTo(x-r*1.49,y+r*.563);ctx.fill()
    circle(x+r*.53,y-r*.108,r*.096,ink)
  }
  function badge(x,y,z,w,label,col=bg){
    panel(x,y,z,w,w*.265,0,260,596,157,(W,H)=>{
      rect(0,0,W,H,col);text(label,W/2,H*.535,70,white,W-28)
    })
  }
  function globe(x,y,z,c=cream){
    beam(ink,[x,3.09,z],[x,y+.157,z],.012)
    rod(trim,x,y+.163,z,.079,.092)
    ball(c,x,y,z,.126,.144,.126,0,'lamp')
  }
  function dot(x,y,z,r,c){
    beam(c,[x,y,z-.014],[x,y,z+.014],r,'lamp')
  }
  // Recessed ceiling cans and a double fascia with an edge of warm light.
  box(ink,0,.03,-1.85,6.9,.06,3.7)
  for(let k=0;k<23;k++)box(k%2?0x806957:0x8b7860,(k-11)*.296,.062,-1.86,.293,.014,3.63)
  box(bg,0,3.164,-1.874,6.9,.17,3.652)
  box(bg,0,1.56,-3.644,6.9,3.12,.112)
  for(const s of [-1,1]){
    box(bg,s*3.393,1.59,-1.85,.114,3.18,3.7)
    for(let j=0;j<18;j++)box(j%2?accent:trim,s*3.318,1.47,-.39-.178*j,.065,2.89,.074)
    box(accent,s*3.178,1.485,-.161,.318,2.97,.309)
    box(trim,s*3.067,1.451,-.038,.036,2.898,.061,0,'lamp')
    box(trim,s*3.179,.221,-.157,.367,.302,.311)
    for(let j=0;j<4;j++){
      const x=s*(.513+j*.789)
      rod(ink,x,3.058,-2.293,.148,.062)
      rod(white,x,3.021,-2.293,.102,.017,'lamp')
    }
  }
  box(bg,0,2.897,-.251,6.715,.653,.444)
  box(trim,0,3.207,-.022,6.808,.046,.035,0,'lamp')
  box(accent,0,2.573,-.126,6.774,.097,.237)
  panel(0,2.879,-.011,3.102,.545,0,0,1360,256,(W,H)=>{
    rect(0,0,W,H,bg);text(title,W/2,99,122,white,1000)
    text(sub,W/2,206,41,trim)
    for(const x of [125,W-125]){
      circle(x,124,67,trim);circle(x,124,61,bg)
      if(info)text('i',x,131,112,trim)
      else if(photo){
        rect(x-41,100,82,52,white);rect(x-21,89,38,16,white)
        circle(x,125,21,bg);circle(x,125,14,trim)
      }else if(coffee){
        circle(x+29,123,22,white);circle(x+29,123,15,bg)
        rect(x-34,102,64,49,white);rect(x-41,157,80,5,trim)
      }else fish(x+5,123,34,trim)
    }
  })
  for(const side of [-1,1]){
    for(let k=0;k<6;k++)dot(side*(1.782+.241*k),2.894,-.025,.024+(5-k)*.003,k%2?white:trim)
    for(const y of [2.742,3.051])box(accent,2.412*side,y,-.025,1.453,.021,.028,0,'lamp')
  }
  function counter(x,z,w,h=1.039){
    box(ink,x,h*.5,z,w-.137,h,.697)
    box(bg,x,h*.523,z,w,.824*h,.734)
    const n=Math.floor(w/.1)
    for(let j=0;j<n;j++)box(j%3===0?trim:accent,x+(j-n/2+.5)*w/n,h*.526,z+.375,w/n*.837,h*.766,.051)
    box(trim,x,.155,z+.394,w,.069,.033)
    box(cream,x,h-.049,z,w+.134,.098,.859)
    box(0xffdba1,x,h-.118,z+.398,w,.027,.023,0,'lamp')
  }
  function register(x,z,y=1.039){
    box(ink,x,y+.017,z,.305,.034,.215)
    rod(steel,x,y+.145,z,.032,.226)
    box(ink,x,y+.264,z,.364,.231,.047,[-.128,0,0])
    box(0x245070,x,y+.264,z+.025,.326,.199,.009,[-.128,0,0],'lamp')
    for(let j=0;j<4;j++)box(j?0x65acb5:aqua,x-.025,y+.312-j*.033,z+.036,.237-j*.023,.012,.016,[-.128,0,0],'lamp')
    box(0x384454,x+.259,y+.045,z+.121,.134,.07,.185)
    box(0x67dcce,x+.259,y+.083,z+.113,.107,.019,.061,0,'lamp')
  }
  function clerk(x,z){
    person(x,z,0,white,.977,false,.072)
    box(accent,x,1.121,z+.138,.343,.476,.071)
    box(cream,x+.066,1.252,z+.18,.105,.047,.014)
    rod(bg,x,1.711,z,.177,.125)
    ball(bg,x,1.684,z+.126,.186,.026,.139)
    dot(x,1.739,z+.177,.036,trim)
  }
  function cup(x,y,z,c,straw=false){
    put('cone',c,x,y+.079,z,.066,.158,.066,[0,0,PI])
    rod(c,x,y+.059,z,.045,.119)
    rod(cream,x,y+.164,z,.07,.021)
    rod(bg,x,y+.093,z,.056,.053)
    if(straw)beam(white,[x,y+.173,z],[x+.03,y+.274,z],.007)
  }
  function menu(){
    const groups=sea?[['핫도그','간식'],['솜사탕','달콤한 한 입'],['음료','시원한 음료']]:[['커피','에스프레소'],['카페라테','커피와 우유'],['아이스크림','달콤한 디저트']]
    panel(0,2.1,-3.458,4.74,.875,0,435,1524,298,(W,H)=>{
      rect(0,0,W,H,bg)
      for(let j=0;j<3;j++){
        const x=254+j*508
        rect(x-248,4,496,290,trim);rect(x-241,11,482,276,bg)
        text(groups[j][0],x+87,118,59,white,258);text(groups[j][1],x+87,199,32,trim,248)
        ctx.save();ctx.translate(x-135,147)
        if(sea&&j===0){
          ctx.rotate(-.77)
          for(const [w,h,c] of [[71,45,0xf4b951],[89,26,0xa8321d]]){
            ctx.fillStyle=css(c);ctx.beginPath();ctx.ellipse(0,0,w,h,0,0,tau);ctx.fill()
          }
          ctx.strokeStyle='#ffd03e';ctx.lineWidth=8;ctx.beginPath()
          for(let i=-71;i<=72;i++)ctx.lineTo(i,sin(i*.145)*13)
          ctx.stroke()
        }else if((sea&&j===1)||(!sea&&j===2)){
          rect(-8,0,16,97,0xffb375)
          for(let k=0;k<5;k++)circle(37*cos(k*1.257),-17+37*sin(k*1.257),45,sea?0xff9cc7:cream)
        }else{
          circle(39,0,41,white);circle(39,0,31,bg);rect(-59,-43,110,96,white)
          rect(-69,65,131,7,trim);rect(-65,-59,124,15,accent)
          for(let l=-1;l<=1;l++)rect(l*26-3,-90,6,23,cream)
        }
        ctx.restore()
      }
    })
  }
  if(coffee||sea){
    counter(0,-.953,5.472)
    badge(0,.569,-.532,1.422,sea?'주문 · 픽업':'주문하는 곳')
    register(.429,-.949);clerk(.226,-1.722)
    box(accent,0,.564,-3.22,6.129,1.031,.646)
    box(white,0,1.114,-3.213,6.211,.088,.741)
    for(let k=0;k<10;k++){
      const x=-2.766+k*.609
      box(k%2?bg:accent,x,.624,-2.882,.599,.829,.049)
      box(steel,x,.903,-2.846,.152,.023,.044)
    }
    menu()
    for(let k=0;k<7;k++)cup(-.666-k*.183,1.158,-3.12,k%2?white:trim)
    for(let k=0;k<4;k++)cup(1.011+k*.167,1.039,-.852,k%2?white:accent,true)
    // Cabinet with two illuminated shelves of snacks or pastries.
    box(ink,-1.626,1.063,-.947,1.77,.056,.667)
    for(let r=0;r<2;r++){
      const Y=1.101+r*.229
      box(steel,-1.626,Y,-.947,1.754,.026,.62)
      for(let j=0;j<5;j++){
        const x=-2.281+j*.332
        if(sea){
          ball(0xeaa041,x,Y+.067,-.945,.101,.053,.201)
          ball(0xab3b23,x,Y+.105,-.945,.052,.044,.215)
          for(let m=0;m<6;m++)box(0xffdb49,x,Y+.148,-1.084+m*.056,.075,.014,.02,[0,m%2?.53:-.53,0])
        }else{
          rod(j%2?0x954024:0xe1a869,x,Y+.061,-.934,.102,.081)
          rod(white,x,Y+.108,-.934,.104,.021)
          ball(r?0xbc2c39:0x593237,x,Y+.143,-.936,.042,.039,.042)
        }
      }
    }
    box(ink,-1.626,1.586,-.947,1.789,.049,.654)
    box(0xffedbf,-1.626,1.553,-.677,1.682,.021,.03,0,'lamp')
    for(const x of [-2.477,-.775])for(const z of [-1.239,-.643])box(trim,x,1.327,z,.033,.515,.034)
    box(0xb2f6ff,-1.626,1.327,-.638,1.704,.503,.014,0,'glass')
    if(sea){
      // Striped canvas, rounded valance and a spinning sugar bowl.
      for(let k=0;k<21;k++){
        const x=(k-10)*.284,c=k%2?white:accent
        box(c,x,2.472,-.296,.284,.116,.482,[.281,0,0])
        ball(c,x,2.391,-.104,.142,.126,.076)
      }
      rod(accent,2.094,1.181,-.947,.241,.284)
      rod(steel,2.094,1.338,-.947,.308,.082)
      rod(ink,2.094,1.388,-.947,.261,.017)
      for(let k=0;k<3;k++){
        const x=2.093+(k-1)*.244,y=1.771+(k%2)*.152
        beam(cream,[2.095,1.386,-.947],[x,y,-.943],.012)
        for(let j=0;j<6;j++)ball([0xff9cba,0x78d8ec,0xffdd72][k],x+.061*cos(j*1.047),y+.09*sin(j*1.047),-.94,.105,.127,.124)
      }
      for(let j=0;j<10;j++) {
        const x=1.199+j*.171
        rod([accent,aqua,trim][j%3],x,1.301,-3.106,.064,.289)
        rod(white,x,1.448,-3.106,.067,.034)
        rod(cream,x,1.318,-3.106,.068,.089)
      }
    }else{
      for(const x of [-2.632,0,2.632])globe(x,2.267,-1.351)
      for(const x of [-2.964,-2.766,2.766,2.964])for(let j=0;j<5;j++)cup(x,1.165+j*.062,-3.054,white)
      // Espresso machine, bean hopper and steam wand.
      box(steel,2.134,1.318,-.993,.724,.474,.489)
      box(bg,2.134,1.326,-.764,.659,.252,.077)
      box(ink,2.134,1.115,-.73,.674,.054,.213)
      for(const x of [1.981,2.278]){
        cup(x,1.141,-.689,cream)
        rod(steel,x,1.392,-.673,.051,.081)
        dot(x,1.506,-.736,.03,aqua)
      }
      put('cone',0x512c1b,2.143,1.717,-1,.146,.317,.146,[0,0,PI])
      rod(ink,2.143,1.883,-1,.149,.026)
      beam(steel,[2.448,1.368,-.779],[2.563,1.181,-.694],.015)
    }
  }else if(info){
    counter(.34,-1.007,3.796)
    badge(.34,.581,-.591,1.632,'안내 데스크')
    clerk(.523,-1.826);register(1.51,-1)
    for(const x of [-2.78,2.78])globe(x,2.326,-1.398,aqua)
    panel(0,1.938,-3.535,5.861,1.928,0,432,1536,528,(W,H)=>{
      rect(0,0,W,H,0xf1f9e8)
      rect(0,0,W,102,bg);text('아쿠아리움 관람 순서',W/2,55,59,white)
      const labels=['네이처존','라이프존','열대우림의 강','수달','바다사자','디 오션','벨루가','카피바라','산호초 가든','플레이오션','플레이존','해양 갤러리','물빛정원','디 오션','오션터널','바다사자','바다거북','펭귄','포토존','출구']
      for(let j=0;j<2;j++){
        const y=216+194*j
        circle(79,y,49,bg);text(j?'후반':'전반',79,y+1,33,white)
        rect(197,y-6,1249,12,accent)
        for(let k=0;k<10;k++){
          const n=j*10+k,x=198+138*k
          circle(x,y,27,n===3?0xe05d43:accent)
          text(n+1,x,y+2,29,white)
          text(labels[n],x,y+64,26,ink,128)
          if(n===3)text('현재 위치',x,y-56,27,0xd5432b)
        }
      }
    })
    for(let j=0;j<4;j++){
      const x=-1.267+j*.221
      for(let k=0;k<5;k++)box([accent,trim,0xff9967,0x41c8ec][j],x,1.222+k*.012,-.717-.031*k,.192,.295,.023,[-.185,0,0])
      box(white,x,1.229,-.674,.145,.033,.016)
    }
    // A freestanding display of unfolded route leaflets.
    box(ink,-2.294,.874,-.928,1.041,1.602,.193)
    for(let j=0;j<3;j++){
      for(let k=0;k<4;k++){
        const x=-2.638+.231*k,y=.433+.384*j
        box([0x55bdca,0xe59b56,0xa2dadd,0x56c896][(j+k)%4],x,y,-.788,.205,.345,.077)
        box(white,x,y+.083,-.741,.172,.044,.023)
        ball(bg,x,y-.031,-.74,.059,.036,.015)
      }
      box(trim,-2.294,.291+.384*j,-.713,1.038,.045,.091)
    }
    panel(-2.294,1.554,-.813,.966,.206,623,266,602,144,(W,H)=>{
      rect(0,0,W,H,bg);text('안내 지도',W/2,H/2,81,cream)
    })
    // Two original otter sculptures on a small plinth.
    rod(ink,2.702,.455,-1.04,.34,.777)
    rod(trim,2.702,.846,-1.04,.371,.061)
    for(const s of [-1,1]){
      const x=2.699+.164*s,y=s>0?1.248:1.367
      ball(0x895a34,x,(y+.88)/2,-1.049,.157,(y-.861)/2,.136)
      ball(0xd6a46c,x,(y+.88)/2,-.974,.112,(y-.899)/2,.091)
      ball(0x835634,x,y,-1,.171,.136,.149)
      for(const q of [-1,1]){
        ball(0x76462f,x+.132*q,y+.056,-1.035,.051)
        ball(ink,x+.067*q,y+.024,-.873,.017)
        ball(0xf4c695,x+.037*q,y-.028,-.853,.049,.037,.04)
      }
      ball(ink,x,y-.003,-.828,.026,.017,.024)
    }
  }else if(photo){
    // A porthole with a relief reef, a raised photo mark and a tripod.
    panel(-1.037,1.45,-3.54,4.298,2.719,0,433,922,587,(W,H)=>{
      const ocean=ctx.createLinearGradient(0,0,0,H)
      ocean.addColorStop(0,'#55e7df');ocean.addColorStop(1,'#123466')
      ctx.fillStyle=ocean;ctx.fillRect(0,0,W,H)
      for(let j=0;j<58;j++){
        const x=random()*W,y=random()*H,r=4+random()*12
        ctx.strokeStyle='#b9f9ff88';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke()
      }
      for(let j=0;j<25;j++)fish(random()*W,random()*H,11+random()*28,j%3?0x1a6987:0xffc95e)
    })
    const pt=(a,r)=>[-1.061+r*1.29*cos(a),1.526+r*sin(a),-2.942]
    for(let j=0;j<56;j++){
      const a=j/56*tau,b=(j+1)/56*tau
      for(const [r,c,w] of [[1.293,bg,.122],[1.389,trim,.03],[1.194,aqua,.029]])
        beam(c,pt(a,r),pt(b,r),w,w<.1?'lamp':'wall')
      if(j%4===0)ball(white,...pt(a,1.293),.052,.052,.142,0,'lamp')
    }
    rod(bg,-1.061,.121,-2.084,.924,.106)
    rod(aqua,-1.061,.182,-2.084,.883,.017,'lamp')
    rod(accent,-1.061,.195,-2.084,.836,.016)
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        const x=-1.061+side*(1.125+j*.14),h=.38+.14*j,z=-2.324-j*.112,c=[0xff7462,0xfca354,0xf275aa,0x7ae0bc][j]
        beam(c,[x,.056,z],[x,h,z],.036)
        for(const q of [-1,1]){
          beam(c,[x,.47*h,z],[x+q*.121,h*.711,z],.032)
          beam(c,[x+q*.121,h*.711,z],[x+q*.121,h*.966,z],.028)
          ball(c,x+q*.121,h*.966,z,.03)
        }
      }
    }
    counter(2.016,-1.044,1.856)
    badge(2.016,.572,-.625,1.137,'사진 찾는 곳')
    register(2.437,-1.015);clerk(2.09,-1.736)
    box(white,1.557,1.212,-1.006,.608,.346,.446)
    box(ink,1.557,1.202,-.766,.486,.066,.043)
    box(cream,1.557,1.181,-.688,.291,.018,.167)
    for(let r=0;r<2;r++)for(let k=0;k<3;k++){
      const x=1.423+k*.568,y=1.932+r*.593
      box(white,x,y,-3.376,.511,.52,.079)
      box(k%2?aqua:0x3378ae,x,y+.03,-3.327,.448,.372,.029)
      ball(k%2?accent:trim,x,y+.03,-3.282,.128,.071,.021)
      put('cone',cream,x-.124,y+.023,-3.28,.062,.087,.022,[0,0,-PI/2])
      dot(x+.072,y+.04,-3.261,.013,ink)
    }
    for(let k=0;k<3;k++){
      const a=k*tau/3
      beam(steel,[.514,1.337,-.801],[.514+.373*cos(a),.071,-.801+.373*sin(a)],.022)
    }
    box(ink,.514,1.423,-.808,.363,.221,.189)
    box(steel,.514,1.544,-.808,.155,.071,.113)
    beam(ink,[.514,1.427,-.863],[.411,1.427,-1.022],.084)
    dot(.62,1.456,-.702,.021,0xff594a)
    box(0x669ec7,.48,1.426,-.705,.211,.142,.024,0,'lamp')
  }
  const page=new T.CanvasTexture(sheet)
  page.colorSpace=T.SRGBColorSpace;page.anisotropy=4
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  shop.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:page})))
  finish()
  return {group:shop,update(){}}
}
