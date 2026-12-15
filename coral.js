import * as T from './assets/three.module.min.js'
import {rng,tau} from './indoor-kit.js'

// Where each anemone grew, so clownfish can settle into it: {x,y,z,r,h} per room.
export const anemones={}
// The moray's den in room 1: the mouth of the hole and the way it faces.
export const den={x:-4.05,y:.86,z:.62,face:[.36,0,.93]}
// One indexed surface for the undulating plates and anemones in each tank.
export function colonies(group,studio,room,time,mobile){
  const random=rng(754*room)
  const sites=anemones[room]=[]
  const {sin,cos,sqrt}=Math
  const positions=[],indices=[],colors=[],sway=[]
  const tint=new T.Color()
  function rings(rows,n,point){
    for(let i=0;i<=rows;i++)for(let j=0;j<n;j++){
      const k=positions.length/3
      const [x,y,z,color,strength]=point(i/rows,tau*j/n)
      positions.push(x,y,z)
      colors.push(color.r,color.g,color.b)
      sway.push(strength)
      if(i){
        const next=j===n-1?k-j:k+1
        indices.push(k-n,k,next,next,next-n,k-n)
      }
    }
  }
  function cup(x,y,z,r,c){
    const phase=tau*random()
    rings(7,mobile?28:44,(u,a)=>{
      const fold=.11*sin(5*a+phase)+.046*cos(11*a+phase)
      const radius=r*(.04+u)*(1+fold)
      const level=y+r*(u*u*(.38+fold)+.18*u*cos(a))
      const color=tint.set(c).multiplyScalar(.36+.68*u+.11*cos(22*a))
      if(u>.92)color.lerp(new T.Color(0xffe6b2),.36)
      return [x+radius*cos(a),level,z+radius*sin(a),color,0]
    })
  }
  function anemone(x,y,z,r,c){
    const count=mobile?40:76
    for(let i=0;i<count;i++){
      const a=i*2.39996,d=sqrt(i/count),height=r*(.52+random()*.42)
      rings(7,6,(u,v)=>{
        const w=r*(u===1?.002:.054+.03*sin(u*8)**4)
        const radius=r*d*(.55+.46*u)
        const color=tint.set(c).multiplyScalar(.24+.84*u)
        if(u>.8)color.lerp(new T.Color(0xffefbf),.6)
        return [x+radius*cos(a)+w*cos(v),y+u*height,z+radius*sin(a)+w*sin(v),color,u*u*r]
      })
    }
  }
  function antlers(x,y,z,r,c){
    for(let i=0;i<19;i++){
      const a=i*2.4,h=r*(.62+random()*.43)
      let from=[x,y,z]
      for(let j=1;j<=4;j++){
        const d=r*sqrt(i/19)*(1-(1-j/4)**2)
        const to=[x+d*cos(a),y+h*j/4,z+d*sin(a)]
        studio.beam(c,from,to,r*(.104-.014*j),'wall','twig')
        if(j===4||j===2){
          const tip=[to[0]+.11*r*sin(i),to[1]+.24*r,to[2]+.07*r*cos(i)]
          studio.beam(c,to,tip,.058*r,'wall','twig')
          studio.put('bud',0xffe9ba,...tip,.049*r,.077*r,.049*r)
        }
        from=to
      }
    }
  }
  const palette=[0xe64a57,0xdd74bf,0xa788f2,0xff9636,0x6de0aa,0xf76457]
  for(let i=0;i<(room===1?24:12);i++){
    const x=(i%2?-1:1)*(1.25+random()*4.48)
    const z=i<8?1.95+random()*.5:-2+random()*1.94
    const y=i<8?.17:.34+random()*(Math.abs(x)*.36)
    const r=.34+random()*.41,c=palette[(i*5+Math.floor(i/3))%6]
    studio.put('rock',0x416675,x,y*.44,z,r*1.06,y*.69,r,[.04,i,.09])
    if(i%3===0)antlers(x,y,z,r,c)
    if(i%3===1){anemone(x,y,z,r*.83,c);sites.push({x,y,z,r:r*.83,h:r*.6})}
    if(i%3===2)for(let n=0;n<5;n++)
      cup(x+.17*cos(n*2.4),y+n*r*.138,z+.16*sin(n*2.4),r*(1-n*.115),c)
  }
  if(room===1){
    // A pile of rock with a dark hole facing the glass for the moray.
    const {x,y,z,face:[fx,,fz]}=den,a=Math.atan2(fx,fz),bx=x-fx*.62,bz=z-fz*.62
    studio.put('rock',0x3a5866,bx,.42,bz,1.12,.6,.86,[.1,a+.4,.05])
    studio.put('rock',0x456a74,bx+.08,1.34,bz-.08,.92,.46,.74,[.2,a+1.1,-.12])
    studio.put('rock',0x3f606b,bx-fz*.62,.92,bz+fx*.62,.46,.52,.5,[.3,a,.2])
    studio.put('rock',0x4b6f78,bx+fz*.6,.9,bz-fx*.6,.42,.48,.46,[-.2,a+2,.1])
    studio.put('round',0x03090d,x,y,z,.27,.2,.06,a)
  }
  const geo=new T.BufferGeometry()
  for(const [name,values,size] of [['position',positions,3],['color',colors,3],['sway',sway,1]])
    geo.setAttribute(name,new T.Float32BufferAttribute(values,size))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const material=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:14})
  material.onBeforeCompile=shader=>{
    shader.uniforms.current=time
    shader.vertexShader='attribute float sway; uniform float current;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      transformed.x+=sway*.18*sin(current*1.31+position.z*4.+position.x*1.2);
      transformed.z+=sway*.09*cos(current*.84+position.x*3.);
    `)
  }
  group.add(new T.Mesh(geo,material))
}
