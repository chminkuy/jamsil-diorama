// Lotte World Adventure, the department store and Hotel World.
// Local x is parallel to Olympic-ro. Footprints adapted from OSM ways
// 26281660, 606461831 and 606461832 (© OpenStreetMap contributors, ODbL).
export function createAdventure(THREE) {
  const group = new THREE.Group()
  group.name = '롯데월드 어드벤처 · 롯데호텔 월드'
  group.position.set(-400, 0, 140)
  group.rotation.y = 17.45 * Math.PI / 180
  const stone = 0xf6eee2, white = 0xfffaf0, cream = 0xe8d6bd, taupe = 0xbbaf9f
  const steel = 0x8299a2, metal = 0xdce0d9, dark = 0x415869, glass = 0x6b8da2, mint = 0x67bb9b
  const PI = Math.PI, {sin,cos} = Math
  const buckets = [0,1,2,3].map(()=>({position:[],color:[]}))
  const palette = new Map()
  let seed = 431
  const random = () => (seed = (seed*16807)%2147483647)/2147483647

  function tri(a,b,c,color,batch=0) {
    let rgb = palette.get(color)
    if(!rgb) palette.set(color, rgb = new THREE.Color(color).toArray())
    buckets[batch].position.push(...a,...b,...c)
    buckets[batch].color.push(...rgb,...rgb,...rgb)
  }
  function quad(a,b,c,d,color,batch=0) {
    tri(a,b,c,color,batch)
    tri(a,c,d,color,batch)
  }
  const at = ([x,z],y) => [x,y,z]
  function walls(points,base,top,color,batch=0) {
    for (let i=0;i<points.length;i++) {
      const a=points[i], b=points[(i+1)%points.length]
      quad(at(a,base),at(a,top),at(b,top),at(b,base),color,batch)
    }
  }
  function slab(points,base,top,color,roof=color) {
    walls(points,base,top,color)
    const faces=THREE.ShapeUtils.triangulateShape(points.map(([x,z])=>new THREE.Vector2(x,z)),[])
    for (const [a,b,c] of faces) tri(at(points[a],top),at(points[c],top),at(points[b],top),roof)
  }
  function box(x,z,y,w,d,h,color,roof=color) {
    const a=x-w/2, b=x+w/2, c=z-d/2, e=z+d/2
    walls([[a,c],[b,c],[b,e],[a,e]],y,y+h,color)
    quad([a,y+h,c],[a,y+h,e],[b,y+h,e],[b,y+h,c],roof)
  }
  function circle(x,z,r,n=16) {
    return Array.from({length:n},(_,i)=>[x+r*cos(2*PI*i/n),z+r*sin(2*PI*i/n)])
  }
  function edge(path,y,thickness,h,color) {
    for (let i=0;i<path.length;i++) {
      const [a,c]=path[i], [b,d]=path[(i+1)%path.length]
      const s=thickness/(2*Math.hypot(b-a,d-c)), x=(d-c)*s, z=(a-b)*s
      const outerA=[a+x,c+z],outerB=[b+x,d+z],innerA=[a-x,c-z],innerB=[b-x,d-z]
      quad(at(outerA,y),at(outerA,y+h),at(outerB,y+h),at(outerB,y),color)
      quad(at(outerA,y+h),at(innerA,y+h),at(innerB,y+h),at(outerB,y+h),color)
      quad(at(innerB,y),at(innerB,y+h),at(innerA,y+h),at(innerA,y),color)
    }
  }
  // A vertical surface, with a small setback or projection from a frontage.
  function panel(a,b,base,top,offset,color,batch=0) {
    const dx=b[0]-a[0],dz=b[1]-a[1],n=offset/Math.hypot(dx,dz)
    const p=[a[0]+dz*n,a[1]-dx*n],q=[b[0]+dz*n,b[1]-dx*n]
    quad(at(p,base),at(p,top),at(q,top),at(q,base),color,batch)
  }
  function facade(path,base,floors,pitch,bay,gap,skip=0) {
    for(let k=0;k<path.length;k++) {
      const [x,z]=path[k], [u,v]=path[(k+1)%path.length]
      const length=Math.hypot(u-x,v-z)
      if (length<skip) continue
      const count=Math.max(1,Math.round(length/bay))
      const lerp=t=>[x+(u-x)*t/count,z+(v-z)*t/count]
      for(let i=0;i<count;i++) {
        const a=lerp(i+gap/2),b=lerp(i+1-gap/2)
        for(let j=0;j<floors;j++) {
          const y=base+pitch*j
          panel(a,b,y,y+pitch*.58,.16,random()<.65?glass:dark,random()<.45?1:0)
        }
      }
    }
  }
  function vents(x,z,y,n=4) {
    box(x,z,y,n*4+1,5.5,2,taupe,metal)
    for(let k=0;k<n;k++) {
      const u=x+4*(k-(n-1)*.5)
      slab(circle(u,z,1.6,10),y+2,y+2.45,steel,dark)
      slab(circle(u,z,.58,8),y+2.45,y+2.65,metal)
    }
  }

  // Simple painted lettering. Can face the lake, face Olympic-ro or sit on a vertical parapet.
  const glyph={
    L:[[0,0,0,6,3.9,6]], O:[[1,0,3,0,4,1,4,5,3,6,1,6,0,5,0,1,1,0]],
    T:[[-.2,0,4.2,0],[2,0,2,6]],E:[[4,0,0,0,0,6,4,6],[0,3,3.4,3]],
    W:[[-.4,0,.8,6,2,2.3,3.2,6,4.4,0]],R:[[0,6,0,0,3,0,4,1,4,2.3,3,3.3,0,3.3],[2,3.3,4,6]],
    D:[[0,0,2.8,0,4,1.3,4,4.7,2.8,6,0,6,0,0]], H:[[0,0,0,6],[4,0,4,6],[0,3,4,3]]
  }
  function paint(word,point,color,light=0) {
    for(let g=0;g<word.length;g++) {
      const start=(g-(word.length-1)/2)*6.2-2
      for(const path of glyph[word[g]]||[]) {
        for(let i=0;i<path.length-2;i+=2) {
          const [x,z,u,v]=path.slice(i,i+4)
          const f=.54/Math.hypot(u-x,v-z), s=(u-x)*f,t=(v-z)*f
          const p=(a,b)=>point(start+a,b-3)
          quad(p(x-s-t,z-t+s),p(u+s-t,v+t+s),p(u+s+t,v+t-s),p(x-s+t,z-t-s),color,light)
        }
      }
    }
  }

  const atrium=[[-130,-21],[-99,-51],[102,-51],[102,-40],[131,-11],[158,-11],[158,60],[129,73],[108,93],[105,134],[88,127],[56,127],[56,123.5],[13,124],[13,113.5],[-26,113.5],[-26,103.5],[-65.5,103.5],[-65.5,94],[-102,94],[-102,84],[-130,84]]
  slab(atrium,-.5,37.6,stone,mint)
  edge(atrium,37.6,1.1,.85,metal)
  facade(atrium,1,2,5.7,6,.16,12)
  for(const h of [6,12.1,34.8]) edge(atrium,h,1,.72,h===6?cream:white)
  for(const [a,b,z] of [[-102,-65.5,94],[-65.5,-26,103.5],[-26,13,113.5],[13,56,124],[56,88,127]]) {
    for(let i=0;i<=5;i++) box(a+(b-a)*i/5,z,12.5,.8,.85,22.2,metal)
    for(let i=0;i<5;i++) box(a+(b-a)*(i+.5)/5,z+.05,30,5,.45,1.25,steel)
    box((a+b)*.5,z,35.7,b-a,.7,.48,white)
  }
  for(const x of [65,75,85]) box(x,127.25,13,5,.4,19,0xba5754)
  paint('LOTTE WORLD',(x,z)=>[9+x*2.56,37.75,76+z*2.58],white)
  paint('LOTTE WORLD',(x,z)=>[9-x*2.56,37.75,-29-z*2.58],white)

  // Glazed barrel vault with rounded ends. Each ring consists of the two
  // straight roof segments and the two half-domes, sharing their seam points.
  function vault(cx,cz,base,span,radius,rise,rings,divisions) {
    const step=PI*2/divisions, n=divisions/2
    const path=(t,add=0)=>{
      const r=t===1?0:radius*Math.cos(t*PI/2), y=base+rise*Math.sin(t*PI/2)+add
      const row=[]
      for(const sign of [1,-1]) {
        for(let j=0;j<=n;j++) {
          const a=j*step-PI/2
          row.push([cx+sign*(span/2+r*cos(a)),y,cz+sign*r*sin(a)])
        }
      }
      return row
    }
    const strip=(a,b,col,glow=0)=>{
      for(let i=0;i<a.length;i++) {
        const j=(i+1)%a.length
        if (b[i][0]===b[j][0] && b[i][2]===b[j][2]) tri(a[i],b[i],a[j],col,glow)
        else quad(a[i],b[i],b[j],a[j],col,glow)
      }
    }
    for(let i=0;i<rings;i++) {
      const t=i/rings,p=(i+1)/rings
      const col=[0x447785,0x518a98,0x69a5b3,0x78b7c9,0x97ccda,0xa9d5da][Math.floor(t*6)]
      strip(path(t),path(p),col,2)
      const w=.33/radius
      strip(path(t,.16),path(t+w,.16),i===0?white:0xc2d6d4)
    }
    const width=.26
    for(let i=0;i<rings;i++) {
      const a=path(i/rings,.22),b=path((i+1)/rings,.22)
      for (let k=0;k<a.length;k++) {
        const angle=(k%(n+1))*step
        const shift=([x,y,z])=>[x+cos(angle)*.40,y,z+sin(angle)*.40]
        quad(a[k],b[k],shift(b[k]),shift(a[k]),metal)
      }
      for(const sign of [-1,1]) {
        const row=(i,dx)=>[cx+dx,base+rise*sin(PI*i/(2*rings))+.22, cz+sign*radius*cos(PI*i/(2*rings))]
        const count=Math.round(span/4)
        for(let k=1;k<count;k++) {
          const x=span*(k/count-.5)
          quad(row(i,x-width),row(i+1,x-width),row(i+1,x+width),row(i,x+width),k%4===0?white:metal)
        }
      }
    }
    box(cx,cz,base+rise+.01,span+1,1,.58,steel)
  }
  vault(9,23,37.64,159,33,16.5,11,44)

  // West annex, the smaller north arcade and its arched canopy.
  const west=[[-159,-103],[-126,-105.7],[-90,-102],[-90,-47],[-130,-9],[-130,86],[-140,82],[-151,73],[-157,61],[-159,49],[-159,38],[-170,38],[-170,16],[-179,4],[-181,-8],[-178,-20],[-170,-29.5],[-170,-47],[-155,-47]]
  slab(west,-.5,28.3,stone,metal)
  facade(west,1.5,5,4.9,5,.21)
  edge(west,28.3,1.25,1.2,white)
  const westCap=[[-155,29],[-116,29],[-116,86],[-128,86],[-141,81],[-151,71],[-155,56]]
  slab(westCap,28.3,47,stone,0x66ada9)
  edge(westCap,47,1.1,1.3,metal)
  for(let x=-153;x<=-118;x+=5) box(x,52,47,.42,44,1,metal)
  box(-151,-4,28.3,36,76,.8,0x9dcddb)
  vault(-151,-4,29.1,10,11,2.8,5,16)
  vents(-123,-85,28.3,6)
  vents(-123,-76,28.3,6)
  const north=[[-91,-102],[101,-102],[101,-50],[-91,-50]]
  slab(north,-.45,24.4,cream,metal)
  edge(north,24.4,1,1,white)
  facade(north,1.1,1,6.5,5,.25)
  for(let x=-85;x<100;x+=12) {
    box(x,-102.1,0,1.5,.85,23.8,stone)
    if (Math.abs(x-11)>15) box(x+5,-102.3,8.3,4.9,.55,13,x%3===0?0xa86a5a:0x719ca5)
  }
  box(12,-77,0,29,52,25,stone)
  box(12,-103,0,21,.5,24,dark)
  for(let j=0;j<20;j++){
    const roof=(i,z)=>[12+14*cos(PI*i/20),24.9+10*sin(PI*i/20),z]
    const p=roof(j,-103),q=roof(j+1,-103)
    quad(p,q,roof(j+1,-51),roof(j,-51),cream)
    tri([12,24,-103],p,q,metal)
  }
  for(const z of [-68,-83]) vents(74,z,24.4,8)
  for(const z of [-66,-78]) vents(-55,z,24.4,7)
  for(const x of [-77,62]) box(x,-57,24.5,23,10,3,cream)

  // The rounded corner of the department store faces Jamsil Station.
  const store=[[100.4,-107.2],[130,-107.2],[145,-101.7],[157,-95.2],[167,-87.5],[175,-79.5],[182,-71],[188,-62],[193,-51],[196.6,-42],[196.6,-11.1],[130,-11.1],[100.4,-40.6]]
  slab(store,-.5,51,0xf4e6d5,0xc3bdb2)
  facade(store,1,2,5.5,4.2,.16)
  facade(store,43.7,1,5,4.3,.14)
  for(const h of [6,11.8,14.3,42.1,48.3,51]) edge(store,h,1.5,h===51?1.3:.72,h===14.3||h===42.1?taupe:stone)
  for(let k=1;k<10;k++){
    const a=store[k],b=store[k+1]
    box(...a,13,1.1,1.1,29,cream)
    if(k>=2 && k<=8)panel(a,b,15.5,41,.27,k%2?0xd8c2aa:0xede1ce)
  }
  paint('LOTTE',(u,v)=>{
    const x=166.5-u*.725
    const i=store.findIndex(([s])=>s>x)
    const [x0,z0]=store[i-1],[x1,z1]=store[i]
    return [x,35.5-v*1.04,z0+(x-x0)*(z1-z0)/(x1-x0)-1.15]
  },0x944f47,3)
  box(125,-54,51,21,55,5,stone)
  box(145,-32,51,44,19,4,cream)
  box(150,-66,51,28,23,.7,0x8bb492)
  for(const z of [-55,-64,-73]) vents(125,z,56,4)
  for(const x of [131,148,165]) vents(x,-32,55,3)

  // Hotel podium, twin curved facades and the stepped roof with a helipad.
  const podium=[[130,-11.2],[186,-11.2],[218,21],[218,77],[199,97],[169,67],[154,70],[129,73]]
  slab(podium,-.4,23,cream,metal)
  edge(podium,23,1,1.3,white)
  facade(podium,1.4,4,5.15,4.9,.17)
  box(194,41,23,34,58,1,0x579a85)
  box(194,41,24,14,48,.5,glass)
  for (let z=18;z<=65;z+=3)box(194,z,24.5,14,.28,.34,white)
  function hotelPoint(side,z,push=0) {
    const u=(z-37)/28
    return [160.3+side*(10.96-2.12*u*u+push),z]
  }
  function hotelPlan(pad) {
    const path=[]
    for(let i=0;i<=14;i++)path.push(hotelPoint(1,9+4*i,pad))
    for(let i=1;i<12;i++)path.push([160.3+(8.84+pad)*cos(PI*i/12),65+(8.84+pad)*sin(PI*i/12)])
    for(let i=0;i<=14;i++)path.push(hotelPoint(-1,65-4*i,pad))
    for(let i=1;i<12;i++)path.push([160.3-(8.84+pad)*cos(PI*i/12),9-(8.84+pad)*sin(PI*i/12)])
    return path
  }
  slab(hotelPlan(0),21,123,0xfff8ed,metal)
  for(const h of [24,110,114,122]) edge(hotelPlan(0),h,1.1,.8,white)
  for(const side of [-1,1]) {
    for(let i=0;i<14;i++) {
      const z=9+i*4
      const a=hotelPoint(side,z+.6,.27), b=hotelPoint(side,z+3.37,.27)
      for(let k=0;k<22;k++) {
        const y=25.1+3.83*k
        panel(a,b,y,y+2.15,0,[0x4b657a,0x546d7c,0x7592a2][Math.floor(3*random())],random()<.5?1:0)
      }
      panel(a,b,111.2,113.5,0,dark,1)
    }
    for(let i=0;i<7;i++) {
      const z=9+i*8
      panel(hotelPoint(side,z+.5,.34),hotelPoint(side,z+7.5,.34),115,121.8,0,dark,1)
      const [x,q]=hotelPoint(side,z,.1)
      box(x,q,114,.96,.7,8.2,metal)
    }
  }
  for(const z of [9,65]) {
    const k=z===9?-1:1
    for(let i=1;i<12;i+=2)box(160.3+8.9*cos(PI*i/12),z+k*8.9*sin(PI*i/12),23,.53,.53,99.3,metal)
    vents(160.3,z,123,3)
  }
  box(160.3,37,123,16,43,5.7,white,mint)
  for(const s of [-1,1]) paint('LOTTE HOTEL',(x,z)=>[160.3+s*8.15,126-z*.53,37-x*s*.56],dark,3)
  slab(circle(160.3,37,7.2,32),128.7,128.78,white)
  slab(circle(160.3,37,6.58,32),128.78,128.84,0x56957d)
  paint('H',(x,z)=>[160.3+x,128.95,37+z],white)

  // Low lakeside annex and the elevated Magic Island bridge landing.
  const annex=[[104,92],[155,92],[155,98],[181,98],[181,129],[163,129],[163,132],[139,132],[139,135.5],[120,135.5],[120,134],[104,134]]
  slab(annex,-.4,22,cream,metal)
  facade(annex,1.5,4,5,5.3,.3)
  edge(annex,22,1,1.5,stone)
  edge(annex,11.4,1.3,.7,stone)
  box(119,113,22,29,40,8.5,stone,metal)
  vents(118,103,30.5,5)
  vents(163,104,22,5)

  box(59.8,126.5,5.5,13.5,8,.74,stone)
  box(59.8,127.35,6.24,11,.72,8.8,dark)
  for (const x of [53.7,65.9]) box(x,126.8,6.2,1.18,6.8,9.4,stone)
  box(59.8,127,15,14.8,7.7,.8,white)
  box(59.8,127,15.8,14.2,7.1,.6,0x7aaca5)
  const materials=[]
  for(const data of buckets) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(data.position,3))
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(data.color,3))
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
    const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})
    materials.push(material)
    const mesh = new THREE.Mesh(geometry,material)
    mesh.castShadow=materials.length===1
    mesh.receiveShadow=true
    group.add(mesh)
  }
  function setNight(factor) {
    materials[1].emissive.setHex(0xffce81).multiplyScalar(factor*.94)
    materials[2].emissive.setHex(0x67c2e5).multiplyScalar(factor*.35)
    materials[3].emissive.setHex(0xff9865).multiplyScalar(factor)
  }
  return {group,setNight}
}
