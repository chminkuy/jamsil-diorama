import * as T from './assets/three.module.min.js'
export const tau=2*Math.PI
export function rng(seed){
  return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}
// Thin blades for flowers and planted tanks. Each runs from its base at the
// origin along +y, one unit long and one unit wide, and faces +z. Vertex
// colors shade it from a dim base to a bright tip, so a single instance
// color reads as a lit, translucent petal or a leaf with a pale midrib.
function blades(){
  function shape(cols,rows,f){
    const g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position,colors=[]
    for(let i=0;i<p.count;i++){
      const [x,y,z,k]=f(2*p.getX(i),p.getY(i)+.5)
      p.setXYZ(i,x,y,z);colors.push(k,k,k)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    return g
  }
  const {sin,min,sqrt,abs,PI}=Math
  return {
    // Obovate and papery: rounded tip, edges curled toward the face.
    petal:shape(2,4,(u,v)=>{
      const w=.5*sin(min(v,.62)/.62*PI/2)**.8*(v>.62?sqrt(1-.8*((v-.62)/.38)**2):1)
      return [u*w,v*(1-.16*u*u*v**3),.42*u*u*w*(.35+.65*v)-.1*v*v,.5+.72*v**.8+.12*abs(u)]
    }),
    // Dahlia and chrysanthemum ray: narrow, pointed and rolled into a scoop.
    quill:shape(2,5,(u,v)=>{
      const w=.5*sin(PI*min(v*.9+.05,1))**.55*(1-.4*v)
      return [u*w,v,.85*u*u*w-.06*v*v,.42+.82*v**.8+.1*abs(u)]
    }),
    // Lanceolate, folded along the midrib, the tip drooping a little.
    leaf:shape(2,5,(u,v)=>{
      const w=.5*sin(PI*v)**.75*(1-.3*v)
      return [u*w,v,.3*abs(u)*w-.14*v*v,u?.72+.24*v:1.22]
    }),
    // A long strap of grass that sways along its whole length.
    ribbon:shape(1,12,(u,v)=>[u*.5*(1-v**4),v,.05*sin(v*7),.55+.6*v])
  }
}
// Weathered stones: lumpy, with a few chipped flat faces, resting on a flattened
// base and shaded darker toward the ground. Four shapes take turns so a pile
// of rocks does not repeat one silhouette.
const STONES=6
function stones(){
  const {sin,min,max}=Math,out={}
  for(let v=0;v<STONES;v++){
    const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,colors=[]
    const random=rng(97+v*131),q=new T.Vector3(),cuts=[]
    for(let k=0;k<3;k++)cuts.push([new T.Vector3(random()-.5,(random()-.3)*.8,random()-.5).normalize(),.6+.22*random()])
    const a=[random()*6,random()*6,random()*6]
    for(let i=0;i<p.count;i++){
      q.fromBufferAttribute(p,i)
      q.multiplyScalar(1+.17*sin(3.1*q.x+a[0])*sin(2.7*q.y+a[1])*sin(3.4*q.z+a[2])+.05*sin(9*q.x+7*q.z+a[0])+.025*sin(17*q.y+13*q.x+a[2])*sin(15*q.z+a[1]))
      for(const [n,d] of cuts){const e=q.dot(n)-d;if(e>0)q.addScaledVector(n,-e)}
      if(q.y<-.7)q.y=-.7+(q.y+.7)*.25
      p.setXYZ(i,q.x,q.y,q.z)
      const k=.66+.42*min(1,max(0,(q.y+.62)/1.45))+.05*sin(17*q.x+13*q.z+a[1])
      colors.push(k,k*.985,k*.965)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    g.name='stone'
    out['rock'+v]=g
  }
  return out
}
// Leaf lozenge, darker toward its stalk so lit 'drift' leaves read in layers.
function leafy(){
  const g=new T.IcosahedronGeometry(1,0),p=g.attributes.position,c=[]
  for(let i=0;i<p.count;i++){const k=.62+.4*(p.getY(i)+1)/2;c.push(k,k,k)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  return g
}
let thin,stone
// Fixed decoration is instanced by shape and material in each room.
// Pass a {value} clock to let 'sway' blades (unlit) and 'drift' leaves (lit)
// move with the water.
export function studio(root,clock){
  const object=new T.Object3D(),batches=new Map()
  thin??=blades()
  stone??=stones()
  const geo={twig:new T.CylinderGeometry(.75,1,1,8,1,true),bud:leafy(),box:new T.BoxGeometry(),round:new T.SphereGeometry(1,22,16),rod:new T.CylinderGeometry(1,1,1,20),cone:new T.CylinderGeometry(.35,1,1,14),...thin,...stone}
  const wall=new T.MeshLambertMaterial(),lamp=new T.MeshBasicMaterial()
  const glass=new T.MeshBasicMaterial({transparent:true,opacity:.099,depthWrite:false})
  const petal=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const shade=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const sway=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const drift=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  // Stones carry their own shading in vertex colors.
  const grain={wall:new T.MeshLambertMaterial({vertexColors:true}),lamp:new T.MeshBasicMaterial({vertexColors:true})}
  if(clock)sway.onBeforeCompile=drift.onBeforeCompile=s=>{
    s.uniforms.t=clock
    s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float ph=0.;
      #ifdef USE_INSTANCING
      ph=instanceMatrix[3].x*3.1+instanceMatrix[3].z*2.3;
      #endif
      float bend=position.y*position.y;
      transformed.x+=.16*bend*sin(t*1.07+ph+position.y*2.4);
      transformed.z+=.09*bend*sin(t*.83+ph*1.37);`)
  }
  const materials={wall,lamp,glass,petal,shade,sway,drift}
  const up=new T.Vector3(0,1,0),d=new T.Vector3()
  const ay=new T.Vector3(),az=new T.Vector3(),ax=new T.Vector3(),basis=new T.Matrix4(),turn=new T.Quaternion()
  // Place a petal, leaf or ribbon whose length runs along dir and whose face looks toward face.
  function blade(kind,col,x,y,z,dir,face,len,wid,mat='petal'){
    ay.set(...dir).normalize()
    az.set(...face)
    az.addScaledVector(ay,-ay.dot(az))
    if(az.lengthSq()<1e-8){
      az.set(Math.abs(ay.x)<.9?1:0,Math.abs(ay.x)<.9?0:1,0)
      az.addScaledVector(ay,-ay.dot(az))
    }
    az.normalize()
    ax.crossVectors(ay,az)
    turn.setFromRotationMatrix(basis.makeBasis(ax,ay,az))
    put(kind,col,x,y,z,wid,len,wid,turn,mat)
  }
  function put(kind,col,x,y,z,w,h,l,a=0,mat='wall'){
    // Pick a stone shape from where it lies, so the same scene always matches.
    if(kind==='rock')kind='rock'+Math.abs(Math.floor(x*7.3+z*13.1+y*3.7))%STONES
    const key=kind+mat
    let batch=batches.get(key)
    if(!batch)batches.set(key,batch={kind,mat,items:[]})
    object.position.set(x,y,z);object.scale.set(w,h,l)
    if(a.isQuaternion)object.quaternion.copy(a)
    else if(Array.isArray(a))object.rotation.set(...a)
    else object.rotation.set(0,a,0)
    object.updateMatrix()
    batch.items.push([object.matrix.clone(),col])
  }
  function box(...args){put('box',...args)}
  function ball(c,x,y,z,w,h=w,l=w,a=0,m){put('round',c,x,y,z,w,h,l,a,m)}
  function rod(c,x,y,z,r,h,m){put('rod',c,x,y,z,r,h,r,0,m)}
  const quat=new T.Quaternion()
  function beam(c,p,q,r,m,shape='rod'){
    d.set(q[0]-p[0],q[1]-p[1],q[2]-p[2])
    const h=d.length();quat.setFromUnitVectors(up,d.normalize())
    put(shape,c,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,r,h,r,quat,m)
  }
  function person(x,z,a,shirt,height=1,photo=false,base=0){
    const skin=0xe6b08c,hair=0x352632,slacks=0x23354a
    function p(u,y,v){
      return [x+height*(u*Math.cos(a)+v*Math.sin(a)),base+y*height,z+height*(-u*Math.sin(a)+v*Math.cos(a))]
    }
    ball(0x182431,...p(0,.014,0),.32*height,.012,.22*height,a)
    ball(shirt,...p(0,1.067,0),.238*height,.41*height,.159*height,a)
    rod(shirt,...p(0,1.012,0),.193*height,.453*height)
    ball(skin,...p(0,1.554,0),.145*height,.182*height,.15*height,a)
    ball(hair,...p(0,1.64,-.039),.166*height,.131*height,.164*height,a)
    ball(hair,...p(0,1.54,-.107),.149*height,.12*height,.094*height,a)
    for(const i of [-1,1]){
      const u=i*.119
      beam(slacks,p(u,.12,i*.057),p(u*.89,.88,0),.097*height)
      ball(0xc6c9c8,...p(u,.075,.054+i*.057),.099*height,.074*height,.151*height,a)
      const elbow=p(i*.281,photo?1.16:1.024,photo?.24:.04)
      const palm=p(i*(photo?.071:.237),photo?1.489:.807,photo?.411:.128)
      beam(shirt,p(i*.175,1.307,0),elbow,.079*height)
      beam(shirt,elbow,palm,.066*height)
      ball(skin,...palm,.069*height)
      ball(0x312c39,...p(i*.054,1.559,.14),.013*height)
    }
    if(photo){
      box(0x171f2e,...p(0,1.54,.416),.118*height,.23*height,.03*height,a)
      box(0x81cef7,...p(0,1.54,.397),.091*height,.187*height,.014*height,a,'lamp')
    }
  }
  // A leafy twig: a thin stem along dir with alternate, splayed and drooping
  // leaves (the folded 'leaf' blade with its pale midrib), ending in a pair
  // of young leaves. cols is a palette; random is the room's seeded generator.
  const sd=new T.Vector3(),sn=new T.Vector3(),sb=new T.Vector3()
  function spray(cols,x,y,z,dir,len,size,n,random,mat='drift',stem=0x4b3a27){
    sd.set(...dir).normalize()
    sn.set(-sd.z,0,sd.x);if(sn.lengthSq()<1e-6)sn.set(1,0,0);sn.normalize()
    sb.crossVectors(sd,sn)
    const D=[sd.x,sd.y,sd.z],N=[sn.x,sn.y,sn.z],B=[sb.x,sb.y,sb.z]
    beam(stem,[x,y,z],[x+D[0]*len,y+D[1]*len,z+D[2]*len],size*.045,'wall','twig')
    const phase=random()*tau
    for(let i=0;i<n;i++){
      const t=(i+1)/(n+1),f=phase+i*2.4,c=Math.cos(f),s=Math.sin(f)
      const o=[N[0]*c+B[0]*s,N[1]*c+B[1]*s,N[2]*c+B[2]*s]
      const l=size*(.8+.45*random())*(1-.25*t)
      blade('leaf',cols[(i+Math.floor(random()*cols.length))%cols.length],x+D[0]*len*t,y+D[1]*len*t,z+D[2]*len*t,
        [o[0]*.9+D[0]*.45,o[1]*.9+D[1]*.45-.35-.3*random(),o[2]*.9+D[2]*.45],[o[0]*.3,1,o[2]*.3+.4],l,l*(.36+.1*random()),mat)
    }
    for(const e of [-1,1]){
      const l=size*.6
      blade('leaf',cols[0],x+D[0]*len,y+D[1]*len,z+D[2]*len,[D[0]+e*N[0]*.35,D[1]+e*N[1]*.35-.15,D[2]+e*N[2]*.35],[0,1,.4],l,l*.38,mat)
    }
  }
  // A crown or bush: twigs radiating from inside an ellipsoid, light on top.
  function cluster(cols,x,y,z,rx,ry,rz,n,size,random,mat='drift',leaves=5){
    for(let i=0;i<n;i++){
      const u=random()*tau,v=Math.acos(2*random()-1),r=.35+.45*Math.cbrt(random())
      const o=[Math.sin(v)*Math.cos(u),Math.cos(v)*.7-.15,Math.sin(v)*Math.sin(u)]
      spray(cols,x+rx*r*o[0],y+ry*r*Math.cos(v),z+rz*r*o[2],o,size*1.5,size,leaves,random,mat)
    }
  }
  function finish(){
    const color=new T.Color()
    for(const {kind,mat,items} of batches.values()){
      const mesh=new T.InstancedMesh(geo[kind],kind.startsWith('rock')?grain[mat]??materials[mat]:materials[mat],items.length)
      items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))})
      root.add(mesh)
    }
    batches.clear()
  }
  return {box,ball,rod,beam,person,put,blade,spray,cluster,finish}
}

export function sign(root,title,subtitle,width,x,y,z,angle=0,bg='#102737',ink='#faffff'){
  const page=document.createElement('canvas');page.width=1024;page.height=288
  const ctx=page.getContext('2d')
  ctx.fillStyle=bg;ctx.fillRect(0,0,1024,288)
  ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='700 112px JamsilDiorama,sans-serif';ctx.fillText(title,512,subtitle?107:144,946)
  if(subtitle){ctx.font='600 44px JamsilDiorama,sans-serif';ctx.fillStyle='#96daec';ctx.fillText(subtitle,512,211,933)}
  const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const plane=new T.Mesh(new T.PlaneGeometry(width,width*288/1024),new T.MeshBasicMaterial({map}))
  plane.position.set(x,y,z);plane.rotation.y=angle;root.add(plane)
  return {plane,map,ctx}
}
export function tiles(col,side=1.2){
  const mat=new T.MeshStandardMaterial({color:col,roughness:.44,metalness:.11,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.tilePitch={value:side}
    shader.vertexShader='varying vec3 floorPt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n floorPt=(modelMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader='varying vec3 floorPt;uniform float tilePitch;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 unit=floorPt.xz/tilePitch;
      float fade=1.-smoothstep(.02,.27,length(fwidth(unit)));
      vec2 uv=fract(unit);
      vec2 s=abs(uv-.5);
      float seam=smoothstep(.488,.499,max(s.x,s.y));
      float detail=fract(sin(dot(floor(unit),vec2(39.334,51.897)))*317.74);
      diffuseColor.rgb*=1.-fade*(seam*.5+detail*.076);
      diffuseColor.rgb+=.02*fade*(1.-smoothstep(.0,.009,abs(max(s.x,s.y)-.488)));
    `)
  }
  return mat
}
