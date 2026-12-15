import * as T from './assets/three.module.min.js'

// A metre-scale, articulated crowd. Local +Z is forward and Y=0 is the sole.
export function walkers(scene,loop,mobile){
  const {sin,cos,abs,atan2,hypot,PI,min,max}=Math
  let seed=12489
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const pick=colors=>colors[Math.floor(random()*colors.length)]
  const coat=[0x247687,0xec785e,0x39619a,0xeff0df,0xf0bc4a,0xdd716c,0x6e8c61,0xbb83ab,0x49558a,0x9bc8d3]
  const pants=[0x36465b,0x5f6566,0x3e6393,0x694755,0x374558,0x623f2f,0x212d43]
  const dark=0x24202a,ivory=0xfff8eb
  const mat=new T.MeshLambertMaterial()
  const shade=new T.MeshBasicMaterial({color:0x271f36,transparent:true,opacity:.24,depthWrite:false})
  const items=new T.Group()
  items.name='송파나루길 · 산책과 휴식'
  scene.add(items)
  const budget=mobile?148:206
  function instances(geo,count,material=mat){
    const mesh=new T.InstancedMesh(geo,material,count*budget)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count=0;mesh.frustumCulled=false
    mesh.castShadow=mesh.receiveShadow=material===mat
    items.add(mesh)
    return mesh
  }
  const box=instances(new T.BoxGeometry(),11)
  const tube=instances(new T.CylinderGeometry(.89,1,1,8),16)
  const ball=instances(new T.IcosahedronGeometry(1,1),10)
  const small=instances(new T.IcosahedronGeometry(1,0),18)
  const contact=instances(new T.CircleGeometry(1,12).rotateX(-PI/2),2,shade)
  const step=new T.Object3D(),frame=new T.Matrix4(),color=new T.Color(),size=new T.Vector3()
  function part(mesh,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const i=mesh.count
    if(i>=mesh.instanceMatrix.count)return
    step.position.set(x,y,z)
    step.scale.set(w,h,d)
    step.rotation.set(rx,ry,rz)
    step.updateMatrix()
    mesh.setMatrixAt(i,step.matrix.premultiply(frame))
    if(c!=null)mesh.setColorAt(i,color.setHex(c))
    mesh.count++
  }
  function limb(c,x,y,z,a,b,d,width){
    const dy=b-y,dz=d-z,dx=a-x,len=hypot(dy,dz)
    part(tube,c,(a+x)/2,(b+y)/2,(d+z)/2,width,hypot(len,dx)+.027,width,atan2(dz,dy),0,-atan2(dx,len))
  }
  const distance=loop.getLength(),people=[]
  function person(at,lateral,speed,mode,child=false,priority=false,companion=0){
    const height=child?.64+.14*random():.92+.13*random()
    const offset=(at%1+1)%1
    const t=loop.getPointAt(offset)
    if(!speed && abs((t.x-41)*.81-(t.z-298)*.585)<26&&abs(t.z-298)<45)return
    people.push({
      at:offset,lateral,speed,mode,height,child,priority,companion,
      skin:pick([0xf1b28a,0xf4c7a2,0xe7ae8b,0xfbcfaa,0xd69976]),
      hair:pick([0x3b2c28,0x282229,0x55423c,0x241e22,0x583629,0x3e3034]),
      top:pick(coat),accent:pick(coat),trouser:pick(pants),
      long:random()<.37,hat:random()<(mode==='jog'?.76:.26),bag:random()<.42,
      phase:random()*PI*2,shoe:random()>.38?ivory:dark,late:random()
    })
  }
  // Bench and photo locations share the path's equal-arc sample positions.
  for(let i=4;i<780;i+=13){
    const u=(i+.5)/780
    if(i!==420&&random()<.49)continue
    const pair=i===420||random()<.55
    person(u,2.14,0,'sit',false,i===420,pair?-.41:0)
    if(pair)person(u,2.14,0,'sit',false,i===420,.41)
  }
  for(let i=27;i<780;i+=80)person((i+.5)/780,-1.95,0,'photo',false,i===427)
  for(const sign of [-1,1]){
    for(let i=0;i<54;i++){
      const u=.541+(i+(random()-.5)*.4)/54+(sign>0?.001:.006)
      const companions=random()<.47
      person(u,sign*(companions?.725:.91),sign*1.27,'walk')
      if(companions){
        const family=random()<.45
        person(u+sign*.56/distance,sign*1.24,sign*1.27,'walk',family)
        if(family&&random()<.6)person(u-sign*1.27/distance,sign*.97,sign*1.27,'walk')
      }
    }
    for(let i=0;i<15;i++)person(.545+(i+random()*.46)/15,sign*.23,sign*2.76,'jog')
  }
  const p=new T.Vector3(),q=new T.Vector3()
  function pose(a,seconds,near,mid,season){
    const {skin,hair,top,accent,trouser,child,height,mode,phase}=a
    const seated=mode==='sit',photo=mode==='photo',jog=mode==='jog',move=!!a.speed,winter=season===3
    const t=phase+seconds*(jog?9.45:6.02)/(child?.77:1)
    const stride=move?sin(t):0
    const hips=seated?.46/height+.083:.837-(jog?.072:.036)*stride*stride
    const slope=jog?.16:seated?.049:.013
    const y=hips+.478,z=.49*slope
    const girth=winter?.229:.206
    const turn=photo?.06*sin(seconds*.7):seated&&a.companion?Math.sign(a.companion)*(.25+.24*cos(seconds*.7+phase)):0
    const face=y+.247
    part(contact,null,0,.012,seated?.27:0,.295,1,.44)
    part(tube,top,0,hips+.218,z*.5,girth,winter?.64:.54,girth*.73,slope)
    part(mid?ball:small,top,0,y-.071,z,girth,.134,.137)
    if(mid){
      part(tube,skin,0,y+.066,z,.078,.166,.08)
      if(winter){
        part(tube,accent,0,y+.052,z,.146,.096,.143)
        part(box,accent,.083,y-.128,z+.14,.081,.34,.044,.056)
        for(let i=0;i<3;i++)part(small,ivory,-.025,y-.077-i*.104,z+.157,.015,.015,.015)
      }
    }
    const head=child?1.15:1
    part(mid?ball:small,skin,0,face,z+.023,.148*head,.18*head,.155*head)
    part(mid?ball:small,hair,0,face+.072,z-.008,.156*head,.139*head,.164*head)
    if(a.long){
      part(mid?ball:small,hair,0,face-.048,z-.105,.159,.191,.104)
      if(mid)part(small,hair,0,face+.093,z-.205,.078,.088,.083)
    }
    if(mid&&(a.hat||winter)){
      part(ball,accent,0,face+.127,z,.172,.123,.181)
      if(winter)part(small,ivory,0,face+.262,z,.051,.05,.052)
      else part(box,accent,0,face+.092,z+.159,.25,.024,.175,.06)
    }
    if(near){
      for(const side of [-1,1]){
        part(small,skin,side*.142,face-.02,z+.012,.03,.039,.029)
        part(small,dark,(side*.056+turn*.108)*head,face+.003,z+.166*head-side*turn*.06,.014,.02,.012)
      }
      part(small,0xad695d,turn*.13,face-.073,z+.161*head,.03,.009,.011,0,turn)
      if(!a.hat&&!winter)part(ball,hair,-.047,face+.096,z+.13,.099,.052,.048,0,0,.26)
    }
    if(a.bag&&mode==='walk'&&mid){
      part(ball,accent,0,y-.209,z-.179,.171,.256,.106)
      part(box,0x785345,0,y-.284,z-.255,.2,.097,.053)
      for(const s of [-1,1])part(box,0x795345,.148*s,y-.135,z+.096,.033,.37,.033,-.052,0,-.07*s)
    }
    for(const s of [-1,1]){
      const swing=s*stride,footZ=seated?.41:(jog?.371:.296)*swing
      const rise=move?max(0,s*cos(t))*(jog?.28:.11):0
      const footY=seated?.07:.064+rise,dx=.099*s
      const drop=hips-footY
      const bend=Math.sqrt(max(.0002,.411*.411-(drop*drop+footZ*footZ)*.25))
      const kneeY=seated?hips-.021:(hips+footY)*.5+bend*footZ/.80
      const kneeZ=seated?.374:footZ*.5+bend*drop/.80
      if(mid||seated){
        limb(trouser,dx,hips,0,dx,kneeY,kneeZ,.089)
        limb(season===1&&jog?skin:trouser,dx,kneeY,kneeZ,dx,footY,footZ,.069)
        part(small,trouser,dx,kneeY,kneeZ,.08,.084,.088)
        part(small,a.shoe,dx,footY,footZ+.062,.085,.064,.155)
      }else limb(trouser,dx,hips,0,dx,footY,footZ,.084)
      const shoulderX=s*(girth-.02)
      const elbowX=s*(photo?.195:.246)
      const elbowY=y-(photo?.158:jog?.225:.256)
      const elbowZ=photo?.235:seated?.061:z-.11*swing
      const handX=s*(photo?.078:seated?.121:.221)
      const handY=photo?face-.013:seated?hips+.078:jog?elbowY+.067:elbowY-.21
      const handZ=photo?.403:seated?.29:elbowZ+(jog?.198:.049)-.102*swing
      const short=season===1||jog&&!winter
      if(mid||photo||seated){
        limb(top,shoulderX,y-.047,z,elbowX,elbowY,elbowZ,winter?.088:.073)
        limb(short?skin:top,elbowX,elbowY,elbowZ,handX,handY,handZ,winter?.069:.058)
        part(small,winter&&!photo?accent:skin,handX,handY,handZ,.055,.064,.058)
      }else limb(top,shoulderX,y-.048,z,handX,handY,handZ,.063)
    }
    if(photo){
      part(box,dark,0,face,.414,.124,.223,.023)
      part(box,0x97cde5,0,face,.4,.102,.195,.008)
      part(small,0x759eab,.033,face+.07,.43,.015,.015,.009)
    }
  }
  return function update(seconds,camera,dist,hour=14,quality=1,season=0){
    if(dist>2380||camera.position.y>2200){items.visible=false;return}
    items.visible=true
    const eye=camera.position,range=[890,1750,2060,2530][quality]
    const daylight=hour<5||hour>22?.27:hour<7||hour>20?.7:1
    for(const mesh of items.children)mesh.count=0
    for(const person of people){
      if(!person.priority&&person.late>daylight)continue
      const u=T.MathUtils.euclideanModulo(person.at+seconds*person.speed/distance,1)
      loop.getPointAt(u,p)
      const d=p.distanceTo(eye)
      if(d>range)continue
      loop.getTangentAt(u,q)
      const angle=person.speed?atan2(q.x,q.z)+(person.speed<0?PI:0):atan2(q.z,-q.x)
      const scale=person.height*min(1,max(.001,(range-d)*.13))
      frame.makeRotationY(angle).scale(size.setScalar(scale)).setPosition(
        p.x-q.z*person.lateral+q.x*person.companion,.158,
        p.z+q.x*person.lateral+q.z*person.companion)
      if(d>174+quality*31){
        // A walking silhouette remains visible after individual limbs are subpixel.
        const h=person.mode==='sit'?.59:1
        part(box,person.trouser,0,.4*h,0,.38,.8*h,.29)
        part(box,person.top,0,1.1*h,0,.54,.69*h,.39)
        part(box,person.hair,0,1.534*h,0,.34,.35,.33)
      }else pose(person,seconds,d<24+quality*13,d<55+quality*29,season)
    }
    for(const mesh of items.children){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      for(const a of [mesh.instanceMatrix,mesh.instanceColor]){
        if(!a)continue
        a.clearUpdateRanges();a.addUpdateRange(0,a.itemSize*mesh.count);a.needsUpdate=true
      }
    }
  }
}

export function lights(scene,map){
  const pts=[]
  for(const [w,p] of map.roads){
    if(w<10)continue
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[a,b]=p[i]
      const l=Math.hypot(a-x,b-z),u=(a-x)/l,v=(b-z)/l
      for(let s=8;s<l;s+=26){
        const px=x+u*s-v*(w*.5+.15),pz=z+v*s+u*(w*.5+.15)
        if(pz<-1410-px*.67)continue
        pts.push(new T.Vector3(px,5.6,pz))
      }
    }
  }
  const glow=new T.PointsMaterial({size:12,transparent:true,depthWrite:false,opacity:0,color:0xffcc83,blending:T.AdditiveBlending})
  glow.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_vertex>','gl_PointSize=min(gl_PointSize,46.);\n#include <logdepthbuf_vertex>')
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       float r=distance(gl_PointCoord,vec2(.5));
       diffuseColor.a*=pow(max(0.,1.-r*2.),2.5)+.52*(1.-smoothstep(.04,.18,r));
       #include <opaque_fragment>
    `)
  }
  const flecks=new T.Points(new T.BufferGeometry().setFromPoints(pts),glow)
  scene.add(flecks)
  return n=>{flecks.visible=n>.01;glow.opacity=n*.73}
}
