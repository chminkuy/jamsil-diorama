import { createRides } from './ride-park.js?v=r94';
// Magic Island in local metres. Shorelines, bridge and monorail adapted from
// © OpenStreetMap contributors, ODbL. Architectural details are illustrative.
export function createIsland(THREE) {
  const group = new THREE.Group(), near = new THREE.Group();
  group.name = '매직아일랜드';
  const { PI, sin, cos, atan2, hypot } = Math;
  const tau = PI * 2, V = THREE.Vector3;
  const colorCache = new Map(), cylinders = new Map();
  const unitCube = new THREE.BoxGeometry(), gem = new THREE.IcosahedronGeometry(1, 0);
  const q = new THREE.Quaternion(), tmp = new V(), up = new V(0, 1, 0), b = new V();
  const matrix = new THREE.Matrix4(), normal = new THREE.Matrix3();
  const batches = new Map();
  // Bake all transforms into a few indexed meshes. Keep close-up trim in a separate LOD.
  function place(geometry, color, x,y,z, w,h,d, turn=0, batch='plain') {
    if (!batches.has(batch)) batches.set(batch, {pos:[], norm:[], rgb:[], triangles:[]});
    const { pos, norm, rgb, triangles } = batches.get(batch);
    if (!colorCache.has(color)) colorCache.set(color, new THREE.Color(color));
    const tint = colorCache.get(color), {position:p, normal:n} = geometry.attributes;
    const count = pos.length/3;
    matrix.compose(tmp.set(x-221,y,z+394), typeof turn === 'number' ? q.setFromAxisAngle(up,turn) : turn, b.set(w,h,d));
    normal.getNormalMatrix(matrix);
    for (let i=0;i<p.count;i++) {
      tmp.fromBufferAttribute(p,i).applyMatrix4(matrix);
      pos.push(tmp.x,tmp.y,tmp.z);
      tmp.fromBufferAttribute(n,i).applyMatrix3(normal).normalize();
      norm.push(tmp.x,tmp.y,tmp.z);
      rgb.push(tint.r,tint.g,tint.b);
    }
    const idx = geometry.index;
    for(let i=0;i<(idx ? idx.count : p.count);i++) triangles.push(count+(idx ? idx.array[i] : i));
  }
  function box(c,x,y,z,w,h,d,a=0,batch) { place(unitCube,c,x,y,z,w,h,d,a,batch) }
  function stone(c,x,y,z,w,h=w,d=w,batch) { place(gem,c,x,y,z,w,h,d,0,batch) }
  function cyl(c,x,y,z,r,h,top=r,sides=10,batch) {
    const ratio=top/r, key=sides+'-'+ratio.toFixed(3);
    if (!cylinders.has(key)) cylinders.set(key,new THREE.CylinderGeometry(ratio,1,1,sides));
    place(cylinders.get(key),c,x,y,z,r,h,r,0,batch);
  }
  function beam(c,a,end,w,d=w,batch) {
    const length = tmp.set(end[0]-a[0],end[1]-a[1],end[2]-a[2]).length();
    if (length<0.01) return;
    q.setFromUnitVectors(up,tmp.normalize());
    box(c,(a[0]+end[0])/2,(a[1]+end[1])/2,(a[2]+end[2])/2,w,length+0.06,d,q,batch);
  }
  function street(c,a,end,width,h,y,batch) {
    const [x,z] = a, [xx,zz] = end;
    box(c,(x+xx)/2,y,(z+zz)/2,width,h,hypot(xx-x,zz-z)+0.15,atan2(xx-x,zz-z),batch);
  }
  let seed=12343;
  function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 }
  const cream=0xfff0d9, wall=0xeac9ac, ivory=0xfffaf2, sky=0x5cacde, blue=0x3476c0,
        navy=0x24466a, gold=0xffbf52, cocoa=0x634137, coral=0xe04d50, glass=0x3e5771,
        brick=0xc89375, slate=0x8797a1;
  const shore=[[47,-79],[17,-61],[3,-50],[-4,-29],[7,-15],[19,-8],[30,3],[30,7],[23,13],[22,20],[26,26],[12,37],[1,40],[-16,37],[-25,31],[-29,21],[-29,1],[-37,-12],[-43,-12],[-47,-19],[-95,6],[-100,23],[-96,30],[-82,36],[-82,40],[-68,40],[-58,59],[-60,75],[-47,77],[-46,89],[-42,95],[-22,98],[12,84],[24,89],[57,69],[63,45],[73,43],[91,32],[101,-2],[97,-16],[86,-14],[84,-18],[98,-48],[83,-52],[76,-30],[79,-20],[73,-22],[67,-28],[62,-45],[58,-47],[64,-50],[61,-58]];
  const citadel=[[-25,16],[-20,27],[-16,30],[-8,28],[-5,36],[1,37],[8,32],[17,25],[22,7],[20,0],[14,-7],[-1,-12],[-16,-4],[-20,0]];
  function ground(points) {
    const poly = new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z)));
    const shape = new THREE.ExtrudeGeometry(poly,{depth:4.2,bevelEnabled:false}).rotateX(-PI/2);
    place(shape,0x9d8f82,0,-4.45,0,1,1,1);
    place(shape,0xe6c8a6,0,-0.28,0,1,0.28/4.2,1);
    shape.dispose();
    points.forEach(([x,z],i)=>{
      const next=points[(i+1)%points.length];
      street(0xb2a28b,[x,z],next,1.25,0.52,0.05);
      street(cream,[x,z],next,0.9,0.2,0.35,'trim');
      street(0x9e8e7c,[x,z],next,0.94,0.25,-2.15,'trim');
      const count=Math.max(1,Math.round(hypot(x-next[0],z-next[1])/4.5));
      for(let j=0;j<count;j++){
        const px=x+(next[0]-x)*j/count, pz=z+(next[1]-z)*j/count;
        box(0x8a7b70,px,-1.5,pz,0.65,3.8,0.65,0,'trim');
        box(cream,px,0.43,pz,0.69,0.22,0.69,0,'trim');
      }
    });
  }
  ground(shore);
  ground(citadel);
  // The central castle and its tiny island are linked by low stone footbridges.
  function crossing(a,end,y,width=4) {
    street(0xbd9f83,a,end,width,1.4,y-0.7);
    street(cream,a,end,width,0.18,y);
    const theta=atan2(end[0]-a[0],end[1]-a[1]);
    for(const sign of [-1,1]){
      const offset=([x,z])=>[x+cos(theta)*width*0.47*sign,z-sin(theta)*width*0.47*sign];
      if (y<1) {
        // White balustrade on a low plinth, with gold-capped posts, as on the real bridges.
        const A=offset(a),B=offset(end),len=hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(2,Math.round(len/0.8));
        street(0xcbb39c,A,B,0.44,0.3,y+0.15);
        street(0xfaf6ee,A,B,0.4,0.16,y+1.0,'trim');
        for (let k=0;k<=n;k++) {
          const u=k/n,x=A[0]+(B[0]-A[0])*u,z=A[1]+(B[1]-A[1])*u;
          cyl(0xfaf6ee,x,y+0.65,z,0.09,0.7,0.07,6,'trim');
          if (k%5===0) { box(0xfaf6ee,x,y+0.62,z,0.32,1.0,0.32,theta,'trim'); stone(gold,x,y+1.3,z,0.17,0.2,0.17,'lights'); }
        }
      } else {
        street(0xcbb39c,offset(a),offset(end),0.44,1,y+0.48);
        street(ivory,offset(a),offset(end),0.47,0.18,y+1,'trim');
      }
    }
  }
  function lamp(x,z,y) {
    cyl(navy,x,y+1.65,z,0.09,3.3,0.075,5,'trim');
    cyl(navy,x,y+0.42,z,0.21,0.84,0.16,6,'trim');
    stone(0xffdeb0,x,y+3.55,z,0.53,0.69,0.53,'lights');
    cyl(navy,x,y+4.18,z,0.48,0.52,0,6,'trim');
  }
  crossing([-86,-34],[-68,-7],0.65,4);
  crossing([-4,-89],[13,-57],0.65,4);
  crossing([-21,23],[-34,32],0.65,4);
  crossing([6,28],[14,42],0.65,4.5);
  crossing([6,-8],[8,-20],0.65,4);
  crossing([17,-2],[31,2],0.65,4);
  const overpass=[[-84,-151],[-60,-104],[-58,-90],[-12,-6]];
  overpass.slice(1).forEach((end,i)=>{
    const a=overpass[i], dx=end[0]-a[0], dz=end[1]-a[1], len=hypot(dx,dz), count=Math.round(len/11);
    crossing(a,end,6.1,9.1);
    street(0xdbb9ab,a,end,7.6,0.08,6.21,'trim');
    for(let j=0;j<count;j++){
      const x=a[0]+dx*j/count,z=a[1]+dz*j/count;
      if(j%2===0){
        cyl(0xb1a293,x,1,z,1.15,9.4,1.5,8);
        cyl(wall,x,5,z,1.55,1.7,3.4,8);
      }
      for(const sign of [-1,1]) lamp(x+sign*dz/len*3.96,z-sign*dx/len*3.96,6.3);
    }
  });
  function turret(x,z,base,eave,r,h,roof=blue,flag=false) {
    const levels=Math.max(1,Math.floor((eave-base)/6));
    cyl(cream,x,(eave+base)/2,z,r,eave-base,r*0.95,12,'castle');
    cyl(wall,x,base+0.44,z,r*1.1,1.05,r*1.03,12);
    cyl(wall,x,eave-0.65,z,r*0.97,0.8,r*1.12,12);
    cyl(ivory,x,eave-0.17,z,r*1.16,0.34,r*1.16,12,'castle');
    cyl(gold,x,eave+0.04,z,r*1.28,0.17,r*1.28,12,'lights');
    cyl(roof,x,eave+h*0.11,z,r*1.35,h*0.22,r*0.88,12,'roof');
    cyl(roof,x,eave+h*0.61,z,r*0.89,h*0.785,0.06,12,'roof');
    cyl(gold,x,eave+h*0.90,z,r*0.17,0.35,r*0.14,9,'lights');
    stone(gold,x,eave+h,z,r*0.17,r*0.21,r*0.17,'lights');
    if(flag) {
      cyl(gold,x,eave+h+0.95,z,0.074,1.9,0.05,5);
      beam(coral,[x,eave+h+1.38,z],[x+1.5,eave+h+1.59,z+0.03],0.14,0.14);
      box(coral,x+0.94,eave+h+1.3,z,1.96,0.9,0.12);
      box(coral,x+2.32,eave+h+1.4,z+0.08,0.89,0.58,0.12,-0.2);
    }
    const count=r>2?8:5;
    for(let i=0;i<count;i++){
      const angle=tau*i/count, wx=x+sin(angle)*r*0.96, wz=z+cos(angle)*r*0.96;
      for(let l=0;l<Math.min(levels,2);l++){
        const wy=eave-2.8-l*4;
        if(wy<base+0.7) break;
        box(glass,wx,wy,wz,r*0.25,1.55,0.21,angle,'windows');
        stone(glass,wx,wy+0.69,wz,r*0.16,0.64,r*0.16,'windows');
        box(wall,wx,wy-0.86,wz,r*0.42,0.18,0.42,angle,'trim');
      }
    }
  }
  // Blue roofs and gold tips flank the bridge's gate.
  for (const [x,z] of [[-49,-57],[-37,-63],[-40,-40],[-28,-46]]) {
    cyl(0xbaa994,x,1.2,z,3.15,9.5,3.25,12);
    cyl(cream,x,6.56,z,3.5,1.28,3.52,12);
    turret(x,z,7,11.1,2.6,5.9,sky);
  }
  const rot=0.49;
  function local(x,z) { return [x*cos(rot)+z*sin(rot),13+z*cos(rot)-x*sin(rot)] }
  function palace(c,x,y,z,w,h,d,batch='castle') {
    const [xx,zz]=local(x,z);
    box(c,xx,y,zz,w,h,d,rot,batch);
  }
  cyl(0xb5a08f,0,1.55,13,15.8,3.2,15.1,16);
  cyl(cream,0,3.15,13,15.8,0.6,15.8,16);
  palace(wall,0,5.1,0,20.5,10.2,20.6);
  palace(cream,0,10.35,0,21.4,1.05,21.3);
  palace(cream,0,14.1,0,14.65,7.5,13.7);
  palace(ivory,0,17.8,0,15.6,0.79,14.3);
  palace(sky,0,18.65,0,15.35,1.02,13.8,'roof');
  palace(cream,0,22.1,0,9.3,6.4,7.2);
  palace(wall,0,24.65,0,9.85,0.72,7.8);
  for (const s of [-1,1]) {
    for (const side of [-1,1]){
      const [x,z]=local(8.75*s,8.95*side);
      turret(x,z,2.5,13.2+(s===side?2:0),3.0,7.25,s===side?blue:sky);
      const [xx,zz]=local(5.55*s,4.5*side);
      turret(xx,zz,15.8,21.1+(side<0?2:0),1.95,5.75,sky);
    }
    const [x,z]=local(10.25*s,0);
    turret(x,z,4,18.15,2.56,7.05,blue);
    const [xx,zz]=local(3.94*s,0.8*s);
    turret(xx,zz,20.7,s>0?27.9:29.1,1.65,6.05,sky);
    for(let i=-4;i<=4;i++){
      palace(cream,i*1.75,11.4,10.15*s,1.13,1.27,1.01);
      palace(cream,10.09*s,11.42,i*1.75,1.03,1.27,1.15,'trim');
    }
    // Recessed arched gateways, tracery and gilded rose windows.
    palace(cream,0,6.1,10.52*s,8.25,11.6,1.3);
    palace(glass,0,4.5,11.2*s,5.3,6,0.39,'windows');
    const [cx,cz]=local(0,11.22*s);
    const disk = new THREE.CircleGeometry(2.64,16);
    disk.rotateY(rot+(s<0?PI:0));
    place(disk,glass,cx,7.25,cz,1,1,1,0,'windows');
    disk.dispose();
    palace(gold,0,11.85,10.59*s,8.54,0.36,1.74,'lights');
    for(const p of [-1,1]){
      palace(wall,3.24*p,6.35,11.25*s,0.78,9.93,0.86);
      palace(glass,p*2.3,15,6.84*s,1.08,3.7,0.26,'windows');
      palace(glass,7.36*s,14.5,p*2.65,0.26,3.75,1.42,'windows');
    }
    const [fx,fz]=local(0,7*s);
    stone(gold,fx,15,fz,1.22,1.42,1.16,'lights');
    for(let i=0;i<9;i++) palace(0xd5bfaa,0,1.65-(i*0.16),s*(11.95+i*0.63),6.53,3.3-(i*0.33),0.76,'trim');
  }
  turret(0,12.85,23.5,31.65,2.65,7.75,blue,true);
  // Limestone coursing on the keep. Recessed lancets, rose windows,
  // sandstone voussoirs, gilded ribs and a warm chain of marquee bulbs.
  for (const side of [-1,1]) {
    for(let i=0;i<10;i++){
      const y=4.3+i*.56;
      palace(0xc5977b,side*10.29,y,0,.034,.03,16.44,'trim');
      palace(0xcfab91,0,y,side*10.31,16.44,.028,.041,'trim');
      for(let j=-4;j<=4;j++){
        const z=j*1.84+(i%2===0?.48:-.48);
        palace(0xcfab91,side*10.32,y+.28,z,.028,.54,.032,'trim');
        palace(0xcfab91,z,y+.28,side*10.32,.035,.54,.025,'trim');
      }
    }
    for(const hand of [-1,1]){
      palace(0xbe9683,hand*3.17,6.88,side*11.76,.42,6.9,.37,'trim');
      palace(cream,hand*3.17,6.88,side*11.92,.31,6.89,.22,'castle');
      palace(0xffcf70,hand*2.86,5.56,side*11.57,.103,3.52,.19,'lights');
      for(let row=0;row<4;row++) {
        palace(row%2?ivory:wall,hand*3.24,4.47+row*1.63,side*11.94,.71,.25,.39,'trim');
        palace(0xffd584,hand*3.24,4.7+row*1.63,side*12.16,.17,.19,.19,'lights');
      }
      // Twin vertical windows beside the central ornament.
      palace(0x203c5d,hand*2.28,14.83,side*7.07,1.39,3.09,.18,'windows');
      for(const x of [-.65,0,.65])palace(cream,hand*2.28+x,14.94,side*7.21,.116,3.47,.18,'trim');
      palace(gold,hand*2.28,15.28,side*7.23,1.35,.126,.21,'lights');
      for(const x of [1.29,2.37]) {
        palace(glass,hand*x,22.03,side*3.66,.53,2.81,.21,'windows');
        palace(cream,hand*x,20.55,side*3.65,.77,.21,.42,'trim');
      }
    }
    // Horseshoe border around the arched opening.
    for(let i=0;i<17;i++){
      const a=i*PI/16,[x,z]=local(2.91*cos(a),side*11.46);
      const facing=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,rot,a,'YXZ'));
      box(i%2?wall:cream,x,7.1+2.91*sin(a),z,.68,.523,.58,facing,'trim');
      const [u,v]=local(2.73*cos(a),side*11.82);
      stone(0xffcc72,u,7.1+2.73*sin(a),v,.102,.109,.102,'lights');
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12,[x,z]=local(1.02*cos(a),side*8.03);
      stone(i%2?0xffba44:blue,x,15+1.02*sin(a),z,.26,.26,.24,i%2?'lights':'roof');
    }
    const [x,z]=local(0,side*8.22);
    stone(0xfff1be,x,15,z,.51,.58,.34,'lights');
    for(let i=-8;i<=8;i++){
      palace(gold,i*1.07,10.35,side*10.72,.145,.145,.145,'lights');
      palace(gold,side*10.78,10.36,i*1.06,.151,.15,.15,'lights');
    }
  }
  // Stone ramparts above the water and little masonry spurs at the corners.
  for(let i=0;i<40;i++) {
    const a=i*tau/40+rot;
    if(Math.abs(sin(a-rot))<.25||Math.abs(cos(a-rot))<.21)continue;
    box(wall,15.37*sin(a),3.62,13+15.37*cos(a),2.51,.6,.74,a,'castle');
    box(cream,15.37*sin(a),4.22,13+15.37*cos(a),1.34,.61,.77,a,'castle');
    stone(0xffda94,15.81*sin(a),3.64,13+15.81*cos(a),.13,.16,.13,'lights');
  }
  // Extra gold-tipped spires facing the bridge.
  for(const side of [-1,1]) {
    const [x,z]=local(4.04*side,-9.91);
    turret(x,z,11.2,14.1,1.07,4.12,blue,true);
  }

  // Ivy creeping up the keep walls and turret feet.
  {
    let ivySeed=777; const rnd=()=>{ ivySeed=(Math.imul(ivySeed,1664525)+1013904223)>>>0; return ivySeed/4294967296 };  // own generator: leaves the shop details unchanged
    const greens=[0x3f8f4a,0x2f7a3f,0x58a85a,0x4b9a50];
    const ivy=(u,y,face,off)=>{
      const [x,z]=face==='z'?local(u,off):local(off,u);
      stone(greens[Math.floor(rnd()*4)],x,y,z,0.38+rnd()*0.35,0.34+rnd()*0.3,0.3+rnd()*0.2,'plain');
    };
    for (const face of ['z','x']) for (const side of [-1,1]) {
      for (let i=0;i<46;i++) {
        const u=(rnd()*2-1)*9.4;
        if (face==='z'&&Math.abs(u)<4.3) continue;       // keep the arched gateways clear
        if (face==='x'&&Math.abs(u)<1.2) continue;
        const reach=3.2+rnd()*5.2*(0.4+0.6*Math.abs(Math.sin(u*0.9)));
        for (let j=0;j<3;j++) ivy(u+(rnd()-.5)*.8,3.7+j*reach/3+rnd()*.5,face,side*10.55);
      }
    }
    // Ivy-clad turret feet at the moat corners.
    for (const [px,pz] of [[8.75,8.95],[-8.75,8.95],[8.75,-8.95],[-8.75,-8.95]]) {
      const [x,z]=local(px,pz);
      for (let i=0;i<14;i++) { const a=rnd()*tau,r=3.05+rnd()*.2; stone(greens[i%4],x+sin(a)*r,3.4+rnd()*4.2,z+cos(a)*r,.4+rnd()*.3,.4,.4,'plain'); }
    }
  }

  // Gabled waterside shops. Reinforced beams, awnings and dormers are near-view details.
  function house(x,z,w,d,h,angle,paint,roofColor) {
    const pt=(dx,dz)=>[x+dx*cos(angle)+dz*sin(angle),z-dx*sin(angle)+dz*cos(angle)];
    const unit=(c,dx,y,dz,width,height,depth,batch)=>{
      const [xx,zz]=pt(dx,dz);
      box(c,xx,y,zz,width,height,depth,angle,batch);
    };
    unit(paint,0,h/2,0,w,h,d);
    unit(cocoa,0,h-0.14,0,w+0.28,0.37,d+0.28);
    unit(cocoa,0,h*0.47,0,w+0.18,0.28,d+0.18,'trim');
    const rise = Math.min(d*0.46,5.2);
    const section=new THREE.Shape([new THREE.Vector2(-d/2,0),new THREE.Vector2(d/2,0),new THREE.Vector2(0,rise)]);
    const gable=new THREE.ExtrudeGeometry(section,{depth:w,bevelEnabled:false}).translate(0,0,-w/2).rotateY(PI/2);
    place(gable,paint,x,h,z,1,1,1,angle);
    gable.dispose();
    const windowCount=Math.max(2,Math.round(w/3)), step=w/windowCount;
    for(const s of [-1,1]) {
      const [xx,zz]=pt(0,s*d*0.25);
      const pitch=new THREE.Quaternion().setFromEuler(new THREE.Euler(s*atan2(rise,d*0.5),angle,0,'YXZ'));
      box(roofColor,xx,h+rise/2+0.07,zz,w+1.05,0.43,hypot(d/2,rise)+1.04,pitch,'roof');
      for(let i=0;i<windowCount;i++){
        const dx=(i-windowCount*0.5+0.5)*step;
        unit(cocoa,dx-step/2,h/2,s*d*0.5,0.28,h,0.28,'trim');
        unit(glass,dx,h*0.71,s*d*0.51,step*0.52,h*0.32,0.18,'windows');
        unit(glass,dx,h*0.19,s*d*0.51,step*0.75,h*0.38,0.18,'windows');
        unit(wall,dx,h*0.52,s*d*0.52,step*0.75,0.23,0.3,'trim');
        unit(i%2?ivory:coral,dx,h*0.42,s*(d/2+0.72),step+0.02,0.33,1.55,'trim');
      }
      unit(cocoa,w/2,h/2,s*d*0.5,0.28,h,0.28,'trim');
      unit(cocoa,w/2*s,h+rise*0.5,0,0.24,rise,0.25,'trim');
      unit(glass,w/2*s,h*0.69,0,0.24,h*0.34,d*0.32,'windows');
    }
    unit(brick,-w*0.33,h+rise*0.75,-d*0.15,1,rise+1,1.42,'trim');
  }
  house(22,56,25,13,8,0.49,cream,sky);
  house(32,65,16.5,11.3,9,0.49,wall,blue);
  house(17,66,12,8,6.7,0.49,ivory,sky);
  house(41,53,12,10.5,8.2,0.49,cream,sky);
  turret(11,59,0,11.2,3.25,5.85,sky);
  turret(38,60,0,10.6,2.55,5.2,blue);
  house(72,20,19,10.2,7.2,-1.07,cream,sky);
  house(76,0,19,10.3,6,-0.19,ivory,blue);
  turret(67,10,0,11.8,3.35,6.65,sky);
  house(51,12,10,8,5,-0.5,cream,0x8b78d0);
  house(36,9,10,7,5.2,-1.12,wall,0x9875c7);
  house(27,-18,13,7,5.3,-0.1,0xf8ceaa,coral);
  house(-46,1,13,14,6.8,0.49,cream,navy);
  house(-23,46,13,7,5.5,-0.91,wall,0xc35547);
  house(-3,55,10,8,6,0.24,cream,blue);
  house(-52,68,10.8,7.8,5.2,0.55,0xf3c799,0xb16454);
  house(43,-56,15.7,10.2,6.15,0.47,cream,0xde6848);
  house(60,-9,10.3,8,5.6,-0.23,cream,0xb35748);
  cyl(0xf4d4ad,22,1.15,-35,12.7,2.3,12.6,18);
  cyl(cream,22,6,-35,1.9,11,1.64,10);
  cyl(coral,22,10.1,-35,8.67,2.4,8.42,16);
  cyl(gold,22,13,-35,8.48,3.62,0.65,16);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    const x=22+sin(a)*7.6,z=-35+cos(a)*7.6;
    cyl(ivory,x,6.1,z,0.17,8.06,0.17,5,'trim');
    stone(i%2?sky:ivory,x,4.4,z,1.24,1.46,0.7,'trim');
    stone(0xffde9c,x,10.36,z,1.56,1.44,1.56,'lights');
  }
  // Elevated World Monorail along the OSM right of way.
  const monorail=[[-86,-150],[-67,-106],[-60,-83],[-51,-65],[-56,-48],[-54,-37],[-36,-5],[-34,4],[-32,25],[-32,37],[-31,48],[-27,53],[-21,54],[-16,58],[-12,64],[-5,70],[4,70],[48,45],[56,39],[58,33],[59,15],[62,6],[60,-4],[52,-10],[44,-11],[30,-6],[16,-11],[7,-18],[-20,-63],[-41,-75],[-46,-79],[-58,-108],[-79,-147]];
  const rail=new THREE.CatmullRomCurve3(monorail.map(([x,z])=>new V(x,11.4,z)));
  const railNodes=rail.getSpacedPoints(170);
  railNodes.forEach(({x,y,z},i)=>{
    if(i) {
      const prev=railNodes[i-1];
      street(0x6caace,[x,z],[prev.x,prev.z],0.98,0.84,y);
      street(ivory,[x,z],[prev.x,prev.z],1.2,0.18,y+0.44,'trim');
    }
    if(i%5===0) {
      cyl(0xd6d8d5,x,3.67,z,0.53,14.74,0.45,7);
      cyl(0x93a3ab,x,9.86,z,0.51,2.07,0.93,7);
    }
  });
  for(const [x,z] of [[-62,-4],[-48,15],[-31,17],[-22,31],[-9,41],[6,44],[19,40],[34,34],[37,27],[44,15],[43,-4],[45,-14],[30,-27],[6,-30],[31,-51],[58,38],[60,27],[53,59],[6,74],[-16,57],[-30,64],[-39,36]]) lamp(x,z,0);
  // Keep the number of rendered objects independent of the amount of detailing.
  const luminous = [],season={value:0};
  for(const [batch,{pos,norm,rgb,triangles}] of batches) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geometry.setIndex(triangles);
    geometry.computeBoundingSphere();
    const material = new THREE.MeshLambertMaterial({vertexColors:true});
    if (batch==='windows'||batch==='lights'||batch==='roof'||batch==='castle') {
      const warm = batch==='windows'||batch==='lights';
      material.emissive.set(warm ? 0xffb357 : batch==='roof' ? 0x488eff : 0xff8cc7);
      material.emissiveIntensity=0;
      luminous.push([material,warm?1.63:0.51]);
    }
    if(batch==='roof'||batch==='castle'||batch==='plain'||batch==='trim'){
      material.onBeforeCompile=s=>{
        s.uniforms.islandSeason=season;
        s.vertexShader='varying vec3 localPoint;varying vec3 localNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n localPoint=position;localNormal=normal;');
        s.fragmentShader='varying vec3 localPoint;varying vec3 localNormal;uniform float islandSeason;\n'+s.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          float upwards=normalize(localNormal).y;
          vec3 base=diffuseColor.rgb;
          if(base.g>base.r*1.19&&base.g>base.b*1.17){
            if(islandSeason==2.)base=mix(base,vec3(.86,.18,.026),.88);
            if(islandSeason==3.)base=mix(base,vec3(.67,.80,.85),.45);
          }
          vec2 grid=abs(localNormal.x)>abs(localNormal.z)?localPoint.zy:localPoint.xy;
          if(upwards>.86)grid=localPoint.xz;
          grid*=vec2(1.31,2.44);
          float footprint=max(fwidth(grid.x),fwidth(grid.y));
          if(footprint<.59){
            grid.x+=.5*mod(floor(grid.y),2.);
            vec2 f=abs(fract(grid)-.5);
            float stone=fract(sin(dot(floor(grid),vec2(21.71,7.99)))*145.6);
            float joint=smoothstep(.442,.492,max(f.x,f.y));
            base*=1.+(.093*(stone-.51)-.183*joint)*(1.-smoothstep(.05,.59,footprint));
          }
          if(islandSeason==3.)base=mix(base,vec3(.91,.956,.99),.91*smoothstep(.17,.89,upwards));
          diffuseColor.rgb=base;
        `);
      };
    }
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name='매직아일랜드 '+batch;
    mesh.receiveShadow=true;
    mesh.castShadow=batch==='plain'||batch==='castle'||batch==='roof';
    (batch==='trim'||batch==='windows' ? near : group).add(mesh);
  }
  const details=new THREE.LOD();
  details.addLevel(near,0);
  details.addLevel(new THREE.Group(),1730,0.07);
  // LOD distances must be measured at the island, not at Lotte World Tower.
  details.position.set(-221,0,407);
  near.position.set(221,0,-407);
  group.add(details);
  function setNight(factor){ for(const [mat,intensity] of luminous) mat.emissiveIntensity=intensity*factor }
  const rides = createRides(THREE);
  group.add(rides.group);
  return {
    group, setSeason(i){season.value=i}, rides:rides.rides, update:rides.update, setDensity:rides.setDensity,
    setNight(factor){setNight(factor);rides.setNight(factor)}
  };
}
