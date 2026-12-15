import {schoolDynamics} from './flocking.js'
import {capacity,visibleCount,layers} from './schools.js'
import {poolLight,shadows} from './water-light.js'
import {breathing,finishSkin} from './fish-detail.js'
import {modelNames, specimen} from './fish-models.js'
import {anemones,den} from './coral.js'
// Geometry is generated in metres. +X is the swimming direction (penguins stand on +Y).
// One instanced draw per species; animation is evaluated in local space on the GPU.
export const speciesNames=Object.freeze({
  ...modelNames,
  madai:'참돔',knifejaw:'돌돔',blackbream:'감성돔',stripey:'범돔',
  mullet:'숭어',sprat:'샛줄멸',rainwrasse:'용치놀래기',mudgoby:'문절망둑',
  clown:'흰동가리',tang:'블루탱',angel:'나비고기',yellow:'옐로우탱',sardine:'정어리',jack:'전갱이',
  shark:'샌드타이거샤크',ray:'얼룩매가오리',cow:'카우노즈레이',blackray:'흑가오리',
  jelly:'해파리',moon:'보름달물해파리',beluga:'벨루가',penguin:'훔볼트펭귄',turtle:'매부리바다거북',
  trout:'산천어',carp:'잉어',sturgeon:'시베리아철갑상어',parrot:'혈앵무',piranha:'붉은배피라냐',
  discus:'디스커스',tetra:'카디널테트라',eel:'전기뱀장어',cichlid:'아프리카시클리드',arapaima:'피라루크',
  catfish:'붉은꼬리메기',arowana:'실버아로와나',motoro:'모토로담수가오리',
  seal:'참물범',lion:'캘리포니아바다사자',resting:'캘리포니아바다사자',wrasse:'험프헤드레스',
  bamboo:'흰점얼룩상어',puffer:'가시복',pacu:'블랙파쿠',zebra:'지브라상어',bowmouth:'목탁수구리',
  // Coral garden, ocean and turtle galleries.
  cleaner:'청줄청소놀래기',damsel:'자리돔',sawtail:'쥐돔',whitetip:'백기흉상어',blacktip:'흑기흉상어',
  nurse:'수염상어',fanray:'부채가오리',whipray:'범무늬소녀가오리',redray:'노랑가오리',grouper:'자이언트그루퍼',
  gtrevally:'골든트레발리',yellowtail:'노랑꼬리전갱이',pompano:'라운드폼파노',maomao:'블루마오마오',
  yfintang:'황지느러미쥐돔',green:'푸른바다거북',remora:'빨판상어',grunt:'벤자리',
  // Sea lion side reef, play ocean and marine gallery.
  ribbon:'리본장어',percula:'주황흰동가리',clark:'클라키클라운',cardinal:'금줄얼게비늘',goby:'퍼플고비',
  stonefish:'스톤피쉬',catshark:'두툽상어',star:'별불가사리',brittle:'거미불가사리',cucumber:'돌기해삼',
  squirt:'멍게',penshell:'키조개',seahare:'군소',golden:'골든푸퍼',purpletang:'보라양쥐돔',
  foxface:'여우독가시치',spinefoot:'바드스파인풋',tomato:'토마토흰동가리',sunburst:'룰나비고기',
  pyramid:'피라미드나비고기',emperor:'엠퍼러엔젤',blueface:'블루페이스엔젤',batfish:'부채제비활치',
  seahorse:'빅밸리해마',lionfish:'쏠배감펭',
  // Nature, life and tropical river zones.
  mandarin:'황금쏘가리',snakehead:'가물치',mirrorcarp:'향어',sweetfish:'은어',algae:'차이니즈알지이터',
  frontosa:'프론토사',scalare:'엔젤피쉬',rummynose:'러미노즈테트라',glasscat:'유리메기',xray:'엑스레이테트라',
  leopoldi:'레오폴디가오리',lungfish:'서아프리카폐어',polypterus:'폴립테루스',tilapia:'나일틸라피아',
  pangasius:'자이언트팡가시우스',featherback:'광대칼고기',gourami:'알비노자이언트구라미',shovelnose:'타이거쇼벨노즈',
  metynnis:'초록점메티니스',silverdollar:'실버달러',loach:'크라운로치',pleco:'비파',midas:'마이다스시클리드'
});
export function marine(T,scene,mobile=false){return fauna(T,scene,mobile,false)}
export function freshwater(T,scene,mobile=false){return fauna(T,scene,mobile,true)}
function fauna(T,scene,mobile,fresh) {
  const {PI,cos,sin,abs,max,min,atan2,hypot,sqrt,pow}=Math, tau=PI*2;
  const V=T.Vector3,C=T.Color;
  const clock={value:0},tank=[],models=new Map(),belugaFocus=new V(500,3,0);
  const clamp=x=>min(1,max(0,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,u)=>a+(b-a)*u;
  const blend=(a,b,u)=>new C(a).lerp(new C(b),clamp(u));
  let seed=59312;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const pale=0xf3faff,navy=0x10223d,black=0x0b1220,amber=0xffb327;
  for(const i of fresh?[7,8,9,10,11,14,15]:[0,1,2,3,4,5,6]){
    const root=new T.Group();
    root.name='수조 '+i+' · 생물';root.position.x=i*100;root.visible=false;
    scene.add(root);tank[i]={root,batches:[]};
  }
  // Smooth closed profiles, curved fins, markings and whisker-like appendages.
  function sculpture(kind) {
    const pos=[],colors=[],faces=[],skin=[],details=[];
    function vertex(p,color,bone=0) {
      const c=color.isColor?color:new C(color);
      const j=pos.length/3;
      pos.push(...p);colors.push(c.r,c.g,c.b);skin.push(bone);return j;
    }
    function surface(n,m,point,shade,bone=0,closed=false,detail=null) {
      const start=pos.length/3,row=closed?m:m+1;
      for(let i=0;i<=n;i++)for(let j=0;j<row;j++) {
        const u=i/n,v=j/m,p=point(u,v);
        vertex(p,typeof shade==='function'?shade(u,v,p):shade,typeof bone==='function'?bone(u,v,p):bone);
        if(detail)details.push(...detail(u,v,p))
        else details.push(0,0,0,0)
        if(!i||(!closed&&j===m))continue;
        const a=start+(i-1)*row+j,b=start+(i-1)*row+(j+1)%row;
        faces.push(a,b,a+row,b,b+row,a+row);
      }
    }
    function ball(c,x,y,z,rx,ry,rz,n=12,m=8,bone=0,tilt=0){
      surface(m,n,(u,v)=>{
        const a=(u-.5)*PI,b=tau*v,X=rx*cos(a)*cos(b),Y=ry*sin(a);
        return [x+X*cos(tilt)-Y*sin(tilt),y+X*sin(tilt)+Y*cos(tilt),z+rz*cos(a)*sin(b)];
      },c,bone,true);
    }
    // A Hermite loft. Each station specifies x, centre elevation, height and half-width.
    function loft(profile,shade,n=42,m=22,vertical=false) {
      surface(n,m,(u,v)=>{
        const s=u*(profile.length-1),i=min(profile.length-2,Math.floor(s)),t=s-i;
        function coord(j){
          const a=profile[max(i-1,0)][j],b=profile[i][j],c=profile[i+1][j],d=profile[min(i+2,profile.length-1)][j];
          return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
        }
        const x=coord(0),y=coord(1)+max(.0005,coord(2))*cos(tau*v),z=max(.0005,coord(3))*sin(tau*v);
        return vertical?[z,x,y]:[x,y,z];
      },shade,9,true,(u,v,p)=>{
        if(vertical||!kind||['lungfish','moray','knifefish','featherback','eel','ribbon','sturgeon','polypterus'].includes(kind))return [u,v,0,1]
        const y=cos(tau*v)
        const fold=p[0]-.22-.074*y*y+.022*y
        const lid=Math.exp(-Math.abs(fold)*43)*Math.pow(abs(sin(tau*v)),.72)
        return [u,v,lid,1]
      });
    }
    function patch(left,right,color,n=9,m=4,bone=0,curve=0) {
      const a=new T.CatmullRomCurve3(left.map(p=>new V(...p))),b=new T.CatmullRomCurve3(right.map(p=>new V(...p)));
      surface(n,m,(u,v)=>{
        const pt=a.getPoint(u).lerp(b.getPoint(u),v);
        pt.y+=curve*sin(PI*v)*sin(PI*u);
        return pt.toArray();
      },color,bone,false,kind?(u,v)=>[u,v,1,2]:null);
    }
    function thread(points,r,c,segments=12,sides=5,bone=0,taper=0) {
      const jaw=kind&&points[0][0]>.4&&abs(points[0][2])<.008
      const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
      const axes=path.computeFrenetFrames(segments,false);
      surface(segments,sides,(u,v)=>{
        const i=Math.round(u*segments),w=r*(1-taper*u);
        return path.getPointAt(u).addScaledVector(axes.normals[i],w*cos(tau*v)).addScaledVector(axes.binormals[i],w*sin(tau*v)).toArray();
      },c,bone,true,jaw?(u,v)=>[u,v,1-u,4]:null);
    }
    function eye(x,y,z,r,iris=amber) {
      for(const s of [-1,1]) {
        // Convex cornea over a dark limbal ring. Project local iris coordinates
        // onto the lens rather than stacking disconnected spheres.
        ball(0x09121b,x,y,z*s,r*1.08,r*1.08,r*.51,14,8)
        surface(6,20,(u,v)=>{
          const d=u*.92
          return [x+r*d*cos(tau*v),y+r*d*sin(tau*v),s*(z+r*(.28+.48*sqrt(1-d*d)))]
        },iris,0,true,(u,v)=>[u*cos(tau*v),u*sin(tau*v),0,3])
      }
    }
    function done(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setAttribute('bone',new T.Float32BufferAttribute(skin,1));
      g.setAttribute("anatomy",new T.Float32BufferAttribute(details,4));g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere();
      return g;
    }
    return {ball,loft,patch,thread,eye,done,surface};
  }
  // Reef species use an individual silhouette, with markings wrapped around the body.
  // Further reef species reuse one of the five silhouettes above:
  // like (body plan), h (body height), c (body), a (fins), w (width), top (dorsal tip).
  const reef={
    madai:{h:.237,c:0xf48a83,a:0xc94644,w:1.04,top:.343,fork:true},
    knifejaw:{h:.276,c:0xe2e9f1,a:0x303844,w:.97,top:.394},
    blackbream:{h:.23,c:0x879fa7,a:0x414557,w:.96,top:.312,fork:true},
    stripey:{h:.302,c:0xffda45,a:0xeeb12e,w:.75,top:.395},
    mullet:{h:.139,c:0x8daba9,a:0x596c74,w:.87,fork:true},
    sprat:{like:'sardine',h:.084,c:0x65999c,a:0x89bbca},
    rainwrasse:{h:.165,c:0x3fbead,a:0x46bba2,w:.78,top:.204},
    mudgoby:{h:.106,c:0xb9a070,a:0x987443,w:.85},
    cleaner:{like:'jack',h:.118,c:0x4f8fe6,a:0x2b62c8,w:.72},
    damsel:{h:.21,c:0x4b4c55,a:0x34363f},
    sawtail:{like:'tang',h:.25,c:0x52575c,a:0x3d4246},
    gtrevally:{like:'jack',h:.27,c:0xd7b448,a:0xe9c94d},
    yellowtail:{like:'jack',h:.2,c:0x93a7b5,a:0xf2c53a},
    pompano:{like:'jack',h:.38,c:0xb7c3c9,a:0xe2b54b},
    maomao:{h:.25,c:0x3c63b9,a:0x29489a},
    yfintang:{like:'tang',h:.29,c:0x625f72,a:0xf0c93a},
    remora:{like:'jack',h:.095,c:0x3b3f44,a:0x2b2e33,w:.8},
    grunt:{like:'jack',h:.2,c:0x8a8a62,a:0x6d6a49},
    percula:{like:'clown',h:.225,c:0xff5a12,a:0xff6a1f},
    clark:{like:'clown',h:.24,c:0x2b1d14,a:0xf6b630},
    tomato:{like:'clown',h:.25,c:0xc72a14,a:0xd93a1a},
    cardinal:{h:.24,c:0xd9c9a2,a:0xe6c87a},
    goby:{like:'jack',h:.12,c:0xe8dccf,a:0x7d3fc2,w:.7},
    purpletang:{like:'tang',h:.29,c:0x3f2a8e,a:0xffd21a},
    foxface:{like:'yellow',h:.3,c:0xffc81c,a:0xffd52a},
    spinefoot:{like:'yellow',h:.3,c:0xd6dcc6,a:0xf1d44a},
    sunburst:{like:'angel',h:.33,top:.55,c:0xd9a24a,a:0xc98d3a},
    pyramid:{like:'angel',h:.33,top:.55,c:0xf6f6ee,a:0xffd52a},
    emperor:{like:'angel',h:.38,top:.62,c:0x1c3fa6,a:0xffcf2a},
    blueface:{like:'angel',h:.4,top:.64,c:0x1d4f9e,a:0xffd02a},
    batfish:{like:'angel',h:.5,top:.95,c:0xc9cfcf,a:0x3a3d3f},
    scalare:{like:'angel',h:.46,top:.9,c:0xd7dcd8,a:0xc9ccc8}
  };
  function fish(kind) {
    const spec=reef[kind]||{},like=spec.like||kind;
    const b=sculpture(kind),tiny=like==='sardine',clown=like==='clown',tang=like==='tang',angel=like==='angel',yellow=like==='yellow';
    const height=spec.h??(tiny?.103:angel?.346:yellow?.285:clown?.225:tang?.243:.183);
    const primary=spec.c??(clown?0xff641e:tang?0x2861ec:yellow?0xffcd1e:angel?0xfff5d0:tiny?0x97cfe2:0x5b93a3);
    const accent=spec.a??(tang||angel||yellow?0xffdb17:clown?0xff7b2c:tiny?0x6ea8c6:0xf3c43a);
    const jack=like==='jack',width=spec.w??1;
    const profile=[[.5,-.018,.003,.002],[.454,.008,.32,.055],[.337,.028,.78,.107],[.146,.015,1,.129],[-.03,.01,.95,.12],[-.22,0,.69,.077],[-.374,0,.24,.031],[-.455,0,.12,.01]];
    const pointed=['foxface','purpletang','sunburst','pyramid','spinefoot'].includes(kind)
    if(kind==='mudgoby'||kind==='mullet'){
      profile[1]=[.465,.009,.69,.079];profile[2]=[.343,.014,.98,.121]
      profile[5]=[-.22,.005,.78,.081]
    }
    if(kind==='rainwrasse'||kind==='stripey')profile[1]=[.43,-.005,.23,.034]
    if(kind==='knifejaw')profile[1]=[.458,.016,.43,.068]
    if(pointed)profile[1]=[.431,-.003,.16,.038]
    if(kind==='batfish')profile[1]=[.455,.048,.47,.058]
    if(kind==='scalare')profile[1]=[.435,.017,.29,.046]
    if(kind==='remora')profile[0]=[.52,.009,.094,.017]
    if(kind==='pompano'||kind==='gtrevally')profile[1]=[.453,.018,.47,.064]
    if(clown)profile[1]=[.465,.016,.46,.074]
    if(kind==='maomao'||kind==='damsel')profile[4]=[-.044,.002,.89,.103]
    const back=spec.c?new C(primary).multiplyScalar(.5):0x386586;
    b.loft(profile.map(([x,y,h,z])=>[x,y,height*h,z*(tiny?.51:width)]),(u,v,[x,y])=>{
      const bright=cos(tau*v),f=y/height;
      let c=primary;
      if(tiny||jack){
        c=blend(primary,back,smooth((bright-.07)*1.8));
        c=blend(c,pale,smooth(-bright*1.64));
        if(abs(f-.027)<.094)c=tiny?0xcef9ff:spec.c?accent:0xe7bf47;
      }
      return new C(c).multiplyScalar(.91+.13*bright);
    },tiny?10:jack?23:40,tiny?8:16);
    const top=spec.top??(angel?.61:height*1.43);
    if(kind==='mullet'||kind==='mudgoby'||kind==='sprat'){
      const h=height
      b.patch([[.14,h*.9,0],[-.047,h*.84,0]],[[.09,h*1.81,0],[.027,h*1.58,0],[-.08,h*.95,0]],accent,9,4)
      if(kind!=='sprat')b.patch([[-.086,h*.74,0],[-.31,h*.38,0]],[[-.144,h*1.51,0],[-.23,h*1.26,0],[-.34,h*.74,0]],accent,10,4)
    }else b.patch([[.25,height*.67,0],[-.02,height*.86,0],[-.37,.02,0]],[[.25,height*.9,0],[angel?.07:-.045,top,0],[-.28,height*1.04,0],[-.37,.04,0]],(u,v)=>v>.69?(clown||tang?navy:accent):primary,9,4);
    b.patch([[-.06,-height*.68,0],[-.31,-height*.27,0]],[[-.12,-height*1.13,0],[-.28,-height*1.07,0],[-.38,-.025,0]],accent,6,2);
    const fork=spec.fork||jack||tiny||kind==='maomao'||kind==='damsel'
    const span=kind==='mudgoby'?.086:fork?min(.211,height*1.29):.158
    const tailRim=kind==='mudgoby'||kind==='rainwrasse'||clown||angel||kind==='goby'
      ?[[-.449,span*.76,0],[-.561,span*.88,0],[-.61,0,0],[-.561,-span*.88,0],[-.449,-span*.76,0]]
      :[[-.592,span,0],[fork?-.478:-.545,0,0],[-.592,-span,0]]
    b.patch([[-.346,height*.21,0],[-.425,0,0],[-.346,-height*.21,0]],tailRim,
      (u,v)=>clown&&v>.83?black:accent,tiny?7:18,6);
    if(kind==='damsel')for(const side of [-1,1])b.ball(0x171923,.16,.015,.127*side,.041,.047,.009);
    if(kind==='remora'){
      b.ball(0x41444d,.19,.112,0,.197,.015,.057)
      for(let i=0;i<16;i++)b.ball(0x9ba6a6,.031+i*.021,.125,0,.005,.006,.041)
    }
    if(kind==='goby')b.patch([[.22,.09,0],[.05,.1,0]],[[.16,.272,0],[.127,.264,0],[.05,.11,0]],0xb661aa)
    if(kind==='scalare'||kind==='batfish'){
      b.patch([[.015,-.29,0],[-.297,-.114,0]],[[-.267,-.69,0],[-.226,-.42,0],[-.304,-.17,0]],0x667785)
      if(kind==='scalare')for(const side of [-1,1])b.thread([[.18,-.26,.062*side],[.115,-.46,.091*side],[-.016,-.69,.136*side]],.008,0xcddae6,11,4,1,.9)
    }
    if(tiny) {
      for(const s of [-1,1])b.ball(black,.346,.038,s*.053,.026,.026,.009,6,4);
    }else{
      b.eye(.341,kind==='mudgoby'?.071:min(.063,height*.24),(kind==='mullet'?.118:.101)*width,min(.047,height*.22),angel?0xe0ac69:0xf8bf54);
      for (const side of [-1,1])
        b.thread([[profile[0][0],profile[0][1],0],[.487,-.028,side*.022*width],[.459,-.026,side*(pointed?.022:.049)*width]],.0056,0x5f4033,4,4);
      for(const s of [-1,1]){
        b.patch([[.17,.005,.104*s*width],[.08,-.32*height,.099*s*width]],[[.073,-.16*height,.167*s*width],[-.09,-.64*height,.21*s*width],[-.01,-.61*height,.155*s*width]],accent,5,3,1);
        b.thread([[.26,.42*height,.104*s*width],[.217,.011,.124*s*width],[.247,-.37*height,.107*s*width]],.006,navy,6,4);
      }
    }
    return b.done();
  }
  // Whitetip and blacktip reef sharks differ in fin tips; nurse sharks are brown.
  const sharkStyle={whitetip:[0x7b8085,0xaab0b4,0xf3f3ec],blacktip:[0x6e757b,0xa4abb0,0x121518],nurse:[0x7a5c38,0xa3825a,0]};
  function shark(style){
    const b=sculpture(),[back,grey,tip]=sharkStyle[style]||[0x615e58,0x9e9787,0];
    const tipped=(c,on)=>tip&&on?tip:c;
    b.loft([[1.87,0,.003,.006],[1.77,.014,.09,.166],[1.56,.03,.162,.268],[1.26,.021,.245,.336],[.86,0,.323,.382],[.34,.021,.39,.397],[-.11,.026,.36,.354],[-.61,.034,.27,.268],[-1.17,.05,.16,.157],[-1.58,.053,.082,.076],[-1.79,.078,.054,.033]],
      (u,v)=>blend(blend(back,grey,1-cos(tau*v)),0xeaf5f2,smooth((-cos(tau*v)-.23)*4.8)),55,28);
    b.patch([[.185,.355,0],[-.006,.597,0],[-.239,.767,0]],[[-.471,.309,0],[-.258,.471,0],[-.239,.767,0]],(u,v)=>tipped(blend(back,0x324e66,u*.86),u>.74),14,5);
    b.patch([[-.802,.216,0],[-1.084,.53,0],[-1.169,.528,0]],[[-1.375,.137,0],[-1.19,.327,0],[-1.169,.528,0]],back);
    b.patch([[-1.29,.09,0],[-1.72,.014,0],[-1.57,-.052,0]],[[-2.38,.991,0],[-2.197,.613,0],[-1.902,.112,0],[-2.24,-.374,0],[-2.063,-.39,0]],(u,v)=>tipped(blend(grey,0x2f496c,v*.88),v>.62&&(u<.2||u>.86)),21,6);
    for(const s of [-1,1]){
      b.patch([[.98,-.023,.288*s],[.672,-.098,.612*s],[-.173,-.267,1.193*s]],
       [[.178,-.097,.298*s],[.157,-.171,.657*s],[-.173,-.267,1.193*s]],(u,v)=>tipped(blend(grey,0x314f65,u*.8),style==='blacktip'&&u>.8),12,7,1,.065);
      b.patch([[-.604,-.094,.19*s],[-1.029,-.188,.416*s]],[[-.921,-.15,.125*s],[-1.029,-.188,.416*s]],grey,7,4,1);
      for(let i=0;i<5;i++){
        const x=.903+.077*i,z=(.375-.009*i)*s;
        b.thread([[x,.131,z*.933],[x-.03,.01,z],[x-.019,-.112,z*.919]],.014,0x25415a,7,5,0,.61);
      }
      if(!style){
        b.thread([[1.788,-.067,.07*s],[1.653,-.099,.178*s],[1.503,-.123,.233*s]],.025,0x241922,17,7,0,.54)
      }
      for(let i=0;!style&&i<10;i++){
        const x=1.766-i*.026,z=(.119+.014*i)*s;
        const y=-.068-.004*i;
        b.thread([[x,y,z],[x-.006,y-.026,z+.004*s],[x-.017,y-.053-.012*sin(i*2.2),z-.012*s]],.009,0xf9edcf,5,5,0,.96)
        b.thread([[x-.018,y-.052,z],[x-.01,y-.032,z+.008*s],[x-.022,y-.003,z+.009*s]],.006,0xf9edcf,4,4,0,.94)
      }
      if(style==='nurse')b.thread([[1.762,-.055,.11*s],[1.726,-.125,.121*s],[1.676,-.187,.128*s]],.016,back,9,5,0,.8);
      b.thread([[1.791,-.062,.028*s],[1.717,-.086,.122*s],[1.536,-.112,.203*s],[1.421,-.082,.283*s]],.014,navy,12,5);
    }
    b.eye(1.481,.049,.288,.05,0x839f9e);
    return b.done();
  }
  function ray(cow=false){
    const b=sculpture(),ink=cow?0x71685c:0x294961;
    for(const s of [-1,1]){
      b.surface(22,19,(u,v)=>{
        const span=u*1.63,front=.78-1.28*u+.13*sin(PI*u);
        const back=-1.16+.66*u+.245*sin(PI*u);
        return [mix(front,back,v),.148*sin(PI*v)*cos(u*1.56)-.128*u+.076*sin(u*PI),s*span];
      },(u,v)=>blend(ink,0x699cb8,smooth((.15-abs(v-.18))*6)*.81+.21*u),2);
      if(cow)b.ball(ink,.761,.069,.134*s,.236,.088,.199,17,10);
      else if(s===1){
        b.loft([[1.19,.036,.009,.034],[1.11,.06,.06,.147],[.893,.058,.105,.269],[.648,.051,.148,.421],[.33,.044,.14,.41]],(u,v)=>blend(0xc6d6d8,ink,smooth(.65+cos(tau*v))),34,24)
        b.thread([[.84,-.038,-.16],[.862,-.054,0],[.84,-.038,.16]],.012,0x374259)
      }
      b.ball(0x365a73,.633,.117,s*.342,.147,.088,.124);
      b.ball(0x061927,.708,.162,s*.426,.046,.037,.041);
      b.ball(0xddd8c0,.721,.179,.451*s,.011,.012,.011)
      b.ball(0x122e3b,.475,.183,.314*s,.09,.023,.057,12,7)

    }
    b.ball(ink,-.104,.045,0,.98,.17,.456,28,13,2);
    b.ball(0xc5dbe0,.028,-.038,0,.823,.126,.415,24,12);
    for(const s of [-1,1]){
      for(let i=0;i<5;i++) {
        const x=.49-.1*i;
        b.thread([[x,-.128,s*.112],[x-.043,-.148,s*.224],[x-.06,-.091,s*.347]],.012,0x607b8b,6,4,0,.57);
      }
    }
    b.thread([[-.843,.004,0],[-1.15,-.017,0],[-1.7,-.024,0],[-2.04,-.054,.12],[-2.52,.056,.088]],.047,ink,22,6,0,.92);
    b.patch([[-.692,.144,0],[-.961,.42,0]],[[-1.1,.009,0],[-.961,.42,0]],ink,7,4);
    return b.done();
  }
  function turtle(green=false){
    const b=sculpture(),plate=green?[0x4b4b2c,0x8a7d4c]:[0x405f43,0x9b7939];
    b.ball(green?0x7d7550:0xad9e62,0,.044,0,.728,.281,.55,35,16);
    b.ball(0xe7d39a,0,-.034,0,.715,.168,.537,30,13);
    // Curved shield plates on a golden shell.
    const proj=(a,b)=>[a*.73,.043+.293*sqrt(max(.008,1-a*a-b*b)),b*.55];
    for(let row=-2;row<=2;row++)for(let col=-3;col<=3;col++){
      const cx=col*.321+(abs(row)%2)*.16,cz=row*.344;
      if(cx*cx+cz*cz>.89)continue;
      b.surface(4,6,(u,v)=>proj(cx+.175*u*sin(v*tau),cz+.208*u*cos(v*tau)),(u,v)=>blend(plate[0],plate[1],.21+.36*u+.22*sin(col*3+row)),0,true);
    }
    b.ball(0x77976b,.722,0,0,.288,.119,.15);
    b.ball(0x98a876,.93,.062,0,.205,.156,.161);
    b.ball(0xe3c38a,1.015,.017,0,.146,.069,.149);
    b.thread([[1.059,.077,0],[1.126,.053,0],[1.163,.018,0],[1.17,-.051,0]],.069,0x8b6335,12,8,0,.825);
    b.eye(1.001,.101,.143,.039,0xd0cf88);
    for(const s of [-1,1]){
      b.patch([[.57,.01,s*.241],[.548,-.077,s*.593],[.284,-.16,s*.968],[.025,-.299,s*1.158]],
       [[.207,-.013,s*.354],[.243,-.114,s*.652],[.134,-.263,s*.914],[.025,-.299,s*1.158]],(u,v)=>blend(0x38664f,0xd2c992,.22+.14*sin(35*u)+.21*v),14,6,3,.066);
      b.patch([[-.282,.03,s*.37],[-.673,-.041,s*.593],[-.914,-.179,s*.597]],[[-.625,-.017,s*.117],[-.85,-.154,s*.377],[-.914,-.179,s*.597]],0x669265,8,5,1);
    }
    return b.done();
  }
  function beluga(){
    const b=sculpture(),mist=0xddeffa;
    b.loft([[2.052,.024,.002,.01],[2.019,.083,.09,.174],[1.922,.139,.158,.234],[1.859,.238,.239,.313],[1.724,.287,.366,.424],[1.539,.245,.449,.476],[1.285,.146,.488,.511],[.978,.087,.481,.508],[.662,.058,.543,.541],[.286,.037,.578,.572],[-.153,.043,.538,.516],[-.58,.049,.441,.427],[-1.005,.021,.313,.302],[-1.472,-.014,.164,.155],[-1.872,-.029,.098,.102],[-2.031,-.016,.059,.058]],
      (u,v)=>blend(0xb8d5ed,0xfffcf9,.56+.43*cos(tau*v)),68,36);
    b.ball(0xd5e4ed,1.78,-.009,0,.287,.135,.264,26,15);
    b.eye(1.548,.085,.461,.057,0x395366);
    for(const s of [-1,1]){
      b.thread([[2.046,.049,0],[2.016,.041,s*.146],[1.94,.03,s*.227],[1.823,.024,s*.282],[1.738,.052,s*.343]],.012,0x547990,17,5,0,.57);
      b.patch([[.931,-.125,s*.409],[.799,-.247,s*.686],[.492,-.388,s*.985],[.208,-.568,s*1.047]],
        [[.437,-.202,s*.401],[.348,-.356,s*.653],[.176,-.539,s*.909],[.208,-.568,s*1.047]],(u,v)=>blend(0xeaf6fc,0xa8cce4,u*.68),16,8,3,.08);
      b.patch([[-1.704,-.051,0],[-1.826,-.012,s*.376],[-2.017,.107,s*.683],[-2.225,.162,s*.919]],
        [[-2.041,-.041,0],[-2.171,-.068,s*.23],[-2.252,.052,s*.547],[-2.225,.162,s*.919]],(u,v)=>blend(pale,0xaccfe5,u),16,8,4,.059);
    }
    b.ball(0x607c93,1.208,.607,0,.055,.01,.047)
    b.thread([[1.166,.596,-.08],[1.113,.591,0],[1.166,.596,.08]],.012,0x6e91a6,8,4);
    b.patch([[.27,.55,0],[-.291,.616,0],[-1.001,.288,0]],[[.27,.55,0],[-.392,.557,0],[-1.001,.288,0]],mist,12,4);
    return b.done();
  }
  function penguin() {
    const b=sculpture(),feather=0x1d2935,belly=0xf7faf5;
    // The split eye markings, black chest band and pink patches are wrapped
    // around a smooth upright body. The whole pose tips forward for dives.
    b.loft([[.106,-.082,.005,.024],[.141,-.056,.093,.111],[.239,-.026,.142,.139],
      [.351,.004,.171,.154],[.432,.024,.153,.143],[.499,.026,.114,.115],
      [.554,.035,.095,.093],[.632,.043,.108,.106],[.7,.044,.085,.081],[.746,.042,.001,.001]],
      (u,v,[x,y,z])=>{
        const f=cos(tau*v);
        const patch=abs(y-.612-.59*abs(x))<.021&&y<.685&&z>.043;
        const line=abs(y-.445-.57*abs(x))<.017&&f>.33;
        return patch?0xeef6ee:y>.548||f<.15||line?feather:belly;
      },44,30,true);
    b.patch([[0,.298,-.135],[-.055,.18,-.179],[0,.116,-.237]],
       [[0,.298,-.135],[.055,.18,-.179],[0,.116,-.237]],feather,7,3);
    for(const s of [-1,1]){
      b.ball(0xebb9ad,s*.094,.647,.078,.017,.022,.03);
      b.ball(black,s*.11,.642,.09,.012,.014,.02);
      b.ball(pale,s*.118,.649,.093,.0042,.0042,.0051,5,4);
      b.ball(0xe78239,s*.064,.027,.053,.054,.026,.096);
      b.ball(0xc68252,s*.064,.078,.001,.035,.065,.033);
      for(const r of [-1,0,1])b.ball(0xe9964b,s*.064+r*.034,.015,.123,.018,.013,.044,7,4);
      b.patch([[s*.111,.478,.06],[s*.167,.408,.044],[s*.204,.243,-.044],[s*.225,.157,-.136]],
        [[s*.102,.448,-.047],[s*.179,.385,-.077],[s*.213,.214,-.129],[s*.225,.157,-.136]],(u,v)=>u>.87?0x273b48:0x182437,12,5,5,.014);
    }
    b.ball(0xe2954a,0,.606,.183,.047,.019,.088);
    b.ball(0x404049,0,.626,.183,.041,.021,.09);
    b.ball(black,0,.618,.247,.029,.019,.026);
    return b.done();
  }
  function jelly(){
    const b=sculpture();
    // Ribbed translucent bell, folded oral arms, gonads and fine trailing threads.
    b.surface(12,42,(u,v)=>{
      const theta=v*tau,phi=u*1.77;
      const radius=.411*sin(phi)*(1+.012*sin(16*theta));
      return [radius*cos(theta),.371*cos(phi)+.019*sin(theta*16)*pow(u,6),radius*sin(theta)];
    },(u,v)=>blend(0xdcc7ff,0x8ddffd,.44+.45*cos(8*v*tau)),6,true);
    b.surface(4,36,(u,v)=>{
      const theta=v*tau,r=.398*(1-u);
      return [r*cos(theta),-.066+.124*sin(u*1.92)+.022*cos(8*theta),r*sin(theta)];
    },0xe1edff,6,true);
    b.surface(3,56,(u,v)=>{
      const a=v*tau,r=.399+.018*sin(PI*u);
      return [r*cos(a),-.066+.032*cos(a*12)-u*.04,r*sin(a)];
    },0xeaedff,7,true);
    for(let j=0;j<4;j++){
      const a=j*tau/4;
      b.ball(0xeeadfc,.115*cos(a),.136,.115*sin(a),.096,.068,.097,9,5,7);
      b.surface(22,5,(u,v)=>{
        const theta=a+u*4.82+.9*sin(9*u),r=(.056+.077*v+.028*sin(u*48+v*3))*(1-u*.51);
        return [r*cos(theta),.04-u*.91+.054*sin(8*u+v*6),r*sin(theta)];
      },(u,v)=>blend(0xffccfd,0x95cafe,u),8);
    }
    for(let j=0;j<15;j++){
      const a=j*tau/15,h=range(.51,1.44);
      b.surface(14,1,(u,v)=>{
        const theta=a+u*.46+.187*sin(8*u+a),r=.34*(1-u*.55);
        return [r*cos(theta)+(v-.5)*.013,-.089-u*h,r*sin(theta)+(v-.5)*.012];
      },0xd7f0ff,8);
    }
    return b.done();
  }
  // The five lower galleries share swim mechanics with the ocean gallery.
  // Each river-fish profile is expressed as fractions of its own body length.
  const riverFish={
    carp:[.156,.086,0x827047,0xd1a467,0xc58147],
    trout:[.107,.069,0x566053,0xbcd1ca,0x93765c],
    tetra:[.118,.055,0x2a8fba,0x9acde8,0x8da5b4],
    cichlid:[.201,.089,0x284ea2,0x5a9ffa,0x5072cd],
    discus:[.392,.079,0xd85024,0xf29b47,0x68d3cc],
    parrot:[.278,.135,0xd54116,0xff8631,0xed5821],
    piranha:[.228,.112,0x344348,0x96a3a5,0x483f48],
    arapaima:[.099,.082,0x344943,0x798172,0x84392a],
    arowana:[.105,.046,0x6c9889,0xd0e1df,0xbea890],
    sturgeon:[.079,.076,0x455059,0x909393,0x777e80],
    catfish:[.107,.116,0x2a302d,0x505646,0xfc562a],
    eel:[.057,.056,0x392e29,0x534232,0xb18754],
    // Further species reuse one of the body plans above (riverLike).
    grouper:[.2,.11,0x55543f,0x958f6f,0x4a4838],
    mandarin:[.17,.075,0x7e6226,0xd6b057,0xa4863a],
    snakehead:[.1,.07,0x383d2c,0x7b7c5d,0x474738],
    mirrorcarp:[.17,.092,0x6a6040,0xc4a566,0xa67c45],
    sweetfish:[.11,.058,0x4d5a4f,0xc8d0c2,0xb1a26e],
    algae:[.1,.06,0x6a5d45,0xd8c9a0,0x9c8a68],
    frontosa:[.31,.1,0x1d2d52,0xe9edf3,0x3d5b95],
    rummynose:[.12,.05,0x9fb2a8,0xdee6e0,0xc8d0cc],
    glasscat:[.1,.035,0xbfcdd3,0xe8f0f2,0xd8e2e6],
    xray:[.13,.05,0xc4b58a,0xe4ddc2,0x2b2a22],
    lungfish:[.075,.074,0x5a4a38,0x8b7b60,0x6a5a48],
    polypterus:[.08,.07,0x5d5a40,0xa8a37a,0x5a5640],
    tilapia:[.26,.1,0x56605c,0xa9b2ae,0x6a6868],
    pangasius:[.17,.1,0x45525b,0xbac2c8,0x4f585f],
    featherback:[.21,.055,0x878b8b,0xcdd1cd,0x878b8b],
    gourami:[.31,.1,0xe6c4ac,0xf5e2d2,0xe8b8a0],
    shovelnose:[.09,.09,0x5c5444,0xd8d0b8,0x8a7a60],
    metynnis:[.42,.07,0x97a397,0xd6dccf,0xd0603a],
    silverdollar:[.42,.07,0xb7c1c5,0xe7edef,0xc87050],
    loach:[.2,.08,0xe07a20,0xf3a242,0xd83a20],
    pleco:[.13,.11,0x3b3931,0x6b6757,0x3b3931],
    midas:[.3,.1,0xe5661a,0xf7982d,0xe06018],
    ribbon:[.045,.035,0x1c2c8c,0x2c4fd2,0xf6d21a]
  };
  const riverLike={snakehead:'arowana',mirrorcarp:'carp',sweetfish:'trout',algae:'trout',frontosa:'cichlid',
    rummynose:'tetra',glasscat:'tetra',xray:'tetra',lungfish:'eel',polypterus:'eel',featherback:'eel',ribbon:'eel',
    tilapia:'cichlid',gourami:'parrot',midas:'parrot',metynnis:'discus',silverdollar:'discus',shovelnose:'catfish',pleco:'catfish'};
  function riverBody(kind){
    const b=sculpture(kind),[height,depth,back,side,fin]=riverFish[kind],like=riverLike[kind]||kind;
    const carp=like==='carp',trout=like==='trout',tetra=like==='tetra',discus=like==='discus',
      cichlid=like==='cichlid',parrot=like==='parrot',piranha=like==='piranha',eel=like==='eel',
      arapaima=like==='arapaima',arowana=like==='arowana',cat=like==='catfish',sturgeon=like==='sturgeon';
    const spoon=arapaima||arowana,round=discus||parrot;
    const shape=sturgeon?
      [[.55,.014,0,0],[.493,.009,.23,.41],[.38,.004,.51,.63],[.292,.01,.78,.927],[.126,.006,1,1],[-.092,0,.913,.82],[-.237,.009,.59,.57],[-.401,.013,.244,.22],[-.459,.054,.073,.07]]:
      eel?[[.5,.018,0,0],[.485,.018,.68,.788],[.406,.018,.96,1],[.216,.009,.96,.924],[-.09,.005,.888,.673],[-.277,.008,.717,.48],[-.424,.014,.41,.25],[-.554,.02,0,0]]:
      cat?[[.51,0,0,0],[.484,.007,.376,.647],[.389,.014,.701,.944],[.216,.021,.965,1],[.081,0,1,.858],[-.145,0,.792,.533],[-.334,0,.363,.276],[-.395,0,.259,.154]]:
      spoon?[[.52,.04,0,0],[.463,.009,.388,.64],[.382,.002,.76,.879],[.238,-.001,.958,1],[.04,.005,1,.963],[-.17,.002,.933,.714],[-.307,.007,.704,.386],[-.423,.014,.411,.17]]:
      round?[[.45,.003,0,0],[.416,.015,.19,.328],[.332,.014,.576,.637],[.187,.036,.903,.903],[.04,.02,1,1],[-.145,.014,.896,.758],[-.27,.009,.618,.444],[-.377,.004,.214,.197]]:
      [[.479,piranha?.037:-.016,0,0],[.445,.007,.362,.45],[.339,.013,.733,.822],[.16,.009,.941,1],[-.026,.013,1,.986],[-.219,.009,.72,.643],[-.332,.002,.371,.278],[-.406,.001,.224,.148]];
    if(arapaima){
      shape.splice(0,shape.length,[.517,.041,.025,.02],[.469,.004,.43,.66],[.386,-.003,.748,.89],[.26,0,.92,1],[.027,.007,1.04,.97],[-.159,.004,.89,.81],[-.294,.001,.593,.48],[-.397,.003,.365,.238],[-.432,.005,.24,.127])
    }
    if(kind==='shovelnose')shape.splice(0,2,[.56,-.012,.045,.24],[.501,-.005,.28,.73])
    if(kind==='pleco')shape[1]=[.476,-.029,.39,.72]
    if(kind==='grouper'||kind==='mandarin')shape[0]=[.496,.036,.08,.11]
    if(kind==='midas')shape[2]=[.329,.06,.703,.695]
    if(kind==='featherback'){
      shape.splice(0,shape.length,[.5,-.028,.01,.02],[.465,-.01,.29,.45],[.379,.001,.48,.78],[.19,.023,.91,.99],[.014,.01,.92,.87],[-.24,-.025,.62,.55],[-.441,-.043,.28,.28],[-.554,-.063,.021,.015])
    }
    const profile=shape.map(([x,y,h,d])=>[x,y,h*height,d*depth]);
    b.loft(profile,(u,v)=>{
      const k=cos(tau*v);
      return blend(blend(side,back,smooth(k*1.238)),kind==='parrot'?0xffb059:kind==='discus'?0xf38337:piranha?0xff4d23:kind===like?0xe2d7c5:side,smooth((-k-.17)*1.38));
    },tetra?18:42,tetra?12:22);
    if(!eel) {
      const h=sturgeon?.153:round?.145:arowana?.113:arapaima?.111:tetra?.129:.148;
      const ends=kind==='grouper'||kind==='mandarin'||kind==='tilapia'
        ?[[-.408,h,0],[-.55,h*.81,0],[-.583,0,0],[-.55,-h*.81,0],[-.408,-h,0]]
        :sturgeon?[[-.596,.21,0],[-.52,.067,0],[-.466,.018,0],[-.531,-.067,0],[-.462,-.063,0]]:
        (spoon||round||cichlid)?[[-.45,h,0],[-.532,h*.652,0],[-.557,0,0],[-.539,-h*.64,0],[-.45,-h,0]]:
        [[-.549,h,0],[-.493,.074,0],[-.459,0,0],[-.493,-.074,0],[-.549,-h,0]];
      b.patch([[-.341,.031,0],[-.374,0,0],[-.348,-.033,0]],ends,(u,v)=>kind==='rummynose'&&Math.abs(Math.sin(u*3.14159*4))>.67?0x141620:blend(fin,back,.16+.11*cos(u*39)+.21*v),14,4);
      if(kind!=='glasscat'){
      const dorsalStart=kind==='snakehead'?.205:spoon?arapaima?-.193:-.051:sturgeon?-.192:cat?.139:trout?.043:.241;
      const dorsalEnd=cat?-.045:trout?-.12:-.365;
      const dorsalH=height*(cat?2.08:round?1.18:trout?1.57:sturgeon?1.43:arowana?1.09:1.35);
      b.patch([[dorsalStart,height*.72,0],[dorsalEnd,height*.248,0]],
        [[dorsalStart,height*.88,0],[(dorsalStart+dorsalEnd)*.5,dorsalH,0],[dorsalEnd,spoon?.111:height*.81,0],[dorsalEnd-.04,height*.258,0]],
        (u,v)=>blend(fin,side,.17+.12*cos(u*43)+.111*v),16,4);
      b.patch([[spoon?-.034:-.094,-height*.71,0],[-.334,-height*.19,0]],
        [[spoon?-.096:-.176,-height*1.07,0],[-.302,-height*(spoon?1.18:.95),0],[-.409,-.025,0]],piranha?0xca3918:fin,8,4);
      }
    } else if(kind!=='featherback')b.patch([[.304,-.011,0],[-.512,.013,0]],[[.231,-.055,0],[-.16,-.077,0],[-.429,-.039,0],[-.554,.02,0]],fin,24,3);
    if(kind==='polypterus'){
      for(let i=0;i<10;i++){
        const x=.19-i*.065,y=.086-.005*i
        b.patch([[x,y-.029,0],[x-.062,y-.032,0]],[[x-.023,y+.045,0],[x-.036,y+.023,0],[x-.065,y-.028,0]],fin)
      }
    }
    if(kind==='snakehead'||kind==='ribbon')b.patch([[.21,0,0],[-.39,0,0]],[[.17,height*1.2,0],[-.27,height*1.17,0],[-.412,.034,0]],fin,24,4)
    if(kind==='featherback')b.patch([[.31,-.09,0],[-.54,-.065,0]],[[.22,-.226,0],[-.18,-.197,0],[-.55,-.063,0]],fin,36,4)
    if(kind==='pleco')b.ball(0x887356,.432,-.059,0,.064,.017,.067)
    const blade=kind==='featherback'
    const eyeX=blade?.384:sturgeon?.323:cat?.369:spoon?.394:round?.314:eel?.461:.344;
    const eyeY=round?.076:piranha?.082:cat?.038:sturgeon?.017:eel?.038:.032;
    const eyeSize=kind==='glasscat'?.037:blade?.019:round?.04:piranha?.035:sturgeon?.012:cat?.012:spoon?.019:eel?.008:.026;
    const eyeZ=depth*(blade?.72:round?.658:trout?.78:sturgeon?.826:cat?.941:eel?.845:.805);
    if(kind==='glasscat'){
      b.thread([[.35,0,0],[.015,.004,0],[-.404,0,0]],.009,0x959887,12,5)
      for(let i=0;i<18;i++){
        const x=.23-i*.029
        b.thread([[x,.001,0],[x-.018,-.024+.0009*i,0],[x-.039,-.063+.0016*i,0]],.0023,0xb5c4bb,6,4)
      }
    }
    if(kind==='glasscat')b.ball(0x796b61,.257,-.019,0,.093,.039,.023)
    if(kind==='glasscat')b.patch([[.27,-.06,0],[-.37,0,0]],[[.19,-.145,0],[-.27,-.101,0],[-.38,-.01,0]],0xaccbd2)
    b.eye(eyeX,eyeY,eyeZ,eyeSize,piranha||discus?0xef5b23:0xddc072);
    for(const s of [-1,1]){
      const w=depth*s,x=eel?.37:.208;
      const end=[x-(round?.17:.205),-height*.78,w*(cat?1.86:1.72)];
      b.patch([[x,0,.811*w],[x-.024,-height*.29,1.431*w],end],[[x-.057,-height*.36,.831*w],[x-.098,-height*.71,1.273*w],end],
        (u,v)=>blend(fin,side,cat?.84:.32+.1*cos(23*v)),6,4,1,.008);
      if(kind==='glasscat'||kind==='gourami'||kind==='loach'){
        const length=kind==='loach'?.074:.37;
        const x=kind==='gourami'?.197:.442;
        const y=kind==='gourami'?-.214:-.019;
        b.thread([[x,y,w*.51],[x-length*.15,y-.037,.085*s],[x-length*.98,y-length*.46,.12*s]],.004,0xf7d9bb,10,5,0,.87)
      }
      if(cat&&kind!=='pleco'){
        // Barbels, a broad snout, and crimson caudal fin.
        for(let i=0;i<3;i++)b.thread([[.443,-.012,.091*s],[.43+i*.016,-.023-i*.018,.142*s],[.324+i*.06,-.019-i*.029,.179*s],[.114+i*.14,-.039-i*.041,(.215-i*.025)*s]],.0038,0xebdabe,11,5,0,.89);
      }else if(sturgeon){
        b.thread([[.408,-.018,.028*s],[.395,-.051,.033*s],[.382,-.073,.028*s]],.0036,0xc9c7ad,7,4,0,.78);
        // The raised rows of scutes are part of the body and bend with it.
        for(let k=0;k<14;k++){
          const i=k/13,p=.281-i*.61,rad=.923-.621*pow(abs(i-.24)*1.3,1.67);
          b.ball(0xbab69b,p,.013,rad*s*depth,.019,.01,.009,6,4);
          if(s>0)b.ball(0xa7ab9b,p,.014+rad*height,0,.021,.013,.012,6,4);
        }
      }else if(kind==='arowana')b.thread([[.5,.034,.013*s],[.542,.056,.016*s],[.574,.065,.023*s]],.0037,0xdbc9a4,7,4,0,.72);
      else if(carp)b.thread([[.456,-.019,.02*s],[.451,-.043,.029*s],[.423,-.063,.03*s]],.004,0xe7ba7a,7,4,0,.83);
      if(arapaima){
        b.thread([[.51,.037,.018*s],[.45,.006,.063*s],[.385,-.023,.072*s],[.336,-.027,.077*s]],.004,0x30251e,10,5,0,.77)
        b.thread([[.31,.059,.062*s],[.251,.009,.084*s],[.301,-.063,.056*s]],.004,0x28342e,13,5,0,.6)
      }else if(!tetra&&!sturgeon&&!eel){
        const j=shape[0][1],l=shape[0][0];
        b.thread([[l,j,.002*s],[l-.032,j-.017,.337*w],[l-.083,j-.035,.623*w]],.0041,0x332e2e,6,4,0,.77);
        b.thread([[.263,.46*height,.82*w],[.232,.03,.963*w],[.254,-.344*height,.855*w]],.0048,back,6,4);
      }
    }
    return b.done();
  }
  // Freshwater and coastal stingrays share the round disc; colour and markings differ.
  const rayColor={motoro:0x67533b,blackray:0x2d303b,fanray:0x84704f,whipray:0xbf9f6c,leopoldi:0x1d1b1d,redray:0x8f6b37};
  function bottomRay(style) {
    const motoro=style==='motoro',b=sculpture(),c=rayColor[style];
    b.surface(23,56,(u,v)=>{
      const a=v*tau,r=u*(.995+.018*sin(a*8));
      const diamond=style==='whipray'||style==='redray';
      const span=diamond?1.045:style==='fanray'?.76:.866;
      const radius=diamond?u/(abs(cos(a))**1.45+abs(sin(a))**1.45)**(1/1.45):u;
      return [radius*cos(a)*.927,.215*pow(1-u,1.54)+.041*cos(a)*u,span*radius*sin(a)];
    },(u,v)=>blend(c,0xc3b285,motoro?.18+.04*sin(35*v):.022),2,true);
    b.ball(c,.114,.053,0,.58,.113,.441,22,10,2);
    for(const s of [-1,1]){
      b.ball(c,.495,.13,s*.215,.109,.079,.087);
      b.ball(0xcaab65,.519,.18,s*.249,.047,.043,.027);
      b.ball(black,.525,.192,s*.267,.033,.026,.015);
    }
    if(style==='fanray'){
      b.loft([[-.42,.031,.13,.31],[-.87,.03,.117,.153],[-1.43,.018,.071,.086],[-1.997,.054,.028,.021]],c,21,12)
      for(const x of [-1.2,-1.55])b.patch([[x,.06,0],[x-.16,.04,0]],[[x-.14,.241,0],[x-.18,.055,0]],c)
      b.patch([[-1.81,.06,0],[-1.99,.052,0]],[[-2.01,.24,0],[-2.08,.028,0],[-1.99,-.036,0]],c)
    }else b.thread([[-.542,.032,0],[-.981,.021,0],[-1.371,.027,.015],[-1.738,.053,.061],[-1.997,.061,.12]],.047,0x413d33,20,7,0,.9);
    return b.done();
  }
  // California sea lions are modelled with mobile external ears, long pectoral
  // flippers and articulated hind flippers. Harbour seals have a shorter head
  // and a densely spotted coat with no external ear flaps.
  function pinniped(seal=false,sitting=false) {
    const b=sculpture(),back=seal?0x88928c:0x473934,side=seal?0xb4b8ae:0x69524a,chin=seal?0xecdfd4:0xa88b72;
    const h=sitting?1.085:.155,face=sitting?.431:seal?.708:.808;
    const prof=sitting ?
      [[.441,1.01,.023,.047],[.367,1.02,.131,.153],[.201,.97,.182,.184],[.156,.791,.198,.21],[.138,.606,.218,.252],[.087,.422,.271,.284],[-.051,.279,.28,.276],[-.32,.224,.228,.244],[-.571,.147,.153,.175],[-.705,.09,.056,.094]] :
      [[face,h,.016,.032],[face-.091,h+.009,.111,.128],[face-.185,h-.014,.172,.171],[.442,.087,.161,.178],[.244,.031,.214,.228],[.041,0,.238,.246],[-.211,-.019,.213,.213],[-.476,-.031,.167,.164],[-.648,-.04,.11,.126],[-.748,-.031,.061,.084]];
    if(sitting){
      // Sweep an upright section along the curved spine rather than pinching the neck.
      const curve=new T.CatmullRomCurve3(prof.map(a=>new V(a[0],a[1],0)));
      b.surface(47,25,(u,v)=>{
        const j=min(prof.length-2,Math.floor(u*(prof.length-1))),f=u*(prof.length-1)-j;
        const a=curve.getPoint(u),t=curve.getTangent(u),r=mix(prof[j][2],prof[j+1][2],f);
        return [a.x+t.y*r*cos(tau*v),a.y-t.x*r*cos(tau*v),mix(prof[j][3],prof[j+1][3],f)*sin(tau*v)];
      },(u,v)=>blend(back,side,.52-.48*cos(tau*v)),9,true);
    }else b.loft(prof,(u,v)=>blend(back,side,.55-.49*cos(tau*v)),44,26);
    const fx=sitting?.248:face-.192,fy=sitting?1.002:h-.008;
    b.ball(side,fx,fy,0,.197,.173,.174,24,16,9);
    b.ball(chin,fx+.167,fy-.033,0,.144,.085,.119,20,13);
    b.ball(black,fx+.274,fy+.011,0,.049,.033,.068,14,9);
    b.eye(fx+.064,fy+.037,.147,.029,0x684837);
    for(const s of [-1,1]){
      b.ball(chin,fx+.195,fy-.027,s*.065,.086,.062,.072,13,9);
      b.thread([[fx+.293,fy-.059,0],[fx+.263,fy-.072,.063*s],[fx+.133,fy-.089,.096*s]],.0062,0x372822,10,4);
      for(let i=0;i<6;i++){
        const y=fy-.014-i*.007;
        b.thread([[fx+.223,y,s*.102],[fx+.247,y-.012,s*.144],[fx+.251-i*.015,y-.025-i*.004,s*(.236-.009*i)]],.0024,0xe5d8bb,7,4,0,.69);
      }
      if(!seal)b.ball(0x302928,fx-.114,fy-.02,.144*s,.034,.031,.022,10,7);
      const front=sitting?
        [[.177,.5,.188*s],[.231,.246,.283*s],[.237,.088,.344*s],[.35,.021,.46*s]]:
        [[.265,.018,.19*s],[.122,-.039,.372*s],[-.115,-.142,.536*s],[-.369,-.195,.667*s]];
      const rear=sitting?
        [[.004,.444,.182*s],[.05,.178,.332*s],[.075,.046,.405*s],[.35,.021,.46*s]]:
        [[-.077,-.07,.191*s],[-.213,-.142,.355*s],[-.292,-.177,.503*s],[-.369,-.195,.667*s]];
      if(seal)for(const p of [...front,...rear]){p[0]=p[0]*.54+.09;p[2]*=.699;}
      b.patch(front,rear,(u,v)=>blend(side,back,.26+.7*u),14,7,sitting?0:3,.029);
      const y=sitting?.08:-.035;
      b.patch([[-.576,y,.068*s],[-.762,y,.214*s],[-1.05,y-.046,.28*s]],
        [[-.68,y,.009*s],[-.91,y,.041*s],[-1.05,y-.046,.28*s]],back,13,7,sitting?0:4,.039);
      for(let j=0;j<4;j++) b.thread([[-.764,y+.024,(.05+j*.032)*s],[-.947,y-.003,(.09+j*.046)*s],[-1.062,y-.028,(.13+j*.046)*s]],.008,side,7,5,sitting?0:4,.64);
    }
    return b.done();
  }
  // Flattened moon-jelly bell with four horseshoe-shaped gonads.
  function moon(){
    const b=sculpture();
    b.surface(11,46,(u,v)=>{
      const a=tau*v,r=.404*sin(1.704*u)*(1+.009*cos(16*a));
      return [cos(a)*r,.195*cos(u*1.69)+.014*cos(16*a)*u,sin(a)*r];
    },0xb5dafe,6,true);
    for(let i=0;i<4;i++){
      const a=i*PI*.5;
      const pts=[];
      for(let j=1;j<17;j++){
        const v=a+PI+tau*j/17;
        pts.push([.126*cos(a)+.071*cos(v),.137-.018*cos(v-a),.126*sin(a)+.071*sin(v)]);
      }
      b.thread(pts,.016,0xffcbff,17,5,7);
      b.surface(16,4,(u,v)=>{
        const angle=a+.47*sin(16*u+v*3),r=(.045+.062*v+.013*sin(u*34+v*5))*(1-u*.28);
        return [r*cos(angle),.083-u*.447+.027*cos(u*8+v*5),r*sin(angle)];
      },0xcab9ff,8);
    }
    for(let i=0;i<50;i++){
      const a=tau*i/50;
      b.surface(5,1,(u,v)=>[.4*cos(a+u*.051)+.006*v,-.017-u*(.088+.043*sin(i*8)),.4*sin(a+u*.051)+.008*v],0xd4f2ff,8);
    }
    return b.done();
  }
  function wrasse(){
    const b=sculpture(),dark=0x185472,fin=0x2b987c;
    b.loft([[.538,-.042,0,0],[.464,-.019,.071,.071],[.401,.064,.158,.101],[.343,.09,.205,.119],[.271,.053,.205,.122],[.159,.028,.211,.118],[-.056,.032,.209,.102],[-.269,.036,.136,.056],[-.391,.02,.066,.021]],(u,v)=>blend(0x73e5a1,dark,.51+.48*cos(tau*v)));
    b.ball(0x87b475,.477,-.035,0,.066,.028,.066);
    b.ball(0x628861,.469,-.077,0,.066,.025,.065);
    b.eye(.364,.066,.116,.026,0xd48f26);
    b.patch([[.248,.237,0],[-.166,.174,0],[-.347,.075,0]],[[.22,.283,0],[-.094,.256,0],[-.298,.213,0],[-.381,.085,0]],(u,v)=>blend(fin,dark,.35+.24*cos(84*u)+.35*v),28,7);
    b.patch([[-.115,-.129,0],[-.325,-.052,0]],[[-.133,-.176,0],[-.298,-.149,0],[-.353,-.047,0]],fin);
    b.patch([[-.32,.092,0],[-.353,-.034,0]],[[-.514,.168,0],[-.56,.03,0],[-.526,-.118,0]],(u,v)=>blend(dark,fin,.5+.23*cos(54*u)+.24*v),23,7);
    for(const s of [-1,1]){
      b.patch([[.22,.002,.113*s],[.166,-.059,.102*s]],[[.09,.01,.169*s],[.012,-.1,.165*s],[.094,-.126,.133*s]],fin,9,5,1);
      for(let i=0;i<2;i++)b.thread([[.367,.07,.116*s],[.302,.081+i*.04,.118*s],[.25,.079+i*.09,.106*s]],.005,dark,11,4);
    }
    return b.done();
  }
  // The porcupinefish carries folded spines; the golden puffer is smooth and yellow.
  function puffer(gold=false){
    const b=sculpture(),fin=gold?0xffc21a:0xe2b24a;
    b.loft([[.5,-.002,.023,.031],[.474,.005,.053,.077],[.393,.018,.154,.166],[.246,.015,.214,.209],[.033,.018,.235,.199],[-.19,.029,.152,.126],[-.347,.038,.061,.047],[-.416,.042,.021,.023]],(u,v)=>gold?blend(0xffe24a,0xf2b40c,smooth(.5+cos(tau*v))):blend(0xffedb1,0xebad1c,smooth(.59+cos(tau*v))));
    if(!gold)for(let i=0;i<46;i++){
      const x=range(-.17,.38),a=range(0,tau),f=sqrt(max(.05,1-((x-.07)/.34)**2));
      const y=.018+.22*f*cos(a),z=.2*f*sin(a);
      b.thread([[x,y,z],[x-.045,y+.045*cos(a),z+.045*sin(a)]],.0075,0xd9c48e,2,4,0,.9);
    }
    b.eye(.342,.122,.153,.054,0x6db4a9);
    b.ball(0xc98339,.484,.001,0,.03,.039,.053);
    b.ball(black,.507,0,0,.014,.009,.031);
    b.patch([[-.369,.076,0],[-.369,.006,0]],[[-.552,.181,0],[-.585,.048,0],[-.547,-.105,0]],fin,12,6);
    for(const s of [-1,1]){
      b.patch([[.216,.041,.185*s],[.176,-.06,.192*s]],[[.052,.009,.292*s],[.094,-.107,.243*s]],fin,7,6,1);
      b.patch([[-.143,.028+.13*s,0],[-.325,.03+.049*s,0]],[[-.249,.038+.215*s,0],[-.332,.038+.142*s,0],[-.274,.038+.07*s,0]],fin,9,4,1);
    }
    return b.done();
  }
  function bamboo(){
    const b=sculpture(),fin=0x7e5436;
    b.loft([[.534,0,0,0],[.492,.003,.043,.064],[.408,.009,.058,.077],[.292,.008,.07,.081],[.12,.012,.068,.069],[-.105,.015,.051,.056],[-.289,.018,.031,.029],[-.462,.033,.024,.008],[-.595,.058,0,0]],(u,v)=>blend(0x674630,0xf4d197,smooth(-cos(tau*v)+.24)),55,21);
    b.eye(.447,.026,.062,.014,0xefd68c);
    for (const s of [-1,1]){
      b.patch([[.34,0,.064*s],[.189,-.041,.052*s]],[[.259,-.014,.169*s],[.147,-.027,.184*s],[.161,-.031,.076*s]],fin,10,5,1);
      b.patch([[.098,-.019,.056*s],[.016,-.027,.039*s]],[[-.022,-.034,.124*s],[-.047,-.021,.074*s]],fin,8,4,1);
      b.thread([[.51,-.023,.033*s],[.513,-.037,.042*s],[.484,-.061,.047*s]],.003,0xb79674,8,5);
      for(let i=0;i<5;i++)b.thread([[.314+i*.012,.021,.078*s],[.31+i*.012,-.014,.076*s]],.002,0x30241e,5,4);
    }
    for(const x of [-.009,-.184])b.patch([[x,.063,0],[x-.112,.039,0]],[[x-.079,.133+x*.09,0],[x-.124,.117+x*.09,0],[x-.117,.047,0]],fin,10,4);
    b.patch([[-.317,.006,0],[-.58,.057,0]],[[-.389,-.039,0],[-.527,-.011,0],[-.582,.04,0]],fin);
    return b.done();
  }
  function pacu(){
    // Deep, blunt head and strongly forked tail of Colossoma macropomum.
    const b=sculpture(),steel=0x53606a,fin=0x252633;
    b.loft([[.458,.014,.008,.014],[.423,.026,.075,.061],[.334,.034,.143,.091],[.188,.016,.217,.113],[.045,0,.248,.126],[-.091,.013,.238,.114],[-.241,.018,.186,.077],[-.32,.022,.107,.044],[-.375,.018,.065,.031]],(u,v)=>{
      const k=cos(tau*v);
      return blend(blend(0x939d9c,0x475665,smooth(.26+k)),0x2c2527,smooth((-k-.181)*1.49));
    });
    b.patch([[-.311,.072,0],[-.35,.021,0],[-.317,-.053,0]],[[-.549,.219,0],[-.501,.094,0],[-.447,.016,0],[-.501,-.064,0],[-.553,-.181,0]],(u,v)=>blend(fin,0x923829,.19+.14*sin(48*u)+.42*v),18,6);
    b.patch([[.036,.225,0],[-.183,.188,0]],[[-.063,.346,0],[-.101,.348,0],[-.162,.243,0]],fin,9,5);
    b.patch([[-.214,.163,0],[-.322,.11,0]],[[-.286,.194,0],[-.307,.191,0],[-.326,.139,0]],fin,7,4);
    b.patch([[-.08,-.203,0],[-.321,-.057,0]],[[-.141,-.314,0],[-.169,-.298,0],[-.332,-.098,0]],(u,v)=>blend(fin,0xad3921,.25+v*.61));
    b.eye(.339,.074,.086,.029,0xc98447);
    for(const s of [-1,1]){
      b.patch([[.218,-.014,s*.099],[.145,-.103,s*.093]],[[.048,-.098,s*.189],[.024,-.173,s*.157],[.117,-.134,s*.152]],steel,8,4,1);
      b.thread([[.265,.081,.103*s],[.226,-.02,.114*s],[.265,-.121,.073*s]],.005,0x293846,8,4);
      b.thread([[.453,.012,0],[.431,.006,.062*s],[.398,.015,.073*s]],.0048,0x252323,8,4);
    }
    return b.done();
  }
  function zebra(){
    // Adult zebra shark with long caudal lobe, paired barbels and five ridges.
    const b=sculpture(),sand=0xd9b378;
    b.loft([[1.104,0,.008,.022],[1.066,.004,.064,.119],[.939,.012,.118,.166],[.768,.021,.145,.181],[.53,.035,.175,.189],[.238,.043,.168,.147],[-.074,.037,.118,.095],[-.342,.042,.078,.055],[-.566,.071,.064,.024],[-.924,.102,.054,.013],[-1.319,.16,.036,.006],[-1.631,.244,.004,.002]],(u,v)=>blend(sand,0xffedcb,smooth((-cos(tau*v)-.22)*1.77)),66,30);
    b.patch([[-.431,.031,0],[-.734,.064,0],[-1.126,.116,0],[-1.594,.239,0]],[[-.437,-.018,0],[-.774,-.062,0],[-1.309,.053,0],[-1.434,.132,0],[-1.488,.129,0],[-1.608,.241,0]],sand,26,6,9);
    for(const [x,r] of [[.306,1],[-.107,.609]]){
      const y=x>0?.154:.11;
      b.patch([[x,y,0],[x-.309*r,y-.027,0]],[[x-.191*r,y+.189*r,0],[x-.293*r,y+.184*r,0],[x-.258*r,y+.076*r,0],[x-.361*r,y-.001,0]],sand,13,6,9);
    }
    b.thread([[.743,.164,0],[.527,.215,0],[.298,.218,0],[.089,.198,0]],.017,0xd8b477,12,5,9);
    b.eye(.942,.072,.145,.026,0xaa874c);
    for(const s of [-1,1]){
      b.patch([[.75,-.016,.156*s],[.644,-.056,.318*s],[.428,-.094,.469*s]],[[.428,-.043,.14*s],[.382,-.082,.301*s],[.349,-.117,.409*s],[.428,-.094,.469*s]],sand,14,8,7,.022);
      b.patch([[.211,-.023,.117*s],[-.038,-.042,.077*s]],[[.056,-.097,.23*s],[-.092,-.101,.197*s],[-.116,-.069,.097*s]],sand,8,5,7);
      for(const a of [.742,1.341]){
        const pts=[[.693,.026,.162,.186],[.51,.036,.176,.19],[.246,.043,.17,.15],[-.074,.037,.119,.096],[-.342,.042,.081,.056],[-.527,.068,.065,.029]];
        b.thread(pts.map(([x,y,h,w])=>[x,y+h*cos(a),s*w*sin(a)]),.014,0xe2c18a,20,5,9,.72);
      }
      for(let k=0;k<5;k++)b.thread([[.743+k*.029,.051,.18*s],[.721+k*.029,-.04,.166*s]],.004,0x775b38,5,4);
      b.thread([[1.078,-.043,.074*s],[1.083,-.067,.062*s],[1.059,-.094,.057*s]],.009,sand,6,5,0,.711);
    }
    return b.done();
  }
  function bowmouth(){
    // Broad disc, bony orbital crests, shoulder thorns, shark-like tail.
    const b=sculpture(),ink=0x596675,flank=0x82919b;
    b.loft([[1.174,.01,.005,.03],[1.119,.018,.038,.214],[.983,.025,.066,.314],[.814,.047,.112,.369],[.608,.059,.141,.393],[.438,.031,.143,.35],[.262,.011,.144,.264],[.026,.017,.168,.189],[-.245,.025,.142,.129],[-.566,.043,.096,.093],[-.878,.057,.059,.051],[-1.024,.064,.045,.03]],(u,v)=>blend(blend(ink,flank,1-cos(tau*v)),0xe9e8d9,smooth((-cos(tau*v)-.228)*3.42)),62,28);
    for(const x of [.045,-.488]){
      b.patch([[x,.137,0],[x-.354,.087,0]],[[x-.219,.432+x*.09,0],[x-.271,.421+x*.09,0],[x-.279,.206,0],[x-.362,.116,0]],ink,15,6,9);
    }
    b.patch([[-.844,.104,0],[-1.03,.051,0],[-.866,.015,0]],[[-1.293,.413,0],[-1.347,.365,0],[-1.196,.147,0],[-1.119,.034,0],[-1.273,-.219,0],[-1.209,-.218,0]],ink,21,8,9);
    for(const s of [-1,1]){
      b.patch([[.811,.037,.339*s],[.522,.002,.522*s],[.094,-.064,.632*s]],[ [.322,.014,.203*s],[.206,-.032,.361*s],[.051,-.078,.493*s],[.094,-.064,.632*s]],flank,18,9,7,.029);
      b.patch([[-.056,-.041,.151*s],[-.312,-.018,.097*s]],[[-.225,-.047,.297*s],[-.318,-.066,.256*s],[-.367,-.074,.142*s]],ink,9,5,7);
      b.ball(ink,.852,.133,.165*s,.069,.049,.062);
      b.ball(0x182130,.872,.158,.19*s,.039,.031,.041);
      b.ball(0xa5b5ac,.886,.178,.217*s,.012,.009,.011);
      for(let k=0;k<5;k++){
        const u=k/4;
        b.ball(0xb3aa8a,.914-u*.24,.136+.055*sin(u*2.2),.106*s,.031,.041,.026,8,6);
        b.ball(0x9b9686,.671-u*.24,.161-u*.017,.222*s,.039,.042,.024,8,6);
        b.thread([[.671-u*.25,-.081,.087*s],[.658-u*.25,-.061,.251*s]],.008,0x64717b,6,4);
      }
      b.thread([[1.034,-.039,0],[1.011,-.053,.122*s],[.958,-.042,.19*s]],.008,0x516076,7,4);
    }
    for(let j=0;j<10;j++)b.ball(0xb6b59f,.68-j*.064,.193+.012*cos(j*.54),0,.043,.037,.021,8,6);
    return b.done();
  }
  // Upright big-belly seahorse: ringed trunk (bone 9), curled prehensile tail.
  function seahorse(){
    const b=sculpture('seahorse'),gold=0xe2a447,dark=0xb07a2a;
    b.thread([[-.031,.41,0],[-.052,.349,0],[-.022,.292,0],[.006,.24,0],[.03,.146,0],[-.004,-.032,0]],.044,gold,32,12,9,.19)
    b.ball(0xdfac5f,.055,.076,0,.07,.116,.058,18,13,9)
    b.loft([[.368,0,.026,.03],[.31,0,.051,.054],[.24,0,.073,.065],[.147,0,.096,.074],[.05,0,.071,.054],[-.028,0,.042,.031],[-.085,0,.028,.022]],gold,32,14,true)
    for(let i=0;i<12;i++){
      const y=.306-i*.029
      const x=-.043-.05*sin(i*.268)
      b.patch([[x+.029,y+.013,0],[x+.025,y-.014,0]],[[x-.014,y+.016,0],[x,y-.011,0]],dark,4,2)
    }
    b.ball(gold,-.03,.41,0,.052,.046,.042,12,8,0,-.4);
    for(let j=-2;j<=2;j++){
      b.thread([[-.045,.441,0],[-.055+j*.012,.461,.006*j],[-.061+j*.014,.489-.007*abs(j),.007*j]],.009,dark,6,5,0,.74)
    }
    for(const s of [-1,1]){
      b.patch([[-.022,.315,.035*s],[.002,.254,.042*s]],[[-.084,.294,.092*s],[-.053,.247,.074*s]],0xe9a647,11,4,1)
      for(let i=0;i<12;i++){
        const y=.306-i*.029,w=.046+.037*sin(i*.274)
        b.thread([[-w*.84,y,0],[-w*.55,y-.006,.74*w*s],[.02,y+.006,.81*w*s],[w*.9,y,.17*w*s]],.0033,0xecc276,12,4,9)
      }
    }
    b.thread([[.0,.415,0],[.048,.384,0],[.104,.333,0]],.017,dark,6,6,0,.25);
    b.eye(.002,.425,.036,.014,0xe2b24a);
    for(const sign of [-1,1])b.thread([[.079,.338,.009*sign],[.103,.326,.01*sign],[.109,.33,0]],.004,0x492612,5,4)
    b.thread([[-.01,-.03,0],[-.03,-.15,0],[-.008,-.269,0],[.075,-.286,0],[.094,-.209,0],[.045,-.186,0],[.024,-.228,0],[.056,-.25,0],[.064,-.222,0]],.034,dark,42,9,0,.91);
    b.patch([[-.04,.238,0],[-.045,.073,0]],[[-.093,.227,0],[-.146,.164,0],[-.114,.093,0]],0xf0c870,6,3,1);
    return b.done();
  }
  // Lionfish: banded body, venomous dorsal spines and broad striped pectoral fans.
  function lionfish(){
    const b=sculpture('lionfish'),red=0x8a2a1a,cream=0xf2e4d2;
    b.loft([[.42,-.01,.004,.01],[.38,.01,.08,.06],[.28,.025,.16,.085],[.1,.02,.19,.09],[-.1,.015,.16,.075],[-.26,.01,.09,.04],[-.36,.01,.05,.02]],cream,36,16);
    for(let i=0;i<13;i++){
      const x=.24-i*.036,h=.42-abs(i-3)*.025;
      b.thread([[x,.15,0],[x-.04,.15+h*.6,0],[x-.08,.15+h,0]],.007,i%2?cream:red,5,4,0,.85);
    }
    b.patch([[-.26,.04,0],[-.36,.01,0]],[[-.45,.16,0],[-.5,.02,0],[-.45,-.12,0]],(u,v)=>sin(u*30)>0?red:cream,10,4);
    b.eye(.31,.07,.081,.027,0xc96a2a);
    for(const s of [-1,1]){
      const fin=(u,v)=>{
        const angle=2.17+2.37*u
        const span=(.385+.058*sin(PI*u))*(.95+.05*cos(24*PI*u))
        return [.137+span*v*cos(angle),-.038+span*v*sin(angle)*.8,s*(.09+v*(.312+.094*sin(PI*u)))]
      }
      b.surface(84,12,(u,v)=>fin(u,.86*v),(u,v)=>sin(31*v+3*cos(7*u))>.12?red:cream,1,false,(u,v)=>[u,v,1,2])
      for(let j=0;j<=12;j++){
        const points=[0,.33,.66,1].map(f=>fin(j/12,f))
        b.thread(points,.0074,j%2?cream:red,12,5,1,.8)
      }
      b.thread([[.29,.087,.063*s],[.272,.183,.106*s],[.214,.237,.128*s]],.014,red,8,5,0,.85);
      b.thread([[.365,-.038,.046*s],[.386,-.12,.057*s],[.353,-.161,.084*s]],.008,cream,7,5,0,.93)
    }
    return b.done();
  }
  // Stonefish: lumpy, mottled and nearly motionless on the reef floor.
  function stonefish(){
    const b=sculpture();
    b.loft([[.4,.03,.02,.06],[.33,.05,.12,.16],[.2,.05,.17,.2],[0,.04,.15,.18],[-.2,.03,.1,.11],[-.34,.02,.05,.05]],(u,v)=>blend(0x5f5446,0x8f7f63,.5+.5*sin(u*23+v*17)),30,16);
    for(let i=0;i<40;i++){
      const x=range(-.25,.33),a=range(-1.6,1.6);
      b.ball(blend(0x6b5c47,0xa8895e,rand()),x,.04+.13*cos(a)*(1-abs(x)*.9),.15*sin(a)*(1-abs(x)*.9),.025,.022,.025,6,4);
    }
    b.ball(0x3c332b,.37,.08,0,.06,.025,.07,10,6);
    b.eye(.27,.16,.07,.02,0x9a8a5a);
    for(const s of [-1,1])b.patch([[.12,-.02,.16*s],[.0,-.05,.17*s]],[[.02,-.06,.34*s],[-.12,-.07,.3*s]],0x6f604a,6,4,1);
    b.patch([[-.3,.03,0],[-.34,.0,0]],[[-.45,.1,0],[-.47,.0,0],[-.45,-.08,0]],0x6a5d48,6,3);
    return b.done();
  }
  // Invertebrates for the touch pool: they lie on the floor and only breathe.
  function star(){
    const b=sculpture();
    b.ball(0xd45a2c,0,.03,0,.12,.045,.12,14,8,9);
    for(let i=0;i<5;i++){
      const a=i*tau/5,c=cos(a),s=sin(a);
      b.thread([[c*.05,.03,s*.05],[c*.17,.025,s*.17],[c*.27,.015,s*.27]],.06,0xd45a2c,8,8,9,.75);
    }
    return b.done();
  }
  function brittle(){
    const b=sculpture();
    b.ball(0x7a5a4a,0,.025,0,.07,.025,.07,12,6);
    for(let i=0;i<5;i++){
      const a=i*tau/5,pts=[];
      for(let j=0;j<7;j++){const r=.06+j*.075,w=a+.35*sin(j*.9+i);pts.push([r*cos(w),.012,r*sin(w)]);}
      b.thread(pts,.012,0x9a7660,24,4,1,.75);
    }
    return b.done();
  }
  function cucumber(){
    const b=sculpture();
    b.loft([[.3,0,.01,.01],[.26,.04,.06,.07],[.1,.06,.08,.09],[-.1,.06,.085,.09],[-.26,.04,.06,.065],[-.3,.02,.01,.01]],(u,v)=>blend(0x4a2e22,0x7a4a34,.5+.5*cos(tau*v)),24,12);
    for(let i=0;i<22;i++){
      const x=range(-.23,.24),a=range(-1.3,1.3);
      const y=.06+.08*cos(a),z=.085*sin(a);
      b.thread([[x,y,z],[x,y+.04*cos(a),z+.04*sin(a)]],.012,0x6a3e2c,2,4,0,.92);
    }
    return b.done();
  }
  function squirt(){
    const b=sculpture(),red=0xd2482a;
    b.ball(red,0,.16,0,.12,.17,.11,16,10);
    for(let i=0;i<26;i++){
      const a=range(0,tau),h=range(-.6,.85),r=sqrt(1-h*h);
      b.ball(0xe8763a,.12*r*cos(a),.16+.17*h,.11*r*sin(a),.022,.022,.022,5,4);
    }
    for(const [x,z] of [[.05,.03],[-.05,-.03]])b.thread([[x,.3,z],[x*1.6,.36,z*1.6],[x*1.8,.38,z*1.8]],.026,0xf08a3a,4,6);
    return b.done();
  }
  function penshell(){
    // A pen shell stands half-buried: two triangular valves fanning from the hinge.
    const b=sculpture();
    for(const s of [-1,1])b.surface(10,8,(u,v)=>{
      const a=mix(-.42,.42,v),r=u*.5;
      return [r*sin(a),r*cos(a)*.95-.06,s*(.004+.05*u*cos(a*2.2))];
    },(u,v)=>blend(0x2a2622,0x5c564c,u*.6+.15*sin(v*40)),0,false);
    return b.done();
  }
  function seahare(){
    const b=sculpture(),skin=0x5a4a36;
    b.loft([[.3,.03,.01,.02],[.25,.06,.06,.06],[.1,.1,.11,.11],[-.08,.1,.12,.12],[-.22,.06,.07,.07],[-.3,.03,.01,.02]],skin,26,14);
    for(const s of [-1,1]){
      b.thread([[.24,.11,.03*s],[.27,.17,.05*s],[.28,.2,.05*s]],.014,skin,5,5,0,.6);
      b.patch([[.1,.15,.03*s],[-.15,.14,.03*s]],[[.06,.22,.1*s],[-.12,.2,.08*s]],0x4a3c2c,7,3,1);
    }
    return b.done();
  }
  // Weighted deformations keep the head stable as motion travels down the spine.
  const motions={
    shark:'float wave=t*2.38+id;float flex=smoothstep(-.16,2.37,-p.x);p.z+=sin(wave+1.45*p.x)*flex*.438;p.x+=.064*flex*pow(abs(sin(wave+1.45*p.x)),2.);if(bone==1.)p.y+=.07*sin(wave*.56)*abs(p.z);',
    ray:'float bend=smoothstep(.19,1.77,abs(p.z));p.y+=bend*.693*sin(t*2.14+id-abs(p.z)*1.39+.58*p.x);p.z*=1.-.111*bend; p.z+=sin(t*2.3+id+p.x)*.104*smoothstep(.94,2.54,-p.x);',
    turtle:'if(bone==3.){float s=abs(p.z)-.23;p.y+=sin(2.03*t+id+s)*s*.38;p.x+=cos(2.03*t+id)*s*.18;}if(bone==1.){p.y+=sin(t*2.03+id)*.056;}',
    beluga:'float flex=smoothstep(.0,2.18,-p.x);p.y+=sin(t*2.12+id+1.72*p.x)*flex*.39;p.z+=sin(t*1.6+id+1.11*p.x)*flex*.095;if(bone==3.)p.y+=sin(t*1.73+id+abs(p.z))*(abs(p.z)-.34)*.175;if(bone==4.)p.y+=sin(t*2.12+id+1.72*p.x)*abs(p.z)*.107;',
    penguin:'float fast=1.-smoothstep(.35,.92,instanceMatrix[1].y);if(bone==5.){float k=max(.0,.448-p.y);p.x+=sign(p.x)*k*(.13+fast*.28+sin(t*2.83+id)*.06+fast*.17*sin(t*7.1+id));p.z+=fast*sin(t*7.1+id)*k*.61;}else if(p.y>.493){float n=smoothstep(.493,.585,p.y);float a=n*sin(t*1.27+id)*.29;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;float tilt=fast*n*1.21;p.yz=vec2(.62,.042)+mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*(p.yz-vec2(.62,.042));}else if(p.y<.14){p.z-=fast*max(0.,p.z)*.71;}',
    jelly:'float contraction=sin(t*(2.16+.33*sin(id))+id);float d=max(0.,-p.y);if(bone<7.5){p.xz*=1.+.134*contraction*(1.-p.y*1.98);p.y*=1.-.082*contraction;}else{p.xz*=1.+.12*contraction*exp(-d*4.);p.x+=d*.155*sin(t*1.74+id-d*3.3+p.z*3.1);p.z+=d*.125*cos(t*1.3+id-d*2.81+p.x*4.);}',
    reef:'float wave=t*(5.7+.6*sin(id))+id+4.8*p.x;p.z+=sin(wave)*.113*smoothstep(.019,.54,-p.x);if(bone==1.)p.y+=sin(t*8.+id)*.039;',
    // Resting in its hole: a slow ripple down the hidden body, the head nodding as it breathes.
    moray:'float flex=smoothstep(-.25,.55,-p.x);p.z+=sin(t*1.25+id+5.2*p.x)*.04*flex;p.y+=sin(t*.93+id)*.014*smoothstep(.15,.5,p.x);'
  };
  // The bands are evaluated in body space, preserving their curved edges
  // even when a close inspection fills the screen with an individual fish.
  const patterns={
    madai:[
      'float y=objectCoord.y;',
      'vec2 dotUV=vec2(x*13.+.35*sin(68.*y),y*21.);',
      'float blue=(1.-smoothstep(.092,.18,length(fract(dotUV)-.5)))*smoothstep(.005,.05,y);',
      'diffuseColor.rgb=mix(mix(vec3(1.,.85,.7),vec3(.87,.17,.13),smoothstep(-.17,.2,y)),vec3(.02,.51,1.),blue);'
    ],
    knifejaw:[
      'float stripe=cos((x+.01*sin(objectCoord.y*12.))*46.-3.07);',
      'diffuseColor.rgb=mix(vec3(.018,.029,.05),vec3(.77,.87,.94),smoothstep(-.18,.19,stripe));'
    ],
    blackbream:[
      'float y=objectCoord.y;',
      'diffuseColor.rgb=mix(vec3(.74,.81,.84),vec3(.048,.082,.105),smoothstep(-.19,.19,y))*(.87+.13*cos(x*43.+y*3.));'
    ],
    stripey:[
      'float y=objectCoord.y-.46*x+.41*x*x;',
      'diffuseColor.rgb=mix(vec3(.012,.016,.022),vec3(1.,.68,.028),smoothstep(-.15,.15,cos(43.*y)));'
    ],
    mullet:[
      'float y=objectCoord.y;',
      'diffuseColor.rgb=mix(vec3(.88,.94,.95),vec3(.085,.21,.24),smoothstep(-.09,.137,y))*(1.-.31*smoothstep(.51,.94,cos(193.*y))*step(x,.22));'
    ],
    sprat:[
      'float y=objectCoord.y;',
      'diffuseColor.rgb=mix(vec3(.63,.82,.91),vec3(.045,.28,.32),smoothstep(-.023,.06,y));',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,1.,1.),(1.-smoothstep(.009,.021,abs(y-.004)))*step(x,.29));'
    ],
    rainwrasse:[
      'float y=objectCoord.y;',
      'vec3 green=mix(vec3(.75,.86,.19),vec3(.016,.51,.4),smoothstep(-.15,.04,y));',
      'float lines=smoothstep(.43,.77,sin(94.*y+sin(23.*x)*1.8))*smoothstep(.13,.28,x);',
      'diffuseColor.rgb=mix(green,vec3(.98,.24,.21),max(.88*lines,1.-smoothstep(.016,.036,abs(y+.021+.013*cos(7.*x)))));'
    ],
    mudgoby:[
      'float y=objectCoord.y;',
      'float bars=smoothstep(.15,.74,cos(55.*x+sin(25.*y)))*(1.-smoothstep(.013,.053,abs(y)));',
      'diffuseColor.rgb=mix(vec3(.83,.68,.41),vec3(.16,.098,.047),max(bars,smoothstep(-.05,.12,y)*.84));'
    ],
    clown:[
      'float f=objectCoord.y/.225;',
      'float d=min(abs(x-.225+.024*f),min(abs(x+.047+.052*cos(f*2.)),abs(x+.334-.016*f)*1.46));',
      'vec3 base=mix(vec3(.912,.952,.981),vec3(.007,.016,.043),smoothstep(.044-aa,.044+aa,d));',
      'diffuseColor.rgb=mix(base,vec3(1.,.129,.019),smoothstep(.062-aa,.062+aa,d));'
    ],
    angel:[
      'float f=objectCoord.y/.346;',
      'float d=min(abs(x-.329+.056*f),min(abs(x-.069+.048*f),abs(x+.213-.057*f)));',
      'vec3 base=mix(vec3(.94,.93,.72),vec3(1.,.61,.006),smoothstep(.61,.89,f));',
      'diffuseColor.rgb=mix(vec3(.009,.018,.047),base,smoothstep(.055-aa,.055+aa,d));'
    ],
    tang:[
      'float d=objectCoord.y-.078+.044*sin(8.*x);',
      'float oval=length(vec2(x+.068,(objectCoord.y-.081)*2.33));',
      'float mark=max(smoothstep(.069-aa,.069+aa,d),(1.-smoothstep(.24,.315,x))*(1.-smoothstep(.015,.046,abs(objectCoord.y-.16*x-.052))));',
      'mark=max(mark,smoothstep(.167,.276,-x)*smoothstep(-.087,.041,objectCoord.y));',
      'mark*=smoothstep(.097,.124,oval);',
      'diffuseColor.rgb=mix(vec3(.016,.112,.794),vec3(.003,.011,.04),mark);',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.693,.006),smoothstep(.262,.304,-x-abs(objectCoord.y)*.89));'
    ],
    penguin:[
      'float a=abs(x);float y=objectCoord.y;',
      'float d=objectCoord.z+.062-.29*a;',
      'float belly= smoothstep(.019,.043,d)*(1.-smoothstep(.502,.528,y-.22*a));',
      'float band=1.-smoothstep(.016,.021,abs(y-.445-.52*a));',
      'float eyePatch=(1.-smoothstep(.016,.023,abs(y-.607-.59*a)))*smoothstep(.016,.044,objectCoord.z)*(1.-smoothstep(.686,.704,y));',
      'diffuseColor.rgb=mix(vec3(.012,.023,.039),vec3(.932,.985,.945),max(eyePatch,belly*(1.-band)));'
    ]
  };
  motions.moon=motions.jelly;

  motions.cow=motions.ray;
  motions.motoro=motions.blackray='p.y+=.125*smoothstep(.253,.864,abs(p.z))*sin(t*3.54+id+p.x*6.);p.z+=.15*smoothstep(.82,1.99,-p.x)*sin(t*2.8+id+p.x*3.);';
  motions.lion=motions.seal='float k=smoothstep(.05,1.,-p.x);p.y+=k*.117*sin(t*3.27+id+p.x*4.);p.z+=k*.169*sin(t*3.46+id+p.x*3.);if(bone==3.){float w=max(.0,abs(p.z)-.21);p.y+=w*.732*sin(t*3.62+id);p.x+=w*.531*cos(t*3.62+id);}';
  motions.resting='float k=smoothstep(.46,1.,p.y);float a=.25*k*cos(t*1.23);p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;p.y+=k*.03*sin(t*1.59);';
  motions.eel='p.z+=.094*(1.-smoothstep(.23,.56,p.x))*sin(3.12*t+id+10.1*p.x);p.y+=.014*sin(11.8*t+12.3*p.x)*max(0.,-.21*p.y);';
  motions.moray=motions.lungfish=motions.eel;
  motions.bamboo=motions.arapaima=motions.catfish=motions.sturgeon=motions.arowana=motions.wrasse='float k=smoothstep(.28,.89,.36-p.x);p.z+=.091*k*sin(t*3.1+id+5.21*p.x);if(bone==1.)p.y+=.021*cos(t*3.97+id);';
  motions.puffer='p.z+=.056*sin(t*6.2+id+3.*p.x)*smoothstep(.014,.53,-p.x);if(bone==1.){p.y+=sin(t*13.+id)*.037;p.z+=sign(p.z)*cos(t*13.+id)*.031;}';
  const dots=(freq,dist,color,alpha=1,coord='xy')=>[
    'vec2 cell=objectCoord.'+coord+'*'+freq.toFixed(2)+';cell.x+=.43*sin(cell.y*.77)+.15*sin(cell.y*2.14);cell.y+=.12*sin(cell.x*1.31);',
    'float h=dot(floor(cell),vec2(97.32,17.41));vec2 jitter=fract(729.42*sin(vec2(h+8.1,h)))-.5;',
    'float speck=length(fract(cell)-.5-jitter*.38)*(1.09+jitter.x*.56);float fade=min(.145,max(.012,length(fwidth(cell))*.454));',
    'diffuseColor.rgb=mix(diffuseColor.rgb,'+color+','+alpha.toFixed(2)+'*(1.-smoothstep('+dist+'-fade,'+dist+'+fade,speck)));'
  ];
  const scales=col=>[
    'vec2 uv=objectCoord.xy*vec2(31.,43.);uv.x+=.5*mod(floor(uv.y),2.);',
    'float v=fract(uv.y)-.5;float d=abs(fract(uv.x+1.25*v*v+.025*sin(uv.x*.56+uv.y*2.))-.5);float blur=min(.33,.81*length(fwidth(objectCoord.xy))*24.);',
    'float mark=.89*(1.-smoothstep(.036,.187+blur,d))*(1.-1.94*blur);',
    'diffuseColor.rgb=mix(diffuseColor.rgb,'+col+',mark*(1.-smoothstep(.231,.321,x)));'
  ];
  Object.assign(patterns,{
    bamboo:[
      'float stripe=smoothstep(.08,.48,sin(44.*x+.377*sin(objectCoord.y*31.)));',
      'vec3 base=mix(vec3(.114,.069,.038),vec3(.712,.57,.321),stripe);',
      'diffuseColor.rgb=mix(diffuseColor.rgb,base,smoothstep(-.047,-.009,objectCoord.y));',
      ...dots(27,.141,'vec3(.995,.962,.915)',.97)
    ],
    puffer:dots(12,.211,'vec3(.079,.048,.014)',.87),
    seal:dots(12.1,.237,'vec3(.054,.082,.112)',.628),
    shark:dots(6.8,.091,'vec3(.061,.054,.042)',.513),
    ray:dots(5.8,.137,'vec3(.913,.938,.965)',.886,'xz'),
    turtle:dots(9.1,.31,'vec3(.072,.086,.031)',.873,'xz'),
    motoro:[
      'vec2 uv=objectCoord.xz*4.98;uv.x+=.5*mod(floor(uv.y),2.);',
      'float r=length(fract(uv)-.5);vec3 c=mix(vec3(1.,.482,.097),vec3(.014,.009,.012),smoothstep(.161,.219,r));',
      'diffuseColor.rgb=mix(c,diffuseColor.rgb,smoothstep(.281,.327,r));'
    ],
    wrasse:[
      'float wave=sin(objectCoord.y*194.+5.*sin(26.*x+sin(objectCoord.y*26.)));',
      'float ribs=sin(x*135.+sin(objectCoord.y*89.)+.5*sin(x*68.));',
      'vec3 stripe=mix(vec3(.218,.94,.531),vec3(.018,.104,.176),smoothstep(.18,.24,x));',
      'diffuseColor.rgb=mix(diffuseColor.rgb,stripe,.67*smoothstep(.57,.9,mix(ribs,wave,smoothstep(.14,.261,x))));'
    ],
    tetra:[
      'float y=objectCoord.y-.021+.016*sin(x*7.);',
      'diffuseColor.rgb=mix(vec3(.934,.024,.009),vec3(.018,.347,.511),smoothstep(-.044,-.038,y));',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.015,.921,1.),1.-smoothstep(.018,.046,abs(y)));'
    ],
    discus:[
      'float band=sin(57.*x+.42*sin(12.*objectCoord.y));',
      'diffuseColor.rgb*=.72+.28*band;',
      'float ripple=sin(61.*objectCoord.y+3.*sin(19.*x+sin(36.*objectCoord.y)));',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.887,.862),.682*smoothstep(.51,.913,ripple));'
    ],
    cichlid:[
      'float stripes=smoothstep(.14,.58,sin(48.*x+.32*cos(15.*objectCoord.y)));',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.041,.213),stripes*.92);'
    ],
    catfish:[
      'float band=1.-smoothstep(.023,.037,abs(objectCoord.y+.016+.012*sin(12.*x)));',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.72,.53),band);'
    ],
    trout:[
      'float mark=length(vec2(fract(9.3*x)-.5,objectCoord.y*3.11));',
      'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.059,.079,.111),.743*(1.-smoothstep(.19,.28,mark)));'
    ],
    arapaima:scales('mix(vec3(.186,.243,.132),vec3(.851,.064,.018),smoothstep(.01,.258,-x))'),
    arowana:scales('vec3(.226,.347,.299)'),
    carp:scales('vec3(.162,.127,.047)'),
    piranha:dots(15,.106,'vec3(.013,.017,.015)',.771)
  });
  motions.zebra='float k=smoothstep(.04,1.95,.4-p.x);p.z+=.348*sin(t*2.39+3.71*p.x)*k;if(bone==7.)p.y+=.042*sin(t*1.39)*abs(p.z);';
  motions.bowmouth='float k=smoothstep(.04,1.61,.32-p.x);p.z+=.247*sin(t*2.92+3.14*p.x)*k;if(bone==7.)p.y+=.09*sin(t*1.75-1.4*abs(p.z))*abs(p.z);';
  motions.pacu=motions.wrasse;
  patterns.pacu=scales('vec3(.119,.132,.145)');
  patterns.zebra=['vec3 old=diffuseColor.rgb;',...dots(11.73,.193,'vec3(.049,.028,.013)',.961), 'diffuseColor.rgb=mix(old,diffuseColor.rgb,smoothstep(-.1,-.01,objectCoord.y)+0.);'];
  patterns.bowmouth=['vec3 old=diffuseColor.rgb;',...dots(8.66,.148,'vec3(.924,.944,.911)',.854), 'diffuseColor.rgb=mix(old,diffuseColor.rgb,smoothstep(-.026,.044,objectCoord.y));'];
  // Pattern helpers. Each returns GLSL lines in its own block so helpers can repeat.
  const v3=h=>{const c=new C(h);return 'vec3('+c.r.toFixed(3)+','+c.g.toFixed(3)+','+c.b.toFixed(3)+')';};
  const mixIn=(col,alpha,mask)=>'diffuseColor.rgb=mix(diffuseColor.rgb,'+v3(col)+','+alpha.toFixed(2)+'*('+mask+'));';
  const block=lines=>['{',...lines,'}'];
  const bars=(xs,w,col,alpha=1,tilt=0)=>block([
    'float d=1e3;',...xs.map(x0=>'d=min(d,abs(x-('+x0.toFixed(3)+')+'+tilt.toFixed(3)+'*objectCoord.y));'),
    mixIn(col,alpha,'1.-smoothstep('+w.toFixed(3)+'-aa,'+w.toFixed(3)+'+aa,d)')]);
  const stripe=(y0,w,col,alpha=1,grow=0)=>block([
    'float w='+w.toFixed(3)+'+'+grow.toFixed(3)+'*max(0.,.3-x);float d=abs(objectCoord.y-('+y0.toFixed(3)+'));',
    mixIn(col,alpha,'1.-smoothstep(w-aa,w+aa,d)')]);
  const tint=(mask,col,alpha=1)=>block([mixIn(col,alpha,mask)]);
  const stripes=(freq,col,alpha=1,slope=0)=>block([mixIn(col,alpha,'smoothstep(.35,.75,sin('+freq.toFixed(1)+'*(objectCoord.y+'+slope.toFixed(2)+'*x)))')]);
  const vbars=(freq,col,alpha=1)=>block([mixIn(col,alpha,'smoothstep(.2,.65,sin('+freq.toFixed(1)+'*x+.4*sin(objectCoord.y*30.)))')]);
  const spots=(...a)=>block(dots(...a));
  const white=0xf4f6f2,ink=0x15171a;
  Object.assign(patterns,{
    percula:patterns.clown,
    clark:[...bars([.225,-.06],.045,white),...tint('1.-smoothstep(-.37,-.32,x)',0xf6b630,.9)],
    tomato:bars([.26],.04,white),
    cleaner:[...tint('1.-smoothstep(-.06,-.01,objectCoord.y)',0xe8eef5,.85),...stripe(0,.008,ink,1,.06)],
    remora:[...stripe(0,.03,0xd8dde0,.75),...stripe(0,.014,ink)],
    grunt:[...stripe(.055,.01,0x3a2f1e,.6),...stripe(.0,.01,0x3a2f1e,.6),...stripe(-.05,.01,0x3a2f1e,.6)],
    gtrevally:vbars(42,0x3a3320,.28),
    yellowtail:stripe(.01,.014,0xf2c53a,.9),
    goby:[...tint('1.-smoothstep(-.2,.05,x)',0x6a2fb0,.85),...tint('smoothstep(.22,.36,x)',0xf0d040,.6)],
    sawtail:tint('(1.-smoothstep(.18,.3,length(vec2(fract(x*28.)-.5,objectCoord.y*10.))))*step(-.37,x)*step(x,-.24)',ink,.9),
    foxface:[...tint('smoothstep(.24,.3,x)',white,.95),...tint('(1.-smoothstep(.022-aa,.022+aa,abs(x-.37+.45*objectCoord.y)))*step(.22,x)',ink),
      ...tint('smoothstep(.2,.26,x)*(1.-smoothstep(-.14,-.06,objectCoord.y))',ink,.9)],
    spinefoot:[...stripes(80,0x3c7fd0,.55,.35),...bars([.33],.022,0x3a3a3a,.8,.3)],
    cardinal:stripes(70,0xe0782a,.75),
    purpletang:[...spots(46,.12,v3(0x17122a),.7),...tint('1.-smoothstep(-.4,-.33,x)',0xffd21a)],
    emperor:[...stripes(58,0xffcf2a,.9,1.1),...tint('smoothstep(.24,.3,x)',0x9ab6c8,.9),...bars([.33],.03,ink,1,-.2)],
    pyramid:[...tint('smoothstep(.0,.06,objectCoord.y+.35*x-.05)',0xffd52a,.95),...tint('smoothstep(.26,.32,x)',0x3a2a1c,.9)],
    blueface:[...tint('smoothstep(.22,.3,x)',0xe6c63a,.95),...spots(30,.13,v3(0x0e2050),.55)],
    sunburst:[...tint('smoothstep(-.1,.2,objectCoord.y)',0xf3c23a,.55),...bars([.33],.03,ink,1,-.15)],
    batfish:bars([.32,.08],.05,0x2a2b2c,.9,.08),
    scalare:bars([.29,.06,-.17],.025,0x1c1c1c,.85,.15),
    grouper:spots(9,.27,v3(0x2b2a20),.55),
    mandarin:spots(14,.2,v3(0x2a1c0c),.6),
    snakehead:[...spots(8,.3,v3(0x161812),.7)],
    lungfish:spots(14,.2,v3(0x1d150e),.6),
    metynnis:spots(26,.14,v3(0x3f6a3a),.65),
    pleco:spots(30,.17,v3(0xd8c9a0),.55),
    mirrorcarp:scales('vec3(.21,.15,.06)'),
    sweetfish:tint('1.-smoothstep(.022,.034,length(vec2(x-.22,(objectCoord.y-.012)*1.4)))',0xf2cf3a),
    algae:stripe(0,.012,0x2b2318,.8),
    xray:stripe(-.01,.01,0x2b2a22,.6),
    pangasius:stripe(.01,.008,0x2a3138,.45),
    frontosa:bars([.38,.23,.08,-.08,-.22,-.35],.04,0x17244a,.92),
    rummynose:[...tint('smoothstep(.3,.38,x)',0xd8221a,.9),...bars([-.36],.018,ink,1)],
    polypterus:vbars(26,0x2b2a1e,.35),
    tilapia:vbars(30,0x2f3532,.25),
    shovelnose:vbars(46,0x1d1a14,.65),
    featherback:tint('(1.-smoothstep(.12,.2,length(vec2(fract(x*13.)-.5,(objectCoord.y+.018)*11.))))*step(x,.05)*step(objectCoord.y,.01)',ink,.95),
    loach:bars([.3,.04,-.24],.05,ink,1,.12),
    leopoldi:dots(9,.12,'vec3(.94,.94,.9)',.92,'xz'),
    whipray:tint('1.-smoothstep(.06,.2,abs(sin(objectCoord.x*14.+sin(objectCoord.z*11.)))*abs(sin(objectCoord.z*14.+sin(objectCoord.x*10.))))',0x3a2c1c,.7),
    catshark:[...vbars(30,0x4a3420,.45),...spots(18,.1,v3(0xe8dcc0),.7)],
    seahorse:tint('smoothstep(.55,.95,sin(objectCoord.y*110.))',0x7a4a1a,.35),
    lionfish:['float s=smoothstep(-.25,.25,sin(x*72.+objectCoord.y*14.));diffuseColor.rgb=mix('+v3(0xf2e4d2)+','+v3(0x8a2a1a)+',s);'],
    stonefish:spots(16,.25,v3(0x3a2e22),.5),
    star:dots(40,.15,v3(0xf2a46a),.8,'xz'),
    seahare:spots(20,.18,v3(0xb8a888),.55),
    whitetip:[],blacktip:[],nurse:[],golden:[],fanray:dots(8,.14,v3(0xf9cc54),.88,'xz'),redray:[]
  });
  motions.still='p.y+=.004*sin(t*.6+id);';
  motions.brittle='float r=length(p.xz);if(bone==1.){float a=.2*sin(t*1.3+id+r*7.)*smoothstep(.06,.5,r);p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;}';
  motions.seahare='p.y+=.012*sin(t*1.4+id+p.x*12.)*step(.07,p.y);p.z+=.01*sin(t*.9+id+p.x*8.);';
  motions.seahorse='p.x+=.025*sin(t*1.1+id)*(.45-p.y);if(bone==1.)p.z+=.02*sin(t*9.+id);';
  motions.lionfish='float k=smoothstep(.0,.4,-p.x);p.z+=.04*k*sin(t*2.+id+4.*p.x);if(bone==1.)p.y+=.03*sin(t*1.5+id)*abs(p.z);';
  for(const k of ['star','cucumber','squirt','penshell','stonefish'])motions[k]=motions.still;
  const makers={pacu,zebra,bowmouth,beluga,shark,turtle,penguin,ray,jelly,moon,wrasse,puffer,bamboo,
    seahorse,lionfish,stonefish,star,brittle,cucumber,squirt,penshell,seahare,
    seal:()=>pinniped(true),lion:()=>pinniped(),resting:()=>pinniped(false,true),
    cow:()=>ray(true),motoro:()=>bottomRay('motoro'),blackray:()=>bottomRay('blackray'),
    whitetip:()=>shark('whitetip'),blacktip:()=>shark('blacktip'),nurse:()=>shark('nurse'),
    fanray:()=>bottomRay('fanray'),whipray:()=>bottomRay('whipray'),leopoldi:()=>bottomRay('leopoldi'),redray:()=>bottomRay('redray'),
    green:()=>turtle(true),catshark:bamboo,golden:()=>puffer(true)};
  // Variants borrow the motion, markings region and fallback pattern of their base model.
  const alias={whitetip:'shark',blacktip:'shark',nurse:'shark',fanray:'motoro',whipray:'motoro',leopoldi:'motoro',redray:'motoro',
    green:'turtle',catshark:'bamboo',golden:'puffer'};
  function fancyCarp(kind){
    const b=sculpture(kind),koi=kind==='koi',cap=kind==='oranda',pearl=kind==='pearl'
    const long=koi||kind==='comet',double=!long&&kind!=='goldfish'
    const h=({ryukin:.254,pearl:.239,oranda:.203,comet:.118,koi:.124,goldfish:.163})[kind]
    const w=pearl?.207:long?.083:.123,back=kind==='ryukin'?.086:0
    const red=0xfd4912,cream=0xfff5db,fin=koi||cap?cream:0xff9c51
    b.loft([[.46,0,.01,.01],[.403,.007,h*.4,w*.56],[.31,0,h*.69,w*.8],
      [.177,back,h,w],[.04,back*.6,h,w],[-.113,.012,h*.67,w*.72],[-.235,.024,.048,.033],[-.29,.023,.044,.021]],
      (u,v,[x,y,z])=>{
        const spot=sin(x*21+sin(y*32)+z*9)
        const color=cap?cream:koi?(spot>.24?red:spot<-.8&&x<.25?navy:cream):pearl?0xffad54:back&&spot<-.29?cream:red
        return blend(color,cream,.54*max(0,-cos(tau*v)))
      },42,24)
    b.eye(.332,h*.16,w*.758,.037)
    b.thread([[.46,.002,0],[.452,-.01,.018],[.431,-.015,.032]],.005,0x953415)
    if(cap)for(let i=0;i<4;i++)for(let j=-2;j<=2;j++)
      b.ball(0xeb3213,.214+i*.052,.199-i*.015-.014*j*j,.044*j,.065,.061,.05)
    if(pearl)for(let i=0;i<10;i++)for(let j=0;j<14;j++){
      const a=tau*(j+.5*(i%2))/14,r=Math.sqrt(1-((i-4.5)/6.6)**2)
      b.ball(cream,.061+(i-4.5)*.044,r*h*cos(a),r*w*sin(a),.022,.022,.022,7,5)
    }
    b.patch([[.18,h+back-.02,0],[.06,h+back*.55,0],[-.16,h*.4,0]],
      [[.18,h+back-.02,0],[.055,h*1.58+back,0],[-.21,h*.48,0]],fin,16,7,1)
    for(const d of [-1,1]){
      b.patch([[.229,-.016,d*w*.82],[.158,-.055,d*w*.8]],
        [[.114,-.089,d*w*1.54],[koi?-.228:-.073,-h*.9,d*w*1.77]],fin,10,6,1)
      if(koi)b.thread([[.433,-.012,d*.03],[.412,-.033,d*.058],[.38,-.069,d*.059]],.004,cream)
      for(const s of double?[-1,1]:[0]){
        const z=s*.128,t=long?.74:double?.622:.53
        b.patch([[-.25,.015,s*.01],[-.26,.025+d*.026,s*.012],[-.25,.025+d*.038,s*.013]],
          [[long?-.44:-.49,.022,z],[-t+.067,d*.139,z*1.21],[-t,d*(double?.243:.198),z*.79]],fin,14,9,1,.028*d)
      }
    }
    return b.done()
  }
  function model(kind) {
    if(models.has(kind))return models.get(kind);
    const detailed=['rainbow','skygazer','cariba','frontosa','cherry','platy','lungfish','knifefish','pangasius','moray','lookdown','banggai','pajama','cleaner','clown','tang','angel','yellow','parrot','discus','piranha','cichlid'].includes(kind)
      ?specimen(T,sculpture(kind),kind,mobile):null;
    const fancy=['goldfish','ryukin','pearl','oranda','comet','koi'].includes(kind)
    const g=fancy?fancyCarp(kind):detailed?detailed.geometry:makers[kind]?makers[kind]():riverFish[kind]?riverBody(kind):fish(kind);
    const base=alias[kind]||kind,pattern=patterns[kind]||patterns[base];
    const isJelly=(kind==='jelly'||kind==='moon');
    const motion=motions[kind]||motions[base]||motions[reef[kind]?.like]||motions[riverLike[kind]]||motions.reef;
    const hasCover=Boolean(fancy||reef[kind]||riverFish[kind]||detailed)
    const fineScales=hasCover&&!['arapaima','carp','mirrorcarp','arowana','lungfish','moray','ribbon','glasscat','polypterus','pangasius','catfish','shovelnose','eel'].includes(kind)
    const skin=finishSkin(kind,base,fineScales?(detailed?.scaleCount||36):0)
    const mat=new T.MeshPhongMaterial({
      vertexColors:true,side:T.DoubleSide,shininess:kind==='penguin'?14:32,
      specular:isJelly?0x9ce8ff:kind==='beluga'?0x668294:0x345369,
      transparent:isJelly||hasCover||kind==='lionfish'||kind==='seahorse',depthWrite:!isJelly
    });
    if(kind==='glasscat')mat.depthWrite=false
    mat.forceSinglePass=true;
    mat.customProgramCacheKey=()=> 'jamsilSwim-'+kind;
    mat.onBeforeCompile=s=>{
      s.uniforms.marineTime=clock;
      s.vertexShader='uniform float marineTime;attribute float bone; attribute vec4 anatomy;attribute float beat; varying vec4 detail; varying vec3 objectCoord;varying vec3 tankCoord;varying float region;\n'+s.vertexShader.replace('#include <begin_vertex>',[
        'vec3 p=position;float t=marineTime+beat;float id=float(gl_InstanceID)*2.399963;',
        motion,
        'detail=anatomy;',breathing(kind,base,hasCover),
        'vec3 transformed=p;objectCoord=position;tankCoord=(instanceMatrix*vec4(p,1.)).xyz;region=bone;'
      ].join('\n'));
      s.fragmentShader=poolLight+'varying vec4 detail;uniform float marineTime;varying vec3 objectCoord;varying vec3 tankCoord;varying float region;\n'+s.fragmentShader.replace('#include <opaque_fragment>',(isJelly?[
        'float edge=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),1.31);',
        'float ribs=pow(.5+.5*cos(16.*atan(objectCoord.x,objectCoord.z+.00002)),7.);',
        'float lobe=step(6.49,region);',
        'float fade=1.-smoothstep(.81,1.54,-objectCoord.y);',
        'diffuseColor.a=fade*mix(.195+edge*.49+ribs*.073,.46+.33*edge,lobe);',
        'outgoingLight=diffuseColor.rgb*(.94+1.63*edge+.39*ribs+.51*lobe)+.28*outgoingLight;'
      ]:[
        'vec3 loc=tankCoord;float mt=marineTime;',
        'float caustic=sunlight(loc,mt);',
        'float contour=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);',
        'outgoingLight+=diffuseColor.rgb*(.073+.37*caustic)+vec3(.035,.138,.196)*contour;',skin
      ]).join('\n')+'\n#include <opaque_fragment>');
      if(detailed?.texture){
        s.uniforms.skinMap={value:detailed.texture}
        s.fragmentShader='uniform sampler2D skinMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          if(region>8.8){
            vec2 st=vec2(.5-objectCoord.x,.5+.46*objectCoord.y/${detailed.height});
            diffuseColor.rgb*=texture2D(skinMap,clamp(st,.001,.999)).rgb;
          }`)
      }else if(pattern?.length){
        const regionTest=kind==='zebra'||kind==='bowmouth'?'region>6.8':base==='turtle'?'abs(region-3.)<.1':kind==='ray'||base==='motoro'?'abs(region-2.)<.1':'region>8.8';
        const block=['if('+regionTest+'){','float x=objectCoord.x;float aa=min(.018,max(.002,length(fwidth(objectCoord.xy))*.61));',
            ...pattern.map(l=>kind==='zebra'||kind==='bowmouth'?l.replace('objectCoord.xy*','vec2(objectCoord.x,objectCoord.y+abs(objectCoord.z)) *'):l),'}'].join('\n');
        s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+block);
      }
    };
    const asset={g,mat};models.set(kind,asset);return asset;
  }
  const color=new C(),rig=new T.Object3D(),direction=new V(),point=new V(),ahead=new V();
  function add(room,kind,count,move,hero=false,base=count) {
    const {g,mat}=model(kind);
    // Each batch shares the vertex buffers but carries its own per-fish beat:
    // extra seconds of tail motion gained while that fish swims hard.
    const shape=new T.BufferGeometry();
    shape.setIndex(g.index);
    for(const name in g.attributes)shape.setAttribute(name,g.attributes[name]);
    for(const group of g.groups)shape.addGroup(group.start,group.count,group.materialIndex);
    const beat=new T.InstancedBufferAttribute(new Float32Array(count),1);
    beat.setUsage(T.DynamicDrawUsage);
    shape.setAttribute('beat',beat);
    const mesh=new T.InstancedMesh(shape,mat,count);
    mesh.name=kind;
    mesh.userData.shape=g;
    mesh.userData.species=speciesNames[kind];
    mesh.boundingSphere=new T.Sphere(new V(0,2,0),25);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    mesh.renderOrder=(kind==='jelly'||kind==='moon')?3:-1;
    const tint=[0xffacdd,0x74e8ff,0xff96a8,0xbd97ff,0x42d5ff,0xa6bcff];
    for(let i=0;i<count;i++) {
      if((kind==='jelly'||kind==='moon'))color.set(tint[i%tint.length]);
      else color.setRGB(range(.92,1.09),range(.92,1.09),range(.92,1.09));
      mesh.setColorAt(i,color);
    }
    mesh.count=0;
    tank[room].root.add(mesh);
    g.computeBoundingBox()
    const dims=g.boundingBox.getSize(new V())
    shape.boundingBox=g.boundingBox
    const batch={count,hero,mesh,move,dims,base,beat}
    tank[room].batches.push(batch)
    return batch
  }
  function swim(path,t,scale,roll=0,maxPitch=.68){
    path(point,t);
    path(ahead,t+.067);
    direction.subVectors(ahead,point).normalize();
    rig.position.copy(point);
    rig.rotation.set(roll,atan2(-direction.z,direction.x),max(-maxPitch,min(maxPitch,atan2(direction.y,hypot(direction.x,direction.z)))),'YZX');
    rig.scale.setScalar(scale);
  }
  // Independent looping paths are parameterized by time and shared within a shoal.
  // Smaller deviations and phase offsets keep the fish schooling as they turn.
  // A bait ball: every `period` seconds the shoal draws into a milling sphere
  // around `at` for about half a minute, then streams back out along its course.
  const ease=(a,b,x)=>{const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
  const balled=({period,shift},t)=>{const c=((t+shift)%period+period)%period;return ease(0,10,c)*(1-ease(34,46,c))};
  const ballPoint=new V();
  function shoal(room,kind,count,size,center,spread,speed,phase,scatter,ball=null) {
    const base=count
    count=capacity(kind,base)
    const [cx,cy,cz]=center,[rx,ry,rz]=spread;
    const offsets=Array.from({length:count},()=>[range(-1,1),range(-1,1),range(-1,1),range(.72,1.17),range(0,tau)]);
    if(count>=22)layers(offsets,phase)
    else{
      // Separate neighbouring fish while preserving the same turning wave.
      const separation=kind==='jack'?.52:.63;
      for(let k=0;k<7;k++)for(let i=0;i<count;i++)for(let j=0;j<i;j++){
        const p=offsets[i],q=offsets[j],distance=hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
        if(distance>=separation||distance<.0001)continue;
        for(let axis=0;axis<3;axis++){
          const d=(p[axis]-q[axis])*(separation-distance)*.55/distance;
          p[axis]=max(-1,min(1,p[axis]+d));q[axis]=max(-1,min(1,q[axis]-d));
        }
      }
    }
    const params={i:0};
    function path(p,t) {
      const i=params.i,[a,b,d,,seed]=offsets[i],u=speed*t+phase+scatter*a+.052*sin(.59*t+seed);
      if(room===14&&kind!=='sprat'){
        // A low-discrepancy phase keeps both sides populated at every density.
        const angle=speed*t+phase+i*2.399963+.038*sin(.73*t+seed)
        p.set(cx+rx*sin(angle),cy+ry*(.59*cos(angle)+.29*b+.1*sin(seed+t*.76)),
          cz+rz*(.71*cos(angle)+.24*d))
        return
      }
      // Turn in a rolling wave, with the trailing group slightly deeper.
      p.set(cx+rx*sin(u)+a*rx*.06,cy+ry*(.57*b+.34*sin(u*2+phase)+.092*sin(t*.83+seed)),
        cz+rz*(.55*cos(u)+.355*d+.086*sin(seed+t*.71)));
      const w=ball?balled(ball,t):0;
      if(w>0){
        // Shells of fish circle one axis together; inner shells turn faster.
        const [bx,by,bz]=ball.at,R=ball.r,shell=.42+.58*sqrt(abs(d)),lat=.88*b;
        const ring=R*shell*sqrt(1-lat*lat),angle=(.62+.22*a)/shell*t+seed+i*.61;
        ballPoint.set(bx+.25*sin(t*.07)+ring*cos(angle),by+R*shell*lat*.9+.06*sin(t*1.3+seed),bz+ring*sin(angle));
        p.lerp(ballPoint,w);
      }
    }
    add(room,kind,count,(t,i)=>{
      params.i=i;
      swim(path,t,size*offsets[i][3],.084*sin(t*.98+i),.27);
    },false,base).school=spread;
  }
  // Clownfish keep to an anemone in pairs, the larger female leading. They
  // hover over the tentacles and now and then sink down into them.
  function host(room,kind,count,size,fallback) {
    const habits=Array.from({length:count},(_,i)=>[range(0,tau),range(.8,1.2),range(.75,1.2),i%2?.86:1.1]);
    let sites=null,site=null,habit=null;
    function path(p,t) {
      const [ph,pace,reach]=habit,s=site,nest=pow(max(0,sin(.11*t+ph*1.7)),6);
      const a=pace*.95*t+ph,wobble=.06*s.r*sin(2.7*t+ph);
      p.set(s.x+s.r*reach*(.6-.42*nest)*sin(a)+wobble,
        s.y+s.h+s.r*((.42+.16*sin(.8*pace*t+ph))*(1-nest)-.3*nest),
        s.z+s.r*reach*(.5-.34*nest)*cos(a)+.6*wobble);
    }
    add(room,kind,count,(t,i)=>{
      if(!sites){
        const found=anemones[room];
        // Prefer the anemones nearest the glass so the pairs are easy to find.
        sites=found?.length?[...found].sort((u,v)=>v.z-u.z):null;
      }
      const [x,y,z]=fallback;
      site=sites?sites[(i>>1)%sites.length]:{x,y,z,r:.5,h:0};
      habit=habits[i];
      swim(path,t,size*habit[3],.12*sin(t*1.4+i),.5);
    },false,count);
  }
  // A bottom feeder: `low` rises to 1 while it feeds, and progress `u` slows there.
  function graze(room,kind,scale,course,speed,phase) {
    const feeding=t=>pow(max(0,sin(.083*t+phase)),4);
    const path=(p,t)=>course(p,t,speed*t+.9*speed/.083*cos(.083*t+phase),feeding(t));
    add(room,kind,1,t=>{
      swim(path,t,scale,.04*sin(t*.61));
      rig.rotation.z-=.16*feeding(t);
    },true).cruise=true;
  }
  // The moray rests in its den with only its head out, breathing and watching.
  // Every minute or so it slides out halfway, looks around and backs in again.
  function lurk(room,kind,scale,hole) {
    const face=new V(...hole.face).normalize(),look=new V(),mouth=new V(hole.x,hole.y,hole.z);
    const yaw0=atan2(-face.z,face.x);
    const batch=add(room,kind,1,t=>{
      const length=batch.dims.x*scale,out=pow(max(0,sin(.052*t+.9)),8);
      const reach=length*(.26+.05*sin(t*.37)+.42*out);
      const yaw=yaw0+.16*sin(t*.41)+.32*out*sin(t*.23),pitch=.07*sin(t*.29)+.1*out*sin(t*.17);
      look.set(cos(yaw)*cos(pitch),sin(pitch),-sin(yaw)*cos(pitch));
      // Pivot on the mouth of the hole so the hidden body stays inside the rock.
      rig.position.copy(mouth).addScaledVector(look,reach-length*.5);
      rig.rotation.set(.05*sin(t*.53),yaw,pitch,'YZX');
      rig.scale.setScalar(scale);
    },true);
  }
  function solo(room,kind,scale,path) {
    add(room,kind,1,t=>swim(path,t,scale,kind==='turtle'||kind==='green'?.61*cos(t*.437):kind==='lion'?.39*cos(t*.615):.046*sin(t*.61)),true).cruise=true;
  }
  // Bottom dwellers keep their place on the floor: [x,y,z,yaw] per animal.
  function rest(room,kind,scale,places) {
    add(room,kind,places.length,(t,i)=>{
      const [x,y,z,a]=places[i];
      rig.position.set(x,y,z);rig.rotation.set(0,a,0);rig.scale.setScalar(scale);
    },true);
  }
  // A loose loop around a centre: [cx,cy,cz], radii [rx,ry,rz], speed and phase.
  const loop=([cx,cy,cz],[rx,ry,rz],s,f)=>(p,t)=>p.set(cx+rx*sin(s*t+f),cy+ry*sin(t*.31+f),cz+rz*cos(s*t+f));
  if(!fresh){
  // Tropical reef: smaller paired clownfish, larger tangs and a school of silver fry.
  lurk(1,'moray',1.32,den);
  shoal(1,'lookdown',8,.53,[.3,3.43,1.15],[4.72,.67,1.03],.14,.92,1.46);
  shoal(1,'banggai',13,.265,[-2.68,1.53,1.82],[1.52,.45,.61],.17,1.6,2.13);
  shoal(1,'pajama',11,.26,[2.56,1.32,1.94],[1.87,.41,.54],-.14,.4,2.6);
  host(1,'clown',10,.43,[-2.31,1.1,1.34]);
  shoal(1,'tang',8,.629,[-.21,2.66,.45],[4.78,1.11,1.16],-.184,2.53,2.17);
  shoal(1,'yellow',12,.482,[.35,3.26,-.58],[4.45,1.05,1.26],.196,2.91,3.01);
  shoal(1,'angel',8,.627,[.19,2.06,-1.18],[4.78,1.04,1.09],-.148,.084,2.92);
  shoal(1,'sardine',52,.236,[.1,3.68,-1.3],[5.33,.62,1.23],.265,-.2,.77);
  shoal(1,'damsel',14,.36,[-.3,1.25,.2],[4.6,.6,1.3],.21,1.3,2.2);
  shoal(1,'cleaner',3,.42,[.6,1.9,.9],[3.9,.5,.8],-.24,.6,2.6);
  shoal(1,'sawtail',6,.66,[.2,2.9,.1],[4.7,.8,1.2],.15,1.9,2.3);
  // Main window. Different depths allow sharks to cross in projection, not in space.
  solo(2,'shark',.848,(p,t)=>p.set(8.7*sin(.154*t-.32),3.33+.44*sin(t*.31),2.82+1.67*cos(t*.154-.32)));
  solo(2,'shark',.771,(p,t)=>p.set(-8.88*sin(.136*t-.97),5.56+.55*cos(.31*t),-2.19+1.89*cos(.136*t-.97)));
  solo(2,'ray',.811,(p,t)=>p.set(8.13*sin(.155*t+1.994),5.85+.36*sin(.38*t),2.63+1.06*cos(.155*t+1.994)));
  solo(2,'cow',.427,(p,t)=>p.set(8.84*cos(.117*t+1.58),1.74+.29*sin(.31*t),-.299+2.06*sin(.117*t+1.58)));
  solo(2,'blackray',.913,(p,t)=>p.set(-8.58*sin(t*.134-.421),.896+.285*cos(t*.33),1.063+2.8*cos(t*.134-.421)));
  shoal(2,'cow',6,.321,[.39,4.51,-2.181],[8.19,.956,2.672],.167,-.21,1.29);
  shoal(2,'jack',12,1.03,[.5,2.58,-3.44],[8.34,1.27,1.72],-.144,2.85,1.86);
  shoal(2,'sardine',104,.446,[-.3,4.55,-1.59],[9.43,1.82,2.26],.211,-.22,.61,{at:[-1.4,4.3,-.7],r:1.55,period:80,shift:52});
  shoal(2,'sardine',61,.312,[1.08,6.38,.84],[9,1.02,2.65],-.18,2.11,.8);
  shoal(2,'sardine',43,.254,[.18,1.82,2.18],[8.15,.47,1.34],.184,2.72,.87)
  // Overhead tunnel: all large animals cross above the acrylic shell.
  solo(3,'shark',.836,(p,t)=>p.set(5.66*sin(.218*t-.4),5.34+.37*cos(.31*t),-5.67+3.48*cos(t*.218-.4)));
  solo(3,'shark',.769,(p,t)=>p.set(5.76*cos(.21*t+1.67),5.83+.41*sin(.44*t),6.08+3.26*sin(.21*t+1.67)));
  solo(3,'ray',.797,(p,t)=>p.set(4.58*cos(.238*t+1.28),6.08+.49*sin(.47*t),-3.57-6.13*sin(.238*t+1.28)));
  solo(3,'ray',.804,(p,t)=>p.set(-4.19*cos(.26*t+1.86),5.93+.28*cos(.41*t),6.68-4.67*sin(.26*t+1.86)));
  solo(3,'cow',.436,(p,t)=>p.set(4.77*sin(.192*t+.07),4.83+.18*sin(.36*t),1.76+2.38*cos(t*.192+.07)));
  solo(3,'blackray',.801,(p,t)=>p.set(5.78*cos(.173*t+1.25),4.89+.22*cos(.48*t),-8.2+2.82*sin(t*.173+1.25)));
  for(const s of [-1,1]){
    shoal(3,'jack',12,.91,[s*6.04,2.74,0],[.87,1.04,11.63],.16,s*.56,2.7);
    shoal(3,'sardine',66,.395,[s*5.88,3.8,-1],[1.5,1.24,11.48],.258,s*1.88,.94);
    shoal(3,'sardine',42,.29,[0,6.59,s*7],[6.21,.62,4.84],-.23,s*.58,.93);
  }
  // Luminous jellies rise in pulses. Deep rows drift slightly more slowly.
  const floaters=Array.from({length:21},(_,i)=>({
    x:((i*4)%7-3)*1.31+range(-.17,.17),z:1.95-1.93*Math.floor(i/7)+range(-.38,.38),
    y:2.6+range(-.53,1.08),phase:range(0,tau),scale:i===0?1.36:range(.53,1.21)
  }));
  add(4,'jelly',floaters.length,(t,i)=>{
    const f=floaters[i],u=t*.31+f.phase;
    const pulse=sin(t*(2.16+.33*sin(i*2.399963))+i*2.399963-.7);
    rig.position.set(f.x+.45*sin(u*.75),f.y+.46*sin(u)+.058*pulse,f.z+.25*cos(u+.4));
    rig.rotation.set(.094*sin(u),u*.38,.15*cos(u));
    rig.scale.setScalar(f.scale);
  });
  add(4,'moon',10,(t,i)=>{
    const v=i*2.478+t*.24;
    rig.position.set(1.84*(i%5-2)+.48*cos(v),1.253+1.57*Math.floor(i/5)+.411*sin(v),i%2?.76:2.307);
    rig.rotation.set(.81+.49*sin(v),.33*sin(.5*v),.6*cos(v));
    rig.scale.setScalar(.63+.131*sin(3.67*i));
  });
  // A breathing loop: the melon rises gently at the far end of every second lap.
  solo(5,'beluga',1.069,(p,t)=>{
    const u=t*.196-.074;
    p.set(5.91*sin(u),3.08+.62*sin(t*.352)+2.11*pow(.5-.5*cos(u),7),.25+3.06*cos(u));
  });
  // Penguins stand on the 2.36 m shelf, waddle to its lip, pitch into the water
  // and porpoise back up. The dive path is anchored at the feet, not the head.
  const penguinRoute=new T.CatmullRomCurve3([
    [0,2.36,-1.38],[0,2.36,-1.12],[.012,2.49,-.86],[.14,2.18,-.43],[.46,1.36,.15],
    [1.21,.81,.99],[2.44,.78,1.43],[3.13,1.05,1.91],[2.71,1.36,2.32],[1.19,1.53,2.13],
    [-.59,1.48,1.45],[-1.86,1.11,.77],[-2.37,.85,.24],[-1.53,.82,.085],[-.53,1.47,-.29],
    [0,2.29,-.64],[0,2.52,-.95],[0,2.38,-1.25],[0,2.36,-1.38]
  ].map(p=>new V(...p)),false,'catmullrom',.42);
  const penguinHomes=[[-2.35,0], [2.48,1]];
  add(6,'penguin',2,(t,i)=>{
    const u=((t/(i?14.2:15.8)+i*.47+.053)%1);
    const dist=smooth((u-.082)/.844);
    const v=min(.99995,dist);
    penguinRoute.getPoint(v,point);
    penguinRoute.getTangent(v,direction);
    const sign=i===0?1:-1;
    const lean=smooth((v-.025)/.112)*(1-smooth((v-.764)/.129));
    rig.position.set(penguinHomes[i][0]+point.x*sign,point.y+.041,point.z);
    const pitch=atan2(hypot(direction.x,direction.z),direction.y);
    const yaw=atan2(direction.x*sign,direction.z);
    const yawBlend=sign<0&&yaw>2.7?yaw-tau:sign>0&&yaw< -2.7?yaw+tau:yaw;
    rig.rotation.set(pitch*lean,yawBlend*lean+.11*cos(t*2.56)*(1-lean),sin(t*3.55)*.126,'YXZ');
    rig.scale.setScalar(i?1.04:1.1);
  },true);
  const colony=[[-5.4,-1.63,.22],[-4.7,-2.19,.56],[-3.97,-2.01,-.43],[-.83,-1.79,1.09],[.06,-1.52,-.66],[.48,-2.51,-.22],[3.8,-1.67,.43],[4.43,-1.73,-.58],[5.39,-2.32,-.26]];
  add(6,'penguin',colony.length,(t,i)=>{
    const [x,z,a]=colony[i],u=t*6+i;
    const moving=i===2||i===5||i===8;
    rig.position.set(x+.064*sin(t+i),2.386+(moving?.024*abs(sin(u)):0),z+(moving?.44*cos(t*.57+i):.018*sin(t+i)));
    rig.rotation.set(.052+.082*sin(t*1.19+i*4),a+.31*cos(t*1.14+i),moving?.129*sin(u):.031*sin(u*.29),'YXZ');
    rig.scale.setScalar(i===2||i===4?.82:1.06+.058*sin(i*3.21));
  },true);
  add(6,'penguin',4,(t,i)=>{
    const u=t*(.352+i*.02)+i*1.54;
    const s=i%2===0?-1:1;
    rig.position.set(s*(4.62-i*.42)*sin(u),.64+i*.294+.25*sin(2*u+i),1.06+.99*cos(u));
    direction.set(s*(4.62-i*.42)*cos(u),.49*cos(2*u+i),-.99*sin(u));
    rig.rotation.set(atan2(hypot(direction.x,direction.z),direction.y),atan2(direction.x,direction.z),.313*sin(u*1.74),'YXZ');
    rig.scale.setScalar(.926+.067*i);
  },true);
    solo(2,'zebra',.984,(p,t)=>p.set(8.72*sin(t*.136+.31),1.81+.245*sin(t*.27),2.36+1.42*cos(t*.136+.31)));
    solo(2,'bowmouth',.971,(p,t)=>p.set(-8.52*sin(t*.148+.742),2.247+.23*cos(t*.26),.074+1.1*cos(t*.148+.742)));
    solo(3,'zebra',.937,(p,t)=>p.set(5.51*sin(t*.191+.318),4.88+.256*sin(t*.381),-3.24+2.48*cos(t*.191+.318)));
    solo(3,'bowmouth',.95,(p,t)=>p.set(-5.63*sin(t*.18-.785),5.421+.211*cos(t*.362),2.5+2.26*cos(t*.18-.785)));
    // Further ocean residents: reef sharks, bottom rays, a giant grouper and open-water jacks.
    solo(2,'whitetip',.72,loop([.4,2.9,.6],[8.3,.35,2.2],.16,2.2));
    solo(2,'blacktip',.7,loop([-.3,4.4,-.9],[8.5,.4,2],-.17,4.1));
    solo(2,'fanray',.6,loop([.2,.75,1.6],[7.9,.12,1.3],.12,.9));
    solo(2,'whipray',.82,loop([-.6,.62,-1.2],[8.2,.1,1.5],-.11,3.3));
    solo(2,'grouper',2.3,loop([.8,1.5,-.4],[6.8,.25,1.4],.09,1.2));
    shoal(2,'gtrevally',7,.62,[0,3.3,.4],[8.2,.9,2],.15,.7,2.1);
    shoal(2,'yellowtail',14,.48,[-.2,5,1.4],[8.6,.8,1.6],-.19,1.1,1.6);
    shoal(2,'pompano',6,.62,[.3,2.2,1.9],[7.6,.6,1.1],.17,3.4,2.4);
    shoal(2,'maomao',10,.42,[-.4,3.9,-2.6],[8,.7,1],-.2,2.4,2.2);
    shoal(2,'yfintang',6,.58,[.5,2.5,-2.2],[7.4,.7,1.1],.16,5.1,2.5);
    solo(2,'wrasse',1.7,loop([-.4,2.05,.9],[7.6,.3,1.5],.085,.6));
    solo(3,'whitetip',.7,loop([0,5.2,0],[5.4,.4,7.5],.2,.4));
    solo(3,'blacktip',.68,loop([0,5.9,0],[5.6,.35,7.2],-.21,2.6));
    solo(3,'fanray',.58,loop([0,4.7,-1],[4.9,.2,6.8],.15,4.4));
    solo(3,'grouper',2.1,loop([0,4.5,2],[5.3,.2,6],-.1,1.7));
    shoal(3,'gtrevally',6,.6,[0,6.3,0],[5.2,.5,7.4],.17,.3,2);
    shoal(3,'yellowtail',12,.46,[0,6.7,0],[4.8,.4,7.8],-.2,2.2,1.4);
  } else {
    shoal(7,'rainbow',11,.57,[-.21,3.04,1.3],[5.15,.55,1.28],-.184,.3,1.8);
    shoal(7,'skygazer',6,.68,[.1,3.9,.73],[5.16,.53,1.34],.18,.9,2.07);
    shoal(8,'cariba',6,.43,[-.13,1.51,-.34],[4.64,.66,1.47],.19,.83,1.65);
    shoal(8,'cherry',23,.16,[-2.46,1.84,2.13],[2.08,.54,.64],.28,1.45,1.39);
    shoal(8,'platy',14,.18,[2.47,2.29,2.05],[2.37,.55,.73],-.24,.73,1.61);
    solo(9,'knifefish',.92,loop([.5,1.26,1.13],[4.06,.24,1.38],-.147,2.71));
    shoal(7,'trout',16,.42,[.35,3.65,-.55],[5.35,.87,1.81],.178,.28,1.49);
    shoal(7,'carp',8,.757,[0,2.22,-.88],[5.27,.894,1.34],-.125,-.82,2.52);
    shoal(7,'discus',8,.416,[.43,2.39,1.44],[4.63,1.05,.93],.139,2.97,2.55);
    solo(7,'mandarin',.82,loop([-.8,1.3,1],[4.2,.2,1],.13,.6));
    solo(7,'mandarin',.74,loop([1.1,1.6,-.4],[3.9,.25,1.2],-.15,2.5));
    solo(7,'snakehead',1.05,loop([.2,1.05,.3],[4.6,.15,1.4],.11,4));
    shoal(7,'mirrorcarp',5,.78,[0,2.8,.2],[5,.7,1.3],-.12,1.4,2.4);
    shoal(7,'sweetfish',18,.36,[.3,4,.6],[5,.5,1.3],.2,.9,1.5);
    shoal(7,'algae',5,.34,[-.2,.55,1.6],[4.8,.15,.6],-.16,3.3,2.6);
    // Sturgeon cruise near the floor and now and then drop onto it to feed,
    // slowing down with the snout lowered to sweep the barbels over the gravel.
    graze(7,'sturgeon',1.78,(p,t,u,low)=>p.set(4.71*sin(u-.19),1.17-.74*low+.217*cos(.385*t)*(1-low),.15+1.66*cos(u-.19)),.147,.4);
    graze(7,'sturgeon',1.45,(p,t,u,low)=>p.set(-4.88*sin(u-.81),1.31-.92*low+.247*cos(.251*t)*(1-low),-.2-1.69*cos(u-.81)),.176,2.9);
    shoal(8,'piranha',23,.413,[.12,2.31,-1.28],[5.29,1.21,1.38],.17,-.216,1.14);
    shoal(8,'cichlid',11,.337,[.12,2.65,1.21],[5.37,1.31,1.17],-.157,.46,2.561);
    shoal(8,'tetra',24,.136,[-.68,1.28,1.17],[3.68,.38,.8],-.23,1.88,.85)
    shoal(8,'tetra',58,.158,[.52,3.72,-.91],[4.74,.652,1.86],.192,-.321,.89);
    shoal(8,'parrot',10,.355,[.27,1.89,.97],[5.21,.892,1.35],.157,1.87,2.81);
    solo(8,'eel',1.83,(p,t)=>p.set(4.66*sin(.193*t+.02),.91+.193*sin(t*.44),.11+1.74*cos(.193*t+.02)));
    shoal(8,'frontosa',5,.5,[-.3,1.5,-.2],[4.6,.5,1.2],-.12,.4,2.4);
    shoal(8,'scalare',6,.42,[.4,3.1,.5],[4.4,.6,1],.13,2.2,2.5);
    shoal(8,'rummynose',30,.16,[-.2,3.3,.9],[4.6,.4,.9],.22,1.2,.9);
    shoal(8,'glasscat',14,.22,[.6,2.6,-1.4],[4.2,.4,.6],-.18,3.1,1.2);
    shoal(8,'xray',18,.17,[-.4,2.2,1.5],[4.5,.4,.6],.2,4.3,1);
    solo(8,'leopoldi',.42,loop([.3,.42,.4],[4.5,.06,1.3],.12,1.1));
    solo(8,'lungfish',1.2,loop([-.6,.6,-.5],[4.3,.12,1.1],-.1,2.9));
    solo(8,'polypterus',.62,loop([.9,.5,1.2],[4,.1,.7],.14,.3));
    shoal(8,'tilapia',4,.52,[0,2.4,-.6],[4.8,.6,1.1],-.15,5.2,2.3);
    solo(8,'arowana',.92,loop([0,3.9,-.2],[4.8,.2,1.2],.13,3.7));
    solo(9,'arapaima',2.68,(p,t)=>p.set(4.81*sin(.149*t-.15),2.55+.27*sin(t*.415),.336+1.53*cos(.149*t-.15)));
    solo(9,'arapaima',2.02,(p,t)=>p.set(-4.57*sin(.151*t-.884),2.66+.44*cos(t*.331),-.71-1.46*cos(.151*t-.884)));
    solo(9,'catfish',1.24,(p,t)=>p.set(-4.61*sin(.196*t-.72),1.34+.187*cos(t*.348),.231+1.83*cos(.196*t-.72)));
    solo(9,'catfish',1.15,(p,t)=>p.set(4.86*sin(.159*t-.41),1.42+.312*sin(t*.33),-.311-1.78*cos(.159*t-.41)));
    shoal(9,'arowana',6,.86,[0,3.91,-.39],[5.1,.59,1.639],.124,-.743,2.4);
    solo(9,'motoro',.478,(p,t)=>p.set(4.86*sin(.137*t+.06),.616+.096*sin(.34*t),.34+1.36*cos(.137*t+.06)));
    add(10,'resting',1,t=>{
      rig.position.set(2.56,3.427,-2.515);
      rig.rotation.set(0,-2.38+.093*sin(.69*t),0);
      rig.scale.setScalar(1.17);
    },true);
    solo(10,'lion',1.185,(p,t)=>p.set(4.48*sin(.313*t-.18),1.92+.645*sin(.626*t),.71+1.23*cos(.313*t-.18)));
    solo(10,'seal',.909,(p,t)=>p.set(-4.87*sin(.271*t-.69),.912+.212*sin(.566*t),.434+1.09*cos(.271*t-.69)));
    solo(10,'seal',.853,(p,t)=>p.set(4.72*sin(.268*t-.857),1.96+.52*cos(.529*t),.348-1.37*cos(.268*t-.857)));
    // Sea lion side tank: a small reef corner, low at the right-hand end.
    solo(10,'ribbon',.9,loop([4.6,.55,1.6],[.7,.15,.4],.3,0));
    shoal(10,'percula',4,.3,[4.4,1.1,1.5],[.8,.3,.5],.3,.5,2);
    shoal(10,'clark',3,.32,[4.7,1.5,1.2],[.7,.3,.5],-.28,1.7,2);
    shoal(10,'cardinal',8,.26,[4.3,1.8,1.6],[.9,.3,.5],.25,2.4,1.5);
    shoal(10,'goby',3,.26,[4.9,.5,1.8],[.6,.1,.3],-.32,3.3,2);
    rest(10,'stonefish',.62,[[4.1,.08,1.9,.6]]);
    solo(11,'turtle',.702,(p,t)=>p.set(4.57*sin(.166*t-.17),2.96+.47*cos(.316*t),.316+1.53*cos(.166*t-.17)));
    solo(11,'green',.78,loop([-.3,2.2,-.6],[4.7,.4,1.4],-.15,2.1));
    solo(11,'nurse',.66,loop([.2,.55,.8],[4.6,.1,1.2],.1,1.4));
    solo(11,'redray',.5,loop([-.4,.4,1.3],[4.4,.06,.9],-.12,3.8));
    shoal(11,'remora',3,.42,[0,1.8,0],[4.5,.6,1.3],.17,.8,2.4);
    shoal(11,'grunt',14,.38,[.2,3.6,.6],[4.9,.5,1.1],-.19,2.6,1.6);
    solo(11,'wrasse',1.583,(p,t)=>p.set(-4.835*sin(.177*t-.362),1.78+.408*sin(.298*t),.081+1.759*cos(.177*t-.362)));
    shoal(11,'jack',24,.504,[0,2.956,-1.46],[5.281,1.46,1.25],.187,-.92,1.71);
    // Play ocean: cloudy catsharks cruise above a shallow touch-pool floor.
    solo(14,'bamboo',1.1,loop([.16,1.7,-.6],[4.51,.27,1.43],.169,.52));
    solo(14,'catshark',1.0,(p,t)=>p.set(-4.57*sin(.168*t-.07),.7+.15*cos(.352*t),.453+1.54*cos(.168*t-.07)));
    solo(14,'catshark',.86,(p,t)=>p.set(4.36*sin(.216*t-.616),.95+.3*sin(.412*t),.094-1.54*cos(.216*t-.616)));
    solo(14,'catshark',.94,(p,t)=>p.set(4.89*sin(.141*t+.607),1.3+.4*sin(.324*t),-.013+1.61*cos(.141*t+.607)));
    // Coastal additions stay clear of the touch-pool exhibits at the front.
    shoal(14,'sprat',42,.253,[.05,3.72,-1.31],[5.22,.46,1.12],.242,.2,1.16)
    shoal(14,'mullet',9,.551,[.21,3.22,.43],[5.16,.38,1.13],-.16,2.74,2.24)
    shoal(14,'madai',8,.591,[.15,2.56,1.29],[4.63,.46,.82],.149,.41,2.6)
    shoal(14,'blackbream',7,.53,[.02,2.12,-1.62],[4.92,.52,.87],-.14,3.29,2.83)
    shoal(14,'knifejaw',6,.477,[-2.84,1.86,1.64],[1.97,.49,.79],-.225,1.85,2.5)
    shoal(14,'stripey',11,.352,[2.8,1.62,1.8],[2.04,.48,.74],.254,3.7,2.52)
    shoal(14,'rainwrasse',9,.395,[.02,1.01,2.23],[4.53,.36,.47],.238,.27,2.85)
    shoal(14,'mudgoby',8,.308,[.01,.234,.54],[4.56,.105,.58],.098,1.29,3.06)
    rest(14,'star',.9,[[-3.9,.02,1.8,.3],[-1.2,.02,2.5,1.1],[1.6,.02,1.7,2],[4.2,.02,2.4,.7]]);
    rest(14,'brittle',.8,[[-2.6,.02,2.2,.4],[2.9,.02,2.6,1.9]]);
    rest(14,'cucumber',.9,[[-.4,.02,1.9,.5],[3.6,.02,1.5,2.4]]);
    rest(14,'squirt',.75,[[-4.6,.02,2.6,0],[-4.35,.02,2.35,1],[.8,.02,2.7,2]]);
    rest(14,'penshell',.8,[[-1.9,.02,1.5,.2],[2.2,.02,2.2,1.4]]);
    add(14,'seahare',2,(t,i)=>{
      const u=t*.03+i*3;
      rig.position.set((i?2.4:-3)+.8*sin(u),.02,2.1+.3*cos(u));rig.rotation.set(0,u+(i?2:0),0);rig.scale.setScalar(.8);
    },true);
    shoal(15,'tang',8,.377,[.1,3.12,-.511],[5.37,1.22,1.83],.159,.382,1.719);
    shoal(15,'puffer',4,.498,[.15,2.039,.804],[4.824,1.128,1.362],-.112,.93,2.7);
    shoal(15,'golden',2,.52,[-.4,2.6,.3],[4.4,.8,1],.1,2.1,2.4);
    shoal(15,'purpletang',4,.4,[.3,3.4,.5],[4.8,.6,1.1],-.16,1.5,2.2);
    shoal(15,'foxface',3,.42,[-.2,2.2,-.8],[4.5,.5,.9],.14,3.6,2.4);
    shoal(15,'spinefoot',3,.42,[.5,1.8,.4],[4.4,.4,1],-.13,4.4,2.4);
    host(15,'tomato',4,.3,[3.8,1.2,1.3]);
    shoal(15,'sunburst',4,.34,[-.6,1.7,1.3],[4.3,.4,.6],.17,5.3,2.4);
    shoal(15,'pyramid',9,.34,[.2,3.9,-.3],[4.8,.4,1],-.18,.9,2.2);
    solo(15,'emperor',.56,loop([-.5,2.4,.2],[4.5,.4,1.2],.12,1.6));
    solo(15,'blueface',.56,loop([.6,1.6,-.4],[4.3,.3,1.1],-.11,3.9));
    shoal(15,'yellow',7,.4,[-.3,2.8,.1],[4.7,.6,1.2],.15,2.8,2.3);
    shoal(15,'batfish',3,.55,[0,3,0],[4.6,.5,1.2],.1,2.8,2.6);
    solo(15,'lionfish',.62,loop([-3.6,1.3,1.4],[.9,.25,.5],.08,.5));
    for(const [x,f] of [[3.4,0],[4,2]])solo(15,'seahorse',.62,loop([x,1.4,1.9],[.35,.4,.2],.12,f));
    shoal(9,'pacu',6,.696,[.23,2.053,-.943],[4.584,.582,1.318],-.14,.14,1.81);
    shoal(9,'pangasius',4,1.1,[0,2.9,.6],[4.8,.5,1.2],.12,2.5,2.4);
    solo(9,'featherback',1.1,loop([-.4,1.8,1.1],[4.4,.3,.8],-.12,.7));
    solo(9,'gourami',.8,loop([.6,3.2,-.2],[4.2,.4,1.1],.1,3.1));
    solo(9,'shovelnose',1.15,loop([.2,.8,1.4],[4.6,.15,.8],-.13,4.6));
    shoal(9,'tilapia',4,.5,[-.3,1.6,-1.5],[4.4,.5,.6],.16,1.9,2.4);
    shoal(9,'metynnis',8,.34,[.2,2.4,1.6],[4.5,.5,.5],-.19,.4,2);
    shoal(9,'silverdollar',8,.34,[-.2,3.5,1.4],[4.6,.4,.6],.21,3.7,2);
    shoal(9,'loach',8,.34,[.3,.5,1.8],[4.3,.15,.4],-.15,1.3,2.2);
    rest(9,'pleco',.72,[[-3.2,.12,1.7,.5],[2.6,.12,2,2.3]]);
    shoal(9,'midas',3,.5,[0,1.4,.2],[4.4,.4,1.2],.13,5.4,2.5);
  }
  let previous=-1;
  function update(seconds,camera,quality=2,roomIndex=0){
    if(Array.isArray(roomIndex)){
      previous=-1;
      for(const [i,r] of tank.entries())if(r)r.root.visible=roomIndex.includes(i)
      for(const id of roomIndex)animateTank(seconds,quality,id)
      return
    }
    if(roomIndex!==previous){
      for(const [i,r] of tank.entries())if(r)r.root.visible=i===roomIndex;
      previous=roomIndex;
    }
    animateTank(seconds,quality,roomIndex)
  }
  const shadowRig=new T.Object3D()
  function animateTank(seconds,quality,roomIndex){
    clock.value=seconds;
    if(!tank[roomIndex])return;
    const habitat=tank[roomIndex]
    const shade=quality>0&&![0,4,6,14].includes(roomIndex)?(habitat.shade??=shadows(habitat.root,roomIndex)):null
    if(habitat.shade)habitat.shade.count=0
    if(habitat.dynamics===undefined)habitat.dynamics=schoolDynamics(roomIndex,habitat.batches,mobile)
    const dynamics=habitat.dynamics
    dynamics?.begin(seconds)
    const dt=min(.08,max(0,seconds-(habitat.last??seconds)))
    habitat.last=seconds
    for(const {mesh,count,hero,move,dims,base,flock,obstacle,beat} of habitat.batches) {
      mesh.count=hero?count:base===count&&['jelly','moon','penguin','lion','seal'].includes(mesh.name)
        ?max(1,Math.round(count*([.37,.59,.82,1][quality]??.82)*(mobile?.89:1)))
        :visibleCount(mesh.name,base,count,quality,mobile);
      for(let i=0;i<mesh.count;i++){
        move(seconds,i);
        if(flock){
          dynamics.apply(flock[i],rig)
          // A fish working hard beats its tail up to three times as fast.
          if(dt)beat.array[i]=(beat.array[i]+dt*1.9*(flock[i].effort??0))%628.3185
        }else if(obstacle&&dynamics)dynamics.apply(obstacle,rig)
        rig.updateMatrix();
        if(roomIndex===5)belugaFocus.copy(rig.position).add(tank[5].root.position);
        mesh.setMatrixAt(i,rig.matrix);
        if(shade&&shade.count<48&&dims.x*rig.scale.x>.58&&rig.position.y<4.7){
          const blur=.09*rig.position.y
          shadowRig.position.copy(rig.position)
          shadowRig.rotation.set(0,rig.rotation.y,0)
          shadowRig.scale.set(dims.x*rig.scale.x*.66+blur,1,dims.z*rig.scale.x*.72+blur+.064)
          shadowRig.updateMatrix()
          shade.setMatrixAt(shade.count++,shadowRig.matrix)
        }
      }
      if(flock){
        for(let i=mesh.count;i<count;i++)flock[i].active=false
        beat.needsUpdate=true
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
    if(shade)shade.instanceMatrix.needsUpdate=true
  }
  return {update,gardenAsset:model,root:id=>tank[id]?.root,focus:roomIndex=>!fresh&&roomIndex===5?belugaFocus.clone():null,pickables:id=>tank[id]?.batches.map(b=>b.mesh)??[]};
}
