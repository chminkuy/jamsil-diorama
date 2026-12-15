// Surface details in a local frame aligned with Songpa-daero. Entrances are
// snapped from OpenStreetMap to the simplified curbs. Street furniture is stylized.
export function createStation(T) {
  const group = new T.Group();
  group.name = '잠실역 사거리';
  group.position.set(-210,0,-76);
  group.rotation.y=-0.99;
  const {cos,sin,PI}=Math, half=PI/2;
  const steel=0x637983, black=0x203946, stone=0xc9cfce, white=0xfff7e8, sky=0x81b8cf;
  const blocks=[], lamps=[], bulbs=[], labels=[];
  // Local object frame. Positive x is the long edge, positive z the front.
  function frame(x,z,a=0) {
    const c=cos(a), s=sin(a);
    function cube(t,dx,y,dz,w,h,d,batch=blocks) {
      batch.push([t,x+dx*c-dz*s,y,z+dx*s+dz*c,w,h,d,a]);
    }
    function sign(id,dx,y,dz,w,h,angle=0) {
      labels.push([id,x+dx*c-dz*s,y,z+dx*s+dz*c,w,h,a+angle]);
    }
    return {cube,sign};
  }
  // Metro stairwells, roof frames and illuminated line markers.
  function entrance(x,z,a,number) {
    const {cube,sign}=frame(x,z,a);
    cube(0xb1b6b1,0,.11,0,11.8,.22,4.35);
    cube(black,0,.23,0,10.9,.05,3.7);
    for(let i=0;i<12;i++) cube(i%2?0x59696d:0x78868a,4.85-i*.38,.29,0,.36,.08,3.5);
    for(const side of [-1,1]) {
      cube(0x89979c,0,.6,side*1.97,11.8,.97,.33);
      cube(stone,0,1.17,side*1.97,11.8,.25,.38);
      cube(0x89b6c6,0,1.95,side*1.98,11.1,1.44,.1);
      cube(steel,0,3.08,side*1.98,11.8,.44,.21);
      cube(side===1?0x00af58:0xe95193,0,3.22,side*2.16,11.8,.36,.14);
      for(let i=-5.5;i<5.6;i+=2.75)cube(steel,i,1.93,side*2,.16,2.91,.22);
      cube(0xffdf72,0,2.98,side*1.75,10.8,.1,.17,lamps);
      cube(black,0,2.72,side*2.14,5.17,1.18,.14);
      sign(number,0,2.72,side*2.23,5.1,1.12,side<0?PI:0);
      cube(0xe9ac43,6.6,.09,side*.95,.86,.14,1.94);
    }
    cube(sky,0,3.43,0,11.82,.23,3.96);
    for(let i=-5.8;i<=5.9;i+=1.45)cube(white,i,3.56,0,.095,.11,4.18);
    cube(black,5.84,3.39,0,.25,1.25,4.58);
    sign(number,5.98,3.39,0,4.52,1.18,-half);
    cube(black,-5.85,1.63,0,.2,2.65,4.04);
    cube(steel,5.12,2.3,-2.32,.35,4.6,.37);
    cube(black,5.12,4.93,-2.32,1.46,1.46,.44);
    cube(0xf3b934,5.12,5.8,-2.32,1.46,.23,.44);
    for(const s of [-1,1])sign(number+8,5.12,4.93,-2.32+s*.234,1.42,1.4,s===1?0:PI);
  }
  const entries=[[46.6,-80.5,1.74,1],[73.5,-33.8,PI,2],[84.4,44.5,PI+.35,3],[9.5,101.8,1.79+PI,4],[-51.4,99.1,1.78+PI,5],[-124.7,26.3,0,6],[-115,-34.5,0,7],[-5.2,-114.6,1.83,8]];
  for(const row of entries)entrance(...row);
  // Signal gantries with overhead wayfinding and pedestrian lights.
  const signals=[];
  function gantry(x,z,a,length,id,go) {
    const {cube,sign}=frame(x,z,a);
    cube(steel,0,4.22,0,.36,8.44,.36);
    cube(black,0,.79,0,.59,1.58,.59);
    cube(0xffc644,0,1.26,0,.61,.29,.61);
    cube(steel,length/2,7.57,0,length,.33,.31);
    cube(steel,length*.23,8.21,0,length*.46,.15,.15);
    cube(steel,length*.46,7.91,0,.15,.72,.15);
    cube(black,4.7,7.58,0,6.44,1.7,.26);
    sign(id,4.7,7.58,.15,6.38,1.61);
    sign(id,4.7,7.58,-.15,6.38,1.61,PI);
    for(const u of [length*.58,length-.96]) {
      cube(black,u,6.89,0,3.2,1.04,.58);
      cube(0x3f5159,u,7.45,0,3.42,.15,1);
      for(const s of [-1,1])for(let i=0;i<3;i++){
        signals.push([bulbs.length,go,i]);
        const active=i===(go?2:0);
        cube(active?(go?0x17ff9a:0xff4432):0x536168,u+i-1,6.86,s*.32,.66,.66,.27,bulbs);
      }
    }

  }
  gantry(-35,-27,half,22,17,true);
  gantry(36,31,-half,24,17,true);
  gantry(-27,30,0,22,18,false);
  gantry(32,-27,PI,22,18,false);
  // One shared clock controls the side-street signals, the traffic simulation
  // and both walk phases. Approaches remain clear for eight seconds after green.
  const walkLights=[];
  function crossSignal(side,sense,horizontal) {
    const x=horizontal?side*31:side*46.2;
    const z=horizontal?sense*26.8:sense*29;
    const facing=horizontal?(side<0?-half:half):(sense<0?0:PI);
    const {cube}=frame(x,z,facing);
    cube(steel,0,1.66,0,.128,3.32,.128);
    cube(black,0,2.56,0,.55,1.11,.28);
    cube(black,0,3.13,.1,.64,.1,.53);
    for(const active of [0,1]) {
      walkLights.push([bulbs.length,horizontal,active]);
      cube(0x4a565a,0,active?2.31:2.83,.163,.38,.39,.11,bulbs);
    }
  }
  for(const side of [-1,1])for(const sense of [-1,1]){
    crossSignal(side,sense,false);
    crossSignal(side,sense,true);
  }
  // Street lamps and paired markers on the median.
  for(const [x,z,a] of [[-95,-30,half],[-67,-31,half],[-70,26,-half],[-100,27,-half],[74,-28,half],[91,-28,half],[78,31,-half],[97,28,-half],[-37,73,0],[-48,94,0],[10,75,PI],[-1,101,PI],[41,-101,PI],[38,-81,PI],[-9,-98,0],[-12,-75,0],[-18,-33,0],[19,30,PI],[-33,27,-half],[37,-27,half],[-61,2,-half],[70,0,half],[96,1,half]]) {
    const {cube}=frame(x,z,a);
    cube(0x43575f,0,4.8,0,.22,9.6,.22);
    cube(steel,0,.88,0,.39,1.76,.39);
    for(const s of (Math.abs(z)<3?[-1,1]:[1])) {
      cube(steel,s*1.92,9.51,0,4.08,.21,.22);
      cube(black,s*3.65,9.41,0,1.84,.27,.69);
      cube(0xffedbf,s*3.66,9.24,0,1.62,.14,.57,lamps);
    }
  }
  function busStop(x,z,a) {
    const {cube,sign}=frame(x,z,a);
    cube(stone,0,.18,0,10.37,.36,2.98);
    cube(sky,0,1.8,-.91,8.65,2.95,.14);
    cube(0x356692,0,3.51,0,9.81,.4,2.77);
    cube(0x87b9ce,0,3.75,0,9.2,.11,2.37);
    cube(0xffdea6,0,3.21,.8,8.45,.18,.23,lamps);
    for(const s of [-1,1]) {
      cube(steel,s*4.34,1.85,0,.21,3,.21);
      cube(white,s*4.34,1.93,0,.13,2.36,1.42,lamps);
      cube(steel,s*1.8,1.86,-.91,.17,3.1,.17);
      cube(steel,s*1.6,.61,-.33,.2,.64,.43);
    }
    cube(0xb8804b,0,.93,-.29,5.7,.19,.67);
    cube(black,-1.83,3,.94,4,.83,.24);
    sign(19,-1.83,3,1.09,3.92,.75);
    cube(steel,5.13,2.19,.27,.17,4.39,.17);
    cube(0x327dcc,5.13,4.5,.27,1.32,1.23,.24);
    cube(white,5.13,4.52,.4,.96,.52,.08);
  }
  const stops=[[-90,.45,0],[83,-1.3,PI],[-139,-34,0],[.5,-134,1.76]];
  for(const row of stops)busStop(...row);
  // Boarding kerbs and a tactile safety edge at each island. This extends
  // the pavement only to the start of the red bus lane.
  for(const [x,z,a] of stops.slice(0,2)){
    const {cube}=frame(x,z,a);
    cube(stone,0,.217,2.02,13.2,.144,1.15);
    cube(0xd3a03b,0,.304,2.29,12.65,.035,.32);
    for(let i=0;i<21;i++)cube(0xf5c15b,i*.61-6.1,.331,2.29,.052,.031,.26);
  }
  // Small planted pockets on the four corners, clear of slip lanes.
  for(const [x,z,a] of [[-28,-33,0],[-21,-37,half],[-37,31,0],[39,-32,.23],[18,32,-.57],[-49,-48,-.5],[53,40,-.35]]) {
    const {cube}=frame(x,z,a);
    cube(stone,0,.42,0,6.9,.85,1.96);
    cube(0x527d4b,0,1.06,0,6.52,.66,1.73);
    for(let j=-3;j<=3;j++) cube(j%2?0x9cbc57:0x74a653,j,1.39,0,1,.55,1.64);
  }

  const matrix=new T.Matrix4(),color=new T.Color();
  function batch(data,geom,material,shadow) {
    const mesh = new T.InstancedMesh(geom,material,data.length);
    data.forEach(([t,x,y,z,w,h,d,a],i)=>{
      matrix.makeRotationY(-a).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,color.set(t));
    });
    mesh.receiveShadow=mesh.castShadow=shadow;
    group.add(mesh);
    return mesh;
  }
  const cube=new T.BoxGeometry();
  const lightMat=new T.MeshLambertMaterial({emissive:0xffbf75,emissiveIntensity:0});
  batch(blocks,cube,new T.MeshLambertMaterial(),true);
  batch(lamps,cube,lightMat,false);
  const signalMesh=batch(bulbs,new T.IcosahedronGeometry(.55,0),new T.MeshBasicMaterial(),false);
  // A single locally generated texture contains every Korean sign.
  if(typeof document!=='undefined'){
    const atlas=document.createElement('canvas');
    atlas.width=512;atlas.height=1024;
    const ctx=atlas.getContext('2d');
    function label(txt,x,y,size,tint='#fff'){
      ctx.fillStyle=tint;ctx.font='700 '+size+'px JamsilDiorama, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,x,y+2);
    }
    const pos=[],uv=[],indices=[];
    for(let i=1;i<=19;i++){
      const x=((i-1)%2)*256,y=Math.floor((i-1)/2)*100;
      ctx.fillStyle=i>=17?'#1764ad':'#193040';ctx.fillRect(x,y,256,98);
      if(i<=8) {
        for (const [dx,t,col] of [[28,2,'#00ae62'],[74,8,'#f15190']]){
          ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x+dx,y+48,22,36,0,0,2*PI);ctx.fill();
          label(t,x+dx,y+46,38);
        }
        label('잠실역',x+146,y+45,34);
        label(i,x+226,y+46,49,'#ffd56b');
      } else if(i<=16) {
        ctx.save();ctx.translate(x+128,y+49);ctx.scale(2.6,1);label(i-8,0,0,70,'#ffdc67');ctx.restore();
      } else label(['송파대로','올림픽로','잠실역'][i-17],x+128,y+47,48);
    }
    for(const [id,x,y,z,w,h,a] of labels) {
      const u=((id-1)%2)*256,v=Math.floor((id-1)/2)*100,base=pos.length/3;
      for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        pos.push(x+cos(a)*w*.5*s,y+h*.5*t,z+sin(a)*w*.5*s);
        uv.push((u+128+s*124)/512,1-(v+49-t*45)/1024);
      }
      indices.push(base,base+1,base+2,base,base+2,base+3);
    }
    const materialMap=new T.CanvasTexture(atlas);materialMap.colorSpace=T.SRGBColorSpace;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);
    group.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:materialMap})));
  }
  // Jointed miniature people in the station's own coordinate frame.
  // Arms, legs and heads are rendered by three shared, bounded instance pools.
  const wrap=(v,n)=>v-Math.floor(v/n)*n;
  const {abs,hypot,min,max,sqrt}=Math;
  const litBodies=new T.MeshLambertMaterial();
  function actorPool(shape,count){
    const mesh=new T.InstancedMesh(shape,litBodies,count);
    mesh.frustumCulled=false;
    mesh.setColorAt(0,color);mesh.count=0;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.castShadow=false;mesh.receiveShadow=true;
    group.add(mesh);
    return mesh;
  }
  const bodies=actorPool(new T.CylinderGeometry(.42,.49,1,7),2120);
  const heads=actorPool(new T.IcosahedronGeometry(.5,0),1180);
  const items=actorPool(new T.BoxGeometry(),1140);
  const people=[bodies,heads,items];
  // Door centres measured in each shelter's local frame. Arrival times are
  // calculated from the paired 96 s Songpa signal and bus braking profiles.
  const services=[
    {arrive:96-46-(1046.26527-1009.2)/11.7,hold:20,front:3.684,rear:-3.535,edge:4.886,slope:-.013},
    {arrive:(1340.6-780.94755)/11.7+11.7/2.65,hold:17,front:3.415,rear:-3.805,edge:3.737,slope:.022}
  ];
  const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
  function doors(lane,slide) {
    // Reflective split leaves withdraw along the side, revealing lit steps.
    piece(items,0x182c37,lane,1.465,0,1.38,2.37,.074);
    piece(items,0x937859,lane,1.41,-.052,1.14,2.15,.04);
    piece(items,0xf3cc81,lane,2.495,-.087,1.06,.092,.05);
    for(const dir of [-1,1]) {
      piece(items,0xf1b54c,lane+dir*.532,1.34,-.085,.047,1.72,.06);
      const pos=lane+dir*(.294+slide*.552);
      piece(items,0x202f3b,pos,1.413,-.128,.59,2.153,.052);
      piece(items,0x4c7989,pos,1.665,-.161,.49,1.418,.04);
      piece(items,0xbbd1d3,pos,1.071,-.18,.48,.057,.026);
    }
    if(slide>.16){
      piece(items,0xb9bec0,lane,.269,-.15,.99,.076,.31);
      piece(items,0xf0c45c,lane,.354,-.096,.98,.063,.18);
    }
  }
  const tops=[0xdc674b,0xf6d672,0x18586f,0x203449,0xe3b995,0x9d4647,0x588771,0x7565a4,0x357fa0,0xefe7d4,0x627b8b,0x946750];
  const skin=[0xf3c4a0,0xe7b18d,0xffdbbe,0xcf966f,0xe1b28c];
  const shoes=[0x242b36,0x3a4048,0xf3efe4,0x302826];
  const hair=[0x2c2425,0x372d2d,0x212636,0x442e26,0x60524b];
  const legs=[0x30466a,0x3d4553,0x6f5146,0x29475b,0x4a3d44,0xb89f88];
  const linear=new Map();
  let baseX,baseY,baseZ,c,s,scale,rich=false;
  function piece(mesh,tint,x,y,z,w,h,d,bend=0){
    const i=mesh.count++;
    const a=cos(bend),b=sin(bend);
    w*=scale;h*=scale;d*=scale;
    // Use one affine transform per limb. Orient local +Z in the walk direction.
    matrix.set(c*w,s*b*h,s*a*d,baseX+(c*x+s*z)*scale,
      0,a*h,-b*d,baseY+y*scale,
      -s*w,c*b*h,c*a*d,baseZ+(c*z-s*x)*scale,0,0,0,1);
    if(!linear.has(tint))linear.set(tint,new T.Color(tint));
    mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,linear.get(tint));
  }
  function figure(id,x,z,h,yaw,stride,seconds,size=1,seated=false) {
    if(size<.03)return;
    baseX=x;baseY=h;baseZ=z;
    scale=(.934+(id*37%101)*.0016)*size;
    c=cos(yaw);s=sin(yaw);
    const jacket=tops[id%tops.length],pants=legs[(id*5+3)%legs.length],face=skin[(id*7+4)%skin.length];
    const phase=seconds*(5.92+(id%5)*.18)+id*1.47;
    const walk=sin(phase)*stride;
    const idle=sin(1.77*seconds+id)*.014;
    const hip=seated?.59:.853-stride*.047*abs(walk),y=hip+idle;
    piece(bodies,jacket,0,y+.3,0,.47,.611,.318);
    piece(heads,jacket,0,y+.535,0,.462,.20,.304);
    piece(bodies,face,0,y+.63,0,.137,.137,.127);
    piece(heads,face,0,y+.782,.024,.33,.382,.325);
    piece(heads,hair[id%hair.length],0,y+.872,-.015,.378,.262,.36);
    if(rich&&id%4===0)piece(heads,hair[id%hair.length],0,y+.74,-.135,.32,.43,.175);
    if(rich&&id%7===2)piece(items,0x455c63,0,y+.896,.17,.31,.042,.22);
    if(id%3===1)piece(items,0x553e35,0,y+.31,-.199,.33,.43,.148,-.052);
    for(const dir of [-1,1]){
      const side=dir*.105,bend=walk*dir*.46;
      const leg=seated?-1.515:bend,knee=seated?.015:bend+.35*max(0,-cos(phase)*stride*dir);
      const ky=hip-.389*cos(leg),kz=-.389*sin(leg);
      const fy=ky-.38*cos(knee),fz=kz-.38*sin(knee);
      if(rich||seated) {
        piece(bodies,pants,side,(hip+ky)*.5,kz*.5,.184,.447,.194,leg);
        piece(bodies,pants,side,(ky+fy)*.5,(kz+fz)*.5,.147,.414,.149,knee);
        piece(items,shoes[id%shoes.length],side,max(.045,fy-.021),fz+.039,.152,.106,.263);
      }else piece(bodies,pants,side,hip-.391,-.39*sin(leg),.186,.839,.202,leg);
      const upper=seated?-.02:-bend*.8;
      const lower=seated?-1.0:upper-.18;
      const ey=y+.514-.284*cos(upper),ez=-.284*sin(upper);
      const hand=ey-.245*cos(lower),reach=ez-.245*sin(lower);
      const cuff=rich&&id%3===0?face:jacket;
      if(rich){
        piece(bodies,jacket,.242*dir,(y+.514+ey)*.5,ez*.5,.14,.333,.156,upper);
        piece(bodies,cuff,.245*dir,(ey+hand)*.5,(ez+reach)*.5,.118,.274,.129,lower);
        piece(heads,face,.244*dir,hand,reach,.127,.166,.132);
      }else piece(bodies,jacket,.246*dir,y+.24,-sin(upper)*.28,.14,.57,.146,upper);
    }
  }
  const trafficPeak=[.12,.07,.025,.02,.025,.17,.42,.87,1,.85,.68,.7,.8,.74,.72,.69,.8,.98,1,.93,.8,.64,.51,.34,.12];
  const lightOff=0x465054;
  let previousLamp=-1;
  function lights(seconds){
    const t=wrap(seconds,96),phase=t%48;
    const warning=phase>=40&&phase<44;
    const flashing=phase>32&&phase<40&&phase%1>.52;
    const state=(t<48?0:10)+(phase>=44?4:warning?3:flashing?2:1);
    if(state===previousLamp)return;
    previousLamp=state;
    for(const [i,horizontal,index] of signals) {
      const open=(t<48)===horizontal;
      const live=open&&phase<44?(warning?1:2):0;
      signalMesh.setColorAt(i,color.set(index===live?[0xff3b25,0xffbd38,0x1afe90][live]:lightOff));
    }
    for(const [i,horizontal,green] of walkLights){
      const open=(t<48)===horizontal&&phase<40;
      const tint=green?(open&&!flashing?0x16ff9a:lightOff):(open?lightOff:0xff412b);
      signalMesh.setColorAt(i,color.set(tint));
    }
    signalMesh.instanceColor.needsUpdate=true;
  }
  function update(seconds,camera,quality=1,hour=14){
    lights(seconds);
    const position=camera.position;
    const dx=position.x+210,dz=position.z+76;
    const dist=hypot(dx,dz,position.y);
    const active=dist<[420,1030,1510,1940][quality];
    people.forEach(m=>{m.visible=active;m.count=0;});
    if(!active)return;
    const px=dx*cos(.99)+dz*sin(.99),pz=-dx*sin(.99)+dz*cos(.99);
    const t=wrap(seconds,96);
    const h=wrap(hour,24),i=Math.floor(h);
    const volume=trafficPeak[i]+(h-i)*(trafficPeak[i+1]-trafficPeak[i]);
    const density=[.62,.86,1,1][quality]*volume;
    const detailRange=[58,112,152,211][quality];
    const weight=rank=>density>rank?1:0;
    // Two opposing groups first approach the kerb, wait, and then walk
    // parallel to the vehicles released in the corresponding green phase.
    for(const horizontal of [true,false])for(const side of [-1,1]){
      const offset=horizontal?0:48;
      const halfWidth=horizontal?29.8:28.2;
      const along=horizontal?23.4:42.4;
      const n=5;
      for(const dir of [-1,1])for(let j=0;j<n;j++) {
        const id=(horizontal?0:20)+(side<0?0:10)+(dir<0?0:5)+j;
        const amount=weight(.019+j*.196+(id*71%19)*.003);
        if(!amount)continue;
        const row=j%2, wait=Math.floor(j/2)*.79;
        const span=halfWidth+wait;
        const duration=38.85-(id*19%7)*.31;
        const phase=wrap(t-offset+.4,96)-.4;
        const start=(id*13%11)*.081;
        const alongLane=side*along+dir*(.53+row*.98+(id%5)*.037);
        let y,fade=1,stride=1;
        if(phase<start) {y=-span;stride=0;}
        else if(phase<start+duration) y=span*(2*(phase-start)/duration-1);
        else if(phase<48){
          const elapsed=phase-start-duration;
          y=span+elapsed*1.42;
          fade=max(0,1-elapsed/6.4);
        } else {
          const arriving=53+(id*19%23);
          const entry=min(7,max(0,arriving+7-phase));
          y=-span-entry*1.38;
          stride=entry>0?1:0;
          fade=min(1,max(0,(phase-arriving)/2));
        }
        const x=horizontal?dir*y:alongLane,z=horizontal?alongLane:dir*y;
        rich=hypot(px-x,pz-z,position.y)<detailRange;
        figure(id,x,z,.035,horizontal?dir*half:dir===1?0:PI,stride,seconds,amount*fade);
      }
    }
    // Streams entering stairwells lower below the entrance slab with each
    // step. Opposing flows use separate halves of the stair and landing.
    entries.forEach(([x,z,a],idx)=>{
      rich=hypot(px-x,pz-z,position.y)<detailRange;
      const ca=cos(a),sa=sin(a);
      for(let j=0;j<6;j++) {
        const id=42+idx*6+j;
        const amount=weight(j*.153+(idx%4)*.027);
        if(!amount)continue;
        const dir=j%2===0?1:-1;
        const speed=1.22+(id*7%9)*.034;
        const phase=wrap(seconds*speed+id*6.813,23.7);
        const u=dir>0?phase-2:21.7-phase;
        const v=dir*(.74+.085*(j%3));
        const entry=min(1,max(0,(u-.16)*.93));
        const edge=min(1,max(0,(21.7-u)/2.5));
        const step=Math.max(0,5.26-u);
        const floor=u>6.8?.04:.28;
        figure(id,x+ca*u-sa*v,z+sa*u+ca*v,floor-step*.422,dir*half-a,1,seconds,entry*edge*amount);
      }
    });
    // Passengers on the shelter bench, waiting at the stop and pacing.
    stops.forEach(([x,z,a],idx)=>{
      rich=hypot(px-x,pz-z,position.y)<detailRange;
      const ca=cos(a),sa=sin(a);
      const service=services[idx];
      const clock=service?wrap(t-service.arrive,96):0;
      const running=service&&volume>.14;
      const open=running&&clock<service.hold;
      if(open) {
        // Buses use a tangent of +X at the north platform and -X at
        // the south. The tiny yaw adjustment follows the mapped curve.
        const slide=smooth(.04,.84,clock)*(1-smooth(service.hold-1.11,service.hold-.14,clock));
        baseX=x-sa*service.edge;baseY=.044;baseZ=z+ca*service.edge;
        c=cos(a+service.slope);s=-sin(a+service.slope);scale=1;
        doors(service.front,slide);doors(service.rear,slide);
      }
      for(let j=0;j<8;j++){
        const id=110+idx*8+j;
        const factor=weight(j*.123+idx*.021);
        if(!factor)continue;
        const sitting=j<2;
        const yaw=-a+sin(id*2+seconds*.53)*.29+(sitting?.06:-.4);
        if(!running||sitting){
          const u=sitting?-1.4+2*j:-3.42+(j-2)*1.24;
          const v=sitting?-.21:.64+.26*(j%2);
          figure(id,x+ca*u-sa*v,z+sa*u+ca*v,.36,yaw,0,seconds,factor,sitting);
          continue;
        }
        // Board the front door, leaving a separate lane for the rear door.
        // Each traveller keeps their place and clothing as the queue moves.
        const k=j-2,queue=2.94-k*.94,begin=1.25+k*1.16;
        const front=service.front, edge=service.edge+service.slope*front;
        const speed=1.49;
        const wait=clock<begin;
        const along=(clock-begin)*speed;
        const entry=Math.max(0,front-queue);
        let u=queue,v=1.16,heading=yaw,stride=0,fade=1;
        if(!wait&&clock<service.hold+5){
          u=min(front,queue+along);
          v+=max(0,along-entry);
          heading=half*(1-smooth(entry-.39,entry+.39,along))-a;
          stride=1;
          if(v>edge+.61)continue;
        } else if(!wait) {
          // Later passengers walk to the vacated waiting area in staggered
          // intervals. Their approach stays on the south side of the rail.
          const remaining=12.9-(clock-service.hold-7-k*6.5)*1.28;
          if(remaining>13.2)continue;
          if(remaining>0){
            fade=1-smooth(10.4,13.2,remaining);
            u-=remaining;v+=.53*smooth(0,3,remaining);
            heading=half-a;stride=1;
          }
        }
        const y=.356-.075*smooth(1.43,1.63,v)-.189*smooth(2.38,2.69,v)+.375*smooth(edge-.56,edge+.12,v);
        figure(id,x+ca*u-sa*v,z+sa*u+ca*v,y,heading,stride,seconds,fade);
      }
      if(open)for(let k=0;k<4;k++){
        if(!weight(.073+.231*k))continue;
        const rear=service.rear,edge=service.edge+rear*service.slope;
        const progress=(clock-1.18-k*1.21)*1.36;
        if(progress<0)continue;
        const step=edge-1.78;
        const u=rear-max(0,progress-step),v=edge+.39-min(progress,step);
        const heading=PI+half*smooth(step-.36,step+.36,progress)-a;
        const y=.08+.374*(1-smooth(0,.94,progress));
        const lift=.22*(1-smooth(2.35,2.64,v));
        const fade=1-smooth(5.87,8.77,progress-step);
        if(fade>0)figure(163+idx*5+k,x+ca*u-sa*v,z+sa*u+ca*v,y+lift,heading,1,seconds,fade);
      }
    });
    for(const mesh of people) {
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,mesh.count*attr.itemSize);attr.needsUpdate=true;
      }
    }
  }
  lights(0);
  return {group,update,setNight(factor){lightMat.emissiveIntensity=factor*1.4;litBodies.emissive.setRGB(.028*factor,.021*factor,.016*factor);}};

}
