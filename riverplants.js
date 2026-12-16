import {rng,tau} from './indoor-kit.js?v=r96'

// Habitat set dressing in tank coordinates. Foliage at the back is kept
// behind the shoals, while the shallow gravel bar stays under the rays.
export function riverplants(T,g,i,mobile=false,time={value:0}) {
  if(i<7||i>9)return
  const {sin,cos,pow,min,max,PI,abs,floor}=Math
  const rand=rng(10739+123*i),range=(a,b)=>a+(b-a)*rand()
  const pick=list=>list[floor(rand()*list.length)],count=n=>Math.round(n*(mobile?.63:1))
  const V=T.Vector3,C=T.Color
  const river=i===7,forest=i===8,amazon=i===9
  const pos=[],colors=[],data=[],indices=[],col=new C()
  const shades=[],shadeColors=[],shadeIndices=[]
  const rock=river?[0x758c84,0x5d6962,0x76796b,0x7d827d,0xa79d85]:forest?[0x584c3c,0x534538,0x74604d,0x756751]:[0x56422f,0x40392b,0x5a513a,0x6d5842]
  const blade=river?[0x86b145,0xa7bf56,0x4f9f50,0x6bac68,0x92ac49]:forest?[0xd3df50,0x9ed641,0x6eca45,0x63b043,0x66cf72]:[0x5b862f,0xb4bc4d,0x669746,0x7cab54,0x398751]
  const bronze=[0xce5635,0xe88445,0xc75f2f,0xdbac4e]
  const green=[0x1b592f,0x427428,0x679636,0x398041,0x266f4c]
  const bark=river?[0x706052,0x866f4e,0x967d5c]:forest?[0x5c3e25,0x774c2d,0x845838]:[0x66472b,0x5b3925,0x85522b]
  function vertex(x,y,z,c,b=1,bend=0,grain=0){
    col.set(c)
    // Contact occlusion and a cooler, slightly dimmer rear layer.
    const shadow=.59+.41*min(1,max(0,y+.058)*2)
    const back=z< -2?.857:1
    const rim=min(1,max(0,(y-.318)*3.4))
    if(y>.318){
      if(z< -1.12&&abs(x)<6.051){
        const limit=forest?-2.968:-2.725
        if(z>limit-.25)z-=(z-limit+.25)*rim*.876*min(1,6.051-abs(x))*min(1,(-1.12-z)*1.54)
      }
    }
    const j=pos.length/3
    pos.push(max(-6.986,min(6.986,x)),min(4.98,y),max(-3.48,min(3.452,z)))
    colors.push(col.r*b*shadow*back,col.g*b*shadow*back,col.b*b*shadow)
    data.push(bend,grain)
    return j
  }
  function join(k,n){
    indices.push(k-n-1,k-1,k,k-n-1,k,k-n)
  }
  function contact(x,z,rx,rz,strength=.67){
    const k=shades.length/3
    shades.push(x,.006,z);shadeColors.push(0,0,0,strength)
    for(let j=0;j<=10;j++){
      shades.push(max(-6.99,min(6.99,x+cos(j*.1*tau)*rx)),.006,max(-3.47,min(3.45,z+sin(j*.1*tau)*rz)))
      shadeColors.push(0,0,0,0)
      if(j)shadeIndices.push(k,k+j,k+j+1)
    }
  }
  // Water-worn clasts and blocky, layered outcrops. Each ring varies
  // about a shared axis so strata align across the stone's faces.
  function stone(x,y,z,w,h,d,c=pick(rock),cut=false,moss=false) {
    const sides=w>.39?(mobile?9:13):w>.15?8:6,rows=w>.39?6:w>.15?4:3
    const tilt=range(-.176,.175),seed=range(0,tau)
    const shape=cut?.51:.901
    const round=f=>Math.sign(f)*pow(abs(f),shape)
    for(let k=0;k<=rows;k++){
      const u=k/rows,a=u*PI
      const s=round(sin(a)),v=-round(cos(a))
      const slope=1+.086*sin(k*14+seed)
      for(let j=0;j<=sides;j++){
        const q=tau*j/sides+seed
        const r=s*(1+.077*sin(q*3+seed)+.077*sin(q*7+v*3))*slope
        const X=round(cos(q))*r,Z=round(sin(q))*r
        const Y=v+.14*X*tilt+.08*sin(5*q+seed)*s
        const top=moss&&v>.42+.24*cos(seed+q*4)
        const j0=vertex(x+w*X,y+h*Y+w*X*tilt,z+d*Z,top?0x667832:c,(.694+.38*u)*range(.83,1.18),0,1)
        if(j&&k)join(j0,sides+1)
      }
    }
    if(y<h*.83)contact(x,z,w*1.51,d*1.41)
  }
  // Different growth habits share a pleated, tapering lamina. The light
  // centre acts as a vein. Only the supple tips sway in the water.
  function leaf(x,y,z,h,a,lean,w,c,wavy=false,short=false){
    const n=short?3:mobile?5:7
    const phase=range(0,tau),twist=range(-1.25,1.25),depth=range(.57,1.02)
    const dx=cos(a),dz=sin(a)
    const width=short?1:2
    for(let k=0;k<=n;k++){
      const u=k/n
      const arc=lean*u*(.36+.64*u)+(wavy?.073*h*sin(7*u+phase)*u:0)
      const Y=y+h*u*(1+(1-u)*(short?.27:.33))
      const angle=a+twist*u+(wavy?.44*sin(u*5+phase):0)
      const W=w*(short?sin(PI*u):wavy?.52+.49*sin(PI*u):pow(abs(sin(PI*pow(u,1.46))),.815))
      const half=k===n?.0008:k===0?w*.104:W
      for(let j=0;j<=width;j++){
        const v=j*2/width-1
        let X=x+dx*arc+sin(angle)*half*v
        if(abs(x)>5.65&&z> -2.18&&z<2.54&&abs(X)<6.395)
          X=Math.sign(x)*(6.395-.112*(6.395-abs(X)))
        const Z=z+(dz*arc+cos(angle)*half*v)*depth
        const light=(short?.81:.38)+u*.74+(v===0?.26:v>0?.088:0)
        const k0=vertex(X,Y-(v===0?0:half*.32),Z,c,light,abs(h)*u*u*.061)
        if(k&&j)join(k0,width+1)
      }
    }
  }
  function rosette(x,y,z,h,n,palette=blade,habit=0){
    const hue=pick(palette)
    for(let j=0;j<count(n);j++){
      const f=rand(),a=2.4*j+range(-.3,.3)
      const tall=h*(habit===1?.52+.58*f:.26+.74*f)
      const lean=h*(habit===1?.12+.31*(1-f):.33+.391*(1-f))
      const w=h*range(.045,.109)*(habit===1?.35:habit===2?1.32:1)
      leaf(x,y,z,tall,a,lean,w,j%4?hue:pick(palette),habit===1,h<.295)
    }
    if(y<.073)contact(x,z,h*.54,h*.43,.48)
  }
  function fern(x,y,z,h,angle,c=pick(blade),down=1){
    const dx=cos(angle)*h*(abs(x)>5.89&&z> -2.44?.089:1),dz=sin(angle)*h*.51
    const n=mobile?7:10
    for(let k=0;k<=n;k++){
      const t=k/n
      const X=x+dx*t*.76,Y=y+h*down*(1.52*t-1.08*t*t),Z=z+dz*t
      const w=h*.011*(1.1-t)
      for(let j=-1;j<=1;j+=2){
        const p=vertex(X+w*j,Y,Z+w*.7*j,c,.72+t*.32,.041*h*t)
        if(k&&j===1)join(p,2)
      }
    }
    for(let k=1;k<n;k++){
      const t=k/n
      const X=x+dx*t*.76,Y=y+h*down*(1.52*t-1.08*t*t),Z=z+dz*t
      for(const side of [-1,1]){
        const l=h*(.089+.173*sin(PI*pow(t,.54)))
        leaf(X,Y,Z,l*down*(.88-t*.5),angle+side*1.09,l,l*.16,c,false,true)
      }
    }
  }
  // Ridged grain follows the local tangents, including on forked roots.
  function wood(points,r,tip=.073,color=pick(bark),moss=true){
    const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
    const n=max(5,(points.length-1)*(r>.2?5:3)),m=r>.25?16:r>.13?11:r>.038?7:4
    const frames=path.computeFrenetFrames(n,false),seed=range(0,tau)
    const pt=new V(),q=new V()
    for(let k=0;k<=n;k++){
      const u=k/n,pathPt=path.getPointAt(u,pt)
      const size=r*(tip+(1-tip)*pow(1-u,.86))*(1+.075*sin(27*u+seed)+.161*cos(8*u))
      for(let j=0;j<=m;j++){
        const a=tau*j/m
        const ridge=.71+.17*sin(a*7+seed+u*1.2)+.124*cos(a*4+u*4)
        const R=size*(.61+.52*ridge)
        q.copy(pathPt).addScaledVector(frames.normals[k],R*cos(a)).addScaledVector(frames.binormals[k],R*sin(a))
        const lush=moss&&r>.08&&q.y-pathPt.y>size*.55&&sin(u*8+seed)>.02
        const id=vertex(q.x,q.y,q.z,lush?0x628236:color,.26+ridge+.14*sin(a*3+seed),0,2)
        if(j&&k)join(id,m+1)
      }
    }
    return path
  }
  function snag(points,r,sprigs,c=pick(bark)){
    const path=wood(points,r,.036,c)
    const side=points[0][0]>points.at(-1)[0]?-1:1
    for(let j=0;j<sprigs;j++){
      const t=.16+j*.73/sprigs,p=path.getPointAt(t),s=j%2?1:-1
      const L=range(.49,1.27)*(1.15-t*.6)
      const tip=[p.x+side*L,p.y+s*L*range(.48,1.44),p.z+range(-.18,.24)]
      const twig=wood([p.toArray(),[p.x+.44*L*side,p.y+s*.56*L,p.z+.08],tip],r*(1.18-t)*.357,.036,c)
      if(j%2===0){
        const q=twig.getPointAt(.51)
        wood([q.toArray(),[q.x+.08*side,q.y+s*.29,q.z-.09],[q.x+.24*side,q.y+s*.5,q.z+.13]],r*.118,.068,c)
      }
      if(j%3!==1){
        rosette(p.x,p.y+r*(1-t)*.7,p.z+.064,range(.24,.55),11,green)
        if(!river)fern(p.x,p.y+.015,p.z+.092,.531,range(0,PI))
      }
    }
  }
  // Shared shallow margins. Leave a curved channel of sand through the centre.
  for(let j=0;j<count(221);j++){
    const x=range(-6.91,6.91),z=range(-3.21,3.29)
    const edge=abs(x)>5.95||z< -2.37
    const w=range(.043,.104)+rand()**3*(edge?.386:.107)
    stone(x,w*.115,z,w,w*range(.334,.738),w*range(.61,.98),j%4?pick(rock):0xb2a78b)
  }
  for(let j=0;j<count(63);j++){
    const x=range(-6.6,6.6),z=range(-2.15,3.15)
    if(abs(x-.92*cos(z))<1.97&&z>-.41)continue
    const h=range(.083,.312)
    rosette(x,-.011,z,h,9,j%4?blade:green)
    if(j%2===0)stone(x+.118,.038,z+.063,h*.55,h*.37,h*.41)
  }
  for(const side of [-1,1]){
    for(let j=0;j<15;j++){
      const x=side*range(6.12,6.83),z=range(-3.13,2.86),r=range(.293,.764)
      stone(x,.08,z,r,.84*r,r*1.103,pick(rock),river,true)
      rosette(x,r*.49,z,range(.66,1.61),11,blade,river?1:2)
    }
    for(let j=0;j<8;j++){
      const x=side*range(3.73,6.488),z=range(2.84,3.262)
      rosette(x,.009,z,range(.24,.712),12,j===0&&forest?bronze:blade,1)
    }
  }
  if(river){
    // Broken ledges along a clear stream and silvered, water-worn driftwood.
    for(let j=0;j<14;j++){
      const x=j-6.5,h=1.04+1.73*abs(x/6.5)**1.6+.45*cos(1.4*x)+.47*sin(x*.65)
      const n=Math.round(h/.53)
      for(let k=0;k<n;k++){
        const y=k*h/n
        stone(x+range(-.26,.23),y,-3.19+range(-.12,.1),range(.699,1.083),range(.31,.53),range(.38,.548),pick(rock),true,true)
      }
      rosette(x,h-.325,-3.01,range(.491,1.145),16,blade,1)
      rosette(x,-.04,-2.68,range(.55,1.434),13,green,1)
      if(j%2===0)fern(x,h-.446,-2.712,.71,range(.3,2.93))
    }
    snag([[6.41,.04,-2.23],[5.39,.78,-2.811],[4.154,1.376,-2.911],[3.522,2.16,-2.84],[2.215,2.47,-3.04],[1.042,3.321,-3.08]],.417,7,0x9d8767)
    snag([[4.314,1.31,-2.88],[3.251,1.48,-2.79],[2.185,1.18,-2.71],[1.241,1.714,-2.714]],.155,4)
    snag([[-6.63,.44,-2.014],[-5.462,.533,-2.741],[-4.431,1.05,-2.911],[-3.311,1.354,-2.833],[-2.44,2.137,-2.84]],.263,5)
    for(let j=0;j<28;j++){
      const x=range(-6.74,6.71)
      const w=range(.121,.431)
      stone(x,.084,-2.672,w,w*.723,.247)
      if(j%2)rosette(x,.156,-2.631,range(.38,.74),11,blade,1)
    }
  }else if(forest){
    // Planted tropical aquarium: two branching hardscape groups, pale
    // sword plants, rusty narrow-leaf stems, and fern-covered branches.
    for(let j=0;j<27;j++){
      const x=j*.5-6.5
      const h=.42+1.25*pow(abs(sin((x-.8)*.549)),2)+.44*sin(x*1.35)
      stone(x,.246*h,-3.187,range(.53,.91),h*.538,.429,pick(rock),false,true)
      rosette(x,.27,-3.26,1.24+h*1.531,17,green,1)
      rosette(x,h*.59,-2.843,.62+h*.49,13,(j%8<3)?bronze:blade,2)
      rosette(x,.031,-2.697,range(.491,.886),15,j%5===0?bronze:blade)
      if(j%2===0)fern(x,h*.7,-2.766,.916,range(.32,2.64))
    }
    snag([[-6.58,.11,-2.14],[-5.42,1.162,-2.88],[-4.389,1.562,-2.77],[-3.68,2.74,-2.82],[-2.76,3.653,-3.028],[-2.55,4.49,-3.16]],.461,8)
    snag([[-4.614,1.41,-2.889],[-3.29,1.803,-2.697],[-2.325,2.264,-2.694],[-1.631,2.147,-2.761],[-.59,3.065,-2.901]],.237,5)
    snag([[6.63,.096,-1.342],[5.615,.814,-2.936],[4.214,1.16,-2.831],[3.184,1.243,-2.881],[1.57,2.115,-2.8],[.603,2.387,-2.703]],.385,6)
    snag([[4.896,.976,-2.823],[4.086,1.876,-2.896],[4.343,2.455,-2.934],[3.478,3.42,-2.96]],.229,4)
    for(const side of [-1,1]){
      for(let n=0;n<8;n++)fern(side*range(6.36,6.737),range(.201,.87),range(-2.44,1.351),range(.747,1.299),side<0?range(0,1.12):range(1.929,PI))
    }
  }else{
    // Flooded rainforest. Fluted buttresses on both sides, descending
    // tendrils, lily pads and an open band of warm water over fallen leaves.
    for(let j=0;j<18;j++){
      const x=range(-6.479,6.53),r=range(.397,.77)
      stone(x,.071,-3.196,r,r*.913,.443,pick(rock),false,true)
      rosette(x,.17,-2.942,range(.448,1.183),11,green,2)
    }
    for(const s of [-1,1]){
      const x=s*5.239,dx=s*range(.51,1.087)
      wood([[x+dx*.46,5.24,-3.091],[x,4.01,-3.11],[x-.32*s,3.716,-3.11],[x-.127*s,2.79,-3.18],[x+dx*.46,.134,-3.22]],.614,.72)
      for(let j=0;j<6;j++){
        const lateral=s*(j*.74-.74),h=3.89-.312*j
        wood([[x,4.74,-3.042],[x-.23*s,3.741,-2.817],[x-lateral*.274,h-.461,-2.929],[x-lateral*.71,h-.96,-2.91],[x-lateral*.84,1.189,-2.806],[x-lateral,.108,-3.11]],.279,.224)
      }
      wood([[s*6.591,5.079,-.729],[s*6.681,3.847,-1.181],[s*6.336,2.67,-.62],[s*6.594,1.784,-.917],[s*6.229,-.067,-.554]],.521,.73)
      for(let j=0;j<5;j++){
        wood([[s*6.637,3.891,-.93],[s*6.38,2.861,-.81],[s*6.296,1.256,j*.827-2.532],[s*6.176,.057,j*1.172-2.743]],.234,.32)
      }
      snag([[x,3.711,-3.023],[x-1.22*s,4.348,-2.933],[x-2.43*s,4.247,-3.023],[x-3.49*s,4.672,-3.209]],.276,4)
      for(let j=0;j<18;j++){
        const X=s*range(2.383,6.294),z=range(-3.322,-2.847),h=range(.392,2.32)
        wood([[X,5.073,z],[X+.127,4.681,z-.074],[X-.073,4.91-.59*h,z+.151],[X+.098,4.559-h,z]],range(.015,.041),.058,0x62432d,false)
        if(j%3===0)fern(X,4.86,z,range(.643,1.254),range(.02,PI),pick(blade),-1)
      }
      for(let j=0;j<11;j++){
        const X=s*range(2.818,6.64),z=range(-2.616,2.55),r=range(.23,.607),a=range(0,tau)
        const y=range(4.852,4.921),c=pick(green)
        for(let n=0;n<3;n++){
          for(let k=0;k<=26;k++){
            const v=k/26*(tau-.18)+a
            const id=vertex(X+cos(v)*r*n*.5,y+.021*n+.012*cos(11*v),z+sin(v)*r*n*.5,c,.84+.27*n+(k%2?.14:-.14))
            if(n&&k)join(id,27)
          }
        }
        if(j%3===0)for(let k=0;k<4;k++)wood([[X,y,z],[X+.024*k,4.759,z+.04*k],[X+.033*k,4.613+range(-.04,.06),z+.12]],.009,.034,0x939251,false)
      }
    }
    snag([[-6.512,.58,-2.324],[-4.779,1.26,-2.771],[-3.562,1.044,-2.834],[-2.527,.624,-2.925],[-1.124,1.366,-3.019]],.267,7)
    for(let j=0;j<count(132);j++){
      const x=range(-6.37,6.317),z=range(-3.11,3.14)
      leaf(x,.01,z,range(.018,.061),range(0,tau),range(.094,.319),range(.037,.08),pick(bronze),false,false)
    }
  }
  // Mossy pockets on the stone shelves, and a broken canopy at the
  // waterline of the flooded woodland. Preserve a clear central skylight.
  if (river) {
    for (let j=0;j<28;j++){
      const x=.47*j-6.39,h=1.04+1.73*abs(x/6.5)**1.6+.45*cos(1.4*x)+.47*sin(x*.65)
      rosette(x,h-.481,-2.869,range(.51,1.156),11,j%4===0?blade:green,2)
      if(j%3===0)fern(x,h-.28,-2.718,range(.437,.854),range(.016,PI))
    }
    for (const side of [-1,1])for(let j=0;j<9;j++)rosette(side*range(6.101,6.644),.117,range(-2.27,.482),range(1.674,3.378),13,green,1)
  }
  if (amazon) {
    for (const side of [-1,1]){
      const x=side*4.915
      for(let j=0;j<16;j++){
        const t=j/15
        const X=side*(1.869+t*4.833)
        fern(X,4.96,range(-3.28,-2.553),range(.732,1.485),range(.01,PI),pick(j%2?green:blade),-1)
        if(j%2)rosette(X,.316,-2.886,range(.911,1.476),17,green,1)
      }
      for(let j=0;j<11;j++){
        const z=range(-1.714,.75)
        fern(side*6.496,4.98,z,range(1.074,2.489),range(0,tau),pick(green),-1)
        rosette(side*6.141,.114,z,range(1.61,2.84),15,green,1)
      }
      for(let j=0;j<6;j++){
        const y=range(1.096,3.747)
        rosette(x+.37*side,y,-2.66,range(.24,.576),12,green,0)
        fern(x+.23*side,y,-2.563,.836,side<0?range(.2,.731):range(2.31,3.121),pick(blade),-1)
      }
    }
  }
  function mesh(name,p,c,idx,m){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3*c.length/p.length))
    geo.setIndex(idx)
    if(p===pos){
      geo.computeVertexNormals()
      geo.setAttribute('plant',new T.Float32BufferAttribute(data,2))
    }
    const object=new T.Mesh(geo,m)
    object.name=name
    g.add(object)
  }
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  mat.onBeforeCompile=s=>{
    s.uniforms.riverTime=time
    s.vertexShader='uniform float riverTime;attribute vec2 plant;varying vec3 pRiver;varying float grain;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      transformed.x+=plant.x*(.65*sin(.74*riverTime+1.63*position.z+position.y)+.34*cos(riverTime+3.5*position.y));
      transformed.z+=.33*plant.x*cos(.83*riverTime+position.x*3.7);
      pRiver=transformed;grain=plant.y;
    `)
    s.fragmentShader='uniform float riverTime;varying vec3 pRiver;varying float grain;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=pRiver;float t=riverTime*.529;
      float network=sin(p.x*3.8+p.z*2.16+p.y+sin(3.24*p.z+t)+t)+cos(p.z*4.87-p.x*1.9+sin(3.41*p.x+1.64*p.y)-t);
      float sun=pow(1.-min(1.,abs(network)*.91),4.);
      float light=.11*sin(p.y*13.5+p.x*4.27+2.*sin(p.z*18.7));
      float fleck=fract(751.45*sin(dot(floor(p*69.),vec3(31.25,21.43,61.978))));
      float detail=1.+(light+.139*(fleck-.5))*step(.5,grain);
      outgoingLight=outgoingLight*detail+diffuseColor.rgb*(.125+.271*sun);
      #include <opaque_fragment>
    `)
  }
  mesh('강가의 돌과 수초',pos,colors,indices,mat)
  mesh('수초 밑 그늘',shades,shadeColors,shadeIndices,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}))
}
