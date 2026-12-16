import {studio,rng,tau} from './indoor-kit.js?v=r68'

// The long narrow rostrum, raised eyes and paired caudal crests share a
// continuous local coordinate system. Both animals use one instanced mesh.
function tomistoma(T,uniforms){
  const pos=[],rgb=[],index=[],legs=[],random=rng(712),c=new T.Color()
  // Each limb vertex keeps its shoulder and leg number so the shader can swing it.
  let joint=[0,0,0,0]
  const {sin,cos,PI,sqrt,max,abs}=Math
  function rings(n,m,point,color){
    const base=pos.length/3
    for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
      const u=i/n,a=tau*j/m
      pos.push(...point(u,a));legs.push(...joint)
      c.set(typeof color==='function'?color(u,a):color)
      rgb.push(c.r,c.g,c.b)
      if(!i)continue
      const k=base+(i-1)*m,l=k+j,r=k+(j+1)%m
      index.push(l,r,l+m,r,r+m,l+m)
    }
  }
  function oval(x,y,z,w,h,d,col,n=8,m=5,tilt=0){
    rings(m,n,(u,a)=>{
      const t=(u-.5)*PI,b=w*sin(t),v=h*cos(a)*cos(t)
      return [x+b*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+b*sin(tilt),z+d*cos(t)*sin(a)]
    },col)
  }
  function limb(a,b,r,s,col){
    const p=new T.Vector3(...a),q=new T.Vector3(...b)
    const dir=q.clone().sub(p).normalize(),lat=new T.Vector3(0,1,0).cross(dir).normalize(),up=dir.clone().cross(lat)
    rings(6,9,(u,t)=>{
      const v=(r*(1-u)+s*u)*(.87+.17*sin(u*PI))
      return p.clone().lerp(q,u).addScaledVector(up,cos(t)*v).addScaledVector(lat,sin(t)*v).toArray()
    },col)
  }
  // x, centre height, vertical radius, half width
  function loft(profile,shade){
    rings((profile.length-1)*4,24,(u,a)=>{
      const k=u*(profile.length-1),i=Math.min(profile.length-2,Math.floor(k)),f=k-i
      const at=j=>profile[i][j]*(1-f)+profile[i+1][j]*f
      return [at(0),at(1)+at(2)*cos(a),at(3)*sin(a)]
    },shade)
  }
  const shape=[[-2.15,.004,.004,.003],[-1.88,0,.048,.023],[-1.46,.014,.092,.053],[-1.04,.015,.143,.099],[-.72,.02,.182,.167],[-.48,.028,.204,.221],[-.16,.012,.224,.279],[.16,.018,.222,.265],[.4,.033,.17,.207],[.55,.056,.134,.161],[.74,.056,.125,.177],[.88,.041,.103,.149],[1.03,.013,.052,.081],[1.36,.004,.036,.042],[1.63,.01,.035,.039],[1.71,.021,.045,.052],[1.76,.019,.01,.024]]
  loft(shape,(u,a)=>cos(a)<-.4?0xc9a777:cos(a)<.08?0x90724b:0x59402d)
  const dark=0x271e18,amber=0xd6a74e,hide=0x71503a
  for(let i=0;i<39;i++){
    const x=-2.055+i*.071,k=shape.findIndex(p=>p[0]>x),a=shape[k-1],b=shape[k]
    const at=j=>a[j]+(b[j]-a[j])*(x-a[0])/(b[0]-a[0])
    const w=at(3),h=at(2),r=Math.min(1,w/.105)
    const n=x< -1.27?1:x<-.77?2:6
    for(let j=0;j<n;j++){
      const z=(j-(n-1)/2)*1.72*w/n,y=at(1)+h*sqrt(max(.01,1-(z/w)**2))
      const ridge=n<=2||j===1||j===4
      oval(x,y,z,.046,.017*r,w*.94/n,random()<.35?0x614331:0x856341,7,4)
      if(ridge)oval(x-.009,y+.018*r,z,.039,r*(n<=2?.049:.026),.017*r,0x402e20,6,4,-.56)
    }
  }
  for(const s of [-1,1]){
    oval(.801,.127,.112*s,.097,.069,.062,hide,14,9)
    oval(.832,.145,.159*s,.034,.029,.021,dark,16,9)
    oval(.835,.147,.174*s,.023,.02,.009,amber,14,8)
    oval(.838,.147,.182*s,.004,.018,.003,0x080706)
    oval(.846,.155,.184*s,.004,.004,.003,0xffffff)
    oval(.8,.178,.131*s,.083,.021,.045,0x896340,12,6,-.07)
    oval(1.701,.057,.025*s,.025,.01,.013,dark)
    for(let i=0;i<24;i++){
      const x=.9+i*.035,z=(.04+.09*max(0,1-(x-.9)/.18)+.012*max(0,1-abs(x-1.71)/.065))*s
      const y=-.006+.003*sin(i*1.8)
      oval(x,y,z,.026,.004,.006,dark,6,4)
      if(i>2)limb([x,y+.005,z],[x+.004,y-.009-.006*(i%3),z+s*.002],.005,.0005,0xf5dfac)
    }
    for(const front of [true,false]){
      const x=front?.33:-.48,d=front?1:-1
      const a=[x,.018,.146*s],b=[x-.105*d,-.062,.345*s],p=[x+.064*d,-.16,.425*s]
      joint=[...a,(front?1:3)+(s>0?1:0)]
      limb(a,b,front?.076:.099,.071,hide)
      oval(...b,.075,.069,.073,hide)
      limb(b,p,.064,.033,0x89633f)
      oval(...p,.095,.036,.059,hide)
      for(let i=-2;i<=2;i++){
        const tip=[p[0]+d*(.175-.016*abs(i)),-.189,p[2]+i*.047]
        limb([p[0],-.17,p[2]+i*.021],tip,.019,.008,0x956f45)
        limb(tip,[tip[0]+.03*d,-.202,tip[2]],.009,.001,dark)
      }
      joint=[0,0,0,0]
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(index);geo.computeVertexNormals()
  geo.setAttribute('ghLeg',new T.Float32BufferAttribute(legs,4))
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:21,specular:0x42382c})
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader=`uniform float ghTime,ghS,ghK,ghY;uniform vec2 ghGait,ghWalk,ghTuck;uniform vec4 ghPath;uniform mat4 ghInv;
      attribute vec4 ghLeg;varying vec3 skinPt;
      vec3 ghRoll(vec3 v,float b){float c=cos(b),s=sin(b);return vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);}
      vec3 ghYaw(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c);}
      // A stadium loop: two straights joined by half circles. Returns xz and the unit tangent.
      vec4 ghAt(float s){
        float h=ghPath.z,R=ghPath.w,L=2.*h,P=2.*L+6.2831853*R;vec2 c=ghPath.xy;
        s=mod(s,P);
        if(s<L)return vec4(c.x-h+s,c.y+R,1.,0.);
        s-=L;
        if(s<3.1415927*R){float a=s/R;return vec4(c.x+h+R*sin(a),c.y+R*cos(a),cos(a),-sin(a));}
        s-=3.1415927*R;
        if(s<L)return vec4(c.x+h-s,c.y-R,-1.,0.);
        s-=L;float a=s/R;
        return vec4(c.x-h-R*sin(a),c.y-R*cos(a),-cos(a),sin(a));
      }
`+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
      float id=float(gl_InstanceID),t=ghTime+id*3.;
      float gait=mix(ghGait.x,ghGait.y,id),walk=mix(ghWalk.x,ghWalk.y,id),tuck=mix(ghTuck.x,ghTuck.y,id);
      vec3 lp=position,nn=objectNormal;float ax=position.x;
      float raise=.05*walk;
      if(ghLeg.w>.5){
        // Sprawling gait in lateral sequence: each foot is planted while the
        // limb sweeps back, then lifts and swings forward. Swimming folds the
        // limbs back against the flanks.
        float leg=ghLeg.w,side=sign(ghLeg.z);
        float ph=fract(gait+(leg<1.5?.25:leg<2.5?.75:leg<3.5?0.:.5));
        float sw=ph<.65?1.-2.*ph/.65:-cos(3.1415927*(ph-.65)/.35);
        float up=ph<.65?0.:sin(3.1415927*(ph-.65)/.35);
        float yaw=side*(walk*.34*sw-tuck*1.12),roll=-side*(walk*.5*up+tuck*.48);
        float keep=clamp((position.y+.2)/(ghLeg.y+.2),0.,1.);
        lp=ghYaw(ghRoll(position-ghLeg.xyz,roll),yaw)+ghLeg.xyz;
        lp.y+=raise*keep+tuck*.04*(1.-keep);
        nn=ghYaw(ghRoll(nn,roll),yaw);
        ax=ghLeg.x;
      }else lp.y+=raise;
      skinPt=position;
      float tail=smoothstep(.5,2.21,-ax);
      // The resting animal keeps its tail curled; walking bends the spine in a
      // standing S-wave; swimming sends a wave down the tail.
      lp.z+=(1.-id)*tail*(.54+.04*sin(t*.37+ax))+walk*.055*sin(6.2832*gait+ax*1.7);
      lp.z+=id*(.025+.2*tail*tail)*sin(t*1.25+ax*2.3);
      lp.y+=.009*sin(t*1.42)*(1.-smoothstep(.19,.65,abs(ax)));
      lp.y+=.018*sin(t*.47)*smoothstep(.53,1.7,ax);
      if(id>.5){
        // Follow the head's path so the body bends through each turn.
        vec4 q=ghAt(ghS+(ax-1.76)*ghK);
        vec3 tx=vec3(q.z,0.,q.w),nz=vec3(-q.w,0.,q.z);
        vec3 Q=vec3(q.x,ghY,q.y)+(tx*(lp.x-ax)+vec3(0.,lp.y,0.)+nz*lp.z)*ghK;
        vec3 nq=tx*nn.x+vec3(0.,nn.y,0.)+nz*nn.z;
        // The skull and snout are stiff: only the neck and body bend through a
        // turn, while the head stays straight along the tangent at its base and
        // leads the animal round.
        float stiff=smoothstep(.35,.95,ax);
        vec4 qb=ghAt(ghS+(.7-1.76)*ghK);
        vec3 tb=vec3(qb.z,0.,qb.w),nb=vec3(-qb.w,0.,qb.z);
        vec3 Qr=vec3(qb.x,ghY,qb.y)+(tb*(lp.x-.7)+vec3(0.,lp.y,0.)+nb*lp.z)*ghK;
        Q=mix(Q,Qr,stiff);
        nq=mix(nq,tb*nn.x+vec3(0.,nn.y,0.)+nb*nn.z,stiff);
        lp=(ghInv*vec4(Q,1.)).xyz;
        nn=mat3(ghInv)*nq;
      }
      objectNormal=nn;`).replace('#include <begin_vertex>','vec3 transformed=lp;')
    s.fragmentShader='varying vec3 skinPt;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=skinPt;
      float bars=sin(22.*p.x+1.38*sin(p.y*21.)+sin(19.*p.z));
      float tile=abs(sin(52.*p.x+sin(30.*p.z)))*abs(cos(57.*(p.y+abs(p.z)*.6)));
      if(p.x<.74){
        diffuseColor.rgb*=.71+.38*smoothstep(.02,.28,tile);
        diffuseColor.rgb*=1.-.65*smoothstep(.05,.42,bars)*(1.-smoothstep(-.85,.42,p.x));
      }
    `)
  }
  return new T.InstancedMesh(geo,mat,2)
}

