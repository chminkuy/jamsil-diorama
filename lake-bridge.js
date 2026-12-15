import * as T from './assets/three.module.min.js'

// Shared bridge profile in metres. The middle span lets the trail continue
// on both banks below the boulevard. Approach slopes are illustrative.
const c=Math.cos(.948),s=Math.sin(.948)
function level(a){return 5.62*(1-T.MathUtils.smoothstep(Math.abs(a),29,98))}
export function bridgeY(x,z){
  const b=(x-41)*s-(z-298)*c
  return Math.abs(b)<25?level((x-41)*c+(z-298)*s):0
}
export function lakeBridge(scene,slab){
  const pos=[],colors=[],indices=[]
  const col=new T.Color()
  function ribbon(left,right,h1,h2,tint,base=0){
    col.setHex(tint)
    for(let i=-98;i<=98;i+=2){
      const t=level(i),k=pos.length/3
      for(const [b,h] of [[left,h1],[right,h2]]){
        pos.push(41+c*i+s*b,t+h+base,298+s*i-c*b)
        colors.push(col.r,col.g,col.b)
      }
      if(i!==98)indices.push(k,k+2,k+1,k+1,k+2,k+3)
    }
  }
  ribbon(-25,25,0,0,0x757e87,.028)
  ribbon(-25,25,-1.01,-1.01,0xc2bcaf)
  for(const side of [-1,1]){
    const outer=side*25,edge=side*24.56
    ribbon(outer,outer,-1.01,1.22,0xccc5b3)
    ribbon(edge,edge,.155,1.22,0xe7dfcf)
    ribbon(edge,outer,1.22,1.22,0xfff5df)
    ribbon(edge,side*22,.16,.16,0xc7bda8)
    ribbon(side*22,side*22,.16,.025,0xb7ad9d)
    ribbon(side*21.35,side*21.53,.035,.035,0xfffaf5)
    ribbon(side*.12,side*.28,.035,.035,0xffc147)
    {
      const a=52*side
      slab(41+c*a,298+s*a,2.25,49,level(a)-.55,.948,1,-3,0xc0b9a8)
    }
    for(const a of [-28,-5,25]){
      const x=41+c*a+side*s*19,z=298+s*a-side*c*19
      slab(x,z,2.5,2.5,4.78,.948,1,-3.6,0xc0b9a8)
      slab(x,z,3.8,4.2,4.8,.948,1,4.1,0xada99f)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const deck=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  deck.castShadow=deck.receiveShadow=true;scene.add(deck)
  const dash=new T.InstancedMesh(new T.BoxGeometry(3.8,.02,.19),new T.MeshLambertMaterial({color:0xf5f5ee}),220)
  const obj=new T.Object3D()
  let n=0
  for(let i=-94;i<=94;i+=9)for(let j=-5;j<=5;j++){
    if(!j)continue
    obj.position.set(41+c*i+s*j*3.56,level(i)+.066,298+s*i-c*j*3.56)
    obj.rotation.set(0,-.948,Math.atan((level(i+1)-level(i-1))/2),'YXZ')
    obj.updateMatrix();dash.setMatrixAt(n++,obj.matrix)
  }
  dash.count=n;dash.receiveShadow=true;scene.add(dash)
}
