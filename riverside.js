// B1. Two riverside habitats, based on Lotte World's October 2026 photo report.
// Local dimensions and animal paths are illustrative. +Z is the public side.
import {studio,rng,tau,sign} from './indoor-kit.js?v=r64'
export function riverside(T,root,type){
  const cap=type===13,random=rng(1030+type),{sin,cos,PI,abs,sqrt,atan2,max,min}=Math
  const clock={value:0},{box,beam,ball,rod,put,blade,spray,cluster,finish}=studio(root,clock)
  const level=cap?2.24:1.25, bank=cap?.26:1.49,update=[]
  const pick=a=>a[Math.floor(random()*a.length)]
  const color=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),f)
  function mesh(root,geometry,material){
    const m=new T.Mesh(geometry,material);root.add(m);return m
  }
  const leaf=[0x396439,0x72a050,0xa2c346,0x326351,0x76b545,0x579047,0xb1c756]
  const wood=0x955b37,pale=0xddae6a,steel=0x234054
  const stones=cap?[0xaaa097,0xa38876,0xdcbaa0,0xc69d7f,0xb59685,0xd7b396]:[0x796d64,0x6b6662,0x988175,0x8b7a6e,0xb2a18d]
  const rock=(x,y,z,w,h,d,col=pick(stones),a=random()*.8)=>{
    const cliff=h>1
    put('rock',col,x,y,z,w,h,d,[(random()-.5)*(cliff?.15:.4),a,(random()-.5)*(cliff?.19:.4)])
  }
  function log(p,q,r){
    beam(0x6c412a,p,q,r)
    for(let i=0;i<11;i++){
      const x=r*.98*cos(i*tau/11),z=r*.98*sin(i*tau/11)
      beam(pick([0x884c2b,0x593925,0x955f36]),[p[0]+x,p[1],p[2]+z],[q[0]+x,q[1],q[2]+z],r*.079)
    }
  }
  function bush(x,y,z,size,n=12){
    // Leafy twigs fanning out of a low dome.
    cluster(leaf,x,y+size*.18,z,size*.42,size*.26,size*.42,n,size*.2,random,'drift',6)
  }
  // Glazed front with panel seams, a low plinth and lighting coves.
  box(steel,0,4.87,3.33,13,.26,.32)
  box(0x0c1720,0,4.78,0,12.99,.16,6.64)
  box(0x192630,0,.101,3.37,12.99,.202,.225)
  box(0x81919a,0,.207,3.36,12.98,.035,.21)
  for(let s of [-1,1]){
    box(steel,s*6.4,2.43,3.34,.2,4.8,.29)
    box(cap?0x79c2c0:0x30594d,6.435*s,2.44,-.03,.12,4.87,6.91)
    box(0x9cb1c1,s*2.94,2.42,3.412,.015,4.48,.016)
  }
  for(let x=-5;x<=5;x+=2){
    box(steel,x,4.64,1.87,1.5,.1,.62)
    box(0xfff8db,x,4.57,1.87,1.39,.05,.49,0,'lamp')
  }
  box(0xb9eeff,0,2.45,3.4,12.7,4.5,.016,0,'glass')
  for(let s of [-1,1]){
    box(0xedfdff,s*4.28,4.27,3.421,1.54,.045,.011,[0,0,.31*s],'glass')
    box(0xeaffff,s*4.29,4.36,3.421,1.54,.089,.011,[0,0,.31*s],'glass')
  }
  const backdrop=new T.PlaneGeometry(13,4.8,1,5),rgb=[]
  for(let i=0;i<12;i++){
    const v=backdrop.attributes.position.getY(i)/4.8+.5
    rgb.push(...color(cap?0xfff4da:0x809856,cap?0x63cbff:0x143643,cap?max(0,v-.51)*2:v).toArray())
  }
  backdrop.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const mural=new T.MeshBasicMaterial({vertexColors:true})
  if(cap)mural.onBeforeCompile=p=>{
    p.vertexShader='varying vec2 cloud;\n'+p.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cloud=position.xy;')
    p.fragmentShader='varying vec2 cloud;\n'+p.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 q=cloud*vec2(1.,3.);
      float a=sin(3.*q.x+sin(q.y*2.))+cos(q.y+q.x*.4)+.4*cos(q.x*5.7+q.y*2.4)+.24*sin(q.x*11.5+q.y*9.);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.78*smoothstep(.25,2.2,a));`)
  }
  mesh(root,backdrop,mural).position.set(0,2.4,-3.44)
  // Side rocks and a stepped retaining wall against the painted backdrop.
  for(let i=0;i<18;i++){
    const x=(i-8.5)*.69,y=2.71+.53*cos(x*1.18+.8)+random()*.28
    rock(x,y*.55,-2.93,.74,y*.69,.454, pick(stones),.163)
    rock(x,cap?2.36:y*.5,-2.76,.74,cap?.41:.87,.48)
    if(!cap){
      cluster(leaf,x+.25,3.95,-2.98,.42,.55,.18,9,.2,random,'drift',7)
      bush(x,2.67+random()*.56,-2.45,.84)
    }
  }
  for(let s of [-1,1])for(let i=0;i<7;i++){
    rock(s*5.97,cap?.69:1.41,-2.9+.84*i,.53,(cap?.51:.71)+random()*(cap?.64:1),.76)
    if(i<4||!cap)bush(s*5.89,cap?1.42:2.14,-2.91+.79*i,.72)
  }
  // Both the viewing face and the surface are animated. The interior is
  // left transparent so that swimmers can cross the meniscus.
  const front=cap?.58:3.38,W=cap?6.55:12.68,D=cap?3.3:3.61
  function pool(surface){
    const geo=new T.PlaneGeometry(W,surface?D:level-.19,80,surface?23:1)
    if(surface)geo.rotateX(-PI/2)
    geo.translate(0,surface?level:(level+.19)*.5,surface?front-D*.5:front)
    const mat=new T.ShaderMaterial({
      uniforms:{clock,hi:{value:level},lake:{value:new T.Color(cap?0x6ecf87:0x27c2cc)}},
      defines:{SURFACE:surface?1:0},side:T.DoubleSide,transparent:true,depthWrite:false,
      vertexShader:`uniform float clock,hi;varying vec3 p;
        void main(){p=position;
        p.y+=step(hi-.02,p.y)*(.013*sin(p.x*7.+2.*p.z+clock*2.3)+.009*sin(p.z*10.+p.x*3.-clock*1.24));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform float clock,hi;uniform vec3 lake;varying vec3 p;
        void main(){
          float t=clock*.67;
          float k=sin(p.x*5.5+sin(3.2*p.z+2.1*p.y+t)+t)+cos((p.z+p.y)*6.+sin(2.3*p.x-t)+t);
          float a=pow(max(0.,1.-abs(k)),5.);
          float y=p.y/hi;
          vec3 c=mix(lake*.32,lake,y);
          #if SURFACE
            gl_FragColor=vec4(mix(lake,vec3(.84,1.,1.),.41+a*.49),.26+a*.3);
          #else
            float l=smoothstep(hi-.036,hi+.002,p.y);
            gl_FragColor=vec4(mix(c,vec3(.82,1.,1.),l+.15*a),.39-.16*y+l*.48);
          #endif
          #include <colorspace_fragment>
        }`
    })
    mesh(root,geo,mat).renderOrder=surface?1:2
  }
  pool(false);pool(true)
  if(cap){
    // Foreground stone deck, koi pool set behind it, matching stairs.
    box(0x5f4b40,0,.097,0,12.8,.194,6.8)
    for(let j=0;j<9;j++)for(let i=0;i<16;i++){
      const x=(i-7.5)*.793,z=(j-4)*.75
      box(pick([0xc5a184,0xab8268,0xd8ac84,0xc39074]),x,.224,z,.782,.072,.739)
    }
    box(0xb5d988,0,1.259,-1.983,W,2.056,.11)
    box(0xc6ecb3,0,2.29,-2.35,W,.098,.86)
    const grass=[0x7fa84a,0x95b85a,0x6a9a44,0xa8c064,0x5e8c3e]
    for(let k=0;k<26;k++){
      const x=(k-12.5)*.251
      rock(x,2.46,-2.21,.318,.144+random()*.138,.31)
      if(k%6===1)bush(x,2.53,-2.06,.414)
    }
    // Planted ledge behind the koi pool: tufts of grass and leafy shrubs
    // between the rocks, a row of pebbles, and two small trees whose crowns
    // frame the painted sky.
    for(let k=0;k<24;k++){
      const x=(k-11.5)*.27+.08*random()
      if(k%2)cluster(leaf,x,2.52,-2.32,.17,.1,.1,4,.12+.04*random(),random,'drift',6)
      for(let j=0;j<5;j++)blade('ribbon',pick(grass),x+.24*random()-.12,2.36,-2.08-.14*random(),[(random()-.5)*.7,1,.15+.2*random()],[0,0,1],.16+.16*random(),.026,'drift')
    }
    for(let k=0;k<60;k++)rock((random()-.5)*6.3,2.36,-2.02+.05*random(),.04+.05*random(),.026,.04,pick(stones))
    for(const [tx,th,lean] of [[-2.85,1.7,.22],[3.05,1.45,-.28]]){
      const z=-2.58,top=[tx+lean,2.34+th,z+.04]
      beam(0x6b5440,[tx,2.34,z],top,.085,'wall','cone')
      for(let j=0;j<4;j++){const a=j*1.6+random()*.6;beam(0x5f4a38,[tx+.3*cos(a),2.34,z+.12*sin(a)],[tx,2.6,z],.04,'wall','cone')}
      cluster(leaf,top[0],min(4.25,top[1]+.1),z+.05,.55,.26,.32,16,.19,random,'drift',8)
      for(let j=0;j<4;j++){
        const a=j*1.57+.4+random()*.5,h=top[1]-.55+.25*random()
        const q=[tx+lean*.7+.6*cos(a),min(4.15,h+.3),z+.08+.28*sin(a)]
        beam(0x6b5440,[tx+lean*.7,h,z],q,.035,'wall','cone')
        cluster(leaf,q[0],q[1],q[2],.35,.18,.22,8,.17,random,'drift',8)
      }
      for(let j=0;j<3;j++)spray(leaf,tx+lean+.4*(j-1),min(4.05,top[1]),z+.2,[.05*(j-1),-1,.08],.5+.3*random(),.12,9,random)
    }
    box(0xd8d298,0,.329,-.77,W,.146,2.82)
    for(let i=0;i<27;i++)rock((i-13)*.259,.33,.632,.28,.135+random()*.097,.178)
    box(0xc1eee4,0,2.379,.577,W,.35,.032,0,'glass')
    box(0xcafaff,0,2.55,.58,W,.017,.017)
    for(let s of [-1,1]){
      for(let k=0;k<10;k++){
        const y=.459+.201*k
        box(pick(stones),s*3.865,y*.5,1.27-k*.342,1.21,y,.366)
        rock(s*4.493,y*.72,1.21-k*.342,.384,.452,.464)
        rock(s*3.245,y*.63,.446-k*.281,.279,.46,.291)
        // Ferns tucked into the joints of the side steps.
        if(k%3===1)cluster(leaf,s*4.32,y*.72+.33,1.21-k*.342,.2,.1,.15,5,.14,random,'drift',6)
        if(k%2)for(let j=0;j<4;j++)blade('ribbon',pick(grass),s*(4.1+.3*random()),y*.72+.24,1.21-k*.342+.15*(random()-.5),[s*(random()-.2)*.5,1,.2],[0,0,1],.13+.1*random(),.024,'drift')
      }
      for(let j=0;j<9;j++){
        const h=.24+j*.217
        box(pick([0xabbc7c,0x90ad66,0x809867]),s*3.047,h*.5+.222,.322-j*.261,.37,h,.267)
        rock(s*2.89,h+.142,.322-j*.261,.173,.141,.16,pick([0x809664,0x88a464,0x658745]))
        // Reeds and broad water leaves along the pool's green terraces.
        for(let q=0;q<4;q++)blade(q%2?'ribbon':'leaf',pick(grass),s*(2.95+.1*random()),h+.2,.322-j*.261+.18*(random()-.5),[-s*.3*random(),1,.15*(random()-.5)],[0,0,1],.15+.12*random(),q%2?.025:.06,'drift')
      }
      bush(s*4.86,.27,1.28,.48)
    }
    for(let j=0;j<300;j++){
      const s=.45+.8*random()**1.6
      rock((random()-.5)*5.8,.405+.012*s,-2.1+random()*2.63,.076*s,.048*s,.066*s,pick([0xe3c587,0xede3bf,0xd2a660,0xc9b28a,0xb79a72]))
    }
    for(let i=0;i<44;i++)rock((i-21.5)*.15+.04*random(),.3,.53+.2*random(),.09+.05*random(),.07,.08,pick(stones))
    // Loose cobbles where the side boulders meet the deck.
    for(let i=0;i<70;i++){
      const s=random()<.5?-1:1
      rock(s*(4.7+1.5*random()),.25,-2.6+5*random(),.06+.09*random(),.05+.04*random(),.07+.08*random(),pick(stones))
    }
    // Timber feeding shelter and slatted feeder.
    const sx=-5.12
    for(let s of [-1,1])for(let d of [-1,1])log([sx+s*.69,.26,d*.69],[sx+s*.69,1.84,d*.69],.049)
    for(let i=0;i<9;i++)box(i%2?0x905630:0xb17c4f,sx,1.83+.075*i,0,1.87-i*.197,.105,1.87-i*.197)
    box(0x955826,sx,.373,0,1.58,.226,1.45)
    for(let j=0;j<15;j++)box(0xdca262,2.78,.29,2.12+(j-7)*.056,1.02,.06,.046)
    bush(2.69,.35,2.13,.31)
    for(let j=0;j<15;j++){
      const a=random()*tau,r=.09+.17*random()
      const x=2.47+r*cos(a),z=2.13+r*sin(a)
      if(j%3)blade('leaf',pick(leaf),x,.385,z,[cos(a),.15,sin(a)],[0,1,0],.13,.055,'drift')
      else put('cone',0xf47d19,x,.396,z,.036,.206,.041,[1.47,0,a])
    }
    for(let side of [-1,1]){
      const a=side<0?-.12:.185,x=side*4.15,z=2.69
      box(wood,x,.38,z,1.24,.19,.392,a)
      for(let s of [-1,1]){
        box(0xb27a48,x+.147*s*sin(a),.485,z+.147*s*cos(a),1.25,.093,.101,a)
        box(0xc99552,x+.591*s*cos(a),.485,z-.591*s*sin(a),.087,.102,.297,a)
      }
      // Fill the planter with soil, grass and a few leafy sprigs.
      box(0x5a4030,x,.49,z,1.1,.04,.26,a)
      for(let j=0;j<34;j++){
        const u=(random()-.5)*1.02,v=(random()-.5)*.2
        blade('ribbon',pick(grass),x+u*cos(a)+v*sin(a),.5,z-u*sin(a)+v*cos(a),[(random()-.5)*.6,1,(random()-.5)*.6],[0,0,1],.12+.12*random(),.024,'drift')
      }
      for(let j=0;j<3;j++){const u=(j-1)*.36;cluster(leaf,x+u*cos(a),.6,z-u*sin(a),.14,.08,.08,4,.11,random,'drift',6)}
    }
  }else{
    box(0x456e6b,0,.12,0,12.8,.24,6.78)
    box(0xa78772,0,bank/2,-1.61,12.73,bank,3.21)
    for(let i=0;i<37;i++){
      let x=(i-18)*.343
      rock(x,.873,-.02,.58,.616,.33+random()*.36, pick(stones), .16)
      rock(x,.52,.16,.45,.44,.64,pick([0x45716a,0x517675,0x5a8782]))
    }
    for(let i=0;i<290;i++)rock(12.24*(random()-.5),.231,.31+random()*2.87,.063+random()*.137,.058,.09,pick([0x95bcbc,0x5c8c82,0x87b5a4,0x4c776a]))
    const x=1.08,z=-1.43
    for(let s of [-1,1]){
      log([x+s*.65,1.47,z],[x+s*.65,2.52,z],.077)
      beam(wood,[x+s*.78,2.46,z],[x,2.97,z],.081)
      beam(wood,[x,1.48,z],[x+s*.582,1.98,z],.05)
    }
    beam(wood,[x-.64,2.48,z],[x+.64,2.48,z],.072)
    beam(wood,[x,1.48,z],[x,2.93,z],.067)
    for(let j=0;j<2;j++){
      const x=j?3.55:-1.97,h=j?.45:.57
      log([x,1.45,-.63],[x,1.49+h,-.63],.51)
      rod(pale,x,1.501+h,-.63,.49,.028)
      for(let n=1;n<=3;n++)rod(n===2?0xce9564:0xb67742,x,1.517+n*.002,-.63,.491-.105*n,.003)
    }
    // Far bank: a slabby outcrop in hazy blue-grey, mossy on its ledges, with
    // a row of buttressed trees whose crowns sway under the ceiling.
    const haze=[0x6f7470,0x7d7c72,0x5f6664,0x8a877a],moss=[0x557a3a,0x6b8e3e,0x46683a]
    for(let k=0;k<6;k++){
      const y=2.42+k*.24
      for(let x=-6.4;x<6.4;){
        const w=.4+.4*random(),z=-3.27+.07*sin(x*1.7+k)
        if(sin(x*.9+k*.6)>-.55||k<3){
          rock(x+w/2,y,z,w*.6,.12+.04*random(),.17,pick(haze),(random()-.5)*.3)
          if(random()<.35)for(let j=0;j<7;j++){const a=random()*tau,l=.07+.06*random();blade('leaf',pick(moss),x+w*random(),y+.08,z+.12,[cos(a),.35+.4*random(),sin(a)*.6+.3],[0,1,0],l,l*.42,'drift')}
        }
        x+=w
      }
    }
    for(let i=0;i<6;i++){
      const x0=-5.3+i*2.1+.4*(random()-.5),z=-3.18,r0=.12+.05*random(),lean=(random()-.5)*.5
      const pt=k=>{const f=k/7;return [x0+lean*f+.07*sin(f*5+i),1.5+3.05*f,z+.06*sin(f*4)]}
      for(let k=0;k<7;k++)beam(pick([0x6f5f4d,0x5f5040]),pt(k),pt(k+1.08),r0*(1-.45*(k+.5)/7))
      for(let j=0;j<4;j++){
        const a=j*1.7+random(),l=.25+.2*random()
        beam(0x5a4a3a,[x0+l*cos(a),1.5,z+.12*sin(a)],[x0,1.86,z],r0*.5,'wall','cone')
      }
      const crowns=[pt(7),[pt(5)[0]-.6,pt(5)[1]+.45,z+.15],[pt(5)[0]+.6,pt(5)[1]+.55,z+.2]]
      crowns.slice(1).forEach(q=>beam(0x5f5040,pt(5),q,r0*.36,'wall','cone'))
      for(const [cx,cy,cz] of crowns)cluster(leaf,cx,min(4.35,cy),cz,.62,.3,.3,16,.18,random,'drift',8)
    }
    for(let j=0;j<7;j++){
      let x=(j-3)*1.67,y=4.41-.259*cos(j*3)
      beam(wood,[x-1.07,y+.11,.24],[x+1.13,y-.14,.29],.064)
      for(let k=0;k<12;k++){
        const u=x+random()*1.8-.9,h=y-random()*.28
        beam(0x4c713a,[u,4.69,.29],[u,h-.31,.439],.018)
        spray(leaf,u,h+.25,.42,[.03*cos(u*3),-1,.06],.6,.13,10,random)
      }
    }
    for(let s of [-1,1])beam(wood,[s*.661,3.81,.393],[s*.661,4.59,.393],.02)
    box(wood,0,3.59,.35,1.95,.61,.092)
    sign(root,'수달이네 ♥','',1.89,0,3.59,.403,0,'#dfae73','#532b1c')
  }
  finish()
  // Keep the rock garden and leaves entirely behind the glass.
  const trim=new T.Matrix4(),bounds=new T.Box3()
  for(const m of root.children)if(m.isInstancedMesh){
    m.geometry.computeBoundingBox()
    for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,trim)
      bounds.copy(m.geometry.boundingBox).applyMatrix4(trim)
      const shift=(lo,hi,a,b)=>max(0,lo-a)-max(0,b-hi)
      trim.elements[12]+=shift(-6.49,6.49,bounds.min.x,bounds.max.x)
      trim.elements[13]+=shift(.006,4.995,bounds.min.y,bounds.max.y)
      trim.elements[14]+=shift(-3.491,3.49,bounds.min.z,bounds.max.z)
      m.setMatrixAt(i,trim)
    }
  }
  // Narrow colour bands and coarse speckling break up the rockwork.
  for(const m of root.children)if(m.isInstancedMesh&&m.geometry.name==='stone'){
    m.material=m.material.clone()
    m.material.onBeforeCompile=p=>{
      p.vertexShader='varying vec3 rp;\n'+p.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rp=(instanceMatrix*vec4(position,1.)).xyz;')
      p.fragmentShader='varying vec3 rp;\n'+p.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       float s=sin(21.*rp.y+4.*sin(rp.z*6.+rp.x*3.)+sin(8.*rp.x));
       float grain=fract(sin(dot(floor(rp*54.),vec3(27.1,38.4,17.1)))*616.5);
       diffuseColor.rgb*=.93+.117*s+.25*(grain-.5);`)
    }
  }
  // Shared geometry for all moving faces, limbs, fish and whiskers.
  const up=new T.Vector3(0,1,0),v3=(...p)=>new T.Vector3(...p)
  const fur=new T.MeshStandardMaterial({roughness:.82,metalness:.012})
  fur.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 hairPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hairPoint=position;')
    s.fragmentShader='varying vec3 hairPoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=floor(hairPoint*vec3(170.,151.,46.));
      float g=fract(sin(dot(p,vec3(83.31,32.77,8.23)))*1213.63);
      diffuseColor.rgb*=.82+.4*g;`)
  }
  const ballGeo=new T.SphereGeometry(1,19,13),smallGeo=new T.SphereGeometry(1,9,6)
  const taper=new T.CylinderGeometry(.65,1,1,8)
  const parts=new Map(),actors=new T.Group()
  function frame(parent,x=0,y=0,z=0){
    const o=new T.Object3D();parent.add(o);o.position.set(x,y,z);return o
  }
  function part(parent,geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const o=frame(parent,x,y,z)
    o.scale.set(w,h,d);o.rotation.set(rx,ry,rz)
    if(!parts.has(geo))parts.set(geo,[])
    parts.get(geo).push({o,c})
    return o
  }
  function egg(parent,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    return part(parent,w>.09?ballGeo:smallGeo,c,x,y,z,w,h,d,rx,ry,rz)
  }
  function line(parent,c,p,q,r){
    const v=v3(...q).sub(v3(...p)),a=v3(...p).addScaledVector(v,.5)
    const o=part(parent,taper,c,...a.toArray(),r,v.length(),r)
    o.quaternion.setFromUnitVectors(up,v.normalize())
    return o
  }
  // Closed cranium and trunk profiles. Rings are (z,height,x radius,y radius).
  function body(parent,c,rings){
    const xyz=[],triangles=[],n=26
    for(let j=0;j<rings.length;j++){
      const [z,y,w,h]=rings[j]
      for(let k=0;k<n;k++){
        const a=tau*k/n
        xyz.push(w*cos(a),y+h*sin(a),z)
        if(j){
          const i=(j-1)*n+k,l=(j-1)*n+(k+1)%n
          triangles.push(i,l,i+n,l,l+n,i+n)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setIndex(triangles);geo.computeVertexNormals()
    part(parent,geo,c,0,0,0,1,1,1)
  }
  function shade(parent,x,z,w,d){
    const geo=new T.PlaneGeometry(2,2);geo.rotateX(-PI/2)
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`varying vec2 uv0;
      void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 uv0;
      void main(){float x=length(uv0*2.-1.);gl_FragColor=vec4(.06,.026,.012,.61*(1.-smoothstep(.05,1.,x)));}`
    })
    const m=mesh(parent,geo,mat)
    m.position.set(x,bank+.009,z);m.scale.set(w,1,d)
    return m
  }
  const black=0x1b1614,dark=0x422720
  function eye(parent,x,y,z,r){
    egg(parent,black,x,y,z,r,r*.92,r)
    egg(parent,0xfff9e3,x+Math.sign(x)*r*.45,y+r*.44,z+r*.72,r*.239,r*.228,r*.24)
  }
  // Two-bone legs. A limb hangs from its hip down -y; place() bends hip, knee
  // and ankle so the paw reaches a target given in the body's parent frame.
  function limb(body,x,y,z,a,b,bend){
    const hip=frame(body,x,y,z),knee=frame(hip,0,-a,0),foot=frame(knee,0,-b,0)
    return {body,hip,knee,foot,a,b,bend,y,z}
  }
  function hipAt(l){
    const {body}=l,r=body.rotation.x,c=cos(r),s=sin(r)
    return [body.position.y+l.y*c-l.z*s,body.position.z+l.y*s+l.z*c]
  }
  function place(l,tz,ty,tilt=0){
    const {body,a,b}=l,r=body.rotation.x,c=cos(r),s=sin(r),[hy,hz]=hipAt(l)
    let dy=ty-hy,dz=tz-hz;[dy,dz]=[dy*c+dz*s,-dy*s+dz*c]
    const d=min(max(sqrt(dy*dy+dz*dz),abs(a-b)+.001),(a+b)*.985),phi=atan2(dz,-dy)
    const p1=phi+l.bend*Math.acos(min(1,(a*a+d*d-b*b)/(2*a*d)))
    const kz=a*sin(p1),ky=-a*cos(p1),p2=atan2(dz-kz,ky-dy)
    l.hip.rotation.x=-p1;l.knee.rotation.x=p1-p2;l.foot.rotation.x=p2-r+tilt
  }
  // Paw offset at gait phase p: planted and sliding back for the duty part of
  // the cycle, then lifted and swung forward. Returns [dz,dy,toe pitch].
  function stride(p,duty,len,lift){
    if(p<duty)return [len*(.5-p/duty),0,0]
    const q=(p-duty)/(1-duty)
    return [-len/2*cos(PI*q),lift*sin(PI*q),.35*sin(tau*q)]
  }
  // Advance the gait by distance actually covered, so planted paws do not slide.
  function pacer(top,turn){
    let last=null,phase=0,pace=0
    return (t,x,z,yaw,cycle)=>{
      if(last){
        const dt=t-last.t
        if(dt>0&&dt<.3){
          const d=Math.hypot(x-last.x,z-last.z)+abs(yaw-last.yaw)*turn
          pace+=(min(1,d/dt/top)-pace)*min(1,dt*4)
          phase=(phase+d/(cycle*max(.35,pace)))%1
        }
      }
      last={t,x,z,yaw}
      return [phase,pace]
    }
  }
  // o: s scale, lag seconds behind the adult, dz lane offset, coat colour. Young ones
  // get a bigger head for their size and a shorter, quicker stride.
  function capybara(o={}){
    const s=o.s??1,lag=o.lag??0,dz=o.dz??0
    const animal=frame(actors),core=frame(animal),head=frame(core,0,.526,.389)
    animal.scale.setScalar(s);head.scale.setScalar(1+(1-s)*.32)
    const coat=o.coat??0xb9773f,brown=0x996036,ear=0x5f3926
    body(core,coat,[[-.628,.44,.002,.016],[-.604,.46,.119,.156],[-.537,.477,.222,.234],[-.408,.483,.269,.294],[-.24,.48,.277,.318],[-.061,.492,.263,.301],[.119,.485,.25,.282],[.305,.492,.228,.255],[.434,.529,.189,.201],[.506,.539,.112,.138],[.541,.545,.01,.021]])
    body(head,0xb37844,[[-.125,.057,.02,.01],[-.067,.082,.16,.161],[.021,.124,.202,.195],[.12,.15,.194,.174],[.225,.125,.182,.147],[.34,.102,.157,.131],[.407,.091,.135,.111],[.435,.091,.007,.04]])
    egg(head,0x875133,0,.085,.359,.166,.137,.111,.16)
    egg(head,0x6d3d2b,0,.039,.379,.142,.083,.096)
    const jaw=egg(head,0x68402a,0,-.011,.316,.139,.058,.135,.093)
    const legs=[],ears=[],shadow=shade(root,0,0,.489*s,.83*s)
    for(const s of [-1,1]){
      egg(head,dark,s*.082,.146,.449,.038,.021,.018,0,.13*s,.29*s)
      egg(head,0x513322,s*.177,.197,.171,.033,.031,.046)
      eye(head,s*.193,.198,.177,.024)
      const earBase=frame(head,s*.147,.258,.005)
      egg(earBase,ear,0,.027,0,.063,.083,.049,0,.31*s,-.34*s)
      egg(earBase,0x321d1b,.002*s,.029,.031,.048,.06,.023,0,.31*s,-.34*s)
      ears.push(earBase)
      line(head,0x301e1b,[0,.009,.47],[s*.12,.012,.416],.006)
      for(let i=0;i<5;i++)line(head,0xd4a67b,[s*.096,.047+i*.012,.42],[s*(.21+.011*i),.011+i*.019,.481-.011*i],.0016)
      for(const front of [false,true]){
        // Elbows point back, hind knees forward.
        const l=limb(core,s*.151,.38,front?.301:-.364,front?.2:.21,front?.19:.2,front?-1:1)
        egg(l.hip,front?brown:0xac6d3d,0,-.038,0,.106,.18,front?.095:.143,front?-.07:.23)
        egg(l.knee,0x67432f,0,-l.b*.45,0,.053,l.b*.62,.056)
        egg(l.foot,dark,0,0,.015,.063,.04,.095)
        const n=front?4:3
        for(let i=0;i<n;i++)egg(l.foot,0x372723,(i-(n-1)/2)*.036,-.015,.079,.019,.022,.062,0,(i-(n-1)/2)*.151)
        // Walking footfall order: left hind, left fore, right hind, right fore.
        l.offset=(s<0?0:.5)+(front?.25:0)
        legs.push(l)
      }
    }
    // A single resident moves along the front deck, then pauses and grazes.
    const gait=pacer(.3*s,.25*s)
    update.push(t=>{
      const u=(t-lag)*.19-.67,x=1.93*sin(u),a=1.14*Math.tanh(cos(u)*3.14)
      animal.position.set(x,.27,2.13+.109*sin(u*2)+dz)
      animal.rotation.y=a
      shadow.position.x=x;shadow.position.z=animal.position.z;shadow.rotation.y=a
      const [phase,pace]=gait(t,x,animal.position.z,a,.18/.62*s),w=tau*phase
      // The body rises over each supporting leg and rolls toward the planted side.
      core.position.y=.009*pace*cos(2*w)
      core.rotation.z=.02*pace*sin(w)
      core.rotation.x=.012*pace*sin(2*w+.6)
      head.rotation.set(.097+.03*pace*sin(2*w-.5)+.963*Math.pow(max(0,sin(u)),9),-.12*sin(t*.83)-.13*a,.062*sin(t*.76))
      jaw.position.y=-.011-.008*(.6+.4*sin(9*t))
      for(const l of legs){
        const [dz,dy,tilt]=stride((phase+l.offset)%1,.62,.18*pace,.05*min(1,2*pace))
        place(l,l.z+dz,.042+dy,tilt*pace)
      }
      ears[1].rotation.x=max(0,cos(3*t+lag))**18*.23
      ears[0].rotation.x=max(0,cos(2*t+1+lag*1.7))**18*.28
    })
  }
  const swimRings=[]
  if(!cap)for(let i=0;i<3;i++){
    const m=mesh(root,new T.RingGeometry(.954,1,48),new T.MeshBasicMaterial({color:0xe1ffff,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}))
    m.rotation.x=-PI*.5;m.renderOrder=3
    swimRings.push(m)
  }
  function otter(index,mode,scale){
    const swimmer=mode==='swim',animal=frame(actors),trunk=frame(animal),head=frame(trunk,0,.081,.264)
    animal.scale.setScalar(scale)
    const coat=index%2?0x62422f:0x704934,cream=0xe0c09c
    egg(trunk,coat,0,0,-.048,.128,.121,.292,.041)
    egg(trunk,coat,0,.04,.164,.106,.102,.222,-.259)
    egg(trunk,0xb89071,0,-.042,.173,.069,.039,.178,-.24)
    egg(head,coat,0,.022,.044,.121,.103,.131)
    egg(head,cream,0,-.015,.089,.109,.074,.104)
    egg(head,cream,0,-.051,.085,.096,.032,.091)
    const feet=[]
    for(const s of [-1,1]){
      egg(head,coat,.11*s,.049,-.012,.035,.036,.022,0,.37*s)
      egg(head,0x47271c,.119*s,.049,.002,.018,.024,.012,0,.37*s)
      egg(head,0xe3cda9,s*.042,-.008,.151,.057,.045,.054)
      egg(head,0x926c49,s*.066,.059,.119,.036,.019,.021,.17,.43*s)
      eye(head,s*.069,.048,.142,.018)
      for(let i=0;i<6;i++){
        const h=.015-i*.009
        line(head,0xfff3d6,[s*.061,h,.18],[s*(.169+random()*.051),h*1.56,.163+random()*.063],.00115)
      }
      line(head,dark,[0,-.029,.203],[s*.04,-.036,.193],.0041)
      for(const front of [false,true]){
        const l=limb(trunk,s*.077,-.022,front?.143:-.202,.066,.066,front?-1:1)
        egg(l.hip,coat,0,-.03,-.006,.049,.062,.058,.098)
        egg(l.knee,coat,0,-.03,0,.034,.045,.04)
        egg(l.foot,0x573527,0,0,.02,.036,.028,.064)
        for(let k=-2;k<=2;k++)egg(l.foot,0x4e3329,k*.013,-.005,.067,.009,.016,.028,0,k*.084)
        Object.assign(l,{s,front,offset:(front?.5:0)+(s>0?.08:0)})
        feet.push(l)
      }
    }
    egg(head,0x2c1f1b,0,.023,.191,.045,.024,.024)
    const tail=[]
    let parent=trunk
    for(let k=0;k<7;k++){
      const joint=frame(parent,0,k?0:-.009,k?-.057:-.265),r=.075-.009*k
      part(joint,taper,coat,0,0,-.028,r,.078,r*.91,-PI/2)
      egg(joint,coat,0,0,0,r,r*.88,r*.849)
      parent=joint;tail.push(joint)
    }
    const shadow=swimmer?null:shade(root,0,0,.215*scale,.436*scale),gait=pacer(.55,.1)
    update.push(t=>{
      const u=t*.35+index*2.31,beat=t*4.7+index
      if(swimmer){
        const x=3.97*sin(u),z=2.011+.793*cos(u),y=.999+.193*sin(u*2.04)-.21*sin(u*4)
        animal.position.set(x,y,z)
        swimRings.forEach((ring,i)=>{
          const phase=(t*.94+i/3)%1,v=u-phase*.341
          const h=.999+.193*sin(v*2.04)-.21*sin(v*4)
          ring.position.set(3.97*sin(v),level+.014,2.011+.793*cos(v))
          ring.material.opacity=.49*(1-phase)*T.MathUtils.smoothstep(h,.884,1.119)
          ring.scale.setScalar(.204+.352*phase)
        })
        animal.rotation.set(-.169*cos(u*2.04)+.274*cos(u*4),atan2(3.97*cos(u),-.793*sin(u)),.22*sin(beat*.63),'YXZ')
        head.rotation.x=-.159+.081*sin(beat)
        trunk.rotation.x=.094*sin(beat)
        // Hind feet paddle in turn, pushing with the paw open and drawing it
        // back folded; the forepaws stay tucked under the chest.
        for(const l of feet){
          const p=beat*.8+(l.s>0?PI:0),back=max(0,-cos(p))
          if(l.front){
            l.hip.rotation.set(.85+.08*sin(beat+l.s),0,l.s*.12)
            l.knee.rotation.x=-1.35;l.foot.rotation.x=.4
          }else{
            l.hip.rotation.set(1.15+.45*sin(p),0,l.s*(.25+.1*back))
            l.knee.rotation.x=-.9*back;l.foot.rotation.x=.25+.7*back
          }
        }
      }else if(mode==='perch'){
        animal.position.set(-1.97,2.075+.166*scale,-.62)
        animal.rotation.y=.62
        trunk.rotation.x=-.13-.272*(.5+.5*sin(t*.76))
        head.rotation.x=.064+.18*cos(t*1.61)
        shadow.position.set(-1.97,2.097,-.62)
        // Hind feet stay planted while it sits up; forepaws rest on the rock
        // or hang at the chest, and now and then one reaches up.
        for(const l of feet){
          if(!l.front){place(l,l.z,-.14);continue}
          const reach=.045*max(0,sin(t*.9+l.s*1.7))**6
          place(l,l.z+.02+reach*.6,max(-.14,hipAt(l)[0]-.1)+reach,reach*-4)
        }
      }else{
        const a=t*.53
        animal.position.set(1.05+1.38*sin(a),bank+.157*scale,-.361+.127*cos(a))
        animal.rotation.y=1.26*Math.tanh(3*cos(a))
        // A loping half-bound: hind paws land together, then the forepaws,
        // with the back arching between them.
        const [phase,pace]=gait(t,animal.position.x,animal.position.z,animal.rotation.y,.12*scale/.5),w=tau*phase
        trunk.position.y=.012*pace*sin(2*w)
        trunk.rotation.x=-.08*pace*sin(w)
        head.rotation.x=.064+sin(t*1.42)*.19*(1-pace)+.08*pace*sin(w)
        shadow.position.x=animal.position.x;shadow.position.z=animal.position.z
        for(const l of feet){
          const [dz,dy,tilt]=stride((phase+l.offset)%1,.5,.12*pace,.035*min(1,2*pace))
          place(l,l.z+dz,-.131+dy,tilt*pace)
        }
      }
      head.rotation.y=.23*sin(t*1.03+index)
      head.rotation.z=.117*sin(t*2.15)
      if(shadow)shadow.rotation.y=animal.rotation.y
      tail.forEach((o,k)=>{
        o.rotation.x=swimmer?.118*sin(beat-.44*k):k===0?-.152:0
        o.rotation.y=swimmer?.167*sin(beat*.71-.28*k):.21*sin(u-.15*k)
      })
    })
  }
  function koi(i){
    const obj=frame(actors),col=pick([0xff9728,0xff8b13,0xfff4d5,0xffbe34,0xf6e7c0])
    obj.name='잉어'
    obj.scale.setScalar(.72+.61*random())
    egg(obj,col,0,0,0,.05,.082,.187)
    egg(obj,0xffebbd,0,-.047,.032,.039,.039,.118)
    const tail=frame(obj,0,.007,-.142)
    for(const s of [-1,1]){
      egg(tail,col,0,.026*s,-.047,.012,.027,.071,s*.53)
      egg(obj,col,.052*s,-.017,.021,.014,.023,.071,0,-.42*s)
      egg(obj,black,.036*s,.018,.119,.012,.012,.013)
      if(i%4===2)egg(obj,0xf15d18,.039*s,.004,.012,.017,.067,.063)
    }
    egg(obj,col,0,.068,-.014,.009,.032,.059)
    const z=.537*random()-.554,alpha=tau*random(),y=.645+random()*1.329
    update.push(t=>{
      const u=t*(.139+(.09*i%1)*.143)+alpha
      obj.position.set(2.35*sin(u),y+.102*sin(u*2.4),z+.404*cos(u))
      obj.rotation.y=atan2(2.35*cos(u),-.404*sin(u))
      tail.rotation.y=.471*sin(t*8+i)
    })
  }
  if(cap){
    capybara()
    capybara({s:.66,lag:1.9,dz:-.58,coat:0xc27f49})
    capybara({s:.42,lag:3.5,dz:.52,coat:0xc88d58})
    for(let i=0;i<25;i++)koi(i)}
  else{otter(0,'swim',1.44);otter(1,'perch',1.34);otter(2,'bank',1.28)}
  const meshes=[]
  for(const [geo,items] of parts){
    const m=new T.InstancedMesh(geo,fur,items.length)
    m.frustumCulled=false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    items.forEach(({c},i)=>m.setColorAt(i,new T.Color(c)))
    m.userData.species=cap?'카피바라':'작은발톱수달'
    m.userData.byIndex=items.map(({o})=>{
      while(o&&o.parent!==actors)o=o.parent
      return o?.name||m.userData.species
    })
    m.boundingSphere=new T.Sphere(new T.Vector3(0,2,0),12)
    meshes.push({m,items});root.add(m)
  }
  function tick(t){
    clock.value=t
    for(const run of update)run(t)
    actors.updateMatrixWorld(true)
    for(const {m,items} of meshes){
      items.forEach(({o},i)=>m.setMatrixAt(i,o.matrixWorld))
      m.instanceMatrix.needsUpdate=true
    }
  }
  tick(0)
  tick.pickables=meshes.map(entry=>entry.m)
  return tick
}
