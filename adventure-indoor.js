// Lotte World Adventure, indoors. The layout follows the public floor guide:
// one long hall under a glazed barrel vault, galleries on 2F-4F around an open
// well that looks down to the B3 ice rink, rides along the main street on 1F,
// the French Revolution coaster and the balloons in the air above the well,
// the monorail on 3F and the Magic Island passage on the lake side of 2F.
// Positions inside the hall are approximate.
// Local frame: x runs along the hall (east +x), z across it (lake side +z).
import * as T from './assets/three.module.min.js'
import {studio,rng,tau,sign,tiles} from './indoor-kit.js?v=r62'
const {PI,sin,cos,hypot,max,min,sqrt,abs}=Math

const L=80,R=33                    // straight half length and end radius of the hall
const FLOOR=[0,7,13.5,20]          // 1F, 2F, 3F, 4F
const EDGE=[0,22,24,26]            // inner edge of each gallery, measured from the hall axis
const WELL={x:34,z:17,y:-11}       // the opening down to the ice rink
const WALL=28,VR=41.25,VY=3.25     // walls carry a vault of radius VR whose axis is at VY
const EYE=1.65

export const stops=[
  ['정문 광장 1F','walk',12],
  ['아이스링크','view',12],
  ['스페인 해적선','castle',12],
  ['후렌치 레볼루션','wheel',13],
  ['월드모노레일 3F','train',12],
  ['풍선비행 4F','sky',12],
  ['매직아일랜드 연결통로','pin',11]
]
const LEVEL=[0,0,0,1,2,3,1]

// A racetrack outline at distance r from the hall axis, walked by length.
// at(s) gives [x,z,heading], heading measured from +x toward +z.
function course(half,r){
  const arc=PI*r,total=4*half+2*arc
  return {total,at(s,out=[0,0,0]){
    s=(s%total+total)%total
    if(s<2*half){out[0]=-half+s;out[1]=r;out[2]=0}
    else if((s-=2*half)<arc){const f=s/r;out[0]=half+r*sin(f);out[1]=r*cos(f);out[2]=-f}
    else if((s-=arc)<2*half){out[0]=half-s;out[1]=-r;out[2]=PI}
    else{const f=(s-2*half)/r;out[0]=-half-r*sin(f);out[1]=-r*cos(f);out[2]=PI-f}
    return out
  }}
}
function outline(half,r,path){
  path.moveTo(-half,-r);path.lineTo(half,-r)
  path.absarc(half,0,r,-PI/2,PI/2,false)
  path.lineTo(-half,r)
  path.absarc(-half,0,r,PI/2,PI*1.5,false)
  return path
}
const vaultY=(x,z)=>{const d=hypot(max(0,abs(x)-L),z);return VY+sqrt(max(0,VR*VR-d*d))}

// Simple moving people: legs, body and head share one matrix per person.
function crowd(scene,count,random,base=0){
  const mat=new T.MeshLambertMaterial()
  const parts=[
    new T.CylinderGeometry(.17,.13,.76,7).translate(0,.38,0),
    new T.CylinderGeometry(.19,.24,.74,8).translate(0,1.12,0),
    new T.SphereGeometry(.13,10,8).translate(0,1.62,0)
  ].map(g=>{const m=new T.InstancedMesh(g,mat,count);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;scene.add(m);return m})
  const shirts=[0xd84a4a,0xf0c445,0x3d7fd1,0x4caf7a,0xf28fb3,0xffffff,0x6a5acd,0xff8a3d,0x2b2f3a]
  const c=new T.Color()
  for(let i=0;i<count;i++){
    parts[0].setColorAt(i,c.set(random()<.5?0x2c3546:0x5a4636))
    parts[1].setColorAt(i,c.set(shirts[Math.floor(random()*shirts.length)]))
    parts[2].setColorAt(i,c.set(0xe2b08f))
  }
  const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),e=new T.Euler(0,0,0,'YXZ')
  return {
    place(i,x,y,z,heading,size=1,lean=0){
      p.set(x,base+y,z);q.setFromEuler(e.set(lean,-heading,0));s.setScalar(size)
      m.compose(p,q,s);for(const part of parts)part.setMatrixAt(i,m)
    },
    commit(){for(const part of parts)part.instanceMatrix.needsUpdate=true}
  }
}

