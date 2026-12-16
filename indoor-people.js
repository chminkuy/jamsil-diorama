// The park's visitors: the same articulated, metre-scale figures that stroll the
// riverside outside (legs with knees, swinging arms, hair, faces), dressed for a
// theme park: balloons, animal-ear headbands, caps and sun hats, backpacks,
// hoodies, skirts; families, couples and friends who walk together, skaters on
// the rink, and onlookers on the galleries. Local +Z is forward, Y=0 is the sole.
// Everything is instanced; detail drops with distance so a few hundred people
// stay cheap.
import * as T from './assets/three.module.min.js'

const {sin,cos,PI,hypot,atan2,max,sqrt}=Math
const tops=[0xd84a4a,0xf0c445,0x3d7fd1,0x4caf7a,0xf28fb3,0xf4f1e8,0x6a5acd,0xff8a3d,0x2b2f3a,0x247687,0xec785e,0x9bc8d3]
const pants=[0x36465b,0x5f6566,0x3e6393,0x694755,0x374558,0x623f2f,0x212d43,0xc9bfae]
const skins=[0xf1b28a,0xf4c7a2,0xe7ae8b,0xfbcfaa,0xd69976]
const hairs=[0x3b2c28,0x282229,0x55423c,0x241e22,0x583629,0x3e3034,0x8a5a2b]
const balloons=[0xff5d5d,0xffd23f,0x4d96ff,0x6bcb77,0xc77dff,0xff9f43]
const dark=0x24202a,ivory=0xfff8eb

