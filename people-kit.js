import * as T from './assets/three.module.min.js'

// The Songpa-narut-gil strollers (park-life.js), lifted out so any scene can place them:
// the same metre-scale jointed figure with face, hair, hats, bags, sitting and arm poses.
// Local +Z is forward and Y=0 is the sole. Call begin(), then draw() per figure, then end().
export function createPeople(parent,budget=40){
  const {sin,cos,abs,atan2,hypot,PI,min,max}=Math
  let seed=7731
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const pick=colors=>colors[Math.floor(random()*colors.length)]
  const coat=[0x247687,0xec785e,0x39619a,0xeff0df,0xf0bc4a,0xdd716c,0x6e8c61,0xbb83ab,0x49558a,0x9bc8d3]
  const pants=[0x36465b,0x5f6566,0x3e6393,0x694755,0x374558,0x623f2f,0x212d43]
  const dark=0x24202a,ivory=0xfff8eb
  const mat=new T.MeshLambertMaterial()
  const items=new T.Group();parent.add(items)
  function instances(geo,count){
    const mesh=new T.InstancedMesh(geo,mat,count*budget)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
    items.add(mesh);return mesh
  }
  const box=instances(new T.BoxGeometry(),11)
  const tube=instances(new T.CylinderGeometry(.89,1,1,8),16)
  const ball=instances(new T.IcosahedronGeometry(1,1),10)
  const small=instances(new T.IcosahedronGeometry(1,0),18)
  const step=new T.Object3D(),frame=new T.Matrix4(),color=new T.Color()
  function part(mesh,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const i=mesh.count
    if(i>=mesh.instanceMatrix.count)return
    step.position.set(x,y,z);step.scale.set(w,h,d);step.rotation.set(rx,ry,rz);step.updateMatrix()
    mesh.setMatrixAt(i,step.matrix.premultiply(frame))
    if(c!=null)mesh.setColorAt(i,color.setHex(c))
    mesh.count++
  }
  function limb(c,x,y,z,a,b,d,width){
    const dy=b-y,dz=d-z,dx=a-x,len=hypot(dy,dz)
    part(tube,c,(a+x)/2,(b+y)/2,(d+z)/2,width,hypot(len,dx)+.027,width,atan2(dz,dy),0,-atan2(dx,len))
  }
  // A new set of traits: a person who keeps the same clothes and hair every frame.
  function make({child=false,hat,mode='stand'}={}){
    return {
      height:child?.64+.14*random():.95+.1*random(),child,mode,
      skin:pick([0xf1b28a,0xf4c7a2,0xe7ae8b,0xfbcfaa,0xd69976]),
      hair:pick([0x3b2c28,0x282229,0x55423c,0x241e22,0x583629,0x3e3034]),
      top:pick(coat),accent:pick(coat),trouser:pick(pants),
      long:random()<.37,hat:hat==null?random()<.26:hat,bag:random()<.42,
      phase:random()*PI*2,shoe:random()>.38?ivory:dark,speed:0,companion:0,cheer:0
    }
  }
  function pose(a,seconds,walk,near=true,mid=true,season=0){
    const {skin,hair,top,accent,trouser,child,height,mode,phase}=a
    const seated=mode==='sit',photo=false,jog=false,move=walk!=null,winter=false
    const t=move?walk/(child?.77:1)+phase:phase
    const stride=move?sin(t):0
    const hips=seated?.46/height+.083:.837-(jog?.072:.036)*stride*stride
    const slope=jog?.16:seated?.049:.013
    const y=hips+.478,z=.49*slope
    const girth=winter?.229:.206
    const turn=photo?.06*sin(seconds*.7):seated&&a.companion?Math.sign(a.companion)*(.25+.24*cos(seconds*.7+phase)):0
    const face=y+.247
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
      const up=a.cheer*(s>0||a.cheer>1?1:.35)
      if(mid||photo||seated){
        const ex=elbowX+s*.05*up,ey=elbowY+.2*up,ez=elbowZ+.06*up,hx=handX+s*.07*up,hy=handY+(.44+.05*sin(seconds*6+phase))*up,hz=handZ-.1*up
        limb(top,shoulderX,y-.047,z,ex,ey,ez,winter?.088:.073)
        limb(short?skin:top,ex,ey,ez,hx,hy,hz,winter?.069:.058)
        part(small,winter&&!photo?accent:skin,hx,hy,hz,.055,.064,.058)
      }else limb(top,shoulderX,y-.048,z,handX,handY,handZ,.063)
    }
    if(photo){
      part(box,dark,0,face,.414,.124,.223,.023)
      part(box,0x97cde5,0,face,.4,.102,.195,.008)
      part(small,0x759eab,.033,face+.07,.43,.015,.015,.009)
    }
  }

  return {
    make,parent,
    begin(){for(const m of items.children)m.count=0},
    // matrix: world matrix of the figure's foot point; walk: stride phase (null when standing)
    draw(a,seconds,matrix,walk=null){frame.copy(matrix);pose(a,seconds,walk)},
    end(){
      for(const mesh of items.children){
        mesh.visible=mesh.count>0
        if(!mesh.visible)continue
        for(const arr of [mesh.instanceMatrix,mesh.instanceColor]){
          if(!arr)continue
          arr.clearUpdateRanges();arr.addUpdateRange(0,arr.itemSize*mesh.count);arr.needsUpdate=true
        }
      }
    }
  }
}
