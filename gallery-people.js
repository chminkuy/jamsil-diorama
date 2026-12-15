import {rng} from './indoor-kit.js?v=r58'
// Two gallery visitors. The mannequin coordinate system faces +Z.
export function visitors(T,g,side,z,seed){
  const random=rng(1761+seed*97),pick=a=>a[Math.floor(random()*a.length)]
  const {sin,cos,max,PI}=Math,up=new T.Vector3(0,1,0),V=(...a)=>new T.Vector3(...a)
  const skin=pick([0xffc49a,0xf2b788,0xfbc096,0xedaa7c,0xbd7b54])
  const coats=[0x238da0,0x849ace,0x3b6899,0x748463,0xd77e60,0xd6ad79,0x597c9a],bright=[0xf47856,0xe78a9c,0xefbd47,0x79cda1,0x46accc,0x927aca]
  const shoes=0xe6e6dc,black=0x1e202d,white=0xf4f7ff
  const actors=new T.Object3D(),batches=[[],[],[]],geos=[new T.SphereGeometry(1,12,9),new T.CylinderGeometry(.846,1,1,10),new T.BoxGeometry()]
  function frame(parent,x=0,y=0,z=0){
    const o=new T.Object3D();parent.add(o);o.position.set(x,y,z);return o
  }
  function part(k,p,c,x,y,z,w,h,d,a=0){
    const obj=frame(p,x,y,z);obj.scale.set(w,h,d)
    if(Array.isArray(a))obj.rotation.set(...a)
    else obj.rotation.y=a
    batches[k].push({obj,c});return obj
  }
  const oval=(...a)=>part(0,...a),box=(...a)=>part(2,...a)
  function between(obj,a,b,r){
    obj.position.copy(a).lerp(b,.5);obj.scale.set(r,a.distanceTo(b),r)
    obj.quaternion.setFromUnitVectors(up,V().subVectors(b,a).normalize())
  }
  function tube(p,c,a,b,r){
    const obj=part(1,p,c,0,0,0,1,1,1)
    between(obj,V(...a),V(...b),r);return obj
  }
  const motion=[]
  for(let kid=0;kid<2;kid++){
    const base=frame(actors,side*(kid?2.105:2.035),-.003,z+side*(kid?-.366:.365))
    base.rotation.y=side*PI/2+(kid?-.091:.109)
    const scale=kid?.625+.093*random():.926+.088*random()
    base.scale.setScalar(scale)
    const hair=pick([0x29212b,0x352526,0x443027,0x282432,0x582e21]),top=pick(kid?bright:coats)
    const jeans=pick([0x263656,0x2c4964,0x705a4d,0x2b303c]),accent=pick(bright)
    const phase=seed*.725+random()*1.9
    const chest=frame(base,0,.894,0)
    const head=frame(chest,0,.636,.024)
    if(kid)head.scale.setScalar(1.167)
    for(const d of [-1,1]){
      const knee=[d*.097,.49,.014],ankle=[d*.103,.095,d*.051]
      tube(base,jeans,[d*.092,.956,0],knee,.094)
      tube(base,jeans,knee,ankle,.08)
      oval(base,jeans,...knee,.079,.083,.078)
      oval(base,shoes,ankle[0],.067,ankle[2]+.049,.083,.061,.147)
      box(base,0xb1bdc3,ankle[0],.025,ankle[2]+.045,.144,.036,.223)
      box(base,accent,ankle[0],.084,ankle[2]+.092,.131,.028,.053)
    }
    oval(chest,jeans,0,.021,0,.191,.123,.123)
    tube(chest,top,[0,-.032,0],[0,.389,0],.198).scale.z=.142
    oval(chest,top,0,.325,0,.224,.139,.146)
    tube(chest,skin,[0,.388,0],[0,.573,0],.061)
    oval(chest,white,0,.436,0,.083,.032,.077)
    oval(head,skin,0,0,0,.122,.142,.127)
    oval(head,hair,0,.078,-.024,.134,.103,.137)
    oval(head,hair,0,.02,-.071,.131,.123,.081)
    oval(head,hair,-.039,.092,.068,.093,.049,.058,[0,.138,.33])
    oval(head,skin,0,-.024,.119,.013,.014,.016)
    for(const d of [-1,1]){
      oval(head,skin,d*.118,-.01,0,.023,.035,.024)
      oval(head,hair,d*.114,.054,.026,.021,.061,.033)
      oval(head,black,d*.05,.002,.114,.012,.014,.008)
      oval(head,white,d*.05-.003,.006,.121,.0039,.004,.002)
      oval(head,0xf09178,d*.071,-.027,.098,.019,.008,.006,[0,d*.52,0])
      tube(head,hair,[d*.032,.032,.118],[d*.068,.032,.101],.004)
      tube(head,0x923d39,[0,-.063,.113],[d*.027,-.056,.111],.0038)
    }
    if(kid||random()<.33){
      const hat=pick(bright)
      oval(head,hat,0,.125,-.007,.143,.084,.151)
      oval(head,hat,0,.118,.122,.129,.012,.099,[-.107,0,0])
      oval(head,white,0,.151,.121,.024,.018,.007)
      oval(head,hat,0,.204,-.007,.014,.01,.014)
    }else if(random()<.67){
      oval(head,hair,0,-.075,-.13,.087,.187,.076,[.14,0,0])
      oval(head,accent,0,.073,-.141,.075,.027,.042)
    }
    if(kid||random()<.77){
      const bag=pick(kid?bright:coats)
      oval(chest,bag,0,.182,-.176,.163,.218,.081)
      box(chest,bag,0,.152,-.186,.234,.237,.107)
      oval(chest,accent,0,.097,-.243,.129,.089,.032)
      box(chest,white,0,.113,-.274,.069,.023,.012)
      for(const d of [-1,1]){
        tube(chest,bag,[d*.113,.232,-.192],[d*.138,.439,.031],.022)
        tube(chest,bag,[d*.138,.439,.031],[d*.137,.292,.117],.022)
        tube(chest,bag,[d*.137,.292,.117],[d*.172,.115,.066],.02)
      }
    }
    const phone=frame(chest)
    if(!kid){
      box(phone,0x23283a,0,0,0,.095,.176,.015)
      box(phone,0x26a4b8,0,0,-.008,.083,.151,.005)
      oval(phone,0x88e7fc,0,-.061,-.012,.011,.011,.003)
      oval(phone,white,0,.019,-.012,.023,.013,.003)
      box(phone,black,.021,.054,.011,.036,.048,.009)
      for(let j=0;j<2;j++)oval(phone,0x4e6889,.021,.045+j*.021,.017,.009,.009,.004)
    }
    const limbs=[-1,1].map(d=>{
      const shoulder=V(d*.189,.344,0)
      oval(chest,top,...shoulder.toArray(),.078,.076,.081)
      const upper=tube(chest,top,[0,0,0],[0,1,0],.074)
      const lower=tube(chest,top,[0,0,0],[0,1,0],.055)
      const elbow=oval(chest,top,0,0,0,.062,.066,.06)
      const palm=oval(chest,skin,0,0,0,.043,.058,.041)
      const thumb=oval(chest,skin,0,0,0,.023,.034,.017)
      const finger=kid&&d===1?tube(chest,skin,[0,0,0],[0,1,0],.012):null
      return (p,a)=>{
        const wrist=kid?d===1?V(.242,.027+.533*p,.088+.419*p):V(-.251,-.142,.058):phone.position.clone().add(V(d*.069,-.032+.017*d,0))
        const mid=shoulder.clone().lerp(wrist,.5)
        const v=wrist.clone().sub(shoulder).normalize()
        const bend=V(d*.36,-1,kid?-.5:.1)
        bend.addScaledVector(v,-v.dot(bend)).normalize()
        mid.addScaledVector(bend,Math.sqrt(max(0,.298**2-shoulder.distanceToSquared(wrist)*.25)))
        between(upper,shoulder,mid,.074);between(lower,mid,wrist,.062)
        elbow.position.copy(mid);palm.position.copy(wrist);thumb.position.copy(wrist).add(V(-d*.028,.009,.026))
        if(finger)between(finger,wrist,wrist.clone().add(V(.008,-.083+.12*p,.025+.073*p)),.014)
      }
    })
    motion.push(t=>{
      const a=t*.754+phase,p=.5+.5*sin(a)
      const lift=T.MathUtils.smoothstep(p,.17,.786)
      const point=T.MathUtils.smoothstep(p,.31,.88)
      chest.rotation.x=.044+.019*cos(a)
      head.rotation.set(kid?-.089-.179*point:.061-.183*lift,.081*cos(.68*t+phase)+(kid?-.35:.34)*(1-lift),.041*sin(a))
      if(!kid)phone.position.set(.021+.033*sin(a),.236+.364*lift,.395+.051*lift)
      for(const pose of limbs)pose(point,a)
    })
  }
  const material=new T.MeshLambertMaterial({emissive:0x151415}),col=new T.Color()
  material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', `
      outgoingLight+=diffuseColor.rgb*(.19+.17*max(0.,normal.z));
      #include <opaque_fragment>
    `)
  }
  const draws=batches.map((items,k)=>{
    const m=new T.InstancedMesh(geos[k],material,items.length)
    m.boundingSphere=new T.Sphere(V(side*2.07,.907,z),1.39);m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    items.forEach(({c},j)=>m.setColorAt(j,col.set(c)))
    g.add(m);return m
  })
  function update(t){
    motion.forEach(f=>f(t))
    actors.updateMatrixWorld(true)
    batches.forEach((items,k)=>{
      const m=draws[k]
      items.forEach(({obj},j)=>m.setMatrixAt(j,obj.matrixWorld))
      m.instanceMatrix.needsUpdate=true
    })
  }
  update(0);return update
}