export function gharialPool(T,root){
  const time={value:0},b=studio(root,time),{box,put,beam,rod,blade,spray,cluster}=b,rand=rng(2101)
  const {sin,cos,PI}=Math
  const level=1.18
  box(0x1d2620,0,2.5,-2.72,8,5,.18)
  box(0x40645f,0,.02,0,8,.06,5.4)
  for(const s of [-1,1])box(0x263b34,s*4,2.5,0,.16,5,5.4)
  box(0x24231f,0,4.64,0,8,.17,5.4)
  const moss=[0x4f6b2c,0x5f7d33,0x3d5a28,0x74893a]
  // Back wall: sandstone courses that bulge and step in and out, each with a
  // tint of its own, with the dark wall showing through the joints. Moss and
  // small ferns cling to every other course.
  const courses=[0x6d5140,0x86664b,0x5d4a3a,0x947454,0x6f5a45,0x7d6a52,0x5a4c3c,0x8a7258,0x6a5745,0x7b5f46,0x5c5040]
  courses.forEach((col,k)=>{
    const y=1.36+k*.315
    for(let x=-4.1;x<4.1;){
      const w=.2+rand()*.26,z=-2.5+.09*sin(x*1.3+k*.9)+.05*rand()
      put('rock',col,x+w/2,y+.04*rand(),z,w*.66,.14+.06*rand(),.2+.08*rand(),[0,(rand()-.5)*.3,(rand()-.5)*.12])
      if(k%2&&rand()<.45)for(let j=0;j<7;j++){
        const a=rand()*2*PI,l=.07+.06*rand()
        blade('leaf',moss[(k+j)%4],x+w*rand(),y+.1,z+.14+.05*rand(),[cos(a),.35+.4*rand(),sin(a)*.6+.3],[0,1,0],l,l*.42,'drift')
      }
      if(rand()<.08)for(let j=0;j<6;j++){
        const a=(j/5-.5)*2.2
        const l=.2+.06*rand()
        blade('leaf',moss[j%4],x+w/2+.05*sin(a),y-.04,z+.2,[sin(a),-.5-.3*rand(),.5],[0,.4,1],l,l*.3,'drift')
      }
      x+=w
    }
  })
  // Boulders bedded on the back of the ledge give the wall some depth.
  for(let i=0;i<16;i++){
    const x=-3.7+i*.5+.25*rand(),h=.45+.5*rand()
    put('rock',i%2?0x7a5d45:0x68503e,x,1.34+h*.35,-2.12+.2*rand(),.5+.35*rand(),h,.42+.2*rand(),[0,rand()*3,(rand()-.5)*.2])
  }
  box(0x846346,-.5,.674,-1.42,7,1.34,2.02)
  for(let i=0;i<120;i++){
    const x=rand()*7-4,s=.6+.5*rand()
    put('rock',[0x9a7753,0x84664b,0x8d6c4c][i%3],x,1.138,-.56+rand()*.36,(.3+rand()*.2)*s,.17*s,.32*s,[.04,rand(),.07])
  }
  for(let i=0;i<130;i++){
    const s=.55+.5*rand()
    put('rock',[0x655848,0x564b3d,0x6c5f4c][i%3],rand()*6.8-3.53,.26+.62*rand(),-.32+.05*rand(),(.22+.3*rand())*s,.3*s,.24*s,[.14,rand(),.09])
  }
  for(let i=0;i<220;i++){
    const s=.35+.75*rand()**1.5
    put('rock',[0x4a5543,0x536860,0x5d6656,0x434b3f][i%4],rand()*7.72-3.86,.05+.03*s,rand()*2.31,.27*s,.19*s,.34*s,[0,rand()*6,0])
  }
  // Riverbank trees: tapered, slightly bent trunks on flared buttress roots,
  // branching under the ceiling into clumps of leaves that drift with the
  // water clock. A few aerial roots and lianas hang toward the pool.
  const bark=[0x4a3424,0x3f2d20,0x56402b],green=[0x5f8a38,0x40612b,0x34552a,0x87983f,0x6f9a3f]
  // Each crown is a few dozen leafy twigs; each twig carries folded leaves
  // with a pale midrib, the same leaf the planted tanks use.
  function clump(x,y,z,rx,ry,rz,n){cluster(green,x,y,z,rx,ry,rz,n,.19+.04*rand(),rand,'drift',8)}
  for(let i=0;i<7;i++){
    const x0=-3.35+i*1.1+.3*(rand()-.5),z=-1.95+.3*rand(),lean=(rand()-.5)*.6,r0=.13+.06*rand()
    const col=bark[i%3],n=8,pt=k=>{const f=k/n;return [x0+lean*f+.08*sin(f*4+i),1.34+3.3*f,z+.1*sin(f*3+i)]}
    for(let k=0;k<n;k++)beam(col,pt(k),pt(k+1.08),r0*(1-.5*(k+.5)/n))
    for(let j=0;j<5;j++){
      const a=j/5*2*PI+rand(),l=.32+.22*rand()
      beam(0x5a3e29,[x0+l*cos(a),1.35,z+l*.6*sin(a)],[x0,1.85+.2*rand(),z],r0*.45,'wall','cone')
    }
    const crown=pt(n)
    clump(crown[0],Math.min(crown[1]-.2,4.3),crown[2],.7,.34,.5,30)
    for(let j=0;j<3;j++){
      const p=pt(5+j),s=j%2?1:-1,l=.55+.45*rand(),q=[p[0]+s*l,p[1]+.35+.2*rand(),p[2]+.25*rand()]
      beam(col,p,q,r0*.38,'wall','cone')
      clump(q[0],Math.min(q[1],4.3),q[2],.5,.26,.36,16)
      if(rand()<.7){
        const h=1.75+rand()*.9
        beam(0x5e4a33,q,[q[0]+.05,h,q[2]+.08],.012)
        spray(green,q[0]+.03,q[1]-.05,q[2]+.08,[.03,-1,.05],q[1]-.05-h,.14,16,rand)
      }
    }
  }
  // Loose leaves fill the gaps under the ceiling.
  for(let i=0;i<130;i++){
    const x=rand()*8-4,y=4.5-rand()*.45,z=-2.3+rand()*1.6
    const a=rand()*2*PI
    spray(green,x,y,z,[cos(a),-.25-.5*rand(),sin(a)*.6+.2],.3,.19,7,rand)
  }
  for(const x of [-2.4,.4,2.76]){
    rod(0x322822,x,4.19,-.51,.34,.18)
    rod(0xffdc8b,x,4.084,-.51,.297,.04,'lamp')
  }
  for(let i=0;i<3;i++)b.ball(0x423426,-1.35+.43*i,1.337,-.98+.1*i,.76,.016,.236,[0,-.27,0])
  b.finish()
  const lamp=new T.PointLight(0xffb85b,9,5,2)
  lamp.position.set(-1.48,3.32,-.54);root.add(lamp)
  const water=new T.Mesh(new T.PlaneGeometry(8,5.4).rotateX(-PI/2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:time},
    vertexShader:`varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float t;
    void main(){
      float w=sin(p.y*56.+t+sin(p.x*7.+t))+cos(p.x*16.+2.*sin(p.y*29.+t*.71)-t);
      float glint=smoothstep(1.37,2.,w);
      float gold=exp(-1.24*pow(abs(p.x+1.4+.23*w),2.));
      vec3 tint=mix(vec3(.016,.115,.146),vec3(.46,.28,.092),gold*.61);
      gl_FragColor=vec4(tint+glint*(.29+.58*gold),.57+glint*.23);
      #include <colorspace_fragment>
    }`
  }))
  water.position.y=level;root.add(water)
  const pane=new T.Mesh(new T.PlaneGeometry(8,level),new T.MeshBasicMaterial({color:0x1c7587,transparent:true,opacity:.43,depthWrite:false}))
  pane.position.set(0,level*.5,2.69);root.add(pane)
  const V2=()=>({value:new T.Vector2()})
  const u={ghTime:time,ghGait:V2(),ghWalk:V2(),ghTuck:V2(),ghS:{value:0},ghK:{value:.91},ghY:{value:1.138},
    ghPath:{value:new T.Vector4(.3,1.32,2,.8)},ghInv:{value:new T.Matrix4()}}
  const animals=tomistoma(T,u),rig=new T.Object3D()
  // Same stadium loop as the shader, for the swimmer's pick box.
  function at(s){
    const [cx,cz,h,R]=u.ghPath.value.toArray(),L=2*h,P=2*L+tau*R
    s=((s%P)+P)%P
    if(s<L)return [cx-h+s,cz+R,1,0]
    s-=L
    if(s<PI*R){const a=s/R;return [cx+h+R*sin(a),cz+R*cos(a),cos(a),-sin(a)]}
    s-=PI*R
    if(s<L)return [cx+h-s,cz-R,-1,0]
    s-=L;const a=s/R
    return [cx-h-R*sin(a),cz-R*cos(a),-cos(a),sin(a)]
  }
  const ease=p=>p*p*(3-2*p),yaw0=-.27,pivot=.49
  const fixed=[-1.3-pivot*cos(yaw0),-.965+pivot*sin(yaw0)]
  animals.userData.species='말레이가비알';animals.frustumCulled=false
  animals.boundingSphere=new T.Sphere(new T.Vector3(),6)
  root.add(animals)
  function tick(t){
    time.value=t
    // The basking animal shifts its weight every 22 s: it lifts its belly,
    // takes two strides and pivots about its hips, then settles again.
    const k=t%44,move=k>=17&&k<22?(k-17)/5:k>=39?(k-39)/5:-1
    const turn=move<0?(k<17||k>=39?-1:1):(k<22?-1+2*ease(move):1-2*ease(move))
    u.ghWalk.value.x=move<0?0:sin(PI*move)
    u.ghGait.value.x=move<0?0:(2*move)%1
    const yaw=yaw0+.12*turn
    rig.position.set(fixed[0]+pivot*cos(yaw),1.55,fixed[1]-pivot*sin(yaw));rig.rotation.y=yaw;rig.scale.setScalar(.98)
    rig.updateMatrix();animals.setMatrixAt(0,rig.matrix)
    // The swimmer glides round the pool with its legs folded back.
    const K=u.ghK.value,S=t*.16,y=1.138+.018*sin(t*1.47),[x,z,tx,tz]=at(S-1.76*K)
    u.ghS.value=S;u.ghY.value=y;u.ghTuck.value.y=1
    rig.position.set(x,y,z);rig.rotation.y=Math.atan2(-tz,tx);rig.scale.setScalar(K)
    rig.updateMatrix();animals.setMatrixAt(1,rig.matrix);u.ghInv.value.copy(rig.matrix).invert()
    animals.instanceMatrix.needsUpdate=true
  }
  tick(0);tick.pickables=[animals]
  return tick
}