export function createCrowd(scene,{random,capacity}){
  const pick=a=>a[Math.floor(random()*a.length)]
  const mat=new T.MeshLambertMaterial()
  const shade=new T.MeshBasicMaterial({color:0x271f36,transparent:true,opacity:.24,depthWrite:false})
  function mesh(geo,n,material=mat){
    const m=new T.InstancedMesh(geo,material,n)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0;scene.add(m);return m
  }
  const N=capacity
  const box=mesh(new T.BoxGeometry(),N*6)
  const tube=mesh(new T.CylinderGeometry(.89,1,1,8),N*12)
  const ball=mesh(new T.IcosahedronGeometry(1,1),N*10)
  const small=mesh(new T.IcosahedronGeometry(1,0),N*12)
  const contact=mesh(new T.CircleGeometry(1,12).rotateX(-PI/2),N,shade)
  const meshes=[box,tube,ball,small,contact]
  const step=new T.Object3D(),frame=new T.Matrix4(),color=new T.Color()
  function part(m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const i=m.count
    if(i>=m.instanceMatrix.count)return
    step.position.set(x,y,z);step.scale.set(w,h,d);step.rotation.set(rx,ry,rz);step.updateMatrix()
    m.setMatrixAt(i,step.matrix.premultiply(frame))
    if(c!=null)m.setColorAt(i,color.setHex(c))
    m.count++
  }
  function limb(c,x,y,z,a,b,d,width){
    const dy=b-y,dz=d-z,dx=a-x,len=hypot(dy,dz)
    part(tube,c,(a+x)/2,(b+y)/2,(d+z)/2,width,hypot(len,dx)+.027,width,atan2(dz,dy),0,-atan2(dx,len))
  }

  // A fresh look. Kids are smaller and favour ears, balloons and backpacks.
  function look(kid=false){
    const female=random()<.5
    return {
      kid,size:kid?.62+.14*random():.93+.12*random(),
      skin:pick(skins),hair:pick(hairs),top:pick(tops),accent:pick(tops),trouser:pick(pants),
      shoe:random()>.4?ivory:dark,
      long:female?random()<.72:random()<.04,
      skirt:female&&!kid&&random()<.24,
      hat:random()<(kid?.34:.2)?pick(kid?[2,2,1,3]:[1,1,2,3]):0,
      bag:random()<(kid?.6:.42),
      balloon:random()<(kid?.3:.05)?pick(balloons):0,
      hood:random()<.14,
      short:random()<.28
    }
  }

  const people=[]
  function add(o){
    const p={x:0,y:0,z:0,rot:0,gait:0,pace:1,lean:0,phase:random()*PI*2,...look(),...o}
    p.sense=random()<.5?-1:1
    people.push(p);return p
  }

  // gait: 0 standing, 1 walking, 2 skating, 3 taking a photo
  function figure(a,t,near,mid){
    const {skin,hair,top,accent,trouser,kid,gait}=a
    const walk=gait===1,skate=gait===2,photo=gait===3
    const ph=a.phase+t*(walk?6.02*a.pace:skate?1.5:1)/(kid?.8:1)
    const stride=walk?sin(ph):skate?.55*sin(ph):0
    const hips=a.sit?.52:.837-(walk?.036*stride*stride:skate?.1:0)
    const slope=skate?.24:walk?.013:.0
    const y=hips+.478,z=.49*slope
    const girth=.206
    const turn=photo?.06*sin(t*.7):.5*sin(t*.4+a.phase)*.2
    const face=y+.247
    if(!a.sit)part(contact,null,0,.012,0,.295,1,.44)
    // torso, hips and neck
    part(tube,top,0,hips+.218,z*.5,girth,.54,girth*.73,slope)
    part(mid?ball:small,top,0,y-.071,z,girth,.134,.137)
    if(mid)part(tube,skin,0,y+.066,z,.078,.166,.08)
    if(a.hood&&mid)part(ball,top,0,y+.01,z-.12,.17,.1,.1)
    if(a.skirt)part(tube,accent,0,hips-.1,0,.27,.34,.22)
    // head, hair and face
    const head=kid?1.15:1
    part(mid?ball:small,skin,0,face,z+.023,.148*head,.18*head,.155*head)
    part(mid?ball:small,hair,0,face+.072,z-.008,.156*head,.139*head,.164*head)
    if(a.long){
      part(mid?ball:small,hair,0,face-.048,z-.105,.159,.191,.104)
      if(mid&&kid)for(const s of [-1,1])part(small,hair,s*.15,face+.04,z-.02,.06,.07,.06)
      else if(mid)part(small,hair,0,face+.093,z-.205,.078,.088,.083)
    }
    if(mid&&a.hat){
      if(a.hat===1){part(ball,accent,0,face+.127,z,.172,.123,.181);part(box,accent,0,face+.092,z+.159,.25,.024,.175,.06)}
      else if(a.hat===2){
        for(const s of [-1,1])part(ball,accent,s*.088,face+.215,z-.01,.07,.085,.04)
        part(tube,ivory,0,face+.13,z-.005,.165,.03,.15)
      }else{part(ball,ivory,0,face+.12,z,.16,.1,.165);part(tube,ivory,0,face+.105,z,.27,.02,.27)}
    }
    if(near){
      for(const s of [-1,1]){
        part(small,skin,s*.142,face-.02,z+.012,.03,.039,.029)
        part(small,dark,(s*.056+turn*.108)*head,face+.003,z+.166*head-s*turn*.06,.014,.02,.012)
      }
      part(small,0xad695d,turn*.13,face-.073,z+.161*head,.03,.009,.011,0,turn)
    }
    if(a.bag&&mid&&!photo){
      const k=kid?1.2:1
      part(ball,accent,0,y-.2,z-.179,.171*k,.256*k,.106*k)
      for(const s of [-1,1])part(box,0x795345,.148*s,y-.135,z+.096,.033,.37,.033,-.052,0,-.07*s)
    }
    // legs and arms
    for(const s of [-1,1]){
      const swing=s*stride
      const footZ=a.sit?.34:(skate?.3:.296)*swing,rise=walk?max(0,s*cos(ph))*.11:0
      const footY=a.sit?.12:.064+rise,dx=(skate?.14:.099)*s
      const drop=hips-footY
      const bend=sqrt(max(.0002,.411*.411-(drop*drop+footZ*footZ)*.25))
      const kneeY=(hips+footY)*.5+bend*footZ/.80
      const kneeZ=footZ*.5+bend*drop/.80
      if(mid){
        limb(trouser,dx,hips,0,dx,kneeY,kneeZ,.089)
        limb(a.short&&!a.skirt?skin:trouser,dx,kneeY,kneeZ,dx,footY,footZ,.069)
        part(small,trouser,dx,kneeY,kneeZ,.08,.084,.088)
        part(small,a.shoe,dx,footY,footZ+.062,.085,.064,.155)
      }else limb(trouser,dx,hips,0,dx,footY,footZ,.084)
      const holdsBalloon=a.balloon&&s===a.sense&&!skate
      const shoulderX=s*(girth-.02)
      const elbowX=s*(photo&&s===a.sense?.195:skate?.34:.246)
      const up=photo&&s===a.sense,hold=holdsBalloon
      const elbowY=y-(up?.158:hold?.17:.256)
      const elbowZ=up?.235:z-.11*swing
      const handX=s*(up?.078:skate?.42:.221)
      const handY=up?face-.013:hold?y+.12:skate?y-.2:elbowY-.21
      const handZ=up?.403:elbowZ+.049-.102*swing
      if(mid){
        limb(top,shoulderX,y-.047,z,elbowX,elbowY,elbowZ,.073)
        limb(a.short?skin:top,elbowX,elbowY,elbowZ,handX,handY,handZ,.058)
        part(small,skin,handX,handY,handZ,.055,.064,.058)
      }else limb(top,shoulderX,y-.048,z,handX,handY,handZ,.063)
      if(holdsBalloon&&mid){
        const sway=.06*sin(t*1.7+a.phase),bx=handX+sway,by=handY+1.1,bz=handZ+.08
        limb(0xe8e8e8,handX,handY,handZ,bx,by-.18,bz,.008)
        part(ball,a.balloon,bx,by,bz,.2,.25,.2)
        part(small,a.balloon,bx,by-.27,bz,.035,.03,.035)
      }
    }
    if(photo&&mid){
      part(box,dark,0,face,.414,.124,.223,.023)
      part(box,0x97cde5,0,face,.4,.102,.195,.008)
    }
  }
  function distant(a){
    part(box,a.trouser,0,.4,0,.38,.8,.29)
    part(box,a.top,0,1.1,0,.54,.69,.39)
    part(small,a.hair,0,1.534,0,.17,.2,.17)
  }

  const scale=new T.Vector3()
  // boost enlarges everyone so they still read as people from the overview camera.
  function update(t,pose,boost=1){
    for(const m of meshes)m.count=0
    for(const a of people){
      if(a.hide)continue
      const d=hypot(a.x-pose.x,a.y-pose.y,a.z-pose.z)
      if(d>260)continue
      frame.makeRotationY(a.rot).scale(scale.setScalar(a.size*boost)).setPosition(a.x,a.y,a.z)
      if(d>54*boost)distant(a)
      else figure(a,t,d<20,d<44)
    }
    for(const m of meshes){
      m.visible=m.count>0
      if(!m.visible)continue
      m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,16*m.count);m.instanceMatrix.needsUpdate=true
      if(m.instanceColor){m.instanceColor.clearUpdateRanges();m.instanceColor.addUpdateRange(0,3*m.count);m.instanceColor.needsUpdate=true}
    }
  }
  return {add,look,update,people}
}
