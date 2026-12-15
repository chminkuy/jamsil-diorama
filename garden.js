import {studio,tau,rng} from './indoor-kit.js'

// A compact walk through 물빛정원. Repeated rows stand in for mirrored
// cabinets so the reflections never need an extra scene render.
export function garden(T,root,mobile,asset){
  const {sin,cos,PI}=Math, random=rng(772),pick=a=>a[Math.floor(random()*a.length)]
  const lamp='lamp', dark=0x060716, navy=0x0e132c, copper=0xc1804d, clock={value:0}
  // What lies on the floor of a round bowl is drawn where the eye sees it:
  // through the flat surface by Snell's law (solved along the eye ray), or
  // through the curved side wall, which widens it like a cylindrical lens.
  const bowls=[]
  for(const s of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++)bowls.push(new T.Vector2(s*(1.38+1.72*j),-16.36-1.586*i))
  const dry=studio(root,clock),wet=studio(root,clock,{uniforms:{bowls:{value:bowls}},glsl:`
    uniform vec2 bowls[${bowls.length}];
    const float N=1.333,S=1.292,R=.35;
    // Where the ray from p to the eye leaves the flat surface, and the image.
    vec3 surface(vec3 p,vec3 e,out vec3 H){
      float d=S-p.y,h=e.y-S;
      vec2 D=p.xz-e.xz;float rho=length(D);
      vec2 dir=rho>1e-5?D/rho:vec2(1.,0.);
      float lo=0.,hi=rho;
      for(int k=0;k<14;k++){
        float x=.5*(lo+hi),u=rho-x;
        if(x/sqrt(x*x+h*h)>N*u/sqrt(u*u+d*d))hi=x;else lo=x;
      }
      float x=.5*(lo+hi),u=rho-x;
      H=vec3(e.x+dir.x*x,S,e.z+dir.y*x);
      return H+normalize(H-e)*sqrt(u*u+d*d)/N;
    }
    // The instance's origin picks the bowl and the path, so that a petal
    // is never split between the surface and the side wall.
    vec3 bend(vec3 p,vec3 e,vec3 o){
      if(S-p.y<=0.)return p;
      vec2 c=bowls[0];float best=1e9;
      for(int i=0;i<${bowls.length};i++){
        vec2 q=o.xz-bowls[i];
        if(dot(q,q)<best){best=dot(q,q);c=bowls[i];}
      }
      if(e.y-S>.002&&S-o.y>0.){
        vec3 H;surface(o,e,H);
        if(length(H.xz-c)<R*.985)return surface(p,e,H);
      }
      vec2 toC=c-e.xz;float De=length(toC)-R;
      if(De<.02)return p;
      vec2 v=toC/(De+R),w=vec2(-v.y,v.x),q=p.xz-c;
      float a=dot(q,v),b=dot(q,w),s=max(R+a,.002);
      // A curved water surface (paraxial): image depth behind the front wall
      // and its lateral magnification, kept at the object's depth so that the
      // projection matches while the drawing order stays as it was.
      float image=1./(N/s-(N-1.)/R),m=N*image/s*(De+s)/(De+image);
      vec2 xz=c+v*a+w*R*tanh(b*m/R);
      return vec3(xz.x,e.y+(p.y-e.y)*(De+s)/(De+s/N),xz.y);
    }`})
  let {box,rod,put,ball,beam,blade}=dry
  function underwater(draw){
    ({box,rod,put,ball,beam,blade}=wet)
    draw()
    ;({box,rod,put,ball,beam,blade}=dry)
  }
  function finish(){dry.finish();wet.finish()}
  const fish=[],bubbles=[],glass=[],glows=[]
  const c=new T.Color()
  function add(geometry,material,x=0,y=0,z=0){
    const m=new T.Mesh(geometry,material)
    m.position.set(x,y,z);root.add(m);return m
  }
  function shader(vertexShader,fragmentShader,opt={}){
    return new T.ShaderMaterial({uniforms:{t:clock},vertexShader,fragmentShader,...opt})
  }
  const end=`
    #include <colorspace_fragment>
  }`
  const panel=`varying vec2 v;
    void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
  function attribute(g,key,values,n,instanced=true){
    const A=instanced?T.InstancedBufferAttribute:T.Float32BufferAttribute
    g.setAttribute(key,new A(new Float32Array(values),n))
  }
  function instances(base,data,keys,mat){
    const g=new T.InstancedBufferGeometry().copy(base)
    g.instanceCount=data.length
    let i=0
    for(const [key,n] of Object.entries(keys)){
      attribute(g,key,data.flatMap(v=>v.slice(i,i+n)),n)
      i+=n
    }
    const m=add(g,mat)
    m.frustumCulled=false
    return m
  }
  function glow(x,y,z,r,h,col,intensity=.2){
    glows.push([x,y,z,r,h,...c.set(col).multiplyScalar(intensity).toArray()])
  }
  function swim(x,y,z,r,range,n,palette,large=false){
    for(let i=0;i<n;i++){
      const size=(.068+random()*.048)*(large?1.38:1)
      const color=c.set(pick(palette)).multiplyScalar(.82+random()*.35).toArray()
      const row=[x,y+range*random()**1.56,z,r*(.48+.51*random()),random()*tau,
        (.39+random()*.48)*(random()>.22?1:-1),size,large?1:0,...color]
      row.floor=y
      fish.push(row)
    }
  }
  // Surface shader for the moon gate's illuminated paper screen, ink wash
  // mountains and the wooden lattice, drawn continuously around the opening.
  box(0x151535,0,-.05,-12,13,.098,37,0,lamp)
  box(dark,0,3.74,-12,13,.16,37,0,lamp)
  for(const side of [-1,1]){
    box(dark,side*3.8,1.85,6,4.98,4,.1,0,lamp)
    box(dark,side*3.8,1.85,-27.42,4.98,3.66,.2,0,lamp)
  }
  for(let s of [-1,1]) box(dark,s*6.25,1.85,-12,.1,4,37,0,lamp)
  const ink=`
    float grain(vec2 p){return fract(sin(dot(p,vec2(41.73,73.21)))*3027.);}
    float mt(float x){return .61*sin(x)+.21*sin(2.56*x+.41)+.13*cos(x*7.2)+.06*sin(x*13.7);}
    vec3 mountains(vec2 p,vec3 sky,vec3 ridge){
      vec3 col=sky;
      float x=p.x,y=p.y;
      for(int i=0;i<5;i++){
        float j=float(i);
        float d=.76-.14*j+.145*mt(x*1.85+j*5.+t*.018);
        float haze=exp(-max(0.,d-y)*6.);
        col=mix(col,ridge,(.23+.13*j)*haze*smoothstep(-.002,.005,d-y));
      }
      return col*(.88+.12*grain(floor(p*520.)));
    }`
  add(new T.PlaneGeometry(12.6,3.8),shader(panel,`
    varying vec2 v;uniform float t;${ink}
    void main(){
      vec2 p=vec2((v.x-.5)*12.6,v.y*3.8);
      float q=length(vec2(p.x,max(-1.167,p.y-1.414)));
      if(q<1.74)discard;
      vec3 blue=mix(vec3(.016,.069,.52),vec3(.54,.95,1.),.57+.4*cos(p.y*1.8+.33*t+p.x*.78));
      vec3 color=mountains(vec2(p.x,v.y),blue,vec3(.002,.012,.155));
      vec2 lattice=abs(fract(p*10.)-.5);
      vec2 w=fwidth(p)*10.;
      float l=smoothstep(.413-w.x*.5,.413+w.x*.5,lattice.x);
      float band=max(max(step(p.y,.4),step(3.24,p.y)),1.-step(.176,abs(p.y-1.86)));
      l=max(l,band*smoothstep(.438-w.y*.5,.438+w.y*.5,lattice.y));
      l=max(l,step(3.57,p.y));
      color=mix(color,vec3(.001,.003,.011),l);
      if(q<1.892) color=vec3(.003,.005,.012);
      if(abs(q-1.862)<.009) color=vec3(.086,.042,.024);
      gl_FragColor=vec4(color,1.);
    ${end}`,{side:T.DoubleSide}),0,1.9,0)
  // Blue-black joists, bracket ends, and fixed floor lighting.
  for(let i=0;i<30;i++){
    const z=-.16-i
    box(navy,0,3.48,z,12.5,.17,.115,0,lamp)
    box(0x244166,0,3.42,z+.061,3.55,.028,.008,0,lamp)
    for(let s of [-1,1])box(0x18294e,1.66*s,3.35,z,.355,.12,.21,0,lamp)
  }
  for(let x of [-1.72,0,1.72]) box(navy,x,3.53,-13,.126,.17,31,0,lamp)
  // Soft pools of colored light on dark carpet.
  const floor=add(new T.PlaneGeometry(12.5,36),shader(panel,`
    varying vec2 v;uniform float t;
    void main(){
      vec2 p=vec2(abs(v.x-.5)*12.5,36.*v.y-6.);
      float z=p.y;
      float h=exp(-pow(abs(p.x-1.54)*1.37,2.));
      float pools=.57+.43*pow(.5+.5*cos(z*6.283),3.);
      vec3 c=vec3(.002,.003,.014);
      vec3 blue=mix(vec3(.0,.089,.36),vec3(.002,.342,.48),.5+.5*sin(.53*t+z*.56));
      c+=blue*(.035+.196*h*pools)*smoothstep(-2.,1.,z)*(1.-smoothstep(10.,16.,z));
      c+=vec3(.043,.11,.47)*exp(-abs(z)*1.8)*smoothstep(.32,2.5,p.x);
      c+=vec3(.037,.007,.115)*smoothstep(13.,18.,z)*(.34+h);
      c+=vec3(.082,.019,.007)*smoothstep(19.,24.,z)*(.46+h);
      float grain=fract(sin(dot(floor(p*240.),vec2(41.73,73.21)))*3027.);
      gl_FragColor=vec4(c*(.85+.23*grain),1.);
    ${end}`),0,0,-12);floor.rotation.x=-PI/2
  const silver=[0x98fbff,0xffcbac,0xff939b,0xcce6ff,0xfff5ee],gold=[0xff5611,0xffa02a,0xfff3bc,0xff7137]
  // Light corridor. Tank side walls and all the bubble streams are batched.
  for(let s of [-1,1])for(let i=0;i<10;i++){
    const z=-1-i
    for(let j=0;j<(mobile?2:3);j++){
      const x=s*(1.61+1.83*j),r=.264
      rod(dark,x,.291,z,r+.076,.58,lamp)
      rod(0x132443,x,.593,z,r+.065,.032,lamp)
      rod(dark,x,.659,z,r+.025,.124,lamp)
      rod(0xb1faff,x,.73,z,r,.026,lamp)
      rod(0xb1ecff,x,3.084,z,r,.02,lamp)
      rod(0x101935,x,3.148,z,r+.014,.104,lamp)
      glass.push([x,1.904,z,r,2.35,0])
      swim(x,.839,z,.183,1.51,j?7:15,silver)
      for(let b=0;b<(j?72:mobile?240:415);b++)
        bubbles.push([x,.76,z,.015+.04*random(),random(),random()*tau,.24+.19*random(),random()])
      glow(x,1.9,z,1.76,4.2,0x157dff,j?.052:.093)
      glow(x,.75,z,1.28,.52,0x67eaff,.49)
    }
  }
  // Paired undulating river exhibits, the wave motifs of 일월오봉도.
  const river=(s,z)=>s*(1.87+.28*sin(z*2.06))
  for(let s of [-1,1]){
    box(dark,s*4.33,1.86,-13.19,4.15,3.68,4.17,0,lamp)
    box(dark,s*3.72,1.86,-10.93,4.15,3.68,.21,0,lamp)
    const geo=new T.PlaneGeometry(4.2,1.645,60,1)
    const v=geo.attributes.position
    for(let i=0;i<v.count;i++){
      const z=-13.18+v.getX(i)
      v.setXYZ(i,river(s,z),v.getY(i)+1.49,z)
    }
    const mat=shader(panel,`uniform float t;varying vec2 v;${ink}
      void main(){
        vec2 p=vec2(v.x*4.2,v.y);
        vec3 c=mountains(p,vec3(.09,.64,.92),vec3(.0,.027,.132));
        float waves=.05*sin(p.x*5.+t*.3)+.083*sin(p.x*2.4-t*.44);
        float cap=waves+.21;
        if(p.y<cap)c=mix(vec3(.009,.1,.22),vec3(.24,.94,1.),pow(.5+.5*cos(165.*(cap-p.y)),4.));
        c+=.34*pow(max(0.,.51+.49*sin(p.x*19.+p.y*2.+sin(p.x*27.+t))),7.)*p.y;
        gl_FragColor=vec4(c,1.);
      ${end}`,{side:T.DoubleSide})
    add(geo,mat)
    const skin=geo.clone()
    skin.translate(-.343*s,0,0)
    add(skin,shader(panel,`uniform float t;varying vec2 v;void main(){
      float glare=pow(abs(sin(v.x*14.+.12*v.y+.11*sin(t*.4))),24.);
      gl_FragColor=vec4(.62,.89,1.,.025+.15*glare);
    ${end}`,{transparent:true,depthWrite:false,side:T.DoubleSide}))
    for(let i=0;i<42;i++){
      const z=-15.28+i*.1,x=river(s,z)
      for(let y of [.661,2.316]){
        beam(0x9edfff,[x-.346*s,y,z],[river(s,z+.1)-.346*s,y,z+.1],.016,lamp)
        box(0x0c1328,x-.147*s,y+(y>1?.042:-.04),z,.44,.07,.11,0,lamp)
      }
      box(0x14253a,x-.04*s,.297,z,.505,.588,.113,0,lamp)
      if(i%3===1)swim(x-.181*s,.924,z,.073,1.124,4,silver)
    }
    glow(s*1.53,1.54,-13.17,2.16,3.9,0x1edfff,.21)
  }
  // The banqueting room beneath wisteria and the hanji lantern room.
  // Flowers follow the real tanks: papery bracts gathered into balls, layered
  // roses in the trays, and stem plants with paired leaves under blue light.
  const axis=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3(),rad=new T.Vector3(),white=new T.Color(0xffffff)
  // n petals around an axis; tilt 0 lies open, larger tilts close into a cup.
  // No two real petals match: each one varies a little in length, spacing,
  // lift and tone, which keeps a ring of them from reading as a stamped star.
  function flower(x,y,z,dir,len,n,tilt,col,twist=0,wid=len*.86,kind='petal',jit=.14){
    axis.set(...dir).normalize()
    e1.set(Math.abs(axis.y)<.9?0:1,Math.abs(axis.y)<.9?1:0,0).cross(axis).normalize()
    e2.crossVectors(axis,e1)
    for(let k=0;k<n;k++){
      const a=twist+(k+(random()-.5)*jit*2)*tau/n,t=tilt+(random()-.5)*jit*1.5
      const ct=cos(t),st=sin(t),l=len*(1+(random()-.5)*jit*1.8)
      rad.copy(e1).multiplyScalar(cos(a)).addScaledVector(e2,sin(a))
      blade(kind,c.set(col).multiplyScalar(1+(random()-.5)*jit).getHex(),x,y,z,
        [rad.x*ct+axis.x*st,rad.y*ct+axis.y*st,rad.z*ct+axis.z*st],
        [axis.x*ct-rad.x*st,axis.y*ct-rad.y*st,axis.z*ct-rad.z*st],l,wid*l/len)
    }
  }
  // Hydrangea or bougainvillea: four-sepal florets with a pale eye, packed
  // over a ball so the head reads as a dome of separate little flowers.
  function cluster(x,y,z,R,palette,n=8){
    ball(0xd9efe4,x,y,z,R*.42,R*.38,R*.42,0,lamp)
    const m=mobile?n:Math.round(n*1.5)
    for(let k=0;k<m;k++){
      const th=Math.acos(1-1.6*(k+.5)/m),ph=k*2.4+random()
      const d=[sin(th)*cos(ph),cos(th),sin(th)*sin(ph)]
      const col=c.set(pick(palette)).multiplyScalar(.85+.3*random()).getHex()
      const s=R*(mobile?.62:.5)
      flower(x+d[0]*R*.6,y+d[1]*R*.6,z+d[2]*R*.6,d,s,4,.5,col,random()*tau,s*.9)
      if(!mobile)put('bud',c.set(col).lerp(white,.6).getHex(),x+d[0]*R*.64,y+d[1]*R*.64,z+d[2]*R*.64,s*.13,s*.13,s*.13,0,lamp)
    }
  }
  const leafy=[0x3fae93,0x58c4a4,0x2f8f86,0x6fd0ad]
  // A stem bending away from its base, with leaf pairs crossing at each node.
  function stemPlant(x,y,z,h,yaw,seg=5){
    const col=pick(leafy),lean=.18+.2*random()
    let p=[x,y,z]
    for(let k=0;k<seg;k++){
      const f=(k+1)/seg,q=[x+cos(yaw)*lean*h*f*f,y+h*f,z+sin(yaw)*lean*h*f*f]
      beam(0x4f9b7c,p,q,.0032,lamp,'twig')
      const len=.064*(1-.4*f)+.012,b=yaw+k*PI/2+PI/4
      for(const d of [-1,1])blade('leaf',col,...q,[cos(b)*d*.8,.55,sin(b)*d*.8],[0,1,0],len,len*.46)
      p=q
    }
  }
  function ribbon(x,y,z,len,col=0x7fe0b8){
    const a=random()*tau,t=.12+.2*random()
    blade('ribbon',col,x,y,z,[sin(t)*cos(a),cos(t),sin(t)*sin(a)],[cos(a),0,sin(a)],len,.016,'sway')
  }
  function pebbles(x,y,z,w,n,round=false){
    for(let k=0;k<n;k++){
      const r=w/2*Math.sqrt(random()),a=random()*tau
      const dx=round?r*cos(a):(random()-.5)*w,dz=round?r*sin(a):(random()-.5)*w,s=.011+.012*random()
      put('rock',c.set(pick([0xf4f8ff,0xdfe9f7,0xffffff,0xc9d6ea])).multiplyScalar(.62+.25*random()).getHex(),x+dx,y+s*.3,z+dz,s,s*.6,s*1.1,random()*tau,lamp)
    }
  }
  // The twelve bright acrylic edges of a lit box, l deep.
  function edges(x,y,z,w,h,col=0xe6f7ff,l=w){
    for(const a of [-1,1]){
      for(const b of [-1,1])box(col,x+w/2*a,y+h/2,z+l/2*b,.007,h,.007,0,lamp)
      for(const u of [y,y+h]){
        box(col,x+w/2*a,u,z,.007,.007,l,0,lamp)
        box(col,x,u,z+l/2*a,w,.007,.007,0,lamp)
      }
    }
  }
  // Cut flowers as they float in the gallery bowls and trays, seen from above.
  const shade=(col,k)=>c.set(col).multiplyScalar(k).getHex()
  // A ring of small dots on top of a domed eye: disc florets and pollen.
  function dots(x,y,z,r,n,col,size){
    const a=random()*tau
    for(let k=0;k<n;k++){
      const b=a+k*tau/n
      put('bud',col,x+r*cos(b),y,z+r*sin(b),size,size*.8,size,0,lamp)
    }
  }
  // Two staggered rows of slim rays around a domed, speckled yellow eye.
  function daisy(x,y,z,r,col,eye=0xf2cf3a){
    const a=random()*tau,n=mobile?9:13
    flower(x,y,z,[0,1,0],r,n,.1,shade(col,.9),a,r*.3)
    if(!mobile)flower(x,y+.002,z,[0,1,0],r*.86,n,.2,col,a+PI/n,r*.28)
    ball(eye,x,y+.004,z,r*.3,r*.2,r*.3,0,lamp)
    if(!mobile)dots(x,y+.004+r*.16,z,r*.17,7,shade(eye,.7),r*.055)
  }
  // Long outer rays, a short inner ring cupped upright, then a dark disc
  // edged with a ring of pollen.
  function gerbera(x,y,z,r,col,eye=0x6b4a1e){
    const a=random()*tau
    flower(x,y,z,[0,1,0],r,mobile?12:16,.06,col,a,r*.3)
    flower(x,y+.002,z,[0,1,0],r*.78,mobile?8:12,.22,shade(col,1.1),a+.13,r*.26)
    if(!mobile)flower(x,y+.004,z,[0,1,0],r*.4,10,.75,shade(col,.78),a+.3,r*.2)
    ball(eye,x,y+.006,z,r*.24,r*.12,r*.24,0,lamp)
    if(!mobile)dots(x,y+.006+r*.08,z,r*.2,9,0xffe27a,r*.045)
  }
  // Stacked rings of pointed, scooped rays closing toward a tight bud:
  // dahlias and chrysanthemum pompons.
  function pompon(x,y,z,r,col,rings=[12,10,8,6],wid=.5){
    const a=random()*tau,list=mobile?rings.slice(0,3):rings,m=list.length
    list.forEach((n,k)=>flower(x,y+k*r*.11,z,[0,1,0],r*(1-.6*k/m),n,.12+1.15*k/m,shade(col,.8+.32*k/m),a+k*.5,r*wid*(1-.25*k/m),'quill'))
    ball(shade(col,1.15),x,y+m*r*.11,z,r*.12,r*.1,r*.12,0,lamp)
  }
  // Fringed blue tubes around a dark, purple eye.
  function cornflower(x,y,z,r,col){
    const a=random()*tau
    flower(x,y,z,[0,1,0],r,mobile?7:11,.25,col,a,r*.34,'quill')
    flower(x,y+.003,z,[0,1,0],r*.6,mobile?5:8,.75,shade(col,1.25),a+.3,r*.28,'quill')
    ball(0x1a1650,x,y+.01,z,r*.18,r*.14,r*.18,0,lamp)
  }
  const greens=[0x3f8a4a,0x5aa35a,0x2f7044,0x6cb565]
  const sets={
    blue:{under:[0x6f93d8,0x9db8ea,0xdfe7f5],heads:[
      [4,(x,y,z,r)=>cluster(x,y,z,r*.95,[0x8cb4ff,0xa8c6ff,0x7ea0f0,0xc6dcff],mobile?5:6)],
      [2,(x,y,z,r)=>daisy(x,y,z,r*1.1,0xffffff)],
      [2,(x,y,z,r)=>pompon(x,y,z,r,pick([0xb9d3ff,0xd8e6ff]))],
      [2,(x,y,z,r)=>cornflower(x,y,z,r*.8,pick([0x2438c8,0x3550e2]))],
      [1,(x,y,z,r)=>gerbera(x,y,z,r*1.15,0xfdfdff,0xd9c43a)]]},
    warm:{under:[0xe98aa5,0xf2c27a,0x7ca86a],heads:[
      [3,(x,y,z,r)=>gerbera(x,y,z,r*1.1,pick([0xff8fb3,0xff7a5c,0xffd23f,0xf56f9c]))],
      [2,(x,y,z,r)=>daisy(x,y,z,r,0xffffff)],
      [2,(x,y,z,r)=>pompon(x,y,z,r,pick([0xffa3c2,0xff86ad,0xffc0d4]),[9,7,5,3],.5)],
      [1,(x,y,z,r)=>pompon(x,y,z,r*.9,pick([0xfff3d6,0xe9d5ff]))],
      [1,(x,y,z,r)=>cluster(x,y,z,r*.85,[0xffffff,0xffe3f1,0xf6eaff],mobile?5:6)]]},
    pastel:{under:[0xd59ad8,0xb7c9ee,0x86ae78],heads:[
      [2,(x,y,z,r)=>pompon(x,y,z,r,pick([0xffb3d0,0xf7c6e4]),[9,7,5,3],.5)],
      [2,(x,y,z,r)=>pompon(x,y,z,r*.9,pick([0xd6b8ff,0xc7a6f6]))],
      [2,(x,y,z,r)=>daisy(x,y,z,r,0xffffff)],
      [2,(x,y,z,r)=>cluster(x,y,z,r*.9,[0xa8c6ff,0xc6dcff,0xffffff],mobile?5:6)],
      [1,(x,y,z,r)=>gerbera(x,y,z,r*1.1,pick([0xff8fb3,0xffd6e6]))]]}
  }
  function head(set,x,y,z,r){
    let w=random()*set.heads.reduce((s,[k])=>s+k,0)
    for(const [k,f] of set.heads)if((w-=k)<0)return f(x,y,z,r)
  }
  // A closed ring of heads, with buds and leaves filling the gaps beneath.
  // at(t) gives the point at arc length t along a path of length P.
  function garland(set,at,P,y,size){
    let t=random()*size
    while(t<P-size){
      const r=size*(.85+.35*random()),[px,pz]=at(t)
      head(set,px,y+.008*random(),pz,r)
      // A leaf or two slips out from under most heads.
      if(!mobile&&random()<.7){
        const o=random()*tau
        for(const b of [o,o+2.2+random()])blade('leaf',pick(greens),px+cos(b)*r*.5,y-.004,pz+sin(b)*r*.5,[cos(b),.12,sin(b)],[0,1,0],r*1.05,r*.48)
      }
      t+=r*1.75
    }
    for(let t=0;t<P;t+=size*1.4){
      const [px,pz]=at(t+size*.7*random())
      put('bud',pick(set.under),px,y-.01,pz,size*.8,size*.3,size*.8,random()*tau,lamp)
    }
  }
  function wreath(x,z,set){
    for(const [R,size] of mobile?[[.29,.05]]:[[.312,.037],[.248,.035]]){
      const a0=random()*tau
      garland(set,t=>[x+R*cos(a0+t/R),z+R*sin(a0+t/R)],tau*R,1.005+(R<.3?.012:0),size)
    }
  }
  function frame(x,z,y,set){
    for(const [hw,size] of mobile?[[.405,.056]]:[[.37,.043],[.446,.043]]){
      garland(set,t=>{
        const k=Math.floor(t/(2*hw))%4,u=t-Math.floor(t/(2*hw))*2*hw-hw
        const [px,pz]=[[u,-hw],[hw,u],[-u,hw],[-hw,-u]][k]
        return [x+px,z+pz]
      },8*hw,y,size)
    }
  }
  // The lit floor of a cube tank, drawn with a mandala as in the gallery.
  function mandala(x,y,z,col){
    const line=(p,q)=>beam(col,[p[0],y,p[1]],[q[0],y,q[1]],.0028,lamp,'box')
    const pol=(r,a)=>[x+r*cos(a),z+r*sin(a)]
    for(const R of [.27,.11])for(let k=0;k<24;k++)line(pol(R,k*tau/24),pol(R,(k+1)*tau/24))
    for(let p=0;p<8;p++)for(const side of [-1,1])for(let k=0;k<5;k++){
      const f=(s)=>pol(.11+.16*s,p*tau/8+side*.3*sin(PI*s))
      line(f(k/5),f((k+1)/5))
    }
    for(const d of [0,1])box(col,x,y,z,d?.003:.6,.003,d?.6:.003,0,lamp)
  }
  const pink=[0xdf509e,0xff97c8,0xfff2fb,0xea5780]
  const whites=[0xffffff,0xf6eaff,0xffe3f1,0xe9f2ff],peach=[0xfff3d6,0xffd9b0,0xffe9c4,0xfff8ee]
  for(let s of [-1,1])for(let i=0;i<6;i++){
    const round=i<3
    for(let j=0;j<3;j++){
      const warm=i===3||i===5
      // Two bowls in three wear the blue wreath, the rest a warm one.
      const blue=round&&(i+j+(s>0?1:0))%3!==0
      const base=round?(blue?0xeef5ff:0xfff1e8):warm?0xffd17e:0xfd9ee4
      if(round){
        // A wreath of cut flowers lies on the floor against the glass,
        // leaving the bright white floor open in the middle; refraction lifts
        // it toward the rim as in the gallery. White stones ring the bowl.
        const x=s*(1.38+1.72*j),z=-16.36-1.586*i
        rod(navy,x,.461,z,.43,.92,lamp)
        rod(0x4b597f,x,.926,z,.426,.042,lamp)
        rod(0xd9e1ee,x,.955,z,.47,.03,lamp)
        glass.push([x,1.137,z,.351,.343,1])
        for(let k=0;k<24;k++){
          const p=a=>[x+.35*cos(a),1.306,z+.35*sin(a)]
          beam(blue?0xc2e4ff:0xffd9c8,p(k*tau/24),p((k+1)*tau/24),.006,lamp,'box')
        }
        put('rod',0xc0dfff,x,1.292,z,.348,.005,.348,0,'glass')
        for(let k=0;k<(mobile?34:70);k++){
          const a=random()*tau,r=.37+.095*random(),q=.012+.011*random()
          put('rock',pick([0xf4f8ff,0xe3e9f2,0xffffff,0xd2dae6]),x+r*cos(a),.972+q*.3,z+r*sin(a),q,q*.6,q*1.1,random()*tau,lamp)
        }
        underwater(()=>{
          // The floor is a fine fan so that the bend follows it across.
          for(let k=0;k<6;k++)rod(base,x,.97+.0001*k,z,.355*(1-k/6),.03,lamp)
          wreath(x,z,blue?sets.blue:sets.warm)
        })
        glow(x,1.09,z,1.34,.86,base,.236)
        swim(x,1.095,z,.222,.094,3,gold,true)
        continue
      }
      // Two tiers as in the gallery: a wide lit acrylic tray of white stones
      // and flowers on a dark plinth, and a cube tank set in its middle.
      const x=s*(1.38+1.72*j)+(random()-.5)*.1,z=-16.36-1.586*i+(random()-.5)*.1
      const top=.9+(random()-.4)*.12,fl=top+.02,W=.64,H=.36
      box(navy,x,top/2,z,.86,top,.86,0,lamp)
      box(0x7fb6d8,x,top+.004,z,.98,.008,.98,0,lamp)
      box(0xbfe6ff,x,top+.045,z,.99,.09,.99,0,'glass')
      edges(x,top+.008,z,.99,.082)
      pebbles(x,top+.012,z,.95,mobile?16:30)
      // The tray is packed with flowers right up to the cube.
      frame(x,z,top+.05,warm?sets.warm:sets.pastel)
      box(0xbfe8ff,x,fl+H/2,z,W,H,W,0,'glass')
      box(0xf5f6ff,x,fl+H-.02,z,W*.99,.008,W*.99,0,'glass')
      edges(x,fl,z,W,H)
      if(i!==4){
        // An empty lit cube with a mandala on its floor, all for the goldfish.
        box(0xf1ecff,x,fl+.003,z,W,.006,W,0,lamp)
        mandala(x,fl+.008,z,0xb9a8e6)
        glow(x,fl+.18,z,1.2,.7,0xe6d8ff,.26)
      }else{
      box(0x9cc8e2,x,fl+.003,z,W,.006,W,0,lamp)
      pebbles(x,fl+.008,z,W-.04,mobile?30:55)
      // Bract clusters on two corners, stem plants and grass on the others,
      // leaving the middle of the tank to the goldfish.
      const k0=random()*4|0,corners=[[-.22,-.22],[.22,-.22],[.22,.22],[-.22,.22]]
      for(let q=0;q<4;q++){
        const [cx,cz]=corners[(q+k0)%4],px=x+cx+(random()-.5)*.03,pz=z+cz+(random()-.5)*.03
        if(q<2){
          const tip=[px+(random()-.5)*.03,fl+.15+.06*random(),pz+(random()-.5)*.03]
          beam(0x4f9b7c,[px,fl+.01,pz],tip,.004,lamp,'twig')
          for(const d of [-1,1])blade('leaf',pick(leafy),px,fl+.07,pz,[d*.7,.6,d*.3],[0,1,0],.06,.027)
          cluster(...tip,.05,warm?peach:whites,mobile?5:7)
        }else if(q===2)stemPlant(px,fl+.01,pz,.22+.06*random(),Math.atan2(cz,cx)+PI)
        else{
          stemPlant(px,fl+.01,pz,.17,Math.atan2(cz,cx)+PI)
          ribbon(px+.03,fl+.01,pz,.27);ribbon(px-.02,fl+.01,pz+.03,.23)
        }
      }
      glow(x,fl+.18,z,1.2,.7,base,.18)
      }
      glow(x,top+.05,z,1.5,.45,0xbfe9ff,.14)
      const h=2.42+random()*.51
      rod(navy,x,(3.56+h)/2,z,.006,3.56-h,lamp)
      box(pick([0xc199ff,0xadc9ff,0xf7cbfb]),x,h,z,.321,.344,.32,.09,lamp)
      for(let k=0;k<8;k++){
        const u=k*.038-.136
        box(0xece2ff,x+u+.015,h-.03+sin(u*21)*.03,z+.163-u*.09,.042,.036,.004,[0,.09,cos(u*21)*.43],lamp)
      }
      for(let d of [-1,1])box(0xf4e9ff,x,h+.168*d,z,.331,.015,.334,.09,lamp)
      glow(x,h,z,1.52,1.52,0xd482ff,.43)
      swim(x,fl+.075,z,.2,.094,2,gold,true)
    }
  }
  // Successive dimmer images seen in the mirrored side walls, projected
  // to camera-dependent depths without recursion or an auxiliary target.
  for(const side of [-1,1]){
    const m=add(new T.PlaneGeometry(11.2,3.56),shader(`
      varying vec3 ray;varying vec2 plane;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        plane=world.zy;
        ray=world.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,`
      varying vec3 ray;varying vec2 plane;
      void main(){
        vec3 c=vec3(.002,.003,.009);
        for(int i=5;i>0;i--){
          float layer=float(i);
          vec2 q=plane+ray.zy*(1.74*layer/abs(ray.x));
          float x=abs(fract((q.x+16.36)/1.586+.5)-.5);
          float h=smoothstep(16.,20.,-q.x);
          float lamp=abs(q.y-2.54-.154*sin(q.x*4.+layer));
          float nearTank=abs(q.y-1.072);
          float f=1./(layer+.33);
          vec3 k=mix(vec3(.041,.041,.076),vec3(.53,.186,.404),h);
          if(q.y<1. && x<.29)c*=.31;
          c+=k*f*(.31*exp(-nearTank*9.)+step(x,.226)*step(nearTank,.147));
          c+=vec3(.258,.162,.61)*h*f*(.32*exp(-lamp*5.)+step(x,.092)*step(lamp,.149));
        }
        gl_FragColor=vec4(c,1.);
      ${end}`),side*6.16,1.78,-20.91)
    m.rotation.y=-side*PI/2
  }
  for(let i=0;i<(mobile?305:650);i++){
    const x=10*random()-5,z=-15.03-4.97*random(),h=.23+random()*.93
    const tint=c.set(pick([0x976aff,0x3d35bd,0xba75ea,0x4544bc,0x857aea,0x465a9a])).multiplyScalar(.24+random()*.64).getHex()
    for(let k=0;k<6;k++){
      const r=.128-k*.016
      const color=c.set(tint).multiplyScalar(.13+.8*k/5).getHex()
      put('bud',color,x+.064*sin(k*2+i),3.52-h*k*.19,z+.047*cos(k*3+i),r,.133,r*.716,.51*k,lamp)
    }
    if(i%49===0){
      ball(0xe5dbff,x,3.17,z,.073,.073,.073,0,lamp)
      glow(x,3.11,z,2.67,2.42,0x9569ff,.85)
    }
  }
  // Four groups of illuminated shelves in the manner of painted chaekgado.
  const seasons=[0xfba1a5,0x6bc6ac,0xf7a559,0xa9d7f0]

  // As in the gallery: black wall shelves under cyan downlights, tall acrylic
  // tanks of black sand holding hydrangea bouquets and ryukin, with ferns,
  // celadon vases and books in between.
  const hydrangea=[[0x8fb6ff,0x7ea6f2,0xb5cdff],[0xa58cf0,0x8c72e0,0xc2aaf8],[0xf4f8ff,0xe8f0ff,0xdfeaff],[0xdff09a,0xcfe882,0xeaf6b8]]
  function fern(px,py,pz){
    rod(0x2f8f96,px,py+.07,pz,.085,.14)
    rod(0x1f5f66,px,py+.142,pz,.08,.008)
    const n=mobile?8:13
    for(let k=0;k<n;k++){
      const a=k*2.4+random()*.3,o=.25+.55*random()
      blade('leaf',pick([0x4fae5a,0x67c25e,0x3f9a4f]),px,py+.14,pz,[cos(a)*o,1-o*.55,sin(a)*o*.6],[0,1,0],.22+.08*random(),.045)
    }
  }
  for(const s of [-1,1])box(0x0d1118,s*3.32,1.68,-27.15,3.94,3.27,.18,0,lamp)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*1.9+(i<2?-1.39:1.39), color=c.set(seasons[i]).multiplyScalar(.47).getHex()
    box(c.set(seasons[i]).multiplyScalar(.12).getHex(),x,1.65,-27.044,1.857,3.06,.078,0,lamp)
    for(let s of [-1,1])box(0x10151d,x+s*.933,1.65,-26.75,.06,3.19,.65,0,lamp)
    for(let j=0;j<5;j++){
      const y=.24+j*.726
      box(0x141a22,x,y,-26.78,1.84,.053,.64,0,lamp)
      box(0x2a3440,x,y+.025,-26.452,1.84,.014,.014,0,lamp)
      if(j===4)continue
      const s=(i+j)%2===0?1:-1,u=x+.564*s,a=x-.36*s
      box(0x141a22,x+.21*s,y+.364,-26.78,.046,.732,.637,0,lamp)
      // A cyan downlight in each bay.
      for(const p of [a,u]){
        ball(0xdffcff,p,y+.69,-26.7,.03,.008,.03,0,lamp)
        glow(p,y+.4,-26.7,.9,.8,0x58e6ff,.12)
      }
      if(j===1||j===2||(j===0&&i%2)||(j===3&&i%2===0)){
        const tw=.78,th=.62,zc=-26.75,td=.46,b0=y+.03
        box(0x0a131c,a,b0+th/2,zc-td/2+.004,tw,th,.006,0,lamp)
        box(0x15161a,a,b0+.03,zc,tw-.02,.06,td-.02,0,lamp)
        for(let k=0;k<(mobile?10:18);k++)put('bud',pick([0x22242a,0x2c2e35,0x1a1b20]),a+(random()-.5)*(tw-.08),b0+.062,zc+(random()-.5)*(td-.08),.02,.012,.02,random()*6,lamp)
        box(0xbfe8ff,a,b0+th/2,zc,tw,th,td,0,'glass')
        edges(a,b0,zc,tw,th,0xd8fbff,td)
        box(0xe8feff,a,b0+th-.012,zc+td/2-.02,tw*.96,.01,.02,0,lamp)
        const side=(i+j)%2?1:-1
        if((i*3+j)%2===0){
          // A bouquet leaning to one side, branches rising above it.
          const pal=hydrangea[(i+j)%4],n=mobile?4:7
          for(let k=0;k<n;k++){
            const ox=a+side*(.12+random()*.16),oy=b0+.13+random()*.16,oz=zc+(random()-.5)*.22
            beam(0x4f7d4a,[ox,b0+.06,oz],[ox,oy,oz],.004,lamp,'twig')
            cluster(ox,oy,oz,.06+.025*random(),k%3===2?pick(hydrangea):pal,mobile?6:8)
          }
          for(let k=0;k<3;k++)stemPlant(a+side*(.05+.1*k),b0+.06,zc-.1+.08*k,.35+.1*random(),side>0?PI:0)
        }else{
          // A low garden of mixed hydrangea with lime, white and pink.
          const n=mobile?5:9
          for(let k=0;k<n;k++){
            const ox=a+(random()-.5)*(tw-.16),oz=zc-.08+(random()-.5)*.2
            cluster(ox,b0+.1+.05*random(),oz,.05+.02*random(),pick([hydrangea[2],hydrangea[3],pink.slice(1,3),hydrangea[k%2]]),mobile?5:7)
          }
          for(let k=0;k<2;k++)stemPlant(a-side*(.25+.05*k),b0+.06,zc-.12,.3+.08*random(),side>0?0:PI)
          ribbon(a+side*.3,b0+.06,zc-.15,.4);ribbon(a+side*.27,b0+.06,zc-.12,.34)
        }
        glow(a,b0+th/2,zc,1.1,.9,0x9fe8ff,.14)
        swim(a,b0+.38,zc,.14,.2,2,gold,true)
      }else{
        for(let k=0;k<6;k++){
          const ox=x-.369*s+sin(k*12.2+i)*.052
          box(pick([0x37577b,0x8b4465,0xe7cd89,0xeab490]),ox,y+.079+k*.073,-26.749,.646,.063,.414,0,lamp)
          box(0xe7d49a,ox+.214,y+.081+k*.073,-26.534,.161,.039,.02,0,lamp)
        }
      }
      const kind=(i*2+j)%3
      if(kind===0)fern(u,y+.03,-26.72)
      else if(kind===1){
        const vase=pick([0x9fcfbf,0xb7dccb,0x86bfae])
        ball(vase,u,y+.206,-26.769,.14,.17,.14)
        rod(vase,u,y+.356,-26.769,.06,.111)
        for(let k=-1;k<=1;k++){
          beam(0x33544d,[u,y+.41,-26.769],[u+k*.12,y+.56,-26.72],.006,lamp)
          cluster(u+k*.12,y+.57,-26.72,.045,hydrangea[(i+k+3)%4],mobile?5:6)
        }
      }else{
        rod(0xe9eef2,u,y+.1,-26.76,.09,.14)
        cluster(u,y+.23,-26.76,.09,hydrangea[(i+j+1)%4],mobile?7:10)
        for(const d of [-1,1])blade('leaf',pick(leafy),u,y+.16,-26.74,[d*.8,.4,.2],[0,1,0],.1,.05)
      }
    }
    glow(x,1.69,-26.846,2.66,4.93,color,.08)
  }
  finish()
  // Glass cylinders: smooth Fresnel edge, overhead and base illuminators,
  // shifting blue-to-aqua shafts. Transparent back wall is intentionally omitted.
  instances(new T.CylinderGeometry(1,1,1,40,1,true),glass,{center:3,dim:3},shader(`
    attribute vec3 center,dim;
    varying vec3 coord;varying float edge;varying float small;
    void main(){
      vec3 p=position*dim.xyx+center;
      vec4 q=modelViewMatrix*vec4(p,1.);
      coord=vec3(uv,center.z);
      edge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-q.xyz)));
      small=dim.z;
      gl_Position=projectionMatrix*q;
    }`,`
    uniform float t;varying vec3 coord;varying float edge,small;
    void main(){
      float u=coord.x,y=coord.y;
      float glow=pow(1.-abs(y),13.)+.56*pow(y,24.);
      float high=pow(edge,2.6);
      float lines=pow(abs(cos(33.*u+sin(t*.82+u*28.+y*2.)*.135)),55.);
      float phase=.5+.5*sin(t*.69+coord.z*.52);
      vec3 col=mix(vec3(.002,.064,.89),vec3(.0,.63,.87),phase);
      col=mix(col,vec3(.82,.89,.98),small);
      col+=vec3(.54,.81,1.)*(lines*.44+high)+vec3(1.)*glow;
      gl_FragColor=vec4(col,clamp(.253-.15*small+.44*high+.4*glow+.18*lines,.0,.935));
    ${end}`,{transparent:true,depthWrite:false})).renderOrder=3
  // Schooling motion. Each body and its forked tail stay in the same batch.
  const fGeo=new T.BufferGeometry(),verts=[],tints=[]
  function face(a,b,d,k){
    verts.push(...a,...b,...d);tints.push(k,k,k)
  }
  const contour=[[.53,0,0],[.36,.151,0],[.055,.213,0],[-.21,.125,0],[-.42,.055,0],[-.42,-.054,0],[-.19,-.127,0],[.161,-.168,0],[.401,-.102,0]]
  for(const s of [-1,1]){
    for(let j=0;j<contour.length;j++)face([.12,0,.106*s],contour[j],contour[(j+1)%contour.length],[1.19,1.25,.85,.64,.59,.86,1.3,1.48,1.13][j])
    for(let j=0;j<6;j++){
      const p=a=>[.31+.035*cos(a),.043+.043*sin(a),.087*s]
      face([.31,.043,.087*s],p(j*tau/6),p((j+1)*tau/6),.009)
    }
    face([.14,.084,.091*s],[.11,-.01,.124*s],[-.11,.017,.155*s],1.61)
    face([-.37,.041*s,0],[-.713,.217*s,.033*s],[-.615,0,0],.77)
  }
  face([-.37,.041,0],[-.37,-.041,0],[-.615,0,0],.86)
  face([.054,.19,0],[-.17,.334,0],[-.214,.121,0],.87)
  attribute(fGeo,'position',verts,3,false);attribute(fGeo,'tone',tints,1,false)
  const varieties={금붕어:'goldfish',유금:'ryukin',진주린:'pearl',오란다:'oranda',코메트:'comet',긴날개비단잉어:'koi'}
  const big=fish.filter(f=>f[7]),rig=new T.Object3D()
  const batches=Object.entries(varieties).map(([name,kind],index)=>{
    // Keep a single variety in each display, with six near the aisle.
    const rows=big.filter(([x,,z],i)=>z<-26?i%6===index:
      Math.round((-z-16.36)/1.586)%3+(x>0?3:0)===index)
    rows.forEach((f,i)=>{
      f.name=name
      if(f[2]<-26)return
      const n=f[2]>-20?3:2
      f[1]=f.floor+.01+.082*(i%n)/(n-1)
      f[4]=f[2]+f[0]+tau*(i%n)/n
      f[5]=.48+.1*sin(f[0]+f[2])
    })
    const {g,mat}=asset(kind),mesh=new T.InstancedMesh(g,mat,rows.length)
    mesh.name=kind;mesh.frustumCulled=false;mesh.renderOrder=1
    root.add(mesh)
    return {mesh,rows}
  })
  instances(fGeo,fish.filter(f=>!f[7]),{base:4,motion:4,tint:3},shader(`
    uniform float t;attribute vec4 base,motion;attribute vec3 tint;attribute float tone;
    varying vec3 color;
    void main(){
      float phase=motion.x+motion.y*t+.113*sin(t*1.63+motion.x);
      float s=sin(phase),c=cos(phase);
      vec3 p=position;
      p.z+=.172*pow(max(0.,-p.x*1.369),2.)*sin(t*12.+phase*8.);
      p*=motion.z;
      p.y*=1.+motion.w*(.43+.61*step(.48,-position.x));
      p.x*=1.+motion.w*.13*step(.47,-position.x);
      vec3 pt=base.xyz+vec3(c*base.w,.031*sin(phase*2.),s*base.w);
      pt+=vec3(-s*p.x+c*p.z,p.y,c*p.x+s*p.z)*vec3(sign(motion.y),1.,sign(motion.y));
      color=tint*tone;
      color+=motion.w*smoothstep(.36,.6,-position.x)*vec3(.19,.16,.091);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
    }`,`varying vec3 color;void main(){gl_FragColor=vec4(color,1.);
    ${end}`,{side:T.DoubleSide}))
  // Downsample evenly across streams on lower settings.
  for(let i=bubbles.length-1;i>0;i--){
    const k=Math.floor(random()*(i+1)), b=bubbles[i];bubbles[i]=bubbles[k];bubbles[k]=b
  }
  const bubbleGeo=new T.BufferGeometry()
  attribute(bubbleGeo,'position',bubbles.flatMap(b=>b.slice(0,3)),3,false)
  attribute(bubbleGeo,'phase',bubbles.flatMap(b=>b.slice(3,7)),4,false)
  attribute(bubbleGeo,'size',bubbles.map(b=>b[7]),1,false)
  const air=new T.Points(bubbleGeo,shader(`
    uniform float t;attribute vec4 phase;attribute float size;
    varying float br;
    void main(){
      float h=fract(phase.y+t*phase.w);
      float a=h*14.+phase.z+t*1.9;
      vec3 p=position+vec3(cos(a)*phase.x,h*2.3,sin(a)*phase.x);
      p.x+=.068*sin(h*4.7+t*.74+position.z)+.036*sin(phase.z);
      vec4 q=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*q;
      gl_PointSize=clamp((2.4+6.3*size)/(-q.z),1.,11.);
      br=(.65+.31*sin(a*4.+size))*(.35+.83*size);
    }`,`varying float br;void main(){
      float r=distance(gl_PointCoord,vec2(.5));
      gl_FragColor=vec4(.55,.92,1.,br*(1.-smoothstep(.3,.51,r)));
    ${end}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  root.add(air);air.renderOrder=4
  instances(new T.PlaneGeometry(),glows,{offset:3,scaleXY:2,rgb:3},shader(`
    attribute vec3 offset,rgb;attribute vec2 scaleXY;varying vec3 col;varying vec2 v;
    void main(){
      vec4 p=modelViewMatrix*vec4(offset,1.);
      p.xy+=position.xy*scaleXY;
      col=rgb;v=uv*2.-1.;
      gl_Position=projectionMatrix*p;
    }`,`varying vec3 col;varying vec2 v;
    void main(){
      float glow=pow(max(0.,1.-dot(v,v)),3.);
      gl_FragColor=vec4(col,glow);
    }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})).renderOrder=5
  // A nonuniform spline gives linger time to both the gate and the small tanks.
  const keys=[
    [0,0,1.43,mobile?5.29:4.37,0,.016,mobile?75:54],[1.4,0,1.48,mobile?4.35:3.72,0,.017,mobile?73:57],
    [4,.027,1.49,-.51,.013,.04,65],[6,.31,1.37,-3.9,.53,-.061,65],
    [7.5,.35,1.27,-5.88,.9,-.145,60],[9,.1,1.39,-8.31,.145,-.013,64],
    [11,-.104,1.52,-11.95,-.78,-.018,63],[12.5,-.16,1.56,-13.75,-.47,.057,63],
    [14,0,1.48,-15.27,.08,.194,67],[15.5,.165,1.54,-16.74,.61,-.089,65],
    [17,.57,1.48,-17.65,1.16,-.385,58],[18.8,.099,1.47,-19.91,.038,.06,67],
    [20.5,-.285,1.51,-21.77,-.784,-.114,66],[22,-.145,1.36,-22.98,-.186,-.054,65],
    [24,0,1.52,-23.99,0,.031,63]]
  function view(time){
    time=T.MathUtils.clamp(time,0,24)
    let i=1
    while(keys[i][0]<time)i++
    const a=keys[Math.max(0,i-2)],b=keys[i-1],d=keys[i],e=keys[Math.min(i+1,keys.length-1)]
    const step=d[0]-b[0],u=(time-b[0])/step
    return b.slice(1).map((value,k)=>{
      const j=k+1,h=(d[j]-a[j])*step/(d[0]-a[0]),l=(e[j]-b[j])*step/(e[0]-b[0])
      return value+(d[j]-value)*u*u*(3-2*u)+u*(1-u)*(h*(1-u)-l*u)
    })
  }
  function limit(p){
    p.z=T.MathUtils.clamp(p.z,-25.93,5.31)
    const w=p.z>1?2.93:p.z< -24.99?3.7:p.z< -15?.714:1.034
    p.x=T.MathUtils.clamp(p.x,-w,w)
    return p
  }
  // Match the shader phase when testing a tap against the tiny exhibit fish.
  const pt=new T.Vector3()
  function locate([x,y,z,r,a,v]){
    const phase=a+v*clock.value+.113*sin(clock.value*1.63+a)
    pt.set(x+cos(phase)*r,y+.031*sin(phase*2),z+sin(phase)*r)
    return -phase-Math.sign(v)*PI/2
  }
  function focus(name){
    const row=big.find(f=>f.name===name&&Math.abs(f[0])<2&&f[1]>f.floor+.075)
    if(!row)return
    locate(row)
    const x=Math.sign(row[0])*.75
    const span=row[6]*Math.max(1.48,2.12*innerHeight/innerWidth)
    return [x,pt.y,pt.z,Math.sign(x)*PI/2,0,2*Math.atan(span/(2*Math.abs(pt.x-x)))*180/PI]
  }
  function identify(ray){
    let distance=Infinity,selected
    for(const row of fish){
      const size=row[6]
      locate(row)
      pt.applyMatrix4(root.matrixWorld)
      const d=pt.distanceTo(ray.origin)
      if(d<distance&&ray.distanceSqToPoint(pt)<(.63*size+.008*d)**2){
        distance=d;selected=row.name||'소형 담수어'
      }
    }
    return selected
  }
  return {view,focus,limit,identify,update(seconds,quality=2){
    clock.value=seconds
    for(const {mesh,rows} of batches){
      rows.forEach((row,i)=>{
        rig.rotation.y=locate(row)
        rig.position.copy(pt);rig.scale.setScalar(row[6]);rig.updateMatrix()
        mesh.setMatrixAt(i,rig.matrix)
      })
      mesh.instanceMatrix.needsUpdate=true
    }
    bubbleGeo.setDrawRange(0,quality>0?bubbles.length:Math.ceil(bubbles.length*.59))
  }}
}
