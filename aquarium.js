import {gharialPool} from './gharial.js?v=r96'
import {poolLight,rippleBed,relief,illuminate,gravel} from './water-light.js?v=r96'
import {colonies} from './coral.js?v=r96'
import * as T from './assets/three.module.min.js'
import {studio,tau,rng,sign,tiles} from './indoor-kit.js?v=r96'
import {makeWalk} from './aqua-walk.js?v=r96'
import {marine,freshwater} from './marine.js?v=r96'
import {guide,itinerary} from './aqua-guide.js?v=r96'
import {riverside} from './riverside.js?v=r96'
import {playzone} from './playzone.js?v=r96'
import {garden} from './garden.js?v=r96'
import {habitat,riverWalk} from './exhibits.js?v=r96'
import {riverplants} from './riverplants.js?v=r96'
export {stops} from './aqua-guide.js?v=r96'
const {sin,cos,PI}=Math
const glow=0x61e9ff, navy=0x122641, ink=0x0b1630
const rooms=[
  ['아쿠아리움','AQUARIUM',18,7,12],
  ['산호초 가든','CORAL GARDEN',13,5,6],
  ['디 오션','THE OCEAN',25,8,14],
  ['오션터널','OCEAN TUNNEL',18,8,29],
  ['해파리관','JELLYFISH',11,5,7],
  ['벨루가','BELUGA',18,7,12],
  ['극지방존','HUMBOLDT PENGUINS',14,5,7],
  ['네이처존','NATURE ZONE',14,5,7],
  ['라이프존','LIFE ZONE',14,5,7],
  ['열대우림의 강','TROPICAL RIVER',14,5,7],
  ['바다사자존','SEA LIONS & SEALS',14,5,7],
  ['바다거북존','SEA TURTLES',14,5,7],
  ['작은발톱수달','SMALL-CLAWED OTTERS',13,5,7],
  ['카피바라존','CAPYBARA',13,5,7],
  ['플레이오션','PLAY OCEAN',14,5,7],
  ['해양 갤러리','MARINE GALLERY',14,5,7]
]
rooms[21]=['말레이가비알 악어 수조','MALAYAN GHARIAL',8,4.7,5.4]
// Water volume. All three faces use continuous metre coordinates. The
// sun shafts, caustics on the sand and ripples share one clock.
function water(g,w,h,d,type,time){
  const purple=type===4,coast=type===6||type===10,river=type>=7&&type<=9
  const top=type===6?2.2:type===10?3.35:type===5?6.65:h
  const uniforms={
    clock:time,level:{value:top},
    light:{value:new T.Color(purple?0x43368d:coast?0x73e4c0:type===5?0x70f2ff:type===7?0xf3dc75:river?0x57dfbb:type===1?0x91e4fc:0x18cbe9)},
    deep:{value:new T.Color(purple?0x080322:coast?0x013130:river?0x071e18:type===2?0x012655:0x011443)}
  }
  const vertex=`varying vec3 at;
   ${rippleBed}
   void main(){at=position;
     #ifdef RELIEF
       at.y+=bedHeight(at.xz);
     #endif
     gl_Position=projectionMatrix*modelViewMatrix*vec4(at,1.);}`
  const fragment=`
    varying vec3 at;uniform float clock,level;uniform vec3 deep,light;
    ${poolLight}
    float ripple(vec2 p){
      float t=clock*.58;
      p+=.39*vec2(cos(p.y*3.+t),sin(p.x*2.4-t));
      float n=sin(p.x*3.7+sin(2.32*p.y+t)+t)+cos(p.y*4.31+sin(p.x*3.-t)-t);
      return pow(max(0.,1.-abs(n*.89)),3.);
    }
    void main(){
      #ifdef DOOR
        if(abs(at.x)<2.1&&at.y<2.31)discard;
      #endif
      vec2 uv=at.xz;
      float y=clamp(at.y/level,0.,1.);
      float t=clock*.26;
      float x=at.x*.92+at.z*.93+y*1.87;
      float bands=.47+.25*sin(x*1.9+t)+.14*sin(4.8*x-1.6*t)+.1*cos(7.1*x+t)+.05*cos(11.58*x-t);
      float shafts=pow(max(0.,bands),3.)*.43;
      float beam=x*.71+sin(t*.81+x*.4)*.26;
      shafts+=pow(max(0.,sin(beam)),9.)*(.12+.38*y)*(.8+.2*sin(beam*22.+t));
      vec3 c=mix(deep,light,(.024+.53*pow(y,2.1))*(.66+shafts)+shafts*(.12+y*.44));
      #ifdef BED
        float shine=sunlight(at,clock);
        vec2 cell=floor(uv*120.);
        float grain=fract(52.982*fract(dot(cell,vec2(.06711,.00583))));
        float edgeShade=1.-.46*smoothstep(.68,1.,max(abs(uv.x)/${(w*.5).toFixed(2)},abs(uv.y)/${(d*.5).toFixed(2)}));
        vec3 sediment=mix(deep,light,.24)+vec3(.054,.055,.045);
        #ifdef SAND
          sediment=mix(vec3(.41,.31,.18),vec3(.65,.56,.37),.5+.5*sin(uv.x*1.4+sin(uv.y*2.)));
        #endif
        #ifdef RELIEF
          vec3 n=normalize(cross(dFdx(at),dFdy(at)));
          sediment*=.78+.46*n.z+.13*n.x;
        #endif
        c=sediment*edgeShade*(.86+.21*grain+.16*sin(uv.y*1.6+uv.x*1.18)+.75*shine);
      #endif
      #ifdef SURFACE
        float froth=.16+.22*sin(uv.x*1.2+sin(uv.y*1.7+t*2.))+.18*cos(uv.y*3.74+t);
        float sun=pow(.5+.5*cos(uv.x*.54+uv.y*.39),4.);
        c=mix(light,vec3(.80,.96,1.),clamp(froth*.48+.39*ripple(uv),0.,1.))*(.29+max(0.,froth)+.21*sun);
      #endif
      #ifdef COAST
        if(at.y>level)c=mix(vec3(.14,.26,.31),vec3(.51,.78,.89),smoothstep(level,level+2.5,at.y));
      #endif
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  const materials={}
  function panel(W,H,x,y,z,a,b,mode='WALL'){
    const raised=mode==='BED'&&relief(type)
    const geo=raised?new T.PlaneGeometry(W,H,Math.ceil(W*5),Math.ceil(H*8)):new T.PlaneGeometry(W,H)
    geo.rotateX(a);geo.rotateY(b);geo.translate(x,y,z)
    const mat=materials[mode]??=new T.ShaderMaterial({
      uniforms,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,defines:{[mode]:1,...(raised?{RELIEF:1}:{}),...(mode==='WALL'&&type===3?{DOOR:1}:{}),...(coast?{COAST:1}:{}),...(mode==='BED'&&[1,7,8,9,14,15].includes(type)?{SAND:1}:{})}
    })
    g.add(new T.Mesh(geo,mat))
  }
  panel(w,h,0,h*.5,-d*.5,0,0)
  if(type===3)panel(w,h,0,h*.5,d*.5,0,PI)
  for(const s of [-1,1])panel(d,h,w*s*.5,h*.5,0,0,s*PI/2)
  panel(w,d,0,.002,0,-PI/2,0,purple?'WALL':'BED')
  if(!coast)panel(w,d,0,top,0,PI/2,0,purple?'WALL':'SURFACE')
  else{
    const surface=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:0x71e9ca,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false}))
    surface.position.y=top;surface.rotation.x=-PI/2;g.add(surface)
  }
  const panes=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:vertex,
    fragmentShader:`
    varying vec3 at;uniform vec3 light;uniform float clock;
    void main(){
      vec2 p=at.xy;
      #ifdef TUNNEL
        p=at.xz*.73;
      #endif
      float a=.018+.028*pow(max(0.,sin(p.x*1.3+.23*p.y)),12.);
      a+=.05*pow(max(0.,cos(p.x*2.8-p.y*.37)),65.);
      float wav=sin(p.x*2.+.6*sin(2.43*p.y+clock*.56)+p.y*3.);
      gl_FragColor=vec4(mix(light,vec3(.65,.94,1.),.57),a+.015*wav);
      #include <colorspace_fragment>
    }`,defines:type===3?{TUNNEL:1}:{}
  })
  const sheet=type===3?new T.CylinderGeometry(3.13,3.13,d,52,1,true,PI/2,PI).rotateX(PI/2):new T.PlaneGeometry(w,h).translate(0,h*.5,d*.5+.004)
  const pane=new T.Mesh(sheet,panes);pane.renderOrder=4;g.add(pane)
  const random=rng(94+type)
  const seeds=new T.BufferGeometry(),bits=[]
  for(let i=0;i<1360;i++){
    const x=(random()-.5)*w,z=(random()-.5)*d
    if(type===3&&Math.abs(x)<3.22)continue
    bits.push(x,random()*top,z)
  }
  for(let j=0;j<5;j++)for(let i=0;i<35;i++)bits.push((j/5-.42)*w+(random()-.5)*.21,random()*top,-d*.23+j%2*d*.55)
  if(type===11)for(let i=0;i<225;i++)bits.push((random()-.5)*.34,2+random()*3,-1.38+.24*random())
  seeds.setAttribute('position',new T.Float32BufferAttribute(bits,3))
  const air=new T.Points(seeds,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,defines:type===11?{TURTLE:1}:{},
    vertexShader:`
      uniform float clock,level;varying float opacity;
      void main(){
        vec3 p=position;
        float r=fract(93.1*sin(p.x+3.14*p.y));
        #ifdef TURTLE
        if(abs(p.x)<.19&&p.z< -1.1&&p.z> -1.4)p.y=1.56+mod(p.y+clock*(.54+r*.76),level-1.56);
        else
        #endif
        p.y=mod(p.y+clock*(.055+r*.22),level);
        p.x+=.13*sin(clock*.73+p.y*2.);p.z+=.08*cos(clock+p.x);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;gl_PointSize=clamp(21.*r*r/(-mv.z),1.,6.);
        opacity=(.114+.48*r)*smoothstep(0.,.45,p.y)*smoothstep(0.,.3,level-p.y);
      }`,
    fragmentShader:`varying float opacity;void main(){
      float d=distance(gl_PointCoord,vec2(.5))*2.;
      gl_FragColor=vec4(.54,.86,1.,opacity*(1.-smoothstep(.36,1.,d)));
      #include <colorspace_fragment>
    }`
  }))
  air.frustumCulled=false;g.add(air)
}
// Branching coral, plate corals, stones and flexible kelp along the edges.
function reef(g,b,w,d,type,time){
  const random=rng(type+564),{put,ball,beam}=b
  const choose=list=>list[Math.floor(random()*list.length)]
  const rock=[0x436477,0x324462,0x3c6480,0x344d64,0x324d56]
  function stone(x,y,z,r){
    put('rock',choose(rock),x,y,z,r,r*(.66+.37*random()),r*.96,[random(),random(),random()])
  }
  for(let i=0;i<38;i++){
    const x=(random()-.5)*w,z=-d/2+random()*(.75)
    if(type===3&&Math.abs(x)<4.7)continue
    const r=(.42+random()**2*1.48)*(type===1?.71:1)
    stone(x,.32,z,r)
  }
  function twig(x,y,z,r,angle,col,steps){
    const p=[x+r*sin(angle),y+r*cos(angle),z+.18*r*sin(3*angle)]
    const thick=.064*steps*.28
    beam(col,[x,y,z],p,thick,'wall','twig')
    if(steps>1){
      twig(...p,r*(.64+.21*random()),angle-.57-random()*.26,col,steps-1)
      twig(...p,r*(.65+.21*random()),angle+.58+random()*.17,col,steps-1)
    }else put('bud',col,...p,.038,.038,.038)
  }
  const blades=[],ind=[],rgb=[],color=new T.Color()
  for(let i=0;i<(type===3?68:type===1?110:61);i++){
    let x=(random()-.5)*(w-1),z=(random()-.5)*(d-1)
    if(type===3)x=(i%2?1:-1)*(3.39+random()*4.5)
    if(type===5&&Math.abs(x)<w*.4&&z>-.3*d)continue
    const r=.12+random()*.343
    stone(x,.09,z,r)
    if(type===5||type===3&&i%4)continue
    if(i%3===0){
      const col=choose([0xff7077,0xffbd55,0xed87c7,0xfa4c72,0xd8a852])
      for(let j=-1;j<=1;j++)twig(x,r*.55,z,.154+r*.44,j*.49,col,4)
    }else if(i%3===1){
      const col=choose([0xdd6c46,0xfc789b,0xc097ff,0xfec15d,0x92f7da])
      for(let j=0;j<7;j++)ball(col,x+r*.74*cos(j*2.18),r+j*.052,z+r*.42*sin(j*2.18),.234-j*.012,.052,.175,[.12,j,-.18])
    }else for(let j=0;j<16;j++){
      const h=.29+random()*.641,a=random()*tau,X=x+.3*cos(a),Z=z+.3*sin(a)
      color.set(choose([0x3abf7e,0x10ab90,0x0b8171,0x84d8b2]))
      for(let k=0;k<=5;k++){
        const f=k/5,n=blades.length/3,v=(1.04-f)*.072
        for(const s of [-1,1]){
          blades.push(X+f*f*cos(a)*.25+s*v,f*h,Z+.13*f*sin(a)+s*v*sin(a))
          rgb.push(color.r*f,color.g*(.24+.76*f),color.b)
        }
        if(k)ind.push(n-2,n-1,n,n-1,n,n+1)
      }
    }
  }
  if(!blades.length)return
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(blades,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.setIndex(ind)
  const kelp=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
  kelp.onBeforeCompile=s=>{
    s.uniforms.waterTime=time
    s.vertexShader='uniform float waterTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      transformed.x+=.16*position.y*position.y*sin(waterTime+position.z*2.);
    `)
  }
  g.add(new T.Mesh(geom,kelp))
}
function passage(g,b,deck,gate){
  const {box,beam,ball,person}=b
  const lane=new T.Mesh(new T.PlaneGeometry(6.28,29).rotateX(-PI/2),tiles(0x315a79,.83))
  lane.position.y=.062;g.add(lane)
  for(const side of [-1,1]){
    box(navy,side*2.87,.197,0,.46,.32,29)
    box(glow,side*2.604,.28,0,.045,.035,29,0,'lamp')
    box(0xfcca45,side*2.22,.07,0,.044,.007,29,0,'lamp')
    for(const z of [-14.34,14.34]){
      gate.box(ink,0,1.41,z,5.7,3.11,.17)
      gate.box(0x24374b,0,1.23,z-side*.135,2.69,2.49,.065)
      gate.box(glow,side*1.3,1.12,z-side*.19,.023,2.19,.043,0,'lamp')
    }
  }
  // A darker service side separates the illuminated curved viewing windows.
  box(0x142e42,-2.92,.42,0,.35,.82,28.7)
  for(let j=-4;j<4;j++){
    const z=(j+.5)*3.52
    box(0x264b5d,-2.97,1.31,z,.13,1.74,.29)
    box(0x173a51,-2.87,1.94,z,.32,.41,3.56)
    box(0xb6dbea,-2.69,1.79,z,.031,.022,3.51,0,'lamp')
  }
  for(let j=-4;j<=4;j++){
    const z=j*3.52
    function at(a){return [3.076*cos(a),3.076*sin(a),z]}
    for(let i=0;i<44;i++){
      const a=i*PI/44,y=at(a),q=at(a+PI/44)
      beam(0x16364d,y,q,.054)
      if(i<4||i>39)beam(glow,[y[0]*.978,y[1],z],[q[0]*.978,q[1],z],.019,'lamp')
    }
  }
  sign(deck,'오션터널','OCEAN TUNNEL',2.24,0,2.36,-14.05)
  sign(deck,'디 오션','THE OCEAN',2.24,0,2.36,14.05,PI)
  person(2.14,-7.6,1.64,0x6ba3b0,1.02,true,.063)
  person(1.48,-7.9,1.24,0xe48444,.63,false,.063)
  for(let j=-13;j<13;j+=1.1)ball(0x79e9ff,0,.075,j,.046,.01,.046,0,'lamp')
}
function gallery(g,b,w,h,d,i){
  const {box,person}=b
  const [title,eng]=rooms[i],edge=d/2,depth=i===2?14:9
  const deck=new T.Mesh(new T.PlaneGeometry(w+7,depth+.5).rotateX(-PI/2),tiles(0x233b55,.91))
  deck.position.set(0,.033,edge+depth*.5);g.add(deck)
  box(ink,0,h+.51,edge,w+7,1.02,1.1)
  box(navy,0,.08,edge,w+.39,.32,.47)
  box(glow,0,.216,edge+.25,w,.036,.033,0,'lamp')
  box(navy,0,h+.98,edge+depth*.5,w+7,.24,depth+1)
  box(navy,0,h/2,edge+depth,w+7,h+2,.38)
  for(let x=-w*.5;x<w*.5;x+=.68){
    box(0x173456,x,2,edge+depth-.23,.126,4.35,.19)
  }
  for(let j=0;j<3;j++)box(0x5bb4df,0,h+.83,edge+1.6+2.82*j,w+6,.026,.064,0,'lamp')
  for(const s of [-1,1]){
    box(ink,s*(w*.5+1.62),h*.5,edge,3.3,h,.58)
    box(0x25678c,s*w*.5,h*.5,edge+.308,.156,h,.14)
    box(glow,s*(w*.5+.091),h*.5,edge+.39,.027,h,.052,0,'lamp')
    box(navy,s*(w*.5+3.1),h*.5,edge+depth/2,.26,h+2,depth)
    for(let j=0;j<8;j++)box(0x32758e,s*(w*.5+2.94),2.2,edge+1+j,.16,4.22,.12)
    for(const pos of [1.5,4.1,6.7]){
      box(0x21344a,s*(w*.5+.85),.28,edge+pos,1.04,.56,1.52)
      box(0x956045,s*(w*.5+.85),.597,edge+pos,1.09,.095,1.63)
    }
    sign(g,title,eng,2.69,s*(w*.5+1.57),2.57,edge+.316)
  }
  sign(g,'LOTTE WORLD','A Q U A R I U M',4.9,0,2.26,edge+depth-.45,PI)
  for(const x of [-.355,.368]){
    const X=w*x
    if(i===9||i===21)continue
    person(X,edge+1.21,PI,0x29749d,.95,true,.038)
    person(X+.66,edge+1.24,PI-.23,0xf79947,.675,false,.038)
  }
}
function lobby(g,b){
  const {box,ball,beam,person}=b
  const pad=new T.Mesh(new T.PlaneGeometry(25,20).rotateX(-PI/2),tiles(0xe1bbaa,.92))
  pad.position.y=.016;g.add(pad)
  box(0xf3e4d9,0,6.26,0,25,.57,20)
  box(0x0f2351,0,3,-8.42,25,6.4,.44)
  box(0x244774,0,1.68,-8.17,5.62,3.36,.33)
  for(let j=0;j<3;j++)box(0x39b5c9,0,3.26-.26*j,-7.935,5.43-.49*j,.037,.088,0,'lamp')
  box(0x102234,0,3,9.28,25,6.4,.21)
  sign(g,'롯데월드 아쿠아리움','LOTTE WORLD   ·   AQUARIUM',8.38,0,4.08,-7.68,0,'#0b234b')
  for(const side of [-1,1]){
    // Layered sea-fan mural and fluted navy wall around the mall gate.
    for(let j=0;j<37;j++)box(0x153762,side*(2.7+j*.26),2.9,-8.02,.118,5.9,.24)
    for(let j=0;j<8;j++){
      const x=side*(3.14+.39*j)
      for(let k=-2;k<=2;k++){
        const c=[0xef744b,0xf1b058,0x74c4c7,0xe1a1a6][j%4]
        const p=[x+.149*k,1.41+.49*cos(j*6.6+k),-7.61+.059*k]
        beam(c,[x,0,-7.64],p,.085,'lamp','twig')
        ball(c,...p,.081,.2,.064,.15,'lamp')
      }
    }
    box(navy,12*side,3,0,.4,6.55,20)
    for(let i=0;i<16;i++)box(0x2972a5,11.73*side,3,-7+i,.17,6,.36)
    box(0x567fa0,6*side,.59,-4.94,4.1,1.18,1.71)
    box(0x43c7cf,6*side,1.21,-4.94,4.28,.16,1.75)
    box(ink,side*6,1.54,-4.95,1.02,.64,.16)
    person(6*side,-5.71,0,0x3daaba,1.04)
    sign(g,side===1?'관람 안내':'매표소',side===1?'INFORMATION':'TICKETS',3.53,6*side,2.54,-6.74)
    person(5.67*side,-3.01,PI-.41,0xcc7866,.96)
    person(6.47*side,-2.92,PI+.41,0x478987,.73)
  }
  for(let i=-2;i<=2;i++){
    box(0x294965,i*1.33,.55,-5.17,.395,1.1,1.44)
    box(0x56ffdb,i*1.33,1.11,-5.17,.406,.027,1.44,0,'lamp')
    if(i<2)box(0x468fb5,i*1.33+.666,.64,-5.03,.933,.705,.071,0,'glass')
  }
  for(let j=-3;j<5;j++)for(let k=0;k<32;k++){
    const pt=a=>[10.6*cos(a),5.84*sin(a),j*2]
    beam(j%2?0xa69485:0xfff3de,pt(k*PI/32),pt((k+1)*PI/32),j%2?.13:.051,j%2?'wall':'lamp')
  }
  for(let i=0;i<44;i++){
    const u=i/44,x=16*u-8,y=4.93+.33*sin(2*tau*u)+.38*sin(51*u)
    const z=-6.9+4.2*sin(u*PI)
    const col=i%3?0x75daef:0xaeb4fd
    ball(col,x,y,z,.209,.081,.079,.1,'lamp')
    b.put('cone',col,x-.228,y,z,.084,.17,.059,[0,0,-PI/2],'lamp')
  }
  sign(g,'바다로 떠나는 여행','OCEAN JOURNEY',4.2,0,1.84,-7.88)
}
const tank=i=>i===16?2:i===19?10:i
const views=[
  [0,1.66,6.8,0,.086,60], [0,1.62,6.73,0,.09,56],
  [0,2.04,15.64,0,.124,54], [0,1.62,11.5,0,.15,79],
  [0,1.62,7.13,0,.133,56], [0,2.12,11.89,0,.106,56],
  [0,1.88,7.17,0,.051,51], [0,1.72,7.6,0,.09,56],
  [0,1.69,7.28,0,.103,54], [-4.84,1.62,5.52,1.02,.12,73],
  [0,3.62,7.65,0,-.16,48], [0,1.63,7.66,0,.064,53],
  [0,1.42,7.61,0,.034,46], [0,2.24,7.77,0,.02,47],
  [0,1.52,4.82,0,-.055,47], [0,1.69,6.78,0,.111,54],
  [0,6.57,9.02,0,-.18,52], [0,1.6,6,0,.05,62],
  null,[0,1.31,6.8,0,.008,43], [0,1.6,6.98,0,.134,61], [0,2.12,7.27,0,-.103,43]
]
function balcony(parent,i){
  const deck=new T.Group()
  parent.add(deck)
  const b=studio(deck),y=i===2?4.92:2,w=i===2?25:14,z=i===2?7:3.5
  b.box(0x193447,0,y-.12,z+5,w+5,.24,10)
  b.box(0x85b3c7,0,y+.5,z+.36,w,.88,.035,0,'glass')
  for(const s of [-1,1])b.person(s*w*.39,z+1,PI,0x48677f,.89,true,y)
  b.finish();return deck
}

