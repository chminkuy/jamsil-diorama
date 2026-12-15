// Miniature ride mechanisms, relative to the Magic Island survey origin.
// Geometry is batched by moving part. Only the riders change their poses.
import { createGuests, LANE, laneFloor } from './ride-guests.js?v=r61';

export function createRides(T) {
  const { sin, cos, PI, sqrt, atan2, min, max, abs, floor }=Math;
  const tau=PI*2, V=T.Vector3;
  const park=new T.Group();
  park.name='매직아일랜드 놀이기구';
  park.position.set(-221,0,394);
  const rides=[], night={value:0};
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const cream=0xffedcf, ivory=0xfff9f2, blue=0x257ad3, teal=0x27878d, black=0x15283e,
    iron=0x53606f, gold=0xf8b230, amber=0xffda52, red=0xe94a40, pearl=0xaecace, navy=0x173c74;
  const material=new T.MeshLambertMaterial({vertexColors:true});
  material.onBeforeCompile=s=>{
    s.uniforms.rideNight=night;
    s.vertexShader='attribute float bulb;varying float lit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlit=bulb;');
    s.fragmentShader='uniform float rideNight;varying float lit;\n'+s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ntotalEmissiveRadiance+=lit*rideNight*vColor.rgb;');
  };
  material.customProgramCacheKey=()=> 'island-lamps';
  const cube=new T.BoxGeometry(),gem=new T.IcosahedronGeometry(1,0);
  const cache=new Map(),mat=new T.Matrix4(),nmat=new T.Matrix3(),quat=new T.Quaternion(),
        tint=new T.Color(),tmp=new V(),scale=new V(),up=new V(0,1,0);
  function node(parent,x=0,y=0,z=0){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function builder(parent,detail=false){
    const positions=[],normals=[],colors=[],indices=[],glow=[];
    function add(geo,c,x,y,z,w,h,d,rotation=0,light=0) {
      const n=positions.length/3,{position:p,normal:a}=geo.attributes,idx=geo.index;
      tint.set(c);
      mat.compose(tmp.set(x,y,z),typeof rotation==='number'?quat.setFromAxisAngle(up,rotation):rotation,scale.set(w,h,d));
      nmat.getNormalMatrix(mat);
      for(let i=0;i<p.count;i++){
        tmp.fromBufferAttribute(p,i).applyMatrix4(mat);
        positions.push(tmp.x,tmp.y,tmp.z);
        tmp.fromBufferAttribute(a,i).applyMatrix3(nmat).normalize();
        normals.push(tmp.x,tmp.y,tmp.z);
        colors.push(tint.r,tint.g,tint.b);glow.push(light);
      }
      for(let i=0;i<(idx?idx.count:p.count);i++)indices.push(n+(idx?idx.array[i]:i));
    }
    function box(c,x,y,z,w,h,d,rotation,light){add(cube,c,x,y,z,w,h,d,rotation,light)}
    function ball(c,x,y,z,r,light=0,h=r,d=r){add(gem,c,x,y,z,r,h,d,0,light)}
    function tube(c,x,y,z,r,h,r2=r,s=16,light=0) {
      const key='c'+s+'/'+(r2/r).toFixed(3);
      if(!cache.has(key))cache.set(key,new T.CylinderGeometry(r2/r,1,1,s));
      add(cache.get(key),c,x,y,z,r,h,r,0,light);
    }
    function beam(c,start,end,width,depth=width,light=0) {
      const [x,y,z]=start,[X,Y,Z]=end, len=tmp.set(X-x,Y-y,Z-z).length();
      if(len<0.0001)return;
      quat.setFromUnitVectors(up,tmp.normalize());
      box(c,(x+X)/2,(y+Y)/2,(z+Z)/2,width,len+.036,depth,quat,light);
    }
    function hoop(c,r,height,width,light=0,count=36) {
      const key='r'+r+'/'+width+'/'+count;
      if(!cache.has(key))cache.set(key,new T.TorusGeometry(r,width,5,count).rotateX(PI/2));
      add(cache.get(key),c,0,height,0,1,1,1,0,light);
    }
    function build() {
      const geo=new T.BufferGeometry();
      for(const [name,values] of Object.entries({position:positions,normal:normals,color:colors,bulb:glow}))
        geo.setAttribute(name,new T.Float32BufferAttribute(values,name==='bulb'?1:3));
      geo.setIndex(indices);geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,material);
      mesh.receiveShadow=true;mesh.castShadow=!detail;
      parent.add(mesh);
      return mesh;
    }
    return {box,ball,tube,beam,hoop,build,add};
  }
  function register(name,group,anchor,view) {
    group.name=name;
    rides.push({name,objects:[group],anchor:[anchor[0]-221,anchor[1],anchor[2]+394],view});
  }
  function ringSeats(build,count,r,style) {
    const {box,ball,beam}=build;
    for(let i=0;i<count;i++){
      const a=tau*i/count,dx=sin(a),dz=cos(a);
      const radial=(d,h)=>[dx*d,h,dz*d],accent=style===2?red:gold;
      box(black,dx*(r-.23),.42,dz*(r-.23),.55,1.05,.21,a);
      box(accent,dx*(r-.32),.41,dz*(r-.32),.63,1.12,.14,a,.19);
      box(accent,dx*r,-.12,dz*r,.62,.24,.64,a);
      box(black,dx*r,.019,dz*r,.5,.08,.54,a);
      for(const side of [-1,1]){
        const sx=dz*side*.254,sz=-dx*side*.254;
        beam(style===2?gold:0xd74829,[dx*(r-.14)+sx,.73,dz*(r-.14)+sz],[dx*(r+.24)+sx,.28,dz*(r+.24)+sz],.085);
      }
      ball(i%2?amber:ivory,...radial(r+.29,-.11),.1,1.65);
    }
  }
  function rails(b,r,y,start,end,spacing=1.4){
    const count=Math.ceil((end-start)*r/spacing);
    for(let i=0;i<=count;i++){
      const a=start+(end-start)*i/count,k=start+(end-start)*(i+1)/count;
      b.box(iron,sin(a)*r,y+.52,cos(a)*r,.074,1.04,.074);
      if(i<count)b.beam(cream,[sin(a)*r,y+1,cos(a)*r],[sin(k)*r,y+1,cos(k)*r],.1,.1,.43);
      if(i%4===0)b.ball(amber,sin(a)*r,y+1.07,cos(a)*r,.094,1.96);
    }
  }
  // Posts and rope for the queue lane outside the gate (see lanePoint in ride-guests.js).
  function queueLane(b,r,y,entry,qR,side) {
    const {L,W}=LANE,se=sin(entry),ce=cos(entry);
    const at=(d,lat)=>[se*d+ce*lat*side,laneFloor(r,y,d,lat),ce*d-se*lat*side];
    const wall=(lat,d0,d1)=>run(at(d0,lat),at(d1,lat));
    const run=(p,q)=>{
      const n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[2]-p[2])/1.4));
      let prev=null;
      for(let i=0;i<=n;i++){
        const x=p[0]+(q[0]-p[0])*i/n,z=p[2]+(q[2]-p[2])*i/n,d=Math.hypot(x,z);
        const dd=x*se+z*ce,ll=(x*ce-z*se)*side,g=laneFloor(r,y,dd,ll);
        b.box(iron,x,g+.43,z,.06,.86,.06);
        b.ball(amber,x,g+.9,z,.06,1.9);
        const top=[x,g+.78,z];
        if(prev)b.beam(0xd74829,prev,top,.035,.035);
        prev=top;
      }
    };
    wall(-.6,qR-.3,qR+L+.6);wall(.6,qR+.6,qR+L);
    wall(1.8,qR+.6,qR+L+.6);wall(1.2+W+.6,qR-.3,qR+L+.6);
    run(at(qR+L+.6,-.6),at(qR+L+.6,1.2+W+.6));
    run(at(qR-.6,1.8),at(qR-.6,1.2+W+.6));
  }
  function platform(b,r,y,base,accent,entry,qR,side=1) {
    b.tube(base,0,y*.5,0,r,y,r,40);
    b.tube(0xe6d7bf,0,y-.022,0,r-.34,.06,r-.34,40);
    b.tube(accent,0,y+.03,0,r-1.98,.052,r-1.98,40);
    b.hoop(ivory,r-.28,y+.065,.068,1.13);
    b.hoop(gold,r-2.05,y+.082,.065,.83);
    rails(b,r-.16,y,entry+.27,entry+PI-.29);
    rails(b,r-.16,y,entry+PI+.29,entry+tau-.27);
    for(const a of [entry,entry+PI]){
      for(let i=0;i<4;i++){
        const h=y*(4-i)*.24,d=r+.26+i*.37;
        b.box(i%2?0xb79f91:0xd2c4b7,sin(a)*d,h*.5,cos(a)*d,3.2,h,.46,a);
      }
    }
    queueLane(b,r,y,entry,qR,side);
  }
  // Drop: briefly decouple the lift, free-fall, then brake on the lower guide.
  const drop=node(park,47.6,0,31.5), gondola=node(drop), lift=node(drop);
  const dropDeck=.78, dropY=dropDeck+1.02, dropR=4.71, dropEntry=-1.82;
  {
    const b=builder(drop);
    platform(b,9.18,dropDeck,navy,0x5089bb,dropEntry,dropR+2.83);
    b.tube(0xe7edf0,0,36.9,0,2.04,73.6,1.94,32);
    b.tube(blue,0,11.4,0,2.11,21,2.07,24);
    for(let i=0;i<16;i++){
      const a=i*tau/16,dx=sin(a),dz=cos(a);
      for(let j=0;j<8;j++){
        if((i+j)%2===0)b.box(j<4?ivory:blue,dx*2.072,17.6+j*1.21,dz*2.072,.72,1.08,.1,a,.12);
      }
      if(i%2)continue;
      b.box(0xaab6bf,dx*2.05,36.55,dz*2.05,.19,72.2,.29,a);
      b.box(ivory,dx*2.21,36.3,dz*2.21,.092,71.2,.16,a,.28);
      for(let j=0;j<15;j++)b.ball(0x76ddff,dx*2.19,4+j*4.54,dz*2.19,.123,2.14);
    }
    // Dark stacked letters painted on opposite faces of the white shaft.
    const letters={
      G:['01111','10000','10000','10111','10001','10001','01110'],
      Y:['10001','10001','01010','00100','00100','00100','00100'],
      R:['11110','10001','10001','11110','10100','10010','10001'],
      O:['01110','10001','10001','10001','10001','10001','01110'],
      D:['11110','10001','10001','10001','10001','10001','11110'],
      P:['11110','10001','10001','11110','10000','10000','10000']
    };
    for(const a of [PI/8,PI+PI/8]){
      Array.from('GYRODROP').forEach((ch,j)=>{
        letters[ch].forEach((row,k)=>{
          for(let i=0;i<5;i++){
            if(row[i]==='0')continue;
            const angle=a+(i-2)*.128;
            b.box(0x18304a,2.03*sin(angle),62.2-j*2.82-k*.337-(j>3?.88:0),2.03*cos(angle),.272,.344,.088,angle,.05);
          }
        });
      });
    }
    // Observation drum, alternating red warning panels and antenna.
    b.tube(iron,0,73.05,0,2.24,.94,3.97,16);
    b.tube(ivory,0,75.67,0,3.83,4.34,3.83,16,.18);
    for(const h of [73.55,77.87])b.hoop(red,3.83,h,.21,1.54);
    for(let i=0;i<8;i++){
      const a=tau*(i+.5)/8;
      b.box(red,3.82*sin(a),75.61,3.82*cos(a),.94,1.83,.14,a,.5);
      b.box(red,3.83*sin(a),74.84,3.83*cos(a),1.73,.46,.14,a,.5);
    }
    b.tube(iron,0,80.06,0,.22,4.3,.17,8);
    b.tube(red,0,83.3,0,.17,2.19,.09,8);
    b.ball(red,0,84.5,0,.3,3.4);
    b.build();
    const ring=builder(gondola);
    ring.tube(gold,0,-.14,0,4.31,.48,4.29,40,.16);
    ring.tube(black,0,.04,0,3.89,.3,3.89,32);
    ring.tube(gold,0,.51,0,3.45,.87,2.78,28,.36);
    ring.hoop(amber,4.15,.65,.11,1.66,40);
    ring.hoop(amber,4.33,-.23,.11,1.67,40);
    for(let i=0;i<20;i++){
      const a=i*tau/20;
      ring.beam(gold,[2.72*sin(a),1.09,2.72*cos(a)],[4.18*sin(a),.68,4.18*cos(a)],.11,.11,.44);
    }
    ringSeats(ring,40,dropR,0);
    ring.build();
    const head=builder(lift);
    head.tube(iron,0,1.31,0,2.95,.56,2.88,24);
    head.hoop(pearl,3.09,2.09,.12,.37,24);
    for(let i=0;i<12;i++)head.box(iron,sin(i*tau/12)*3,1.72,cos(i*tau/12)*3,.1,.78,.1);
    head.build();
    register('자이로드롭',drop,[47.6,68,31.5],[-173.4,39,425.5,126,.82,.33]);
  }
  // Gyro Swing: two bearings carry the arm, the wheel rotates about its own axis.
  const swing=node(park,-24,0,81), pivot=node(swing,0,25.1,0), wheel=node(pivot,0,-23.35,0);
  swing.rotation.y=.51;
  const swingEntry=PI/2,swingDeck=.73,swingR=5.72;
  {
    const b=builder(swing);
    platform(b,10.02,swingDeck,0x995768,0xa5526d,swingEntry,swingR+2.83);
    b.tube(0x49516c,0,.8,0,5.43,.06,5.41,40);
    b.hoop(ivory,5.76,.85,.18,.35);
    for(const side of [-1,1]){
      for(const sign of [-1,1]){
        const pt=t=>[side*(11.12-8.48*t),.52+24.58*t,sign*8.94*(1-t)];
        b.beam(ivory,pt(0),pt(1),1.13);
        b.beam(0xd77961,pt(.02),pt(.26),1.17);
        b.beam(0xe3a77f,pt(.26),pt(.37),1.16);
        for(const t of [.21,.53,.83])b.beam(iron,pt(t),pt(t+.009),1.29);
        const [x,,z]=pt(0);b.tube(0xb78761,x,.83,z,1.47,1.68,1.29,9);
        for(let i=0;i<16;i++){
          const [xx,y,zz]=pt((i+1)/17);b.ball(0xffeaae,xx+side*.6,y,zz,.133,2.6);
        }
      }
      b.box(ivory,side*2.94,25.1,0,2.82,4.44,4.82);
      // Compass motifs on the axle covers.
      for(let i=0;i<16;i++){
        const a=i*tau/16,h=i%2===0?3.16:2.55;
        b.beam(i%2?red:gold,[side*4.42,25.1,0],[side*4.42,25.1+h*cos(a),h*sin(a)],.33,.4,.6);
        b.ball(blue,side*4.55,25.1+1.99*cos(a),1.99*sin(a),.46,.27);
      }
      b.ball(cream,side*4.65,25.1,0,1.32,.25);
      b.ball(gold,side*5.72,25.1,0,.49,1.27);
    }
    b.build();
    const arm=builder(pivot);
    arm.box(iron,0,0,0,6.26,2.92,2.94);
    arm.box(cream,0,-11.5,0,1.73,22.95,1.37);
    arm.box(0xba4d31,0,-16.72,0,1.79,12.83,1.48);
    for(const s of [-1,1]) {
      arm.box(gold,s*.91,-11.84,0,.074,21.81,.18,0,.93);
      for(let i=1;i<22;i++)arm.ball(amber,s*.94,-i,0,.16,2);
    }
    arm.build();
    const w=builder(wheel);
    w.tube(iron,0,.24,0,1.47,1.15,1.05,16);
    w.hoop(iron,5.43,-.1,.22,.26,40);
    w.hoop(gold,5.4,.5,.12,1.71,40);
    w.hoop(ivory,3.35,.16,.089,.42,40);
    for(let i=0;i<40;i++){
      const a=i*tau/40;
      w.beam(ivory,[sin(a),.77,cos(a)],[5.49*sin(a),.08,5.49*cos(a)],.097,.108,.3);
      w.beam(pearl,[sin(a),-.25,cos(a)],[5.48*sin(a),-.08,5.48*cos(a)],.077,.096,.18);
    }
    ringSeats(w,40,swingR,1);w.build();
    register('자이로스윙',swing,[-24,26,81],[-245,15,475,84,1.78,.38]);
  }

  // Gyro Spin: the rotating gondola follows a curved twin track.
  const spin=node(park,56.5,0,-30.5), runner=node(spin), disc=node(runner);
  spin.rotation.y=-.57;
  const spinR=5.31,spinDeck=1.07,spinEntry=0;
  const spinY=x=>1.31+.038*x*x;
  {
    const b=builder(spin);
    platform(b,8.46,spinDeck,0xb89b80,0xe6ae6f,spinEntry,spinR+2.83);
    for(let x=-16;x<16;x++){
      for(const side of [-1,1]){
        b.beam(gold,[x,spinY(x),side*1.1],[x+1,spinY(x+1),side*1.1],.47,.41,.31);
        b.beam(iron,[x,spinY(x)+.22,side*.69],[x+1,spinY(x+1)+.22,side*.69],.12);
        b.ball(amber,x,spinY(x),side*1.35,.135,2.63);
        if(x%4===0||x===15)b.beam(0xd87e11,[x,0,side*1.89],[x,spinY(x),side*1.1],.46);
      }
      b.beam(0xffb323,[x,spinY(x),-1.12],[x,spinY(x),1.12],.23);
    }
    b.build();
    const w=builder(disc);
    w.tube(red,0,-.45,0,5.52,.55,5.76,40,.16);
    w.tube(cream,0,-.21,0,5.13,.19,5.14,40);
    w.tube(gold,0,.58,0,1.63,1.69,1.56,3,.3);
    w.ball(amber,0,1.31,0,.84,.64);
    w.hoop(amber,5.68,-.24,.12,1.96,40);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      w.box(i%2?red:gold,sin(a)*3,-.07,cos(a)*3,.19,.07,3.72,a,.22);
    }
    ringSeats(w,40,spinR,2);w.build();
    register('자이로스핀',spin,[56.5,10,-30.5],[-164.5,6,363.5,58,2.81,.43]);
  }

  // Atlantis. The open stretch launches south beside the domed temple,
  // crests the stone tower, dives through a banked turn and skims the lagoon.
  // The indoor length is condensed into the covered return to the station.
  const coaster=node(park),boat=node(coaster),secondBoat=node(coaster),station=[-62.5,1.56,14];
  const route=new T.CatmullRomCurve3([
    station,[-62.5,1.56,21],[-62.5,2,28],[-62.5,7.3,36],[-61.4,17.5,45],
    [-57,21.2,53],[-51,22.1,58],[-44,21.2,55],[-41,18.4,48],[-42,12,39],
    [-45,4.2,34],[-53,2.25,31],[-57,1.52,26],[-55,1.44,19],[-46,1.71,18],
    [-39,2.21,23],[-36,2.3,34],[-43.5,4.14,41.4],[-51,6.25,44],
    [-58,4.2,42],[-69,2.3,37],[-78,6.4,34],[-87,13.4,31],[-93,15,19],
    [-89,13.2,9],[-78,8.1,4],[-68,2.91,1.47],[-63.44,1.91,4.12],[-62.5,1.56,8]
  ].map(a=>new V(...a)),true,'catmullrom',.47);
  route.arcLengthDivisions=1500;
  const len=route.getLength(), basis=new T.Matrix4(), right=new V(),ceiling=new V(),roll=new T.Quaternion();
  function sample(u) {
    const p=route.getPointAt(u),t=route.getTangentAt(u);
    const prev=route.getTangentAt((u+1-.011)%1),next=route.getTangentAt((u+.011)%1);
    const bank=max(-.98,min(.98,(prev.x*next.z-prev.z*next.x)*1.32));
    right.crossVectors(up,t).normalize().applyAxisAngle(t,bank);
    ceiling.crossVectors(t,right).normalize();
    basis.makeBasis(right,ceiling,t);
    roll.setFromRotationMatrix(basis);
    return p;
  }
  {
    const b=builder(coaster),count=228;
    // Stone drum & brass lantern of the western temple.
    b.tube(0xc7ac8c,-78,6.4,19,11.4,12.8,10.92,24);
    b.tube(0xe9d5b3,-78,12.9,19,11.25,.8,11.45,24);
    b.tube(0x8ca9a3,-78,15.22,19,11.46,4.15,9.15,24);
    b.tube(0xa3beb2,-78,18.45,19,9.2,2.46,5.32,24);
    b.tube(0xbad3c4,-78,20.32,19,5.43,1.4,1,24);
    b.tube(gold,-78,22,19,1.24,3.32,.07,9,1.18);
    for(let i=0;i<16;i++){
      const a=tau*i/16,x=-78+11.09*sin(a),z=19+11.09*cos(a);
      b.tube(cream,x,8.1,z,.65,10,.5,7);
      b.tube(gold,x,13.07,z,.97,.46,1,8,1.4);
      b.beam(0x709a92,[x,13.47,z],[-78+5.41*sin(a),19.81,19+5.41*cos(a)],.17);
    }
    // Elevated turning tower and water channel under the return helix.
    b.tube(0xc5aa8f,-51,9.4,53,4.5,18.8,3.32,8);
    b.tube(cream,-51,18.45,53,3.99,.83,4.1,8);
    for(let i=0;i<8;i++)b.box(cream,-51+3.42*sin(i*tau/8),19.15,53+3.42*cos(i*tau/8),1.52,1.16,.62,i*tau/8);
    b.tube(0x56b3c4,-46,.125,32,13.25,.17,13.25,36,.11);
    b.tube(0x5bc2bf,-49,.21,25,9.7,.08,9.7,28,.16);
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      b.ball(0x879e99,-46+13.42*sin(a),.33,32+13.42*cos(a),1.02,.02,.85,1.33);
    }
    let prev;
    for(let i=0;i<=count;i++){
      const p=sample(i/count);
      const at=(dx,dy)=>p.clone().addScaledVector(right,dx).addScaledVector(ceiling,dy).toArray();
      const track=[at(-1.09,0),at(1.09,0),at(0,-.75)];
      if(prev){
        for(let j=0;j<3;j++)b.beam(j===2?0x1764ad:0xbed2d9,prev[j],track[j],j===2?.47:.16);
        b.beam(cream,track[0],track[1],.114);
        b.beam(0x4585c4,track[0],track[2],.124);
        b.beam(0x4585c4,track[1],track[2],.124);
        if(i%3===0)b.ball(0x6ee2ff,...track[2],.17,2.91);
      }
      if(i%7===0&&p.y>2.15&&!(p.x< -57&&p.z>36&&p.z<47)&&!(p.x> -47&&p.x< -37&&p.z>35&&p.z<45)){
        const [x,y,z]=track[2];
        b.tube(0x647e6c,x,y/2,z,.42,y,.31,8);
        b.tube(0x9e9684,x,.42,z,.81,.86,.69,8);
        if(y>4)for(const s of [-1,1])b.beam(0x74988b,[x,y-2.41,z],at(s*.93,-.12),.26);
      }
      prev=track;
    }
    // Visible platform and station entrance on the castle side of the dome.
    b.box(0xb1977d,-59.3,.91,14,4.46,1.82,10.45);
    b.box(cream,-59.26,1.88,14,4.38,.18,10.45);
    b.box(0x86715a,-65.44,.95,14,2.5,1.9,10.2);
    // Stairs at the south end of the west landing, where boat riders leave.
    for(let i=0;i<6;i++){const h=1.6-.3*i;b.box(cream,-65.45,h/2,8.5-i*.41,2.2,h,.47)}
    for(let i=0;i<6;i++)b.box(cream,-56.94+i*.41,1-.15*i,13,.47,2-.3*i,3.17);
    for(const z of [9.37,18.67]){
      b.box(cream,-65.98,3.81,z,.65,4.16,.65);
      b.box(cream,-58.18,3.81,z,.65,4.16,.65);
      b.box(0xc3a07a,-62,5.86,z,8.61,.53,.65);
      b.ball(amber,-58.2,6.37,z,.42,2);
    }
    b.box(0x438c96,-64.71,6.32,14,3.03,.52,10.84);
    b.build();
    // Four paired rows in a single boat, banked using the rail's own moving basis.
    const car=builder(boat);
    car.box(0x9c4b23,0,.14,0,2.18,.56,4.76);
    car.box(gold,0,.32,0,2.42,.38,4.62,0,.32);
    car.box(black,0,.52,0,2.05,.18,4.5);
    car.ball(0xf57e2e,0,.39,2.29,1.21,.31,.69,.84);
    car.ball(blue,0,.57,2.83,.48,1.27,.32,.29);
    for(const s of [-1,1]){
      car.box(0xc46133,s*1.11,.72,0,.28,.62,4.65,0,.29);
      car.box(gold,s*1.13,.99,0,.31,.13,4.71,0,1.29);
      for(let i=0;i<4;i++){
        const z=1.59-i*1.06;
        car.box(navy,s*.5,.74,z,.85,.37,.79);
        car.box(black,s*.5,1.14,z-.31,.81,.93,.18);
        car.box(pearl,s*.5,1.15,z+.32,.77,.1,.14);
      }
    }
    const hull=car.build();
    secondBoat.add(hull.clone());
    register('아트란티스',coaster,[-51,23,53],[-283,10,425,95,1.58,.54]);
  }
  // Integrate speed along arc length once. The vehicle gains speed out of the
  // station, slows on high turns, accelerates down slopes and brakes on return.
  const timeMap=[0],samples=1300;
  for(let i=1;i<=samples;i++){
    const u=(i-.5)/samples,d=len*u,y=route.getPointAt(u).y;
    const speed=min(22.4,sqrt(max(33,490-19.5*y)),sqrt(d*21.4),sqrt((len-d)*11.6));
    timeMap.push(timeMap[i-1]+len/samples/speed);
  }
  const travel=timeMap[samples];
  function positionAt(t) {
    if(t<=0||t>=travel)return 0;
    let a=0,b=samples;
    while(b-a>1){const m=(a+b)>>1;if(timeMap[m]>t)b=m;else a=m}
    return (a+(t-timeMap[a])/(timeMap[b]-timeMap[a]))/samples;
  }
  // Loading and unloading are driven by the same four clocks as the machines.
  const cycles=[
    {part:gondola,base:drop,plat:9.18,period:52,lead:12,offset:20,r:dropR,deck:dropDeck,entry:dropEntry,count:20},
    {part:wheel,base:swing,plat:10.02,period:66,lead:12,offset:32,r:swingR,deck:swingDeck,entry:swingEntry,count:20},
    {part:boat,base:coaster,period:14+travel,offset:15.4,boat:true,deck:1.99,count:8},
    {part:disc,base:spin,plat:8.46,period:53,lead:12,offset:17,r:spinR,deck:spinDeck,entry:spinEntry,count:20},
    {part:secondBoat,base:coaster,period:14+travel,offset:15.4+(14+travel)/2,boat:true,deck:1.99,count:8}
  ];
  // Fastest the boats go, measured along the track so riders react to real motion.
  let boatSpeed=1;
  {
    let previous=sample(0);
    for(let i=1;i<=240;i++){
      const point=sample(positionAt(travel*i/240));
      boatSpeed=max(boatSpeed,point.distanceTo(previous)/(travel/240));previous=point;
    }
  }
  const crowd=createGuests(T,park,cycles);
  // First-person seats. The seat's local -Z is the line of sight, so yaw PI looks along +Z.
  // Boarding moves the ride clock to the moment the doors close, so the ride starts right away.
  const mountSeat=(name,index,part,x,y,z)=>{
    const entry=rides.find(r=>r.name===name),c=cycles[index],seat=node(part,x,y,z);
    seat.rotation.y=PI;
    const lead=c.lead||0;
    entry.ride={seat,duration:c.period-1-11-lead,
      board(seconds){c.offset=((11+lead-seconds)%c.period+c.period)%c.period;c.hide=0},
      leave(){c.hide=-1}};
  };
  mountSeat('자이로드롭',0,gondola,0,.86,dropR-.02);
  mountSeat('자이로스윙',1,wheel,0,.86,swingR-.02);
  mountSeat('아트란티스',2,boat,.5,1.6,1.42);
  mountSeat('자이로스핀',3,disc,0,.86,spinR-.02);
  const easeTurns=t=>t-sin(t*tau)/tau;
  function update(seconds,camera,quality=1) {
    for(const c of cycles) {
      const s=seconds+c.offset;
      c.cycle=floor(s/c.period);
      // t is the ride clock: the first `lead` seconds of a cycle are for unloading and boarding.
      c.t=s-c.period*c.cycle-(c.lead||0);
    }
    const t=cycles[0].t, climb=smooth((t-12)/17.8),fall=max(0,t-32.6);
    // Piecewise ballistic drop and smooth braking, continuous position and velocity.
    const top=70.5, dist=top-dropY, brake=2.64, accel=9.81;
    const vmax=accel*brake, distanceAtBrake=accel*brake*brake*.5;
    const softStop=2*(dist-distanceAtBrake)/vmax;
    const f=min(softStop,max(0,fall-brake));
    const descent=fall<brake?.5*accel*fall*fall:distanceAtBrake+vmax*f*(1-.5*f/softStop);
    gondola.position.y=dropY+dist*climb-descent;
    // Rider feelings: e = excitement, down = weightless fall, nerve = tense climb, relief = after the peak.
    {
      const c=cycles[0],end=brake+softStop*.8;
      c.e=smooth(fall/.6)*(1-smooth((fall-brake)/(softStop*.8)));
      c.down=smooth(fall/.4)*(1-smooth((fall-brake)/.8));
      c.nerve=smooth((t-12)/3)*(1-smooth(fall/.3));
      c.relief=smooth((fall-end+.6)/1.5);
    }
    gondola.rotation.y=climb*tau;
    lift.position.y=dropY+dist*(climb-smooth((t-33)/6.7));
    const s=min(1,max(0,(cycles[1].t-12)/41.7));
    pivot.rotation.x=-1.646*sin(s*PI*9)*smooth(s*3.2)*smooth((1-s)*3.72);
    wheel.position.y=-23.35+.68*smooth(s*15)*smooth((1-s)*15);
    wheel.rotation.y=tau*3*easeTurns(s);
    {
      const c=cycles[1],env=smooth(s*3.2)*smooth((1-s)*3.72);
      c.e=env*(.5+.5*abs(cos(s*PI*9)));c.down=env*.5*abs(sin(s*PI*9));
      c.nerve=smooth((c.t-12)/2)*(1-env);c.relief=smooth((s-.8)/.2);
    }
    const v=min(1,max(0,(cycles[3].t-12)/28.7)),x=13.75*sin(v*PI*6)*smooth(v*4)*smooth((1-v)*4);
    runner.position.set(x,spinY(x)+.81+.51*smooth(v*12)*smooth((1-v)*12),0);
    runner.rotation.z=Math.atan(.076*x);
    disc.rotation.y=-tau*3*easeTurns(v);
    {
      const c=cycles[3],env=smooth(v*4)*smooth((1-v)*4);
      c.e=env*(.6+.4*abs(cos(v*PI*6)));c.down=0;
      c.nerve=smooth((c.t-12)/1.5)*(1-env);c.relief=smooth((v-.8)/.2);
    }
    for(const i of [2,4]){
      const u=positionAt(cycles[i].t-12),car=cycles[i].part;
      const c=cycles[i],before=c.last||(c.last=new T.Vector3()),dt=seconds-(c.stamp??seconds);
      car.position.copy(sample(u));car.quaternion.copy(roll);
      if(dt>0&&dt<.2){
        const dx=(car.position.x-before.x)/dt,dy=(car.position.y-before.y)/dt,dz=(car.position.z-before.z)/dt;
        const speed=Math.hypot(dx,dy,dz),k=1-Math.exp(-dt*8);
        if(speed<boatSpeed*3){c.speed=(c.speed||0)+(speed-(c.speed||0))*k;c.climb=(c.climb||0)+(dy-(c.climb||0))*k}
      }
      before.copy(car.position);c.stamp=seconds;
      const run=(c.speed||0)/boatSpeed;
      c.e=smooth((run-.45)/.45);c.down=smooth(-(c.climb||0)/boatSpeed*1.4-.12);
      c.nerve=smooth(run/.15)*(1-c.e)*(u>0&&u<1?1:0);c.relief=smooth((u-.94)/.06);
    }
    crowd.update(seconds,camera,quality);
  }
  update(0,null,0);
  return {group:park,rides,update,setNight:f=>{night.value=f;crowd.setNight(f)},setSeason:crowd.setSeason,setDensity:crowd.setDensity};
}
