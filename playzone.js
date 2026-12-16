// Two public gallery vignettes. Object designs and floor layouts are original
// interpretations of the Play Zone and Aqua Shop in the visitor photo guide.
import {studio,rng,tau,sign} from './indoor-kit.js?v=r85'
export function playzone(T,g,i){
  const shop=i===20,{PI,cos,sin}=Math,r=rng(64941+i)
  const {put,box,ball,rod,beam,finish}=studio(g)
  const cream=0xfff6dd,white=0xfefefe,slate=0x28476a,blue=0x174270,ink=0x162435
  const pink=0xff7fa3,lemon=0xffbc32,aqua=0x40c9cb,sky=0x56b9ef,navy=0x152f50
  const shelf=0xffebbf,pale=0xfff2e1,peach=0xff9258,panel=0xead2ae,light=0xfff5ce
  const shades=[pink,0xf6a7b0,0xb59ce3,sky,aqua,0x97cc95,lemon,peach,0xff835f]
  const pick=arr=>arr[Math.floor(r()*arr.length)]
  const shadow=[]
  // Instanced lower-resolution ellipsoids for small items such as plush eyes.
  const ornaments=[],small=[],temp=new T.Object3D()
  function bead(c,x,y,z,w,h=w,d=w,a=0){
    temp.position.set(x,y,z);temp.scale.set(w,h,d)
    if(Array.isArray(a))temp.rotation.set(...a);else temp.rotation.set(0,a,0)
    temp.updateMatrix();(w<.08&&h<.099?small:ornaments).push([temp.matrix.clone(),c])
  }
  function pool(x,z,w,d,y=.013){shadow.push([x,y,z,w,d])}
  function matPlane(x,y,z,w,d,mat){
    const geo=new T.PlaneGeometry(w,d);geo.rotateX(-PI/2)
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m)
    return m
  }
  function panelSign(x,y,z,w,h,paint,angle=0){
    const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=Math.round(1536*h/w)
    const c=canvas.getContext('2d');c.scale(1536/w,1536/w);paint(c,w,h)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
    m.position.set(x,y,z);m.rotation.y=angle;g.add(m)
    return m
  }
  function text(c,str,x,y,size,color){
    c.fillStyle=color;c.font='900 '+size+'px JamsilDiorama,Arial,sans-serif'
    c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)
  }
  function arrow(c,x,y,size,col){
    c.beginPath()
    for(let j=0;j<10;j++){
      const a=tau*j/10-PI*.5+.27,s=size*(j%2?.57:1)
      c.lineTo(x+s*cos(a),y+s*sin(a))
    }
    c.closePath();c.fillStyle=col;c.fill()
  }
  // Curved boundary between pale-blue vinyl and beech wood in the classroom.
  const floor=new T.MeshLambertMaterial({color:shop?0x6c96bc:0xd8f4ff})
  floor.onBeforeCompile=p=>{
    p.vertexShader='varying vec2 uvFloor;\n'+p.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n uvFloor=position.xz;')
    p.fragmentShader='varying vec2 uvFloor;\n'+p.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=uvFloor;
      float grain=fract(sin(dot(floor(p*121.),vec2(41.5,62.4)))*3543.4);
      float px=length(fwidth(p));
      ${shop?'':`if(length((p-vec2(4.6,-5.1))*vec2(.84,1.))<6.46){
        vec2 q=p*vec2(4.3,.6);
        q.y+=fract(sin(floor(q.x))*458.51);
        float c=.92+.09*fract(sin(dot(floor(q),vec2(16.4,38.73)))*3471.);
        vec2 lines=abs(fract(q)-.5);
        c-=.15*smoothstep(.46,.5,max(lines.x,lines.y))*(1.-smoothstep(.01,.11,px));
        diffuseColor.rgb=vec3(1.,.723,.448)*c;
      }`}
      float spot=pow(max(0.,cos(p.x*2.35)*sin(p.y*2.19)),6.);
      diffuseColor.rgb*=.927+.113*spot+.042*grain;
      diffuseColor.rgb+=.05*exp(-pow(abs(p.x)*.39,2.));
    `)
  }
  floor.customProgramCacheKey=()=>shop?'store floor':'studio floor'
  matPlane(0,.001,.5,16,17,floor)
  box(shop?0x8edbe7:0x8aadcb,0,4.79,.5,16,.16,17)
  box(shop?0x497694:navy,0,2.35,-7.94,16,4.7,.13)
  for(let s of [-1,1]){
    box(shop?0x73b9d0:0x44698c,s*7.92,2.35,.5,.16,4.7,17)
    box(shop?0x4a7191:slate,s*7.79,.112,.5,.13,.222,17)
    for(let j=0;j<8;j++){
      const x=s*(1.03+2.06*(j%4)),z=-6.64+Math.floor(j/4)*12.84
      rod(cream,x,4.685,z,.185,.041,'lamp')
      rod(white,x,4.663,z,.139,.013,'lamp')
    }
  }
  for(let j=0;j<6;j++){
    const z=-6.55+2.69*j
    if(!shop){
      box(ink,0,4.25,z,15.9,.084,.086)
      for(const s of [-1,1])beam(ink,[s*5.95,4.24,z],[s*5.95,4.72,z],.017)
    }
    for(let k=-3;k<=3;k++){
      const x=k*2.17
      if(shop){
        rod(0x9caeb5,x,4.679,z,.166,.045)
        rod(white,x,4.646,z,.139,.03,'lamp')
      }else{
        rod(ink,x,4.136,z,.033,.183)
        const a=[x,4.105,z],b=[x+.12*sin(k*3+j),3.8,z+.12*cos(j*4+k)]
        beam(0x121823,a,b,.128)
        beam(0xfff4d6,b,[b[0],b[1]-.013,b[2]],.116,'lamp')
      }
    }
  }
  // Low rounded display risers with integral under-shelf lighting.
  function rack(x,z,w,levels,pitch,start=.12){
    box(panel,x,start/2,z,w,start,.79)
    box(pale,x,start+.5*levels*pitch,z-.342,w,levels*pitch,.08)
    for(let j=0;j<=levels;j++){
      const y=start+j*pitch
      box(cream,x,y,z,w,.066,.826)
      box(0xffefc2,x,y-.034,z+.339,w-.01,.023,.114,0,'lamp')
      box(0xffcc7a,x,y,z+.417,w,.024,.009)
    }
    for(let s of [-1,1])box(cream,x+s*(w/2-.044),start+.5*levels*pitch,z,.085,levels*pitch,.764)
    pool(x,z,w*.626,.743)
  }
  function chair(x,z,s,col=white){
    box(col,x,.453,z,.45,.061,.45)
    ball(col,x,.489,z,.218,.044,.211)
    for(let a of [-1,1])for(let b of [-1,1]){
      beam(0xbfcfd6,[x+a*.203,.035,z+b*.205],[x+a*.153,.443,z+b*.155],.022)
      rod(ink,x+a*.203,.026,z+b*.205,.026,.042)
    }
    ball(col,x+s*.221,.698,z,.053,.229,.246,[0,0,-s*.165])
    beam(col,[x+s*.191,.451,z],[x+s*.226,.711,z],.034)
    pool(x,z,.422,.355)
  }
  function desk(x,z,occupancy){
    box(white,x,.744,z,1.01,.071,2.027)
    box(0xffeccc,x,.713,z,1.025,.02,2.038)
    pool(x,z,.924,1.322)
    for(const s of [-1,1])for(const d of [-1,1]){
      rod(white,x+s*.447,.36,z+d*.925,.038,.711)
      chair(x+s*.812,z+d*.498,s)
      const xx=x+s*.247,zz=z+d*.491
      box(pick([0xe7bb9c,0xc4dee6,0xe8d2f0]),xx,.786,zz,.33,.012,.41)
      box(0xffffff,xx,.795,zz,.291,.009,.371)
      if(occupancy){
        bead(pick(shades),xx,.804,zz,.071,.011,.114)
        for(let k=0;k<3;k++)beam(shades[k], [xx-.135,.808,zz-.081+k*.026],[xx-.132,.808,zz+.065+k*.026],.0064)
      }
    }
    rod(0x63c1e2,x,.856,z,.069,.136)
    for(let j=0;j<11;j++){
      const dx=.074*cos(j*1.73),dz=.077*sin(j*1.73)
      beam(pick(shades),[x+.5*dx,.879,z+.5*dz],[x+dx,.96+r()*.071,z+dz],.008)
    }
  }
  // Raised shark-mouth photo set, with a recessed lower jaw and tooth rows.
  function booth(){
    const x=-4.31,z=-6.64
    box(0x124971,x,2.02,z-.256,5.63,4.02,.207)
    box(0x1faada,x,2.05,z-.148,4.85,3.7,.065)
    box(0x07316c,x,2.05,z-.105,4.69,3.562,.039)
    for(let j=0;j<81;j++){
      const a=tau*r(),w=1.87+.59*r(),radius=.016+r()*.055
      bead(pick([0x1edcfc,0x6bc4eb,0x1478c4]),x+w*cos(a),2.04+1.689*sin(a),z-.038,radius,radius,.022)
    }
    for(let s of [-1,1]){
      const j=x+s*1.573
      ball(0x5e9ec4,j,2.38,z+.316,.894,.213,.345,[0,0,s*.483])
      ball(0xbcdeea,j,2.313,z+.305,.82,.164,.344,[0,0,s*.483])
      for(let k=0;k<4;k++){
        const xx=x+s*(1.723+.19*k)
        beam(0x32d2bf,[xx,.23,z+.148],[xx+.13,.89+.23*cos(k*2),z+.21],.074)
      }
    }
    // Loft the blue upper lip, ivory band and inner pink gum.
    const a0=[[1.418,1.564,.328],[1.349,1.641,.682],[1.226,1.511,.786],[1.121,1.391,.82],[.966,1.245,.791],[.803,1.116,.617],[.521,.818,.305],[.025,.022,.275]]
    const xyz=[],rgb=[],faces=[],rings=48
    function lip(k,j){
      const [w,h,d]=a0[k],a=tau*j/rings
      return [x+w*cos(a)*(1-.23*sin(a)),1.831+h*sin(a),z+d+.18*sin(a)]
    }
    for(let k=0;k<a0.length;k++){
      const c=new T.Color([0x346995,0x70b3d5,0xf4fdff,0xffefe1,0xff939c,0xb33347,0x812341,0x370e2d][k])
      for(let j=0;j<rings;j++){
        xyz.push(...lip(k,j));rgb.push(...c.toArray())
        if(k>0){
          const a=(k-1)*rings+j,b=(k-1)*rings+(j+1)%rings
          faces.push(a,b,a+rings,b,b+rings,a+rings)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(faces);geo.computeVertexNormals()
    g.add(new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})))
    for(let j=0;j<40;j++){
      const q=lip(4,j*rings/40),p=[x+(q[0]-x)*.875,1.83+(q[1]-1.83)*.855,q[2]-.024]
      beam(0xfff6dd,q,p,.067,'wall','cone')
    }
    for(const s of [-1,1]){
      ball(0x477eae,x+s*.728,2.975,z+.788,.231,.25,.14)
      ball(ink,x+s*.72,2.974,z+.89,.116,.105,.074)
      bead(white,x+s*.681,3.011,z+.953,.026)
    }
    box(0x295b85,x,.127,z+.87,3.29,.243,1.723)
    box(0x4ee4ec,x,.226,z+1.715,3.25,.017,.038,0,'lamp')
    sign(g,'상어와 한 컷','PHOTO ZONE',1.682,x,3.758,z+.383,0,'#102946')
    pool(x,z+1.2,2.62,1.221)
  }
  function play(){
    desk(-3.98,2.09,false);desk(-4.08,-1.12,true)
    desk(3.71,2.09,false);desk(3.77,-.816,true)
    booth()
    // Rear workshop counter with varnished wood stools.
    box(0x88b5cb,.396,2.217,-7.711,3.693,4.36,.267)
    box(0xe8b87a,.412,.508,-6.23,3.681,1.011,.875)
    box(shelf,.396,1.075,-6.223,3.801,.127,.977)
    for(let j=0;j<5;j++){
      const x=j*.689-.972
      box(0xb7744a,x,.524,-5.345,.478,.067,.421)
      box(0xd9925a,x,.756,-5.173,.47,.336,.069)
      for(const s of [-1,1])for(const d of [-1,1])rod(0xc58b51,x+s*.199,.264,-5.346+d*.182,.023,.522)
      pool(x,-5.345,.427,.334)
      box(pick(shades),x,1.168,-6.282,.356,.091,.386)
    }
    for(let s of [-1,1])beam(ink,[.41+1.79*s,3.742,-5.071],[.41+1.79*s,4.698,-5.071],.023)
    box(0x245083,.409,3.387,-5.067,4.277,.948,.188)
    panelSign(.409,3.389,-4.967,4.211,.903,(c,w,h)=>{
      c.fillStyle='#244873';c.fillRect(0,0,w,h)
      text(c,'Play',1.471,.361,.549,'#ffd941');text(c,'Zone',2.676,.361,.549,'white')
      text(c,'플레이존   ·   바다 공작 교실',2.102,.736,.146,'#c8f3ff')
    })
    panelSign(.409,1.873,-7.548,3.426,1.143,(c,w,h)=>{
      c.fillStyle='#f6eee2';c.fillRect(0,0,w,h)
      text(c,'나만의 바다 만들기',1.678,.293,.189,'#204664')
      for(let j=0;j<3;j++){
        arrow(c,.631+j*1.065,.663,.166,['#f89e93','#7bd4d5','#eab942'][j])
        text(c,['색 고르기','장식 붙이기','말리기'][j],.631+1.065*j,.944,.114,'#204664')
      }
    })
    // Craft phone cases arranged on the two opposing illuminated shelves.
    rack(4.719,-5.594,4.197,4,.527)
    sign(g,'바다 꾸미기','DIY WORKSHOP',2.419,4.719,2.675,-5.759,0,'#2b628b')
    for(let row=0;row<4;row++)for(let k=0;k<16;k++){
      const x=2.842+k*.249,y=.34+row*.527,z=-5.444,c=pick(shades)
      box(c,x,y,z,.164,.329,.039,[-.19,0,0])
      box(0xffe7da,x,y,z+.015,.131,.287,.024,[-.19,0,0])
      for(let j=0;j<6;j++){
        const dy=.089-(j%3)*.091,dx=(j<3?.036:-.036)
        bead(j===3?slate:pick(shades),x+dx,y+dy,z+.037-dy*.185,.024,.028,.016)
      }
    }
    // Sliding sample drawers filled with coloured decoden parts.
    const x=.077,z=-3.511
    box(0xffd671,x,.509,z,2.316,.977,1.343)
    for(let j=0;j<3;j++){
      box(shelf,x,.113+.383*j,z,2.45,.047,1.443)
      if(j<2)for(let k=0;k<6;k++){
        const xx=x+(k-2.5)*.379,yy=.259+.384*j
        box(shades[(j*5+k)%shades.length],xx,yy,z+.505,.351,.234,.416)
        box(white,xx,yy+.024,z+.718,.189,.062,.009)
      }
    }
    box(cream,x,1.025,z,2.409,.068,1.49)
    for(let j=0;j<8;j++)for(let k=0;k<13;k++){
      const xx=x+(k-6)*.178,zz=z+(j-3.5)*.179
      box(white,xx,1.068,zz,.176,.041,.176)
      box(shades[(k+Math.floor(.5*j))%9],xx,1.091,zz,.158,.014,.157)
      for(let a=0;a<4;a++)bead(pick(shades),xx+.131*(r()-.5),1.104,zz+.121*(r()-.5),.018)
    }
    pool(x,z,1.879,1.128)
    for(let s of [-1,0,1]){
      const xx=.069+1.233*s,h=2.27-.095*cos(s*2)
      beam(slate,[xx,h,-3.447],[xx,4.327,-3.447],.009)
      rod(0xad7753,xx,h+.101,-3.447,.057,.114)
      ball(0xffe9a8,xx,h,-3.447,.104,.127,.104,0,'lamp')
      ball(0xffde9c,xx,h,-3.447,.234,.247,.234,0,'glass')
    }
    for(const s of [-1,1]){
      // Illustrated artwork along the side walls.
      const x=s*7.81
      for(let j=0;j<5;j++){
        const z=2.27-j*1.459
        box(cream,x,2.125,z,.064,1.658,1.27)
        box(shades[(j+4)%9],x-s*.041,2.125,z,.015,1.492,1.104)
        ball(white,x-s*.066,2.142,z,.041,.345,.413)
        bead(slate,x-s*.114,2.211,z+.187,.037)
        bead(pink,x-s*.114,2.097,z+.149,.047,.027,.044)
      }
    }
    for(const s of [-1,1]){
      const x=s*6.459,z=1.37
      box(0x3a5e82,x,2.369,z,.95,4.704,.938)
      box(cream,x,1.025,z,1.385,2.041,1.397)
      box(ink,x,.781,z,2.088,.094,2.111)
      for(let j=0;j<9;j++){
        const a=tau*j/9,y=2.874
        beam(white,[x,y,z+.59],[x+.481*cos(a),y+.481*sin(a),z+.59],.026)
        beam(white,[x+.372*cos(a),y+.372*sin(a),z+.59],[x+.372*cos(a+tau/9),y+.372*sin(a+tau/9),z+.59],.039)
      }
      ball(white,x,2.874,z+.59,.116,.116,.053)
    }
  }
  // Original plush toys. Each is defined in a rotated shelf-local frame.
  function toy(x,y,z,a,s,kind,col){
    const ca=cos(a),sa=sin(a),black=0x21182c
    function blob(c,u,v,l,w,h,d,pitch=0,roll=0){
      bead(c,x+s*(ca*u+sa*l),y+s*v,z+s*(ca*l-sa*u),s*w,s*h,s*d,[pitch,a,roll,'YXZ'])
    }
    if(kind===0){
      blob(col,0,.148,0,.161,.143,.209)
      blob(cream,0,.128,.093,.123,.107,.126)
      blob(0x443434,0,.144,.219,.022,.016,.017)
      for(let h of [-1,1]){
        blob(black,.075*h,.176,.185,.014,.018,.014)
        blob(cream,.025*h,.121,.209,.036,.027,.023)
        blob(col,.145*h,.065,0,.057,.045,.093,.3,.4*h)
      }
    }else if(kind===1){
      blob(col,0,.174,-.012,.132,.173,.111)
      blob(col,0,.268,.015,.135,.127,.129)
      blob(white,0,.157,.046,.112,.134,.087)
      blob(lemon,0,.235,.129,.043,.029,.044)
      for(let h of [-1,1]){
        blob(white,.048*h,.271,.095,.059,.059,.047)
        blob(ink,.059*h,.274,.135,.013,.017,.011)
        blob(lemon,.063*h,.028,.067,.062,.021,.078)
        blob(col,.136*h,.158,-.008,.044,.103,.043,0,.325*h)
      }
    }else if(kind===2){
      blob(0xfd7621,0,.144,0,.178,.134,.103)
      for(let h of [-1,1]){
        blob(white,.079*h,.142,0,.054,.132,.103)
        blob(black,.121*h,.155,.082,.012,.017,.011)
        blob(0xff9235,-.192,.144+h*.033,0,.074,.047,.033,0,.451*h)
      }
      blob(0xef6014,0,.148,0,.071,.138,.123)
    }else{
      blob(col,0,.157,.022,.106,.111,.216)
      blob(white,0,.111,.069,.093,.061,.187)
      for(const h of [-1,1]){
        blob(col,.073*h,.134,-.163,.078,.023,.069,.33)
        blob(col,.117*h,.097,.049,.067,.034,.051,0,-.278*h)
        blob(ink,.083*h,.168,.156,.012,.013,.013)
      }
    }
  }
  function dolphin(x,y,z,col,s,side=1){
    ball(col,x,y,z,.594*s,.264*s,.255*s,[0,0,.224*side])
    ball(0xf5ffff,x+.113*s*side,y-.076*s,z+.042,.409*s,.188*s,.22*s,[0,0,.17*side])
    ball(col,x+.536*s*side,y+.096*s,z,.226*s,.072*s,.113*s)
    ball(ink,x+side*.369*s,y+.138*s,z+.189*s,.038*s,.041*s,.028*s)
    ball(white,x+side*.38*s,y+.154*s,z+.211*s,.013,.013,.013)
    ball(col,x-.091*s*side,y+.218*s,z,.099*s,.18*s,.059*s,[0,0,.61*side])
    for(let h of [-1,1]){
      ball(col,x-.541*s*side,y-.212*s,z+h*.068,.182*s,.052*s,.149*s,[0,h*.52,.234*side])
      ball(col,x+.128*s*side,y-.137*s,z+h*.184,.078*s,.172*s,.079*s,[0,0,-.439*side])
    }
  }
  function store(){
    // Illuminated aqua lintel, coral lettering and a white star over waves.
    box(0x263d7c,0,3.875,1.676,15.8,1.635,.561)
    box(0x7ae7ef,0,3.066,1.658,15.75,.032,.587,0,'lamp')
    panelSign(0,3.691,1.962,4.661,1.146,(c,w,h)=>{
      c.shadowColor='#ff4838';c.shadowBlur=21
      text(c,'AQUA SHOP',2.096,.471,.527,'#ff7043')
      c.shadowBlur=0
      c.lineCap='round'
      for(let j=0;j<2;j++){
        c.beginPath();c.strokeStyle=j?'#b8eeff':'#ffffff';c.lineWidth=.045
        for(let k=0;k<89;k++)c.lineTo(.432+.043*k,.861+j*.088-.061*sin(k*.072))
        c.stroke()
      }
      arrow(c,4.025,.441,.288,'#e3fbff')
    })
    sign(g,'아쿠아샵','',1.113,2.807,3.33,1.962,0,'#203664')
    for(let d of [-1,1]){
      const x=d*6.919
      box(blue,x,1.607,1.674,.846,3.216,.821)
      box(aqua,x,1.865,1.724,.936,2.366,.894)
      for(let n=0;n<2;n++){
        const xx=d*(2.919+n*1.121),z=2.967
        box(0x263850,xx,.501,z,.264,.996,1.415)
        box(0xb7c8cd,xx,.977,z,.311,.162,1.549)
        box(ink,xx,.772,z+.714,.228,.291,.039)
        const col=n?0xff5039:0xa3f737
        for(let s of [-1,1]){
          const p=n?[xx+s*.051,.773,z+.737]:[xx+s*.055,.836,z+.737]
          beam(col,p,n?[xx,.773,z+.737]:[xx,.737,z+.737],.016,'lamp')
          if(n)for(let j=0;j<8;j++){
            const a=tau*j/8
            beam(col,[xx+.081*cos(a),.773+.081*sin(a),z+.737],[xx+.081*cos(a+.785),.773+.081*sin(a+.785),z+.737],.01,'lamp')
          }
        }
        pool(xx,z,.48,1.233)
      }
      box(0x59d4e4,d*5.97,3.95,-3.2,.222,.127,8.568,0,'lamp')
    }
    // Bright perimeter shelving and a mixture of seal and penguin soft toys.
    const palette=[0xfff6ec,0x5c829c,0x3d98bf,0xf593c5,0x72d5ca,0x655aa4]
    for(let k=-2;k<=2;k++){
      const x=k*2.587
      rack(x,-7.127,2.564,5,.476)
      for(let j=0;j<5;j++)for(let l=0;l<6;l++){
        const kind=(j+k+3)%4,col=palette[(2*j+k+2)%palette.length]
        toy(x+(l-2.5)*.391,.166+.476*j,-6.992,(r()-.5)*.5,kind===1?1.05:1.122,kind,col)
      }
    }
    box(0x339bc1,0,3.126,-7.491,14,.797,.557)
    sign(g,'바다 친구들','MARINE FRIENDS',2.394,0,3.13,-7.201,0,'#126686')
    for(const s of [-1,1]){
      const x=s*4.452,z=-1.795
      for(let j=0;j<3;j++){
        const w=1.458-j*.192,y=.182+j*.424
        rod(0xf0daba,x,y,z,w,.134)
        rod(0xfff4c9,x,y+.062,z,w+.02,.031,'lamp')
        rod(0xfbfcfc,x,y+.119,z,w+.045,.073)
        rod(0xeff4fa,x,y+.291,z,w-.447,.288)
        for(let k=0;k<17;k++){
          const a=tau*k/17,kind=j===0?2:j===1?3:1
          toy(x+(w-.171)*sin(a),y+.166,z+(w-.171)*cos(a),a,.948,kind,palette[2+Math.floor(3*k/17)])
        }
      }
      rod(pale,x,1.47,z,.759,.111)
      for(let j=0;j<4;j++){
        toy(x+(j-1.5)*.341,1.538,z+.132,j*.19-.33,.91,s===1?0:1,palette[j])
      }
      pool(x,z,1.932,1.941)
      // Foil marine balloons on fine strings.
      for(let j=0;j<3;j++){
        const xx=x+(j-1)*.739,h=2.575+cos(j*3)*.271
        const zz=z+.466+j*.187
        beam(white,[x,1.548,z],[xx,h-.159,zz],.006)
        dolphin(xx,h,zz,s>0?[sky,0x359ae1,0x9adcfa][j]:[0xe454a0,pink,0xff8ba1][j],.762,s)
      }
      for(let k=0;k<6;k++){
        const xx=s*7.159,zz=-5.553+k*1.425
        box(white,xx,1.303,zz,.694,2.545,1.416)
        for(let n=0;n<5;n++){
          box(cream,xx-.371*s,.165+n*.502,zz,.431,.077,1.41)
          for(let l=-1;l<=1;l++)toy(xx-.44*s,.209+.502*n,zz+l*.447,-s*PI/2,.974,(n+k)%4,palette[(n+k)%palette.length])
        }
      }
    }
    // Low curved illuminated display counter in the middle of the store.
    for(let k=-3;k<=3;k++){
      const x=k*.76,z=-4.56+.052*k*k
      box(0xd4d4c4,x,.633,z,.789,1.231,.661)
      box(white,x,.177,z+.337,.79,.154,.127)
      box(0xfff4be,x,.828,z+.358,.799,.96,.037,0,'lamp')
      for(let j=0;j<3;j++){
        const y=.258+j*.374
        box(white,x,y,z+.508,.79,.066,.392)
        if(!j){
          toy(x-.172,y+.046,z+.537,.05,.828,2,peach)
          toy(x+.178,y+.046,z+.537,-.09,.828,2,peach)
        }else for(let l=-1;l<=1;l++){
          box(pick(shades),x+.235*l,y+.164,z+.525,.182,.223,.14)
          box(cream,x+.235*l,y+.161,z+.602,.143,.118,.009)
          bead(0x258da5,x+.235*l,y+.171,z+.611,.037,.024,.007)
          bead(ink,x+.235*l+.022,y+.175,z+.617,.005)
          box(0x4b73a4,x+.235*l,y+.124,z+.611,.087,.008,.011)
        }
      }
      box(cream,x,1.288,z+.186,.811,.097,1.123)
    }
    pool(0,-4.269,3.816,1.466)
    for(let k=-2;k<=2;k++){
      const x=k*.839,y=2.183+.246*sin(k*4)
      beam(white,[x*.827,1.327,-4.502],[x,y,-4.491],.007)
      dolphin(x,y,-4.481,k<0?white:k===0?sky:0x1bbdd1,.703,k>0?1:-1)
    }
  }
  if(shop)store()
  else play()
  finish()
  for(const list of [small,ornaments]){
  const blobs=new T.InstancedMesh(list===small?new T.IcosahedronGeometry(1,0):new T.SphereGeometry(1,8,5),new T.MeshLambertMaterial(),list.length)
  const tint=new T.Color()
  list.forEach(([m,col],k)=>{blobs.setMatrixAt(k,m);blobs.setColorAt(k,tint.set(col))})
  g.add(blobs)
  }
  // Recessed task lighting keeps shelf faces warm beneath their awnings.
  for(const m of g.children)if(m.isInstancedMesh&&m.material.isMeshLambertMaterial){
    m.material.emissive.setHex(0x2e2821)
  }
  // Soft local contact shadows. Batched, with no scene-wide shadow pass.
  const plane=new T.PlaneGeometry(2,2);plane.rotateX(-PI/2)
  const shade=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v0;void main(){v0=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v0;void main(){float a=length(2.*v0-1.);gl_FragColor=vec4(.042,.058,.1,.39*(1.-smoothstep(.02,1.,a)));}`
  })
  const poolMesh=new T.InstancedMesh(plane,shade,shadow.length)
  shadow.forEach(([x,y,z,w,d],k)=>{
    temp.rotation.set(0,0,0);temp.position.set(x,y,z);temp.scale.set(w,1,d);temp.updateMatrix()
    poolMesh.setMatrixAt(k,temp.matrix)
  })
  g.add(poolMesh)
}