export function createPark(mobile){
  const scene=new T.Scene(),random=rng(4612)
  scene.background=new T.Color(0xb7d9f0)
  scene.fog=new T.Fog(0xeadfcc,120,360)
  const sun=new T.DirectionalLight(0xfff0d6,1.6);sun.position.set(30,90,25)
  scene.add(sun,new T.HemisphereLight(0xfff3e0,0x8c6d52,1.6))
  const b=studio(scene)
  const cream=new T.MeshLambertMaterial({color:0xf0e0c4,side:T.DoubleSide})
  const deck=new T.MeshLambertMaterial({color:0xd8c3a2})
  function slab(outer,inner,depth,y,mat){
    const shape=outline(L,outer,new T.Shape())
    if(inner)shape.holes.push(outline(L,inner,new T.Path()))
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:32});g.rotateX(-PI/2)
    const mesh=new T.Mesh(g,mat);mesh.position.y=y;scene.add(mesh);return mesh
  }

  // 1F floor with the well cut out, walls, and the galleries above.
  const ground=outline(L,R,new T.Shape())
  const hole=new T.Path();hole.moveTo(-WELL.x,-WELL.z);hole.lineTo(WELL.x,-WELL.z);hole.lineTo(WELL.x,WELL.z);hole.lineTo(-WELL.x,WELL.z);hole.closePath()
  ground.holes.push(hole)
  const floorGeo=new T.ShapeGeometry(ground,32);floorGeo.rotateX(-PI/2)
  scene.add(new T.Mesh(floorGeo,tiles(0xdcc8a6,1.6)))
  slab(R+1.4,R,WALL,0,cream)
  for(let f=1;f<4;f++)slab(R,EDGE[f],1,FLOOR[f]-1,deck)

  // The glazed barrel vault with its two half domes and white ribs.
  const glass=new T.MeshBasicMaterial({color:0xe3f3fc,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false})
  const spring=Math.asin((WALL-VY)/VR)
  const barrel=new T.CylinderGeometry(VR,VR,2*L,48,1,true,spring,PI-2*spring);barrel.rotateZ(PI/2)
  const vault=new T.Mesh(barrel,glass);vault.position.y=VY;scene.add(vault)
  for(const sx of [-1,1]){
    const dome=new T.Mesh(new T.SphereGeometry(VR,24,10,sx>0?PI/2:-PI/2,PI,0,Math.asin(R/VR)),glass)
    dome.position.set(sx*L,VY,0);scene.add(dome)
  }
  const rib=0xf3f5f5
  for(let x=-L;x<=L;x+=8){let prev=null;for(let k=0;k<=16;k++){const z=-R+2*R*k/16,p=[x,vaultY(x,z),z];if(prev)b.beam(rib,prev,p,.17);prev=p}}
  for(let k=1;k<16;k++){const z=-R+2*R*k/16;b.beam(rib,[-L,vaultY(0,z),z],[L,vaultY(0,z),z],.11)}
  for(const sx of [-1,1]){
    for(let a=0;a<=12;a++){
      const ang=-PI/2+PI*a/12;let prev=null
      for(let k=0;k<=8;k++){const d=R*k/8,x=sx*(L+d*cos(ang)),z=d*sin(ang),p=[x,vaultY(x,z),z];if(prev)b.beam(rib,prev,p,.15);prev=p}
    }
    for(const d of [11,19,26,31]){
      let prev=null
      for(let a=0;a<=18;a++){const ang=-PI/2+PI*a/18,x=sx*(L+d*cos(ang)),z=d*sin(ang),p=[x,vaultY(x,z),z];if(prev)b.beam(rib,prev,p,.1);prev=p}
    }
  }
  const at=[0,0,0],next=[0,0,0]
  {const top=course(L,R-.4);for(let s=0;s<top.total;s+=3.2){top.at(s,at);b.ball(0xffe7b0,at[0],WALL-.5,at[1],.16,.16,.16,0,'lamp')}}

  // Columns, gallery railings and the bulb lines under each gallery edge.
  {const c=course(L,27);for(let s=0;s<c.total;s+=18){c.at(s,at);b.rod(0xe9d8bb,at[0],WALL/2,at[1],.5,WALL)}}
  for(let f=1;f<4;f++){
    const c=course(L,EDGE[f]),y=FLOOR[f],step=3
    for(let s=0;s<c.total;s+=step){
      c.at(s,at);c.at(s+step,next)
      const mx=(at[0]+next[0])/2,mz=(at[1]+next[1])/2,len=hypot(next[0]-at[0],next[1]-at[1])
      const h=Math.atan2(next[1]-at[1],next[0]-at[0])
      b.box(0xbfe6f0,mx,y+.55,mz,len,1.05,.04,-h,'glass')
      b.beam(0xc9a347,[at[0],y+1.1,at[1]],[next[0],y+1.1,next[1]],.05)
      b.rod(0xc9a347,at[0],y+.55,at[1],.04,1.1)
      b.box(0xf6ead6,mx,y-.5,mz,len,1,.3,-h)
    }
    for(let s=0;s<c.total;s+=mobile?2.6:1.6){c.at(s,at);b.ball(f===2?0xffd27a:0xfff1c4,at[0],y-1.12,at[1],.09,.09,.09,0,'lamp')}
  }

  // Shops along the outer wall on every floor.
  const fronts=[0xc8553d,0x2e86ab,0xf2a541,0x7b4b94,0x3f9c6b,0xe56b9f,0x4a6fa5,0xd9a05b]
  for(let f=0;f<4;f++){
    const c=course(L,R-.55),y=FLOOR[f],h=f?4.4:5.3
    for(let s=4,k=0;s<c.total-4;s+=9.5,k++){
      c.at(s,at)
      const [x,z,hd]=at,nx=sin(hd),nz=-cos(hd)
      if(f===1&&abs(x-45)<9&&z>0)continue
      const col=fronts[(k+f*3)%fronts.length]
      b.box(col,x,y+h/2,z,8.6,h,1.1,-hd)
      b.box(0xfff0cf,x+nx*.58,y+1.5,z+nz*.58,6.2,2.4,.08,-hd,'lamp')
      b.box(fronts[(k+f*3+3)%fronts.length],x+nx*.95,y+3.1,z+nz*.95,8,.22,1.3,-hd)
      b.box(0xfff8e8,x+nx*.6,y+h-.55,z+nz*.6,5.4,.6,.1,-hd,'lamp')
    }
  }

  // The well: B1-B2 windows on its walls and the ice rink on B3.
  for(const sz of [-1,1])b.box(0xd8cdbd,0,WELL.y/2,sz*(WELL.z+.25),2*WELL.x+.5,-WELL.y,.5)
  for(const sx of [-1,1])b.box(0xd8cdbd,sx*(WELL.x+.25),WELL.y/2,0,.5,-WELL.y,2*WELL.z)
  b.box(0x8b8e96,0,WELL.y-.1,0,2*WELL.x,.2,2*WELL.z)
  for(let x=-30;x<=30;x+=6)for(const sz of [-1,1])for(const y of [-3.2,-7.4])if(sz>0||abs(x)>7)b.box(fronts[(x/6+5+(y<-5?3:0))&7],x,y,sz*(WELL.z-.02),4.4,2.2,.1,0,'lamp')
  for(let x=-33;x<=33;x+=1.5)for(const sz of [-1,1])b.ball(0xfff1c4,x,-.4,sz*(WELL.z-.1),.08,.08,.08,0,'lamp')
  const ice=new T.Mesh(new T.PlaneGeometry(60,28),new T.MeshStandardMaterial({color:0xeef8ff,roughness:.14,metalness:.05}))
  ice.rotation.x=-PI/2;ice.position.y=WELL.y+.02;scene.add(ice)
  for(const sz of [-1,1])b.box(0xffffff,0,WELL.y+.55,sz*14.1,60.3,1.1,.16)
  for(const sx of [-1,1])b.box(0xffffff,sx*30.1,WELL.y+.55,0,.16,1.1,28.3)
  b.box(0xd33a3a,0,WELL.y+.03,0,.35,.01,28);for(const x of [-10,10])b.box(0x2f6fd0,x,WELL.y+.03,0,.35,.01,28)
  // Railing round the well on 1F.
  for(let x=-WELL.x;x<WELL.x;x+=3)for(const sz of [-1,1]){
    b.box(0xbfe6f0,x+1.5,.55,sz*WELL.z,3,1.05,.04,0,'glass');b.box(0xc9a347,x+1.5,1.1,sz*WELL.z,3,.08,.08)
  }
  for(let z=-WELL.z;z<WELL.z;z+=3)for(const sx of [-1,1]){
    b.box(0xbfe6f0,sx*WELL.x,.55,z+1.5,.04,1.05,3,0,'glass');b.box(0xc9a347,sx*WELL.x,1.1,z+1.5,.08,.08,3)
  }

  // Spanish Pirate Ship at the west end of 1F.
  const ship={x:-86,y:15}
  for(const sz of [-1,1])for(const sx of [-1,1])b.beam(0x6f4a2c,[ship.x,ship.y,sz*3.2],[ship.x+sx*6.5,0,sz*4.6],.32)
  b.beam(0x3d3d44,[ship.x,ship.y,-3.6],[ship.x,ship.y,3.6],.4)
  b.box(0x8a6b4d,ship.x,.15,0,26,.3,9)
  const swing=new T.Group();swing.position.set(ship.x,ship.y,0);scene.add(swing)
  {
    const s=studio(swing),y=-11
    for(const sz of [-1,1])for(const sx of [-1,0,1])s.beam(0x4a4a52,[0,0,sz*2.6],[sx*5.2,y+1.2,sz*2.3],.14)
    s.box(0x6b3a1f,0,y,0,15,2.4,4.2);s.box(0x8b5a2b,0,y+1.3,0,15.4,.3,4.4)
    for(const sx of [-1,1]){s.box(0x6b3a1f,sx*6.6,y+2,0,2.6,2.2,4.2);s.box(0xd9b25a,sx*7.6,y+1.4,0,.5,3.2,4.3)}
    for(let k=-5;k<=5;k+=2)s.box(0x3b2416,k,y+1.6,0,.3,.5,3.8)
    s.rod(0x3b2416,0,y+5,0,.18,7.5);s.box(0xf4ecd8,0,y+5.6,0,.08,4,3.6)
    s.box(0xd23a2e,0,y+8.5,0,.05,.9,1.4)
    for(let k=-7;k<=7;k+=.8)for(const sz of [-1,1])s.ball(0xffe7a0,k,y+1.45,sz*2.15,.07,.07,.07,0,'lamp')
    for(let k=-5;k<=5;k+=1.25)for(const sz of [-1,1])s.ball(0xe2b08f,k,y+2.1,sz*1.2,.14)
    s.finish()
  }
  // Facades for the rides along the west end.
  function facade(x,z,face,base,roof,trim){
    b.box(base,x,3,z,10,6,5,face);b.box(trim,x,5.9,z,10.4,.4,5.4,face)
    for(const k of [-3.2,0,3.2]){const dx=k*cos(face),dz=-k*sin(face);b.ball(roof,x+dx,6.9,z+dz,1.2,1.5,1.2);b.box(base,x+dx,6.2,z+dz,1.6,.9,1.6,face)}
    b.box(0x2a1d14,x+2.6*sin(face),1.7,z+2.6*cos(face),3,3.4,.1,face,'lamp')
  }
  facade(-92,-19.5,0,0xd8b48a,0xe0c25d,0x9a5d38)
  facade(-92,19.5,PI,0xc9b48c,0x6e7c58,0x5c4630)

  // Carousel on the east side of 1F.
  const carousel=new T.Group();carousel.position.set(81,0,0);scene.add(carousel)
  {
    const s=studio(carousel)
    s.rod(0xd9c08a,0,.3,0,8,.6);s.rod(0xf3e2b8,0,3.2,0,.7,6.2)
    s.put('cone',0xd84a5a,0,7.2,0,8.6,2.2,8.6);s.rod(0xfff3dc,0,6.2,0,8.5,.4)
    for(let k=0;k<48;k++){const a=k/48*tau;s.ball(0xfff1b8,8.45*cos(a),6.2,8.45*sin(a),.12,.12,.12,0,'lamp')}
    for(const [r,n] of [[6.6,14],[4.8,10]])for(let k=0;k<n;k++){
      const a=(k+(r<5?.5:0))/n*tau,x=r*cos(a),z=r*sin(a),hgt=1.6+.5*sin(k*2.1)
      s.rod(0xe8c766,x,3.2,z,.05,6);s.box(k%3?0xfaf6ee:0x8b6a4a,x,hgt,z,.35,.6,1.4,-a+PI/2);s.ball(k%2?0xfaf6ee:0x8b6a4a,x+.6*sin(a),hgt+.55,z-.6*cos(a),.22,.3,.32)
    }
    s.finish()
  }
  // Spinning baskets beside it.
  const cups=new T.Group();cups.position.set(97,0,14);scene.add(cups)
  const baskets=[]
  {
    const s=studio(cups);s.rod(0x6aa3c8,0,.2,0,6,.4);s.rod(0xe8e3d8,0,1.4,0,.5,2.6);s.finish()
    for(let k=0;k<6;k++){
      const g=new T.Group(),a=k/6*tau;g.position.set(4*cos(a),.4,4*sin(a));cups.add(g);baskets.push(g)
      const c=studio(g);c.rod([0xf2a541,0xe56b9f,0x3f9c6b,0x2e86ab,0xc8553d,0x7b4b94][k],0,.55,0,1.1,1.1);c.rod(0xfff4e0,0,1.12,0,1.12,.06,'lamp');c.ball(0xe2b08f,.4,1.4,0,.15);c.ball(0xe2b08f,-.4,1.4,0,.15);c.finish()
    }
  }

  // Magic Island passage on 2F and the main gate on 1F.
  b.box(0xeaf7ff,45,FLOOR[1]+2.6,R-.25,9,5.2,.2,0,'lamp')
  for(const sx of [-1,1])b.box(0xc9a347,45+sx*4.7,FLOOR[1]+2.6,R-.4,.4,5.4,.5)
  b.box(0xc9a347,45,FLOOR[1]+5.4,R-.4,9.8,.4,.5)
  b.box(0xfff6dd,L+R-.3,2.8,0,.2,5,12,0,'lamp')

  // Monorail on 3F: a beam on posts that stand on the 2F gallery.
  const rail=course(L,22.6),railY=14.5
  for(let s=0;s<rail.total;s+=2.5){
    rail.at(s,at);rail.at(s+2.5,next)
    b.box(0x9aa3ad,(at[0]+next[0])/2,railY,(at[1]+next[1])/2,hypot(next[0]-at[0],next[1]-at[1])+.05,.9,.8,-Math.atan2(next[1]-at[1],next[0]-at[0]))
  }
  for(let s=0;s<rail.total;s+=12){rail.at(s,at);b.rod(0x9aa3ad,at[0],(FLOOR[1]+railY)/2,at[1],.28,railY-FLOOR[1])}
  const monorail=[]
  for(let k=0;k<4;k++){
    const g=new T.Group();scene.add(g);monorail.push(g)
    const s=studio(g)
    s.box(0x2f6fc4,0,1.25,0,5.4,2,2.2);s.box(0xffffff,0,.75,0,5.45,.24,2.25);s.box(0x1f2b3a,0,.1,0,4,.5,1)
    s.box(0xcff0ff,0,1.6,0,4.6,.7,2.26,0,'lamp')
    if(k===0||k===3){const sx=k?-1:1;s.ball(0x2f6fc4,sx*2.7,1.25,0,.6,1,1.1)}
    s.finish()
  }

  // Balloon ride under the vault.
  const balloonRail=course(45,9.5),balloonY=41
  for(let s=0;s<balloonRail.total;s+=3){balloonRail.at(s,at);balloonRail.at(s+3,next);b.beam(0x8d96a0,[at[0],balloonY,at[1]],[next[0],balloonY,next[1]],.12)}
  for(let s=0;s<balloonRail.total;s+=15){balloonRail.at(s,at);b.beam(0x8d96a0,[at[0],balloonY,at[1]],[at[0],vaultY(at[0],at[1]),at[1]],.07)}
  const balloons=[],hues=[0xe94b4b,0xf2c12e,0x3b8fe0,0x46b37a,0xf07ab2,0x9b6ad6,0xff8a3d,0x34c6c6]
  for(let k=0;k<8;k++){
    const g=new T.Group();scene.add(g);balloons.push(g)
    const s=studio(g),c=hues[k]
    s.ball(c,0,3.1,0,1.9,2.3,1.9);s.ball(0xffffff,0,3.1,0,1.93,.25,1.93)
    s.box(0x8a5a2c,0,0,0,1.3,.9,1.3)
    for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]])s.beam(0x5a4636,[dx*.6,.4,dz*.6],[dx*.9,1.4,dz*.9],.03)
    s.beam(0x5a4636,[0,5.3,0],[0,balloonY-34.5,0],.05)
    s.ball(0xe2b08f,-.3,.65,0,.15);s.ball(0xe2b08f,.3,.65,.1,.15)
    s.finish()
  }

  // French Revolution: a closed circuit above the well with a vertical loop over the carousel.
  const pts=[
    [66,22,-3.2],[74,22,-2],[80.5,25.75,-1.2],[80.5,33.25,-.4],[74,37,.4],[67.5,33.25,1.2],[67.5,25.75,1.8],[74,22,2.4],[82,22.3,2.8],
    [92,24,4.5],[95,25,11],[86,26,14.5],[65,28,14],[40,24,13.5],[15,29,13.5],[-10,24,13.5],[-35,27,13],[-55,25,9],[-64,26,0],
    [-56,25,-9.5],[-35,28,-13.5],[-10,23,-13.5],[15,26,-13.5],[40,24,-12],[56,22.5,-6]
  ].map(p=>new T.Vector3(...p))
  const curve=new T.CatmullRomCurve3(pts,true,'centripetal'),length=curve.getLength()
  const N=900,frames=[]
  {
    let up=new T.Vector3(0,1,0)
    for(let i=0;i<N;i++){
      const u=i/N,p=curve.getPointAt(u),t=curve.getTangentAt(u)
      up=up.clone().addScaledVector(t,-up.dot(t)).normalize()
      frames.push({p,t,up,side:new T.Vector3().crossVectors(t,up)})
    }
  }
  const red=new T.MeshLambertMaterial({color:0xd23a2e}),steel=new T.MeshLambertMaterial({color:0xe8e4dc})
  scene.add(new T.Mesh(new T.TubeGeometry(curve,mobile?500:900,.26,8,true),red))
  for(const sx of [-1,1]){
    const side=new T.CatmullRomCurve3(frames.filter((_,i)=>i%2===0).map(f=>f.p.clone().addScaledVector(f.side,sx*.55).addScaledVector(f.up,.32)),true)
    scene.add(new T.Mesh(new T.TubeGeometry(side,mobile?500:900,.08,6,true),steel))
  }
  const basis=new T.Matrix4(),quat=new T.Quaternion()
  frames.forEach((f,i)=>{
    if(i%2)return
    basis.makeBasis(f.t,f.up,f.side);quat.setFromRotationMatrix(basis)
    const c=f.p.clone().addScaledVector(f.up,.22)
    b.put('box',0xb22a22,c.x,c.y,c.z,.16,.12,1.3,quat.clone())
    if(i%18===0&&!(f.p.x>63&&f.p.x<84&&abs(f.p.z)<4))b.beam(0x9aa3ad,[f.p.x,f.p.y+.3,f.p.z],[f.p.x,vaultY(f.p.x,f.p.z),f.p.z],.09)
  })
  const coaster=[]
  for(let k=0;k<5;k++){
    const g=new T.Group();scene.add(g);coaster.push(g)
    const s=studio(g)
    s.box(k?0xf2c12e:0xd23a2e,0,.45,0,2.1,.7,1.5);s.box(0x23242a,-.55,.95,0,.18,.6,1.36)
    for(const sz of [-.36,.36]){s.ball(0xe2b08f,-.15,1.25,sz,.15);s.box([0x3d7fd1,0xf28fb3,0x4caf7a,0xffffff][(k+(sz>0))%4],-.15,.95,sz,.3,.4,.32)}
    if(!k)s.ball(0xd23a2e,1.1,.45,0,.4,.35,.75)
    s.finish()
  }
  const yTop=40
  let ride=0

  // Parade floats on the 1F main street, under the 2F gallery edge.
  const parade=course(40,24.6),floats=[]
  const floatHue=[[0xf3d9f0,0xd65db1],[0xfff1b8,0xe5a823],[0xd5ecff,0x3b8fe0],[0xe2f7df,0x46b37a]]
  for(let k=0;k<4;k++){
    const g=new T.Group();scene.add(g);floats.push(g)
    const s=studio(g),[light,deep]=floatHue[k]
    s.box(deep,0,.7,0,7,1.1,3.2);s.box(light,0,1.35,0,6.6,.2,2.8)
    for(let x=-3.4;x<=3.4;x+=.5)for(const sz of [-1.62,1.62])s.ball(0xfff4cc,x,.95,sz,.07,.07,.07,0,'lamp')
    if(k===0){for(const x of [-2,0,2]){s.rod(light,x,2.6,0,.55,2.4);s.put('cone',deep,x,4.3,0,.75,1.2,.75)}}
    else if(k===1){s.rod(light,0,2.3,0,1.6,1.8);s.put('cone',deep,0,3.8,0,1.9,1.4,1.9);for(let a=0;a<12;a++)s.ball(0xfff4cc,1.7*cos(a/12*tau),3.1,1.7*sin(a/12*tau),.1,.1,.1,0,'lamp')}
    else if(k===2){for(const [x,y,z,r] of [[-1.6,2.6,0,1],[0,3.4,.3,1.25],[1.7,2.5,-.2,.9]])s.ball([0xe94b4b,0xf2c12e,0x3b8fe0][Math.round(x+2)%3],x,y,z,r,r*1.15,r)}
    else{for(let a=0;a<5;a++){const ang=a/5*tau;s.box(deep,1.1*cos(ang),3,1.1*sin(ang),.3,2.2,.9,ang)}s.ball(0xfff4cc,0,3,0,.7,.7,.7,0,'lamp')}
    for(const x of [-2.6,2.6])s.person(x,0,PI/2,0xffffff,.9,false,1.45)
    s.finish()
  }

  // People: walkers on 1F, skaters on the rink, visitors on the galleries.
  const walkers=crowd(scene,mobile?70:150,random),skaters=crowd(scene,mobile?20:36,random,WELL.y)
  const walk=Array.from({length:mobile?70:150},()=>{
    const r=random()<.5?18.6+3*random():28.3+2.6*random()
    return {c:course(40,r),s:random()*600,v:(random()<.5?-1:1)*(.9+.6*random()),size:random()<.15?.68:.92+.14*random()}
  })
  const skate=Array.from({length:mobile?20:36},()=>({k:.5+.52*random(),a:random()*tau,w:.16+.1*random(),size:random()<.2?.72:.95}))
  for(let f=1;f<4;f++){
    const n=mobile?26:60
    for(let i=0;i<n;i++){
      const r=EDGE[f]+.9+random()*(R-EDGE[f]-3.4),c=course(L,r)
      c.at(random()*c.total,at)
      const face=random()<.6?PI-at[2]:random()*tau
      b.person(at[0],at[1],face,fronts[Math.floor(random()*8)],random()<.15?.7:.95+.1*random(),false,FLOOR[f])
    }
  }
  b.finish()

  // Signs, placed where the floor guide puts each ride.
  const signs=[
    ['스페인 해적선','1F',10,-103.6,10.6,0,PI/2,'#5a2d17'],
    ['신밧드의 모험','1F',7,-92,4.6,-16.95,0,'#6b3a1f'],
    ['후룸라이드','1F',7,-92,4.6,16.95,PI,'#2f2a20'],
    ['아이스링크','B3',13,0,-4.6,-16.95,0,'#1c4f7a'],
    ['회전목마 · 회전바구니','1F',11,92,10.6,-23.9,0,'#7a2740'],
    ['후렌치 레볼루션','2F',12,74,17.4,-25.9,0,'#8a1f17'],
    ['월드모노레일','3F',10,-20,11,23.9,PI,'#1f4f9a'],
    ['정글탐험보트','3F',10,-70,16.6,-R+.2,0,'#2d5a2a'],
    ['범퍼카','2F',7,30,10.3,-R+.2,0,'#7a3d8a'],
    ['파라오의 분노','4F',11,20,23.6,-R+.2,0,'#7a5a17'],
    ['어크로스다크','4F',10,60,23.6,R-.2,PI,'#26264a'],
    ['풍선비행','4F',8,-40,24.6,-R+.2,0,'#1b6c8a'],
    ['키디존','1F',8,-30,4.2,-R+.2,0,'#a8467a'],
    ['매직아일랜드','2F 연결통로',7,45,FLOOR[1]+4.1,R-.5,PI,'#1d5f73'],
    ['롯데월드 어드벤처','정문',14,L+R-.5,9,0,-PI/2,'#7a2740']
  ]
  for(const [title,sub,w,x,y,z,a,bg] of signs)sign(scene,title,sub,w,x,y,z,a,bg)

  const views=[
    [104,EYE,-19,-1.63,.12,74],
    [0,EYE,18.2,0,-.6,70],
    [-72,EYE,-15,-2.43,.3,74],
    [60,FLOOR[1]+EYE,27.5,.47,.59,74],
    [-20,FLOOR[2]+EYE,-25.8,PI/2+.35,-.12,74],
    [-40,FLOOR[3]+EYE,29,0,.42,74],
    [30,FLOOR[1]+EYE,25.5,1.95,.08,72]
  ]
  function view(i){return views[i]}
  function active(){}
  function limit(i,p){
    const f=LEVEL[i]
    p.y=FLOOR[f]+EYE
    const ax=max(0,abs(p.x)-L),d=hypot(ax,p.z),lo=f?EDGE[f]+.7:0,hi=R-1.4
    if(d>hi||d<lo){
      const target=d>hi?hi:lo
      if(ax>0){const k=target/max(d,1e-3);p.x=Math.sign(p.x)*(L+ax*k);p.z*=k}
      else p.z=(p.z<0?-1:1)*target
    }
    if(!f&&abs(p.x)<WELL.x+.6&&abs(p.z)<WELL.z+.6)p.z=(p.z<0?-1:1)*(WELL.z+.6)
  }
  const pos=new T.Vector3()
  let last=0
  function update(i,elapsed,pose,auto){
    const t=performance.now()/1000,dt=last?min(.1,t-last):0;last=t
    swing.rotation.z=.95*sin(tau*t/6.8)
    carousel.rotation.y=t*.42
    cups.rotation.y=t*.55;baskets.forEach((g,k)=>g.rotation.y=-t*(1.4+.2*k))
    floats.forEach((g,k)=>{parade.at(t*1.2-k*15,at);g.position.set(at[0],0,at[1]);g.rotation.y=-at[2]})
    monorail.forEach((g,k)=>{rail.at(t*4.2-k*5.6,at);g.position.set(at[0],railY+.45,at[1]);g.rotation.y=-at[2]})
    balloons.forEach((g,k)=>{balloonRail.at(t*1.1+k*balloonRail.total/8,at);g.position.set(at[0],34.5+.25*sin(t*.9+k),at[1]);g.rotation.y=-at[2]+.15*sin(t*.5+k)})
    // The train speeds up on the way down and slows at the top of the loop.
    const head=frames[Math.floor(ride*N)%N]
    ride=(ride+dt*sqrt(30+2*9.8*max(0,yTop-head.p.y))/length)%1
    coaster.forEach((g,k)=>{
      const u=(ride-k*2.3/length+1)%1,f=frames[Math.floor(u*N)%N]
      curve.getPointAt(u,pos);pos.addScaledVector(f.up,.42)
      basis.makeBasis(f.t,f.up,f.side);g.quaternion.setFromRotationMatrix(basis);g.position.copy(pos)
    })
    walk.forEach((w,k)=>{
      w.c.at(w.s+w.v*t,at)
      walkers.place(k,at[0],.04*abs(sin(t*6+k)),at[1],w.v<0?at[2]+PI:at[2],w.size)
    })
    walkers.commit()
    skate.forEach((s,k)=>{
      const a=s.a+s.w*t,x=24*s.k*cos(a),z=10.5*s.k*sin(a)
      skaters.place(k,x,0,z,Math.atan2(10.5*s.k*cos(a),-24*s.k*sin(a)),s.size,-.18)
    })
    skaters.commit()
    if(auto){
      const v=views[i];pose.yaw=v[3]+.45*sin(tau*elapsed/26)
    }
    return ''
  }
  return {scene,view,active,update,limit,itinerary:[0,1,2,3,4,5,6]}
}
