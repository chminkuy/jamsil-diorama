// Jamsil complex. Local X/Z metres, north towards -Z. Plan vertices simplified
// from © OpenStreetMap contributors, ODbL. Curved sections, facade and planting
// are illustrations. Reference: Lotte E&C and KPF's tower / hall / mall projects.
export function createTower(T) {
  const group = new T.Group();
  group.name = '롯데월드타워 · 롯데월드몰';
  const night = { value: 0 }, dusk = { value: 0 };
  const lambert = (color, options) => new T.MeshLambertMaterial({color, side: T.DoubleSide, ...options});
  const physical=(color,roughness,metalness,options={})=>new T.MeshStandardMaterial({
    color, roughness,metalness,side:T.DoubleSide,...options
  });
  const stone = lambert(0xffffff, { vertexColors: true });
  const snow={value:0};
  const silver=physical(0xeaf1f6,.27,.63,{vertexColors:true});
  const frameMetal=physical(0xf5f8fe,.28,.52,{vertexColors:true});
  const paving=lambert(0xe7e0d6);
  paving.customProgramCacheKey=()=> 'lotte-terrace-2';
  paving.onBeforeCompile=shader=>{
    shader.uniforms.uTerraceSnow=snow;
    shader.vertexShader='varying vec2 terrace;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nterrace=mat2(.926,.377,-.377,.926)*position.xz;');
    shader.fragmentShader='varying vec2 terrace; uniform float uTerraceSnow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      vec2 uvFloor=terrace/vec2(1.62,.8);
      vec2 w=fwidth(uvFloor);
      vec2 k=abs(fract(uvFloor)-.5);
      vec2 joint=vec2(1.)-smoothstep(vec2(.481,.472)-.5*w,vec2(.481,.472)+.5*w+.001,k);
      vec2 tile=floor(uvFloor);
      float randTile=fract(sin(dot(tile,vec2(14.321,35.147)))*4675.);
      float fade=1.-smoothstep(.08,1.08,max(w.x,w.y));
      float band=step(.955,fract(terrace.x/11.34))+.30*step(.96,fract(terrace.y/12.8));
      diffuseColor.rgb*=1.0-.18*band+fade*(.096*(randTile-.5)-.23*(1.-joint.x*joint.y));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.89,.93,.97),.76*uTerraceSnow);
    `);
  };
  const glow = lambert(0xffecd1, { emissive: 0xffb461, emissiveIntensity: 0 });
  const ribbon = lambert(0xf1fbff, { emissive: 0x64c5ff, emissiveIntensity: 0 });
  const beacon = new T.MeshBasicMaterial({ color: 0xff4845 });
  const grass = lambert(0xacd187);
  const green = lambert(0x80b064, {vertexColors:true});
  const steel = 0xe9f1f4, navy = 0x42617b, zinc = 0xafc3d3;
  const batches = new Map();
  function batch(material) {
    if (!batches.has(material)) batches.set(material, {p:[],c:[],uv:[],i:[]});
    return batches.get(material);
  }
  const color = new T.Color();
  function point(b,p,c,u=0,v=0) {
    b.p.push(...p);
    if(c!=null) { color.set(c); b.c.push(color.r,color.g,color.b); }
    b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function quad(m,a,b,c,d,shade,lo=0,hi=1,from=0,to=1) {
    const g=batch(m), k=point(g,a,shade,lo,from);
    point(g,b,shade,hi,from); point(g,c,shade,hi,to); point(g,d,shade,lo,to);
    g.i.push(k,k+1,k+2,k,k+2,k+3);
  }
  function beam(start,end,w,col,h=w,material=stone) {
    const a=new T.Vector3(...start), b=new T.Vector3(...end);
    const axis=b.clone().sub(a).normalize();
    const dx=new T.Vector3().crossVectors(axis, Math.abs(axis.y)>.98? new T.Vector3(0,0,1):new T.Vector3(0,1,0)).normalize().multiplyScalar(w/2);
    const dz=new T.Vector3().crossVectors(axis,dx).normalize().multiplyScalar(h/2);
    const ring = v => [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>v.clone().addScaledVector(dx,i).addScaledVector(dz,j).toArray());
    const r=ring(a),s=ring(b);
    for(let i=0;i<4;i++) {const j=(i+1)%4;quad(material,r[i],r[j],s[j],s[i],col);}
    quad(material,r[3],r[2],r[1],r[0],col); quad(material,...s,col);
  }
  // Surface coordinates are independent of screen size. Filter narrow fins and
  // window bars to their mean coverage in the aerial view to suppress shimmer.
  const procedural = (id,content) => {
    const m=physical(0xffffff,.115,.56);
    m.customProgramCacheKey=()=>id;
    m.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,{uLotteNight:night,uLotteDusk:dusk});
      shader.vertexShader='varying vec2 vPanel;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPanel = uv;');
      shader.fragmentShader = `
        varying vec2 vPanel;
        uniform float uLotteNight;
        uniform float uLotteDusk;
        float rib(float n,float width) {
          float pixel=max(fwidth(n),.001);
          float dist=abs(fract(n+.5)-.5);
          float local=1.-smoothstep(.5*width-.5*pixel,.5*width+.5*pixel,dist);
          return mix(local,width,smoothstep(.28,1.,pixel));
        }
        float patternHash(vec2 cell){
          vec3 a=fract(vec3(cell.xyx)*vec3(.1997,.2981,.1293));
          a+=dot(a,a.yzx+29.27);
          return fract((a.x+a.y)*a.z);
        }
        `+shader.fragmentShader.replace('#include <emissivemap_fragment>',content);
    };
    return m;
  };
  const curtain=procedural('lotte-curtain-3',`
    float n = uLotteNight;
    float floors = vPanel.y*(123./498.);
    float height = clamp(vPanel.y / 500.,0.,1.);
    float u = vPanel.x;
    float pole = abs(u - .5)*2.;
    vec3 eye = normalize(vViewPosition);
    float edge = 1. - abs(dot(normal,eye));
    vec3 ray = inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float streaks=pow(.5+.5*cos(ray.x*11.2+ray.z*7.+ray.y*1.7),5.);
    float light=exp(-pow(abs((pole-.44+.10*height)*7.5),2.));
    vec3 blue = mix(vec3(.045,.22,.31),vec3(.175,.39,.60),height);
    blue += vec3(.19,.21,.22)*(streaks*.47+light*.55);
    blue *= .84+.16*smoothstep(.0,.31, height);
    blue += vec3(.095,.115,.12)*smoothstep(.78,.98,height);
    blue *= 1.0-.26*smoothstep(.0,.12,pole)*(1.0-smoothstep(.15,.61,pole));
    blue += vec3(.32,.33,.34)*edge*edge;
    float sunspot = pow(max(0.,dot(ray,normalize(vec3(-.69,.18,.62)))),26.);
    blue += vec3(.9,.79,.63)*sunspot;
    vec3 reflection=mix(blue,vec3(.97,.48,.24),uLotteDusk*(.18+.5*light));
    vec2 panes=vec2(u*72.,floors);
    float room=patternHash(floor(panes));
    float tenant=patternHash(vec2(floor(floors),.513));
    float zone=patternHash(floor(panes/vec2(4.,1.)));
    // Narrow enamel frit and a clear reveal at each spandrel above the slab.
    float spandrel=rib(floors-.065,.265);
    float reveal=rib(floors-.2,.038);
    float clear=1.-smoothstep(.6,1.8,max(fwidth(panes.x),fwidth(panes.y)));
    float trim=rib(panes.x,.09);
    float fin=rib(u*36.,.15);
    float mainFin=rib(u*12.,.056);
    float slab=rib(floors,.135);
    float fillet=max(fin,mainFin);
    float strip=1.-smoothstep(.16,.225,abs(pole-.54));
    float vent=0.;
    for (int j=1;j<=6;j++){
      float d=abs(floors-16.*float(j));
      vent=max(vent,1.-smoothstep(1.04,1.58,d));
    }
    vent *= strip;
    reflection *= 1.0-.44*slab-.32*trim-.26*vent+(.14*room-.068)*clear;
    reflection *= 1.0-.64*vent*(1.-rib(floors,.4));
    float sill = max(fillet,.14*trim);
    float collar = 1.-smoothstep(0.,.02,min(u,1.-u));
    vec3 day=mix(reflection,vec3(.90,.96,1.02),max(sill,collar*.73));
    vec3 nightBlue = vec3(.022,.070,.145)+vec3(.067,.20,.38)*(light+streaks*.3);
    vec3 stripLight = mix(vec3(.07,.26,.48),vec3(.44,.81,1.2),height);
    float occupancy=step(.45+.29*tenant,.46*zone+.54*room)*(1.-vent);
    float interior=1.-smoothstep(.33,.46,abs(fract(floors)-.55));
    float warmth=clamp(.7*tenant+.27*zone-.16*step(.614,height),0.,1.);
    float shade=step(.77,zone)*step(.72,fract(floors));
    float fixture=1.-smoothstep(.04,.065,abs(fract(floors)-.8));
    float slat=rib(floors*20.,.43)*shade;
    float lamp=mix(.085+.28*tenant,occupancy*(.39+.59*interior+.36*fixture),clear)*(1.-slab)*(1.-trim);
    lamp*=.73+.46*zone-.45*slat;
    vec3 lit = mix(vec3(1.42,.59,.155),vec3(.55,.92,1.17),smoothstep(.16,.72,warmth));
    vec3 nightColor=nightBlue+lamp*lit*.88+stripLight*(.45*sill+.95*mainFin+.75*collar);
    nightColor+=vec3(.12,.47,.77)*smoothstep(.86,1.,height);
    // Fine strips use real reflected radiance from the scene's prefiltered
    // cube. A vertical offset accounts for the probe's fixed capture height.
    float fine=1.-smoothstep(.18,1.05,fwidth(panes.x));
    vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
    float sway=(room-.5)*.014;
    vec3 tilted=normalize(worldNormal+vec3(sway,(vPanel.y-137.)*.00055+sway*.65,-sway));
    normal=normalize(mix(normal,mat3(viewMatrix)*tilted,(1.-sill)*(.44+.49*fine)));
    float glass=(1.-sill)*(1.-vent*.5);
    float frame=max(sill,reveal*.62);
    day*=1.-spandrel*.22-.15*slat;
    day+=.11*reveal;
    roughnessFactor=mix(.065+.045*room,.34,frame);
    metalnessFactor=mix(.73,.43,frame);
    diffuseColor.rgb=mix(mix(vec3(.44,.63,.75),day,.49),vec3(.78,.89,.97),frame)*(1.-n*.76);
    totalEmissiveRadiance=mix(day*(.38-.09*fine)+.06*frame,nightColor,n);
  `);
  const glazing=procedural('lotte-mall-glass-2',`
    vec2 cell=vPanel/vec2(3.6,5.45);
    float pane=patternHash(floor(cell));
    float edge=1.-abs(dot(normal,normalize(vViewPosition)));
    float lattice=max(rib(cell.x,.082),rib(cell.y,.095));
    float shininess=.5+.5*cos(vPanel.x*.1);
    vec3 azure=mix(vec3(.048,.19,.29),vec3(.32,.58,.70),shininess*.35+edge*.65);
    azure=mix(azure,vec3(.9,.87,.69),uLotteDusk*.23);
    diffuseColor.rgb=mix(azure*(.8+.25*pane),vec3(.53,.68,.76),lattice);
    float tenant=patternHash(vec2(floor(cell.y),3.47));
    float room=patternHash(floor(cell*vec2(.32,1.)));
    float lights=(1.-lattice)*(.06+.65*step(.43,.37*pane+.63*room))*(.54+tenant*.56);
    float transom=rib(cell.y-.18,.06);
    vec3 lit=mix(vec3(1.45,.61,.16),vec3(.82,.92,1.),tenant*.66);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.76,.8),transom*.74+lattice*.20);
    metalnessFactor=.53;
    roughnessFactor=.09+.2*lattice+.05*room;
    diffuseColor.rgb*=1.-uLotteNight*.82;
    float lantern=step(500.,vPanel.y);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42,.66,.80), lantern*.68);
    totalEmissiveRadiance = mix(azure*.22,mix(lit*lights,vec3(.25,.72,1.28)*(.45+lights*.53),lantern),uLotteNight);
  `);
  // Two halves meet along a recessed diagonal. The floor plates start
  // almost square and gradually converge into the split, open lantern.
  const cx=16, angle=.39, C=Math.cos(angle), S=Math.sin(angle);
  const towerPoint=(x,y,z)=>[cx+x*C-z*S,y,x*S+z*C];
  function profile(y) {
    const t=y/555;
    return [47-37*Math.pow(t,1.71),41.7-29.3*Math.pow(t,1.96),1.2+4.15*Math.pow(t,1.52)];
  }
  function wing(y,u,side,offset=0) {
    const [w,r,slot]=profile(y);
    const k=1-Math.abs(2*u-1);
    const x=(1-k)*(.99+.07*k);
    let z=k*(1.27-.08*k-.19*k*k);
    if(k>.72) {
      const t=(k-.72)/.28;
      z+=.54*t*t*(1-t);
    }
    return towerPoint(Math.sign(.5-u)*(w+offset)*x,y,(slot+(r+offset-slot)*z)*side);
  }
  const segments=48;
  const bodyLevels = [0,9,22,42,70,100,130,166,200,232,266,300,334,368,402,435,458,480,498,507,516];
  for(const side of [1,-1]){
    const b=batch(curtain);
    let prev=[];
    for(const y of bodyLevels) {
      const row=[];
      for(let i=0;i<=segments;i++) {
        const u=i/segments;
        row.push(point(b,wing(y,u,side),null,u,y));
        if(i>0&&prev.length){
          const a=prev[i-1],p=prev[i],q=row[i],r=row[i-1];
          if(side>0)b.i.push(a,r,q,a,q,p);else b.i.push(a,p,q,a,q,r);
        }
      }
      prev=row;
    }
    // Clip-on stainless fins follow the floorplate with an outer face and
    // two web returns. The thin geometry is omitted at aerial distances.
    for(let i=1;i<36;i++) {
      const u=i/36,deep=(i%3===0?.38:.245);
      const edge=(y,k,d)=>{
        const wingWidth=profile(y)[0];
        const step=.063/(wingWidth*2.4);
        return wing(y,u+k*step,side,d);
      };
      for(let k=2;k<bodyLevels.length;k++){
        const y=bodyLevels[k-1],top=bodyLevels[k];
        const a=edge(y,-1,deep),b=edge(y,1,deep),c=edge(top,1,deep),d=edge(top,-1,deep);
        quad(frameMetal,a,b,c,d,0xf5f7f8);
        quad(frameMetal,edge(y,-1,-.05),a,d,edge(top,-1,-.05),0xb5c7d6);
        quad(frameMetal,b,edge(y,1,-.05),edge(top,1,-.05),c,0x9bafbf);
      }
    }
    // Shadow-reveals, bronze fins, and silver returns along the seam.
    const end=side===1?0:1;
    for(let i=1;i<bodyLevels.length;i++) {
      const a=bodyLevels[i-1],b=bodyLevels[i];
      const recess=(y,k)=> {
        const [w,,s]=profile(y);
        return towerPoint(side*(w-1.5-3*y/516),y,k*s);
      };
      quad(stone,recess(a,1),recess(a,-1),recess(b,-1),recess(b,1),0x163250);
      for(let q of [-1,1]){
        const pa=wing(a,end,q),pb=wing(b,end,q);
        quad(stone,pa,pb,recess(b,q),recess(a,q),navy);
        beam(pa,pb,.76,steel);
      }
    }
  }
  for(let y=12;y<516;y+=12) {
    const [w,,s]=profile(y);
    for(const sign of [-1,1]){
      const x=sign*(w-1.4-3*y/516);
      beam(towerPoint(x,y,-s),towerPoint(x,y,s),.58,zinc);
    }
  }
  // The crown remains open through the slot, with a 541 m sky bridge,
  // two lightning beacons and a silver lattice on each "ear".
  for(const side of [1,-1]) {
    const capLevels=[516,522.5,529,535.5,542,548.5,555];
    const rim=(y,u)=>wing(y,u,side,.03);
    const inset=(y,u)=>{
      const [w,,s]=profile(y);
      return towerPoint((1-2*u)*(w*.99-2),y,side*s);
    };
    for(let j=0;j<6;j++) {
      const a=capLevels[j],b=capLevels[j+1];
      const outer=(y,s)=>towerPoint(s*(profile(y)[0]-2.2),y,side*(profile(y)[2]-.65));
      for(let i=0;i<12;i++) {
        const u=i/12,v=(i+1)/12;
        const p=rim(a,u),q=rim(a,v),r=rim(b,v),s=rim(b,u);
        quad(glazing,p,q,r,s,null,u*32,v*32,a,b);
        beam(p,s,i%3===0?.61:.42,null,.56,ribbon);
        beam(p,q,j===0?.84:.27,steel);
        if(j===0) quad(stone,p,q,inset(a,v),inset(a,u),zinc);
        if(j===5){
          beam(s,r,.54,steel);
          quad(stone,s,r,inset(b,v),inset(b,u),zinc);
        }
        if((i+j)%2===0) beam(p,r,.26,steel);
        else beam(q,s,.26,steel);
      }
      beam(rim(a,1),rim(b,1),.61,null,.56,ribbon);
      quad(stone,inset(a,0),inset(a,1),inset(b,1),inset(b,0),navy);
      for(const u of [0,1]){
        quad(stone,rim(a,u),inset(a,u),inset(b,u),rim(b,u),zinc);
        beam(inset(a,u),inset(b,u),.48,steel);
      }
      // Catwalk and its guardrails on the inside face of the lantern.
      for(const s of [-1,1]) {
        beam(outer(a,s),outer(b,s),.43,steel);
        const ledge=outer(a,s);
        const sign=s<0?1:0;
        beam(ledge,inset(a,sign),.44,steel);
        beam(ledge,rim(a,sign),.54,steel);
      }
      beam(outer(a,-1),outer(a,1),1.42,steel,.34);
      beam(outer(a+1,-1),outer(a+1,1),.10,steel);
      beam(inset(b,0),inset(b,1),.42,steel);
      beam(inset(a,j%2),inset(b,1-j%2),.42,zinc);
    }
    beam(towerPoint(0,554.9,side*9),towerPoint(0,555.6,side*9),.73,null,.73,beacon);
  }
  beam(towerPoint(0,515.9,-5),towerPoint(0,515.9,5),17,navy,.6);
  beam(towerPoint(0,516.3,-5),towerPoint(0,516.3,5),12,zinc,.2);
  for(const sign of [-1,1]) {
    beam(towerPoint(sign*5.9,516.95,-5),towerPoint(sign*5.9,516.95,5),.16,steel);
    for(let i=-4;i<=4;i+=2)beam(towerPoint(sign*5.9,516.2,i),towerPoint(sign*5.9,516.95,i),.12,steel);
    // Enclosed observation lift in the recess beneath the sky bridge.
    const inset=(h,d)=>towerPoint(sign*(profile(h)[0]-d),h,0);
    for(let j=1;j<bodyLevels.length;j++){
      const a=bodyLevels[j-1],b=bodyLevels[j];
      const fa=1.5+3*a/516,fb=1.5+3*b/516;
      beam(inset(a,fa-.07),inset(b,fb-.07),.94,zinc,.32);
      if(b>218){
        for(const s of [-1,1]) {
          beam(towerPoint(sign*(profile(a)[0]-fa+.08),a,s*(profile(a)[2]-.44)),
            towerPoint(sign*(profile(b)[0]-fb+.08),b,s*(profile(b)[2]-.44)),.23,null,.22,ribbon);
        }
      }
    }
  }
  beam(towerPoint(0,540.72,-7),towerPoint(0,540.72,7),2.2,zinc,.56);
  for(let sign of [-1,1]) {
    beam(towerPoint(sign,542.2,-6),towerPoint(sign,542.2,6),.12,steel);
    for(let i=-5;i<=5;i+=2) beam(towerPoint(sign,541,i),towerPoint(sign,542.2,i),.10,steel);
  }
  function lid(p,y,c,m=stone) {
    const b=batch(m), start=b.p.length/3;
    const coords=p.map(([x,z])=>new T.Vector2(x,z));
    p.forEach(([x,z])=>point(b,[x,y,z],c,x,y));
    for(const [a,d,e] of T.ShapeUtils.triangulateShape(coords,[])) b.i.push(start+a,start+e,start+d);
  }
  function walls(p,base,top,c,m=stone) {
    let length=0;
    p.forEach(([x,z],i)=>{
      const [a,b]=p[(i+1)%p.length], next=length+Math.hypot(a-x,b-z);
      quad(m,[x,base,z],[a,base,b],[a,top,b],[x,top,z],c,length,next,base,top);
      length=next;
    });
  }
  function mass(p,base,top,c,roof=steel,m=stone) {
    walls(p,base,top,c,m); lid(p,top,roof);
  }
  function stretch(p,f){
    const x=p.reduce((a,b)=>a+b[0],0)/p.length,z=p.reduce((a,b)=>a+b[1],0)/p.length;
    return p.map(([a,b])=>[x+(a-x)*f,z+(b-z)*f]);
  }
  function oval(x,z,w,d,n=22){
    return Array.from({length:n},(_,i)=>[x+Math.cos(2*Math.PI*i/n)*w,z+Math.sin(2*Math.PI*i/n)*d]);
  }
  const plaza=[[-30,-130],[-140,-80],[-151,-62],[-147,-26],[-82,69],[-81,79],[-55,120],[-42,126],[-32,123],[299,-74],[236,-229],[224,-234],[-22,-130]];
  walls(plaza,0,.25,0xc4bcb4); lid(plaza,.25,null,paving);
  const podium=[[-1,39],[-12,23.4],[-21,-2],[-24,-19],[-13,-35],[6,-42],[21,-43],[37,-37],[51,-14],[57,4],[57,20],[44,39],[26,46],[11,45]];
  mass(podium,.25,9,null,steel,glazing);
  mass(stretch(podium,1.05),9,10,steel);
  // West department store and east retail gallery, linked above the plaza.
  const west=[[3,-116],[-61,-89],[-71,-83],[-78,-76],[-86,-67],[-92,-55],[-96,-40],[-99,-31],[-97,-12],[-93,3],[-61,53],[-16,23],[-30,-16],[-18,-23],[-34,-35],[-20,-55],[-4,-70],[13,-80]];
  const east=[[32,-128],[40,-133],[157,-183],[160,-177],[173,-182],[177,-175],[203,-112],[209,-99],[198,-94],[198,-86],[191,-82],[124,-56],[118,-68],[111,-76],[105,-82],[91,-90],[77,-95],[65,-97],[48,-94]];
  for(const [p,y] of [[west,53],[east,41]]){
    mass(p,.25,y,null,steel,glazing);
    for(let i=1;i<=y/11;i++)walls(stretch(p,1.014),i*11-1.4,i*11,steel);
    mass(stretch(p,1.012),y-.5,y+1,steel);
    lid(stretch(p,.92),y+1.04,0xbccace);
  }
  const link=[[38.5,-114.2],[7.2,-99.9],[10.2,-90.3],[42.5,-105.2]];
  mass(link,15,29,null,zinc,glazing);
  walls(stretch(link,1.045),15,15.9,steel);
  walls(stretch(link,1.045),28.8,29.6,steel);
  const crown=[[-83,-55],[-68,-72],[-45,-85],[-3,-105],[1,-90],[-21,-73],[-40,-51],[-51,-24],[-44,10],[-33,24],[-60,42],[-83,7],[-90,-14],[-91,-34]];
  mass(crown,54,61,0xe9dfca);
  lid(stretch(crown,.91),61.1,0xb2c3c4);
  const patio=[[-84,-55],[-89,-39],[-94,-24],[-92,-7],[-84,10],[-65,39],[-60,48],[-40,34],[-51,18],[-67,-14],[-65,-40]];
  lid(stretch(patio,.68),61.2,null,grass);
  for(let i=0;i<4;i++) {
    const a=i*6;
    beam([-57+a,61.5,-69-a*.45],[-47+a,61.5,-73-a*.45],5,0xd3dfe4,1.2);
  }
  for(let i=0;i<9;i++) {
    const x=-86+i*3.2, z=15+i*4.65;
    beam([x,11,z],[x,49,z],.64,0xf7e7ce);
  }
  const storeBack=[[40,-133],[53,-102],[170,-152],[157,-183]];
  mass(storeBack,42,48,0xd7c9b1);
  mass(stretch(storeBack,.87),48,50,0xb5bdc7);
  for(let i=0;i<5;i++) {
    const x=57+i*14,z=-125-i*5.95;
    beam([x,50.1,z],[x+7,50.1,z-3],13,0x6b96a7,1);
  }
  // Lotte Cinema rounded shell, assembled as offset columns of panels.
  const cinema=[[177,-175],[179,-166],[202,-114],[204,-110],[210,-104],[217,-102],[224,-101],[234,-104],[252,-111],[260,-116],[266,-122],[269,-130],[268,-138],[265,-150],[243,-199],[234,-205],[226,-208],[217,-206],[202,-201],[194,-197],[184,-190],[179,-183]];
  mass(cinema,.25,78,null,steel,glazing);
  const shell=stretch(cinema,1.01);
  shell.forEach(([x,z],i)=>{
    const [a,b]=shell[(i+1)%shell.length], length=Math.ceil(Math.hypot(a-x,b-z)/11);
    for(let j=0;j<length;j++){
      const pt=(u,y)=>[x+(a-x)*u/length,y,z+(b-z)*u/length];
      for(let k=0;k<8;k++) {
        const y=9+k*8.5+(i+j)%2;
        if((i===7||i===13||i===18)&&k<3)continue;
        const shade=[0xd3dce1,0xa7bbcb,0xe3e8e9,0xc0cbd3,0xcdd9dd][(j+3*i+k*2)%5];
        quad(silver,pt(j,y),pt(j+1,y),pt(j+1,y+8.3),pt(j,y+8.3),shade);
      }
    }
  });
  walls(stretch(cinema,1.014),76,78.35,steel);
  lid(stretch(cinema,.91),78.04,0xb1c1c6);
  mass(stretch(cinema,.71),78.1,80,0xd2dce2,0xcbd8d9);
  for(let i=0;i<4;i++) {
    const x=205+9*i,z=-166-i*3.8;
    beam([x,81,z],[x+11,81,z+26],6,0xf0f0e9,2);
  }
  // Silver barrel of the roof concert hall and its glazed, arched lobbies.
  const call=(u,v,y)=>[139+u*.92+v*.39,y,-103-u*.39+v*.92];
  const domePoint=(u,a)=>call(u,37*Math.cos(a),41.9+34*Math.sin(a)*(.94+.06*Math.cos(u*.043)));
  const steps=32;
  for(let i=0;i<steps;i++) {
    const a=i*Math.PI/steps,b=(i+1)*Math.PI/steps;
    for(let j=0;j<12;j++) {
      const u=-43+j*86/12,v=-43+(j+1)*86/12;
      quad(silver,domePoint(u,a),domePoint(u,b),domePoint(v,b),domePoint(v,a),i%4===0?0xd3dfe2:0xe0e8eb);
    }
    for(let sign of [-1,1]){
      const u=sign*43;
      const p=domePoint(u,a),q=domePoint(u,b);
      const from=37*Math.cos(a),to=37*Math.cos(b);
      if(from>31||to<-31) quad(stone,call(u,from,41.8),call(u,to,41.8),q,p,steel);
      else quad(glazing,call(u,from,41.8),call(u,to,41.8),q,p,null,from,to,42,p[1]);
      beam(p,q,1.1,steel);
    }
    if(i>0&&i<steps*.37) {
      const span=23*Math.sqrt(1-Math.pow(i/(steps*.37),2));
      beam(domePoint(-span,a),domePoint(span,a),2.8,0x58849a,1);
    }
  }
  // Landmark gardens, street furniture and small-scale avenue planting.
  const lawns=[
    [[19,77],[8,88],[-12,99],[-35,101],[-54,89],[-60,82],[-63,67],[-56,56],[-58,66],[-50,84],[-38,92],[5,76]],
    [[-60,82],[-42,99],[-28,102],[-4,95],[19,77],[21,82],[-36,119],[-43,113]],
    [[-81,74],[-68,81],[-50,116],[-59,112]],[[24,61],[49,49],[62,58],[45,59],[36,67],[32,77]],
    [[-44,72],[-10,58],[-13,52],[-20,50],[-43,63],[-45,68]],
    [[49,27],[61,19],[55,-7],[66,-8],[71,13],[76,16]],[[89,10],[77,17],[92,34],[99,18]],
    [[96,2],[104,-15],[105,-29],[88,-24],[77,-15]],[[58,-38],[94,-62],[105,-72],[93,-82],[74,-89],[51,-88],[36,-82],[36,-75]],
    [[63,-31],[76,-44],[110,-66],[119,-48],[113,-44],[104,-61],[92,-51],[104,-39],[98,-34],[70,-22]],
    [[272,-111],[115,-40],[112,-35],[111,-18],[102,6],[128,22],[145,14],[282,-70],[285,-80]],
    [[-16,-47],[-4,-60],[21,-75],[19,-55],[0,-49]]
  ];
  for(const p of lawns)lid(p,.37,null,grass);
  for(const t of [0,.44,.85]){
    const x=126+t*138,z=10-t*82;
    beam([x,.42,z],[x-21,.42,z-43],3.4,0xe1d9c8,.08);
  }
  const canopy=new T.IcosahedronGeometry(1,0).attributes.position;
  let seed=6741;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<22;i++){
    const x=-45+i*14,z=109-i*8.26;
    beam([x,.25,z],[x,4.2,z],.18,navy);
    beam([x,4.2,z],[x,4.86,z],.63,null,.63,glow);
  }
  mass(oval(-115,-47,13.8,13.8),.25,.98,zinc,steel);
  mass(oval(-115,-47,12.74,12.74),.98,1.02,zinc,0x5bb8c6);
  mass(oval(-115,-47,3.4,3.4),1.02,1.58,steel,0x99dbdf);
  const fountain=oval(-115,-47,6.3,6.3,10);
  for(const [x,z] of fountain){
    beam([x,1.02,z],[x,2.84,z],.29,null,.29,ribbon);
  }
  beam([-115,1.58,-47],[-115,4.36,-47],.54,null,.54,ribbon);
  // Recessed doors, overhead canopies and an arc of the tower forecourt.
  // All signs are drawn once with system fonts and shared among these bays.
  let letters=null;
  if(typeof document!=='undefined'){
    const page=document.createElement('canvas');
    page.width=1024;page.height=512;
    const ctx=page.getContext('2d');
    ctx.textAlign='center';ctx.textBaseline='middle';
    const labels=['LOTTE WORLD TOWER','LOTTE WORLD MALL','AVENUEL','LOTTE CINEMA','서울스카이  SEOUL SKY','롯데월드타워','롯데월드몰','잠실역   2   8'];
    labels.forEach((text,i)=>{
      ctx.fillStyle=i===3?'#ff5551':'#fff6d8';
      ctx.font=(i>=4?'600 45px':'600 54px')+' "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      ctx.fillText(text,512,i*64+33,976);
    });
    const matte=new T.CanvasTexture(page);matte.anisotropy=4;matte.colorSpace=T.SRGBColorSpace;
    letters=lambert(0xffffff,{map:matte,alphaTest:.25,emissive:0xfff0c5,emissiveMap:matte,emissiveIntensity:.1});
  }
  const bronze=0xb38a61, lower=0x31485c, ivory=0xf3f1ed;
  const arcGlass=physical(0x57869d,.08,.67);
  const frameAt=(x,z,theta)=>{
    const c=Math.cos(theta),s=Math.sin(theta);
    const P=(u,h,d)=>[x+u*c-d*s,h,z+u*s+d*c];
    function rail(u,h,d,w,height,depth,shade,m=stone) {
      beam(P(u-w/2,h,d),P(u+w/2,h,d),depth,shade,height,m);
    }
    function sign(id,u,h,d,w,height) {
      if(!letters)return;
      quad(letters,P(u-w/2,h-height/2,d),P(u+w/2,h-height/2,d),
        P(u+w/2,h+height/2,d),P(u-w/2,h+height/2,d),null,0,1,1-(id+1)/8,1-id/8);
    }
    return {P,rail,sign};
  };
  function entrance(x,z,theta,w,id) {
    const {rail,P,sign}=frameAt(x,z,theta);
    const half=w/2,reach=id===0?5.9:3.9;
    rail(0,2.79,.34,w,5.08,.73,lower,silver);
    // Broad glass vestibule, twin double doors, stainless pull handles.
    for(let j=0;j<8;j++){
      const du=w/8,u=(j-3.5)*du;
      const isDoor=j>=2&&j<=5;
      rail(u,2.16,.76,du-.085,3.76,.12,null,arcGlass);
      rail(u,1.13,.854,du-.16,.044,.028,ivory);
      rail(u,4.54,.76,du-.12,.95,.10,null,arcGlass);
      const edge=u+du*.5;
      rail(edge,2.71,.86,.088,4.83,.16,steel,silver);
      if(isDoor){
        rail(u,1.72,.86,du-.07,2.9,.12,null,arcGlass);
        rail(u,3.2,.93,du,.078,.22,steel,silver);
        rail(u,1.06,.95,du-.08,.1,.08,bronze,silver);
        const offset=u+(j%2===0?1:-1)*(du*.5-.22);
        rail(offset,1.53,1.1,.063,1.35,.074,ivory,silver);
        for(const h of [.9,2.16])rail(offset,h,1.02,.058,.053,.2,steel,silver);
      } else {
        rail(u,2.15,.88,du*.73,2.88,.08,navy,silver);
        rail(u,2.17,.94,du*.65,2.67,.04,j%2?0xa8c3ca:0xd6ad83,silver);
        rail(u,1.23,.98,du*.52,.042,.05,null,glow);
      }
    }
    rail(0,4.02,.91,w,.095,.22,steel,silver);
    for(let side of [-1,1]){
      const dx=side*(half-.14);
      rail(dx,2.94,1.08,.51,5.35,1.33,ivory,silver);
      rail(dx,2.84,1.77,.12,4.93,.067,null,glow);
      // Tapered paired supports rise from socketed stone bases.
      const y=side*(half-1.28);
      rail(y,.57,reach-.87,.89,.64,.89,navy,silver);
      for(const dir of [-1,1]){
        beam(P(y,.87,reach-.87),P(y+dir*1.21,4.96,reach-.87),.26,steel,.32,silver);
      }
      beam(P(y,5.26,reach-.58),P(y,8.56,.36),.096,steel,.096,silver);
    }
    // Glazed roof and luminous timber soffit.
    rail(0,5.14,reach/2,w+2,.29,reach,null,arcGlass);
    for(let i=0;i<=12;i++){
      const dx=(i/12-.5)*(w+1.77);
      rail(dx,5.27,reach*.5,.092,.157,reach,steel,silver);
      rail(dx,4.95,reach*.5,.094,.08,reach,null,glow);
    }
    for(let j=0;j<5;j++)rail(0,4.93,(j+1)*reach/6,w+1.99,.21,.098,bronze,silver);
    rail(0,5.22,reach,w+2.08,.57,.37,steel,silver);
    rail(0,5.04,reach+.20,w+2.08,.057,.037,null,glow);
    rail(0,6.81,1.64,w+.25,3.08,.86,0x1c394b,silver);
    for(const h of [5.31,8.27])rail(0,h,2.11,w+.25,.092,.18,bronze,silver);
    sign(id,0,6.93,2.11,w*.91,1.13);
    sign(id===0?4:6,0,5.88,2.11,w*.56,.51);
    rail(0,.30,2.24,w+1.5,.098,4.6,0xdecec1);
    rail(0,.36,1.78,w*.52,.04,1.86,0x455561);
    for(let i=-3;i<=3;i++){
      if(Math.abs(i)<2)continue;
      const u=w*i/7.21;
      rail(u,.69,reach+.87,.193,.88,.193,navy,silver);
      rail(u,.99,reach+.87,.209,.14,.209,null,glow);
    }
  }
  entrance(18.7,45.62,.067,14.9,0);
  entrance(157.5,-68.92,-.371,23.4,1);
  entrance(-77.18,27.88,.998,19.46,2);
  entrance(241.8,-106.8,-.39,15.23,3);
  // Ceramic reveal bands, projecting spandrels and jointed vertical frames.
  for(const [p,top] of [[west,53],[east,41],[podium,9]]) {
    let travel=0;
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[a,b]=p[(i+1)%p.length];
      const length=Math.hypot(a-x,b-z);
      const theta=Math.atan2(b-z,a-x);
      const {rail}=frameAt(x,z,theta);
      for(let at=Math.ceil(travel/3.6)*3.6-travel;at<length;at+=3.6){
        rail(at,top*.5,0,.121,top,.41,steel,silver);
      }
      for(let y=5.45;y<top;y+=5.45)rail(length*.5,y,0,length,.173,.26,zinc,silver);
      travel+=length;
    }
  }
  // Small planters with slatted benches and lit wayfinding monoliths.
  function garden(x,z,theta,w){
    const {rail,P}=frameAt(x,z,theta);
    rail(0,.58,0,w,.64,1.93,0xdad6cb);
    rail(0,.92,0,w-.18,.16,1.75,0x6c4d31);
    for(let i=0;i<5;i++)rail(0,.74,.92+i*.118,w+.36,.091,.103,0xb68962);
    for(let i=0;i<w;i++){
      const u=i-w*.5+.46,p=P(u,1.26,0);
      const b=batch(green),f=1+rand()*.52;
      for(let k=0;k<canopy.count;k++){
        b.i.push(point(b,[p[0]+canopy.getX(k)*.76,p[1]+canopy.getY(k)*.53*f,p[2]+canopy.getZ(k)*.77],i%3?0xd5eae5:0xa8c39c));
      }
      if(i%2===0)rail(u,.52,1.12,.13,.46,.72,lower,silver);
    }
    rail(0,.47,1.51,w,.058,.067,null,glow);
  }
  garden(3.17,51.13,.17,7);
  garden(35.19,50.1,-.3,8);
  garden(126,-45,-.39,9);
  garden(178,-67,-.39,8);
  garden(-65.76,58.22,.55,8);
  garden(-99.17,-1.73,1.22,9);
  for(const [x,z,theta,id] of [[9,53.1,.067,4],[29.6,52.34,.067,5],[141.3,-52.4,-.39,6],[-99.4,-60,1.32,7]]){
    const {rail,sign}=frameAt(x,z,theta);
    rail(0,1.36,0,1.45,2.23,.34,lower,silver);
    rail(0,2.45,.187,1.49,.079,.047,null,glow);
    sign(id,0,2.16,.191,1.32,.23);
    rail(0,1.54,.186,1.22,.83,.037,0xb0d0c2);
    rail(.12,1.54,.212,.12,.83,.023,ivory);
    rail(0,1.67,.212,1.22,.09,.023,ivory);
    for(const h of [.64,.82,.97])rail(0,h,.19,1.07,.026,.041,zinc);
  }

  let mullions=null;
  for(const [m,b] of batches){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    if(m.vertexColors) g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    g.setIndex(b.i);g.computeVertexNormals();
    const mesh=new T.Mesh(g,m);
    mesh.receiveShadow=true;
    mesh.castShadow=(m!==glow&&m!==grass&&m!==beacon);
    if(m===frameMetal){mullions=mesh;mesh.visible=false;mesh.castShadow=false;}
    group.add(mesh);
  }
  return {
    group,
    update(seconds,camera,quality=1){
      const p=camera.position;
      const range=[220,550,760,1400][quality];
      mullions.visible=Math.hypot(p.x-cx,p.z,Math.max(0,p.y-530))<range;
    },
    setNight(factor,duskFactor=0){
      night.value=factor;dusk.value=duskFactor;
      glow.emissiveIntensity=2*factor;
      if(letters)letters.emissiveIntensity=.11+1.18*factor;
      ribbon.emissiveIntensity=1.55*factor;
    },
    setSeason(index){
      snow.value=Number(index===3);
      grass.color.set([0xacd187,0x7db152,0xcfb570,0xf4f8fc][index]);
      green.color.set([0x91be62,0x3c9254,0xe7a03a,0xe4f0f1][index]);
    }
  };
}