export function createAqua(mobile){
  const scene=new T.Scene(),time={value:0}
  scene.background=new T.Color(0x04102a)
  scene.fog=new T.FogExp2(0x063664,.021)
  const sun=new T.DirectionalLight(0xf2faff,2.0);sun.position.set(2,6,3)
  const sky=new T.HemisphereLight(0xb3efff,0x5480a6,1.34)
  scene.add(sun,sky)
  const galleries=[],groups=[],balconies=[],riverbank=[],wildlife=marine(T,scene,mobile),fresh=freshwater(T,scene,mobile)
  let gardenRoom,previous=-1
  function build(id){
    if(groups[id])return
    const g=new T.Group();g.position.x=id*100;g.visible=false
    groups[id]=g;scene.add(g)
    const deck=new T.Group()
    galleries[id]=deck;g.add(deck)
    if(id===18){
      gardenRoom=garden(T,g,mobile,fresh.gardenAsset)
      const gates=studio(deck)
      for(const z of [6,-27.42])gates.box(0x132448,0,1.88,z,2.82,3.76,.12)
      gates.finish();return
    }
    if(id===17||id===20){playzone(T,g,id);return}
    const b=studio(g),[,,w,h,d]=rooms[id]
    if(id===0)lobby(g,b)
    else{
      if(id===21)riverbank[id]=gharialPool(T,g)
      else if(id===12||id===13)riverbank[id]=riverside(T,g,id)
      else{
        water(g,w,h,d,id,time)
        if(![4,6,10,14].includes(id))gravel(g,w,d,id,mobile)
        if([1,3,5,15].includes(id))reef(g,b,w,d,id,time)
        if(id===1||id===15)colonies(g,b,id,time,mobile)
        if(id>=7&&id<=9)riverplants(T,g,id,mobile,time)
        if(id===9){const rails=studio(deck);riverWalk(deck,rails);rails.finish()}
        if([2,4,6,10,11,14,15].includes(id))habitat(g,b,id,time)
      }
      const walls=studio(deck)
      if(id===3)passage(g,b,deck,walls)
      else gallery(deck,walls,w,h,d,id)
      walls.finish()
      if(id===2||id===10)balconies[id]=balcony(deck,id)
    }
    b.finish()
    if(id&&!riverbank[id]&&id!==4)illuminate(g,time,id===6?2.2:id===10?3.35:h)
  }
  function view(i,label){
    freeLook=false
    if(!label||target?.name!==label||!objects(i).includes(target.mesh))target=null
    const id=tank(i)
    build(id)
    const [x,...rest]=i===18?gardenRoom.view(0):views[i]
    return [x+id*100,...rest]
  }
  const clamp=T.MathUtils.clamp
  function limit(i,p){
    const id=tank(i)
    p.x-=id*100
    if(i===18)gardenRoom.limit(p)
    else{
      let left,low,high
      if(i===0){left=8;low=-3.6;high=8.2}
      else if(i===3){left=2.35;low=-12.96;high=12.96}
      else if(i===17||i===20){left=2;low=-2;high=8}
      else if(i===9){left=5.99;low=4.33;high=6.9}
      else{
        const [,,w,,d]=rooms[id]
        left=w*.43;low=d*.5+.72;high=d*.5+(i===2?13:8)
      }
      p.x=clamp(p.x,-left,left);p.z=clamp(p.z,low,high)
    }
    p.x+=id*100
  }
  let freeLook=false,target=null
  const center=new T.Vector3(),matrix=new T.Matrix4()
  function cameraAim(p,pt){
    p.yaw=Math.atan2(pt.x-p.x,p.z-pt.z)
    p.pitch=Math.atan2(pt.y-p.y,Math.hypot(pt.x-p.x,pt.z-p.z))
  }
  // Follow one persistent instance, so a school crossing the glass cannot
  // steal the focus. Riverside animals use the transform of their torso.
  function subject(i,name){
    if(!target||target.name!==name){
      const mesh=objects(i).find(m=>m.userData.species===name||m.userData.byIndex?.includes(name))
      if(!mesh)return
      const k=mesh.userData.byIndex?.indexOf(name)??0
      target={name,mesh,k:Math.max(0,k)}
    }
    target.mesh.getMatrixAt(Math.min(target.k,Math.max(0,target.mesh.count-1)),matrix)
    center.setFromMatrixPosition(matrix)
    center.x+=tank(i)*100
    if(i===13&&name==='카피바라')center.y=.83
    return center
  }
  const size={말레이가비알:2.37,참돔:.75,돌돔:.6,감성돔:.66,숭어:.69,범돔:.46,용치놀래기:.51,문절망둑:.39,샛줄멸:.31,흰점얼룩상어:1.2,대왕곰치:1.55,로얄광대칼고기:1.04,서아프리카폐어:1.45,방가이카디널피시:.31,파자마카디널피시:.31,체리바브:.23,플래티:.25,룩다운:.59,강준치:.74,블랙파쿠:1.02,자이언트그루퍼:2.1,백기흉상어:1.6,흑기흉상어:1.6,수염상어:2.2,범무늬소녀가오리:1.7,부채가오리:1.5,
    자이언트팡가시우스:2.2,타이거쇼벨노즈:1.4,알비노자이언트구라미:1.1,푸른바다거북:1.3,골든트레발리:1.1,노랑꼬리전갱이:1.3,가물치:1.1,
    목탁수구리:2.6,지브라상어:2.7,벨루가:4.2,샌드타이거샤크:3.54,얼룩매가오리:2.74,카우노즈레이:1.6,흑가오리:2.47,
    피라루크:2.76,캘리포니아바다사자:2,참물범:1.7,시베리아철갑상어:1.86,실버아로와나:.93,전기뱀장어:1.9,
    매부리바다거북:1.2,카피바라:1.6,훔볼트펭귄:.99,험프헤드레스:1.56,작은발톱수달:1.1,두툽상어:.7,
    붉은꼬리메기:1.45,모토로담수가오리:1.22,전갱이:1.19,해파리:1.74,보름달물해파리:.73}
  // Close-up zoom set from the observation bar (1x frames the whole animal).
  const observe={zoom:1,orbit:0,tilt:0}
  function follow(i,name,p){
    if(i===18){
      const [x,y,z,yaw,pitch,fov]=gardenRoom.focus(name)??gardenRoom.view(7.5)
      Object.assign(p,{x:x+1800,y,z,yaw,pitch,fov:Math.max(.5,fov/observe.zoom)})
      return
    }
    const pt=subject(i,name)
    if(!pt)return
    const id=tank(i)
    if(i===3){
      p.z=clamp(pt.z+4.3,-12,12);p.x=300;p.y=1.63
    }else{
      p.z=i===21&&innerWidth<innerHeight?7.3:rooms[id][4]/2+(i===9?2.05:1.72)
      p.x=clamp(pt.x,id*100-rooms[id][2]*.4,id*100+rooms[id][2]*.4)
      p.y=i===21?2.24:i===14?clamp(pt.y+.09,views[i][1],4.14):views[i][1]
    }
    // Orbit: swing the camera all the way round the animal (drag or buttons),
    // kept inside the tank walls, and tilt it up or down.
    if((observe.orbit||observe.tilt)&&i!==3){
      const d=Math.max(1.2,Math.hypot(pt.x-p.x,pt.z-p.z)),a=observe.orbit
      const halfW=rooms[id][2]/2-.35,halfD=rooms[id][4]/2
      p.x=clamp(pt.x+d*Math.sin(a),id*100-halfW,id*100+halfW)
      p.z=clamp(pt.z+d*Math.cos(a),-halfD+.35,rooms[id][4]/2+1.72)
      p.y=clamp(p.y+d*Math.tan(observe.tilt)*.8,.3,rooms[id][3]-.3)
    }
    cameraAim(p,pt)
    // FOV is chosen from the approximate span of an adult and viewing distance.
    const dist=Math.hypot(pt.x-p.x,pt.y-p.y,pt.z-p.z)
    p.fov=clamp(360/PI*Math.atan((size[name]||.68)/dist/Math.min(1,innerWidth/innerHeight)),4.6,81)/observe.zoom
    p.fov=Math.max(.5,p.fov)
  }
  function update(i,clock,p,auto,followed){
    const id=tank(i)
    if(previous!==i){
      const room=id===17||id===20||id===0,river=id>=7&&id<=9||id===12||id===13||id===21
      groups.forEach((g,j)=>g.visible=id===j)
      if(balconies[id])balconies[id].visible=i===16||i===10
      scene.fog.color.setHex(id===4?0x140631:river?0x143d34:0x063664)
      scene.fog.density=room||id===18?.009:id===2?.026:.019
      sky.color.setHex(room||river?0xfff7ed:0xb3efff)
      sky.groundColor.setHex(room?0xaa9287:river?0x73664e:0x5480a6)
      previous=i
    }
    if(followed){follow(i,followed,p);return}
    if(!freeLook){
      const hero=({5:'벨루가',14:'두툽상어',19:'캘리포니아바다사자',11:'매부리바다거북',13:'카피바라'})[i]
      if(hero){
        const pt=subject(i,hero)
        if(pt){
          p.x=id*100+(pt.x-id*100)*(i===13?.74:.51)
          cameraAim(p,pt)
          if(i===13)p.pitch+=.14
          return
        }
      }
      if(i===10){
        p.x=1001.62+.86*sin(clock*.29);p.pitch=-.069;p.yaw=.089
        return
      }
    }
    if(!auto)return
    if(i===18){
      const [x,y,z,yaw,pitch,fov]=gardenRoom.view(clock)
      Object.assign(p,{x:x+1800,y,z,yaw,pitch,fov});return
    }
    if(i===3){
      p.z=11.5-clock*1.013;p.pitch=.15+.875*sin(clock*PI/22)**2
      p.yaw=.4*sin(clock*.31)
    }else if(i===9){
      p.x=900-4.84+.605*clock;p.yaw=1.02*cos(PI*clock/16)
      p.pitch=.12+.18*sin(clock*.55)
    }else if(!i)p.z=6.8-.95*clock
    else if(i===20||i===17){p.z=(i===20?6.98:6)-clock*.67;p.yaw=.29*sin(clock*.64)}
    else{
      const [x,,z,,pitch]=views[i]
      const wave=sin(clock*.32)
      p.x=id*100+x+wave*(id===2?3.25:id===13?.91:1.49)
      p.yaw=-.094*sin(clock*.34);p.pitch=pitch+.044*sin(clock*.45)
      p.z=z-(i===14?.43:1.38)*sin(.21*clock)**2
    }
  }
  function objects(i){
    const id=tank(i)
    return riverbank[id]?.pickables??[...wildlife.pickables(id),...fresh.pickables(id)]
  }
  function species(i){
    if(i===18)return ['금붕어','유금','진주린','오란다','코메트','긴날개비단잉어','소형 담수어']
    if(i===13)return ['카피바라','잉어']
    return [...new Set(objects(i).map(m=>m.userData.species))]
  }
  const picker=new T.Raycaster()
  function identify(i,ndc,camera,peek=false){
    picker.setFromCamera(ndc,camera)
    if(i===18)return gardenRoom.identify(picker.ray)
    const hit=picker.intersectObjects(objects(i),false)[0]
    if(hit){
      const info=hit.object.userData
      const name=info.byIndex?.[hit.instanceId]??info.species
      if(!info.byIndex&&!peek)target={name,mesh:hit.object,k:hit.instanceId}
      return name
    }
  }
  // The walkthrough and close-up share the same instanced animals and
  // environment. Only the visitor-side architecture changes.
  const placed=new Set()
  function mount(sections,t,camera,q){
    const ids=[]
    for(const s of sections){
      const id=tank(s.id)
      if(ids.includes(id))continue
      build(id);ids.push(id)
      const g=groups[id]
      if(g.parent!==s.slot){
        for(const layer of [g,wildlife.root(id),fresh.root(id)])if(layer){
          s.slot.add(layer);layer.position.x=0
        }
        placed.add(id)
      }
      g.visible=true;galleries[id].visible=false
      if(id===18)gardenRoom.update(t,q)
      riverbank[id]?.(t)
    }
    time.value=t
    wildlife.update(t,camera,q,ids);fresh.update(t,camera,q,ids)
  }
  function restore(){
    for(const id of placed){
      for(const layer of [groups[id],wildlife.root(id),fresh.root(id)])if(layer){
        scene.add(layer);layer.position.x=id*100
      }
      galleries[id].visible=true
    }
    previous=-1;placed.clear()
  }
  const walk=makeWalk({mount,restore,objects,identify,build:id=>build(tank(id))})
  return {get scene(){return walk.active?walk.scene:scene},active(value){if(!value)walk.stop()},walk,view,limit,update,identify,itinerary,
    follow,observe,species,free(){freeLook=true},
    makeGuide:(select,pause,track)=>guide(select,pause,species,track),
    swim(t,camera,q,i){
      const id=tank(i);time.value=t
      wildlife.update(t,camera,q,id);fresh.update(t,camera,q,id)
      riverbank[id]?.(t)
      if(id===18)gardenRoom.update(t,q)
    }}
}
