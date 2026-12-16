import * as T from './assets/three.module.min.js'
import {rng,tau,sign,studio} from './indoor-kit.js?v=r97'
const {sin,cos,PI}=Math

// Dark volcanic rock studded with moss and fans. There is only a single
// material for all the individual boulders in a gallery.
export function habitat(g,b,i,time){
  const {put,ball,box,beam}=b
  const rnd=rng(i*243+7),color=new T.Color()
  const coast=i===6||i===10
  const rocks=[]
  const rock=(c,x,y,z,w,h,d,tilt=0)=>{
    rocks.push([x,y,z,w,h,d,tilt,color.set(c).multiplyScalar(.63+.55*rnd()).getHex()])
  }
  if(i===2){
    // Bridge spanning two tapering towers with fish swimming in front.
    for(const side of [-1,1]){
      const X=side<0?-4.15:5.15,H=side<0?7:5.4
      for(let k=0;k<28;k++){
        const h=k*H/28,r=2.38-1.26*k/28
        const x=X+.34*sin(h*1.6),z=-5.62+.29*cos(k)
        rock(0x285768,x,h,z,r,.73,r*.75,rnd()*.32)
        for(let j=0;j<7;j++){
          const a=rnd()*PI,t=.18+rnd()*.66
          rock(j%3?0x236174:0x398878,x+r*cos(a)*.76,h+t*.2,z+r*.64*sin(a),t,t*.84,t*.72,a*.27)
        }
      }
      for(let k=0;k<46;k++){
        const q=8.2+4*rnd()
        rock(0x184e68,side*q,.28+rnd()*(q-7)*.58,-5.94+1.7*rnd(),.84+rnd(),1.1,1.3,rnd()*.43)
      }
    }
    for(let j=0;j<=32;j++){
      const f=j/32,x=(f-.5)*9.5,y=2.59+f*1.34+.42*sin(f*PI),z=-5.42+.37*cos(f*8)
      rock(0x225362,x,y,z,.91,.49+rnd()*.33,.9,rnd()*.27)
      for(let k=0;k<9;k++){
        const r=.06+rnd()*.209
        rock(k%3?0x2d767b:0x3f937e,x+rnd()*.6-.24,y+.46*sin(k*1.49),z+.73,r*1.23,r,r*1.32,rnd())
      }
    }
  }
  if(coast){
    const floor=i===6?2.36:3.42,front=i===6?-1:-1.7
    box(0x526057,0,floor/2,(-3.5+front)/2,14,floor,3.5+front)
    for(let k=0;k<100;k++){
      const x=14*rnd()-7,r=.2+.7*rnd()
      rock(k%3?0x62736a:0x465651,x,floor*rnd()*.78,front-.13,.86,r,.34+.46*rnd(),rnd())
      rock(k%2?0xa58b6b:0x796355,x,floor-.19,front+.04,r,.17+.14*rnd(),.19+.13*rnd(),.16*rnd())
      rock(0x685548,x,floor+.36*rnd(),-3.4,.28+.55*rnd(),.3+.52*rnd(),.42,rnd())
    }
    if(i===6){
      box(0x829453,0,floor-.036,-2.19,14,.094,2.41)
      for(let k=-3;k<=3;k++){
        const x=k*1.67+.18
        rock(0xa09b77,x,2.67,-3.11,.8,.65,.64,.04)
        ball(0x182729,x,2.53,-2.575,.278,.38,.15)
        for(let j=0;j<11;j++){
          const a=PI*j/10
          rock(j%2?0xc1a780:0x958765,x+.332*cos(a),2.58+.438*sin(a),-2.514,.09,.106,.088,a)
        }
        for(let j=0;j<13;j++)rock(0x567843,x+rnd()-.55,3.19+.07*rnd(),-3.22,.21,.072,.3,.07)
      }
      // Smaller rubble packed between the big blocks of the submerged wall,
      // and cobbles on the pool floor.
      for(let k=0;k<150;k++){
        const r=.1+.22*rnd()**1.5
        rock(k%3?0x56675f:0x3d4a45,14*rnd()-7,2.2*rnd()*.9,front+.0-.1+.1*rnd(),r*1.2,r,r*.9,rnd())
      }
      for(let k=0;k<110;k++){
        const r=.05+.13*rnd()**1.8
        rock(k%2?0x6d8077:0x4f6159,12*(rnd()-.5),.03,-.55+3.2*rnd(),r*1.3,r*.6,r,rnd()*.2)
      }
      penguinCove(g,rnd,time)
    }else{
      // Smaller rubble packed between the big blocks of the submerged wall.
      for(let k=0;k<160;k++){
        const r=.1+.22*rnd()**1.5
        rock(k%3?0x56675f:0x3d4a45,14*rnd()-7,(3.2)*rnd()*.9,-1.6+.12*rnd(),r*1.2,r,r*.9,rnd())
      }
      for(const s of [-1,1])for(let k=0;k<30;k++)rock(0x9e7658,s*(4.56+2.5*rnd()),3.58+1.1*rnd(),-2.69,.57,.79,.68,rnd())
      box(0xa38865,0,3.393,-2.59,14,.068,1.7)
      coastCliff(g,rnd,time)
    }
  }
  if(i===14){
    // Sand flat: weathered boulders and shell grit toward the back, leaving the
    // front free for the starfish, urchins and sea hares that rest there.
    for(let k=0;k<30;k++){
      const x=13*(rnd()-.5),z=-3.2+4.3*rnd(),r=.08+.32*rnd()**1.6
      rock([0x3f5560,0x56707a,0x6a7d78,0x2f434d][k%4],x,r*.25,z,r*1.4,r*.7,r,rnd()*.3)
    }
    for(let k=0;k<220;k++){
      const r=.025+.085*rnd()**1.8
      rock([0xe3d2a6,0xcdb88a,0xf1e6c8,0xb89f78,0x9aa89c][k%5],13*(rnd()-.5),.03,-3.2+5.6*rnd(),r*1.3,r*.65,r,rnd()*.3)
    }
    reefGrass(g,rnd,time,.9,30)
  }
  if(i===15){
    // Reef rubble between the coral heads: weathered boulders, shell grit and
    // sand-coloured pebbles, with seagrass and algae filling the gaps.
    for(let k=0;k<34;k++){
      const x=13*(rnd()-.5),z=-3.2+6*rnd(),r=.08+.3*rnd()**1.6
      rock([0x3f5560,0x56707a,0x6a7d78,0x2f434d][k%4],x,r*.25,z,r*1.4,r*.7,r,rnd()*.3)
    }
    for(let k=0;k<240;k++){
      const r=.025+.085*rnd()**1.8
      rock([0xe3d2a6,0xcdb88a,0xf1e6c8,0xb89f78,0x9aa89c][k%5],13*(rnd()-.5),.03,-3.2+6.4*rnd(),r*1.3,r*.65,r,rnd()*.3)
    }
    reefGrass(g,rnd,time)
  }
  if(i===4){
    // Violet reef floor: boulders, rubble and a pebble bed under the jellies.
    for(let k=0;k<40;k++){
      const x=13*(rnd()-.5),z=-3.2+6.4*rnd(),r=.15+.5*rnd()**1.5
      rock([0x2b2160,0x3a2d78,0x241a52,0x4a3a8c][k%4],x,r*.22,z,r*1.4,r*.7,r,rnd()*.3)
    }
    for(let k=0;k<260;k++){
      const r=.03+.1*rnd()**1.8
      rock([0x5a4aa0,0x7466b8,0x3e3282,0x8c7ccc][k%4],13*(rnd()-.5),.03,-3.2+6.4*rnd(),r*1.3,r*.65,r,rnd()*.3)
    }
    jellyGarden(g,rnd,time)
  }
  if(i===11){
    // Carved head and staggered stone pavement in the sea turtle pool.
    const stone=0x879b7b
    for(let j=0;j<14;j++)for(let k=0;k<7;k++){
      box(j%3===k%4?0x245578:0x2a6386,j-6.5,.013+rnd()*.015,k-3,.99,.028,.991)
    }
    put('cone',stone,0,1.36,-2.32,.78,2.64,.71,0)
    box(stone,0,1.64,-2.46,1.15,2.78,.94)
    rock(stone,0,2.79,-2.5,.694,.44,.58)
    for(const s of [-1,1]){
      box(0x3e524c,s*.28,2.14,-1.962,.43,.221,.136)
      box(stone,s*.23,2.35,-1.832,.68,.195,.36,[0,0,-s*.108])
      rock(0x879d7e,s*.45,1.58,-2.04,.176,.517,.213,s*.21)
    }
    put('cone',0xa8b184,0,1.94,-1.79,.204,.91,.27,[-.17,0,0])
    for(const y of [1.128,1.286])box(stone,0,y,-1.877,.65,.118,.235)
    box(0x415249,0,1.209,-1.801,.55,.056,.2)
    // Reef boulders with algae, rubble and pebbles on the pavement.
    for(let k=0;k<26;k++){
      const x=12*(rnd()-.5),z=-3+5.4*rnd(),r=.1+.32*rnd()**1.6
      if(Math.abs(x)<1.1&&z<-1.3)continue
      rock(k%3?0x3f5b50:0x56705f,x,r*.25,z,r*1.4,r*.7,r,rnd()*.3)
    }
    for(let k=0;k<160;k++){
      const r=.03+.1*rnd()**1.8
      rock([0x6d8577,0x8a9a85,0x4c6559,0xa6a68a][k%4],12.5*(rnd()-.5),.03,-3+5.8*rnd(),r*1.3,r*.65,r,rnd()*.3)
    }
    turtleMeadow(g,rnd,time)
  }
  if([11,14,15,2].includes(i))for(let k=0;k<70;k++){
    const large=i===2,w=large?25:14,x=(rnd()-.5)*w,z=rnd()*(large?12:6)-(large?6:3),r=.09+rnd()**2*.62
    if(z> -1.6&&Math.abs(x)<w*.38)continue
    rock(i===2?0x226677:0x557764,x,.037,z,r*1.25,r*.67,r,rnd()*.15)
  }
  if(!rocks.length)return
  const mat=new T.MeshLambertMaterial()
  mat.onBeforeCompile=s=>{
    s.uniforms.rockTime=time
    s.vertexShader='varying vec3 rockAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rockAt=(instanceMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader='varying vec3 rockAt; uniform float rockTime;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 v=rockAt;
      float crack=sin(v.x*11.+sin(v.z*6.23)+v.y*7.);
      float fleck=sin(v.z*34.+v.x*39.+sin(v.y*27.+crack*4.))*sin(rockAt.y*46.);
      float ripple=pow(1.-abs(sin(v.x*3.3+v.y*4.+v.z*2.+sin(rockTime*.6+v.z*4.)+.5*crack)),4.);
      diffuseColor.rgb*=.82+.07*crack+.21*fleck+.76*ripple;
    `)
  }
  // A lumpy, faceted boulder (320 faces) instead of a plain dodecahedron.
  const boulder=new T.IcosahedronGeometry(1,2),bp=boulder.attributes.position,bv=new T.Vector3()
  for(let i=0;i<bp.count;i++){
    bv.fromBufferAttribute(bp,i)
    bv.multiplyScalar(1+.14*Math.sin(3.3*bv.x+1.1)*Math.sin(2.9*bv.y+.4)*Math.sin(3.6*bv.z+2.3)+.04*Math.sin(11*bv.x+8*bv.z))
    if(bv.y<-.72)bv.y=-.72+(bv.y+.72)*.3
    bp.setXYZ(i,bv.x,bv.y,bv.z)
  }
  boulder.computeVertexNormals()
  const mesh=new T.InstancedMesh(boulder,mat,rocks.length)
  const o=new T.Object3D()
  rocks.forEach(([x,y,z,w,h,d,angle,c],k)=>{
    o.position.set(x,y,z);o.scale.set(w,h,d)
    o.rotation.set(.19*rnd(),PI*rnd(),angle);o.updateMatrix()
    mesh.setMatrixAt(k,o.matrix);mesh.setColorAt(k,color.set(c))
  })
  g.add(mesh)
}

// Seagrass tufts and algae among the marine gallery corals.
function reefGrass(g,rnd,time,zMax=2.6,count=22){
  const k=studio(g,time),{blade,cluster}=k
  const grass=[0x58a964,0x7bc27a,0x3f8a58,0x9ad27c]
  const alga=[0x6f8f3e,0x8f9a45,0x4d7a4a,0xa38a3c]
  for(let c=0;c<count;c++){
    const cx=12.5*(rnd()-.5),cz=-3+(zMax+3)*rnd()
    const n=10+(rnd()*10|0)
    for(let j=0;j<n;j++){
      const a=rnd()*tau,d=.35*rnd()**.7
      blade('ribbon',grass[j%4],cx+d*cos(a),.03,cz+d*sin(a),[(rnd()-.5)*.5,1,(rnd()-.5)*.4],[0,0,1],.25+.4*rnd(),.03+.02*rnd(),'drift')
    }
    if(c%3===0)cluster(alga,cx,.15,cz,.2,.08,.16,5,.12,rnd,'drift',6)
  }
  k.finish()
}

// Glowing kelp, sea fans and algae tufts on the jellyfish gallery floor,
// thicker along the back wall and the sides.
function jellyGarden(g,rnd,time){
  const k=studio(g,time),{blade,cluster}=k
  const kelp=[0x3fb5b0,0x6a8fe0,0x8a6ad8,0xb472d8,0x4fd0c0]
  for(let c=0;c<26;c++){
    const edge=c%2?-1:1,cx=c<10?13*(rnd()-.5):edge*(5.4+1.3*rnd()),cz=c<10?-3.1+.3*rnd():-3+5.6*rnd()
    const n=14+(rnd()*10|0)
    for(let j=0;j<n;j++){
      const a=rnd()*tau,d=.4*rnd()**.7
      blade('ribbon',kelp[j%5],cx+d*cos(a),.03,cz+d*sin(a),[(rnd()-.5)*.5,1,(rnd()-.5)*.4],[0,0,1],.5+(c<10?1.3:.7)*rnd(),.04+.025*rnd(),'drift')
    }
    cluster([0x5fd0c8,0x9a7ae6,0xd08ae8],cx,.35,cz,.25,.15,.2,6,.15,rnd,'drift',6)
  }
  k.finish()
}

// Seagrass meadow and algae fronds on the sea turtle pavement, in patches that
// leave the middle open for the statue and the swimmers.
function turtleMeadow(g,rnd,time){
  const k=studio(g,time),{blade,cluster}=k
  const grass=[0x4f9a5a,0x6bb06a,0x3d8452,0x88c273,0x2f7048]
  const alga=[0x5f7f3a,0x7a8f3d,0x3f6a45,0x8b7a3c]
  for(let c=0;c<16;c++){
    const cx=13*(rnd()-.5),cz=-3+5.3*rnd()
    if(Math.abs(cx)<1.3&&cz<-1.2)continue
    const n=14+(rnd()*12|0)
    for(let j=0;j<n;j++){
      const a=rnd()*tau,d=.45*rnd()**.7
      blade('ribbon',grass[j%5],cx+d*cos(a),.03,cz+d*sin(a),[(rnd()-.5)*.5,1,(rnd()-.5)*.5],[0,0,1],.35+.5*rnd(),.034+.02*rnd(),'drift')
    }
    if(c%2)cluster(alga,cx,.2,cz,.25,.1,.2,6,.14,rnd,'drift',6)
  }
  k.finish()
}

// Penguin haul-out: tussock grass and salt shrubs between the nest arches,
// a shingle of pebbles over the ledge and low shrubs along the back wall.
function penguinCove(g,rnd,time){
  const k=studio(g,time),{put,blade,spray,cluster}=k
  const shrub=[0x4e6b3a,0x5f7d44,0x3d5a32,0x76874a],grass=[0x8d9a5a,0xa7a56a,0x6f8550,0x9aac62]
  const pebble=[0xcbbfa3,0xa99c86,0xded4b8,0x8f8573,0xb5a58c]
  for(let j=0;j<420;j++){
    const s=.4+.9*rnd()**1.6
    put('rock',pebble[j%5],6.9*(2*rnd()-1),2.37,-3.25+2.2*rnd(),.05*s,.03*s,.045*s,[0,rnd()*3,0])
  }
  for(let x=-6.8;x<6.8;x+=.26+.16*rnd()){
    const z=-3.3+.35*rnd()
    for(let j=0;j<8;j++)blade('ribbon',grass[j%4],x+.2*rnd(),2.38,z,[(rnd()-.5)*.7,1,.25*rnd()],[0,0,1],.3+.35*rnd(),.034,'drift')
    cluster(shrub,x,2.75+.25*rnd(),z-.05,.24,.16,.14,8,.15+.04*rnd(),rnd,'drift',7)
    if(rnd()<.6)spray(shrub,x+.1,2.95,z,[(rnd()-.5)*.5,-1,.3],.3+.3*rnd(),.1,7,rnd)
  }
  for(let x=-6.5;x<6.5;x+=.36+.3*rnd()){
    if(rnd()<.5)continue
    for(let j=0;j<4;j++)blade('ribbon',grass[j%4],x+.18*rnd(),2.38,-1.35-.25*rnd(),[(rnd()-.5)*.6,1,.2],[0,0,1],.1+.1*rnd(),.025,'drift')
  }
  k.finish()
}

// Sea lion cove behind the haul-out: bedded sandstone courses that rise
// toward both sides, a dark wet band and weed at the tide line, and salt-bent
// shrubs and grass on the ledges, swaying with the water clock.
function coastCliff(g,rnd,time){
  const k=studio(g,time),{put,blade,beam,spray,cluster}=k
  const sand=[0x8f8170,0x7a6e60,0xa39380,0x6c645a,0x958672,0x837563]
  const shrub=[0x3f5a3a,0x546f3f,0x2f4a34,0x6c7f45],grass=[0x8d9a5a,0xa7a56a,0x6f8550]
  const crest=x=>4.05+.85*Math.min(1,(Math.abs(x)/6.2)**1.6)+.12*sin(x*2.3)
  for(let c=0;c<9;c++){
    const y=3.5+c*.17,col=sand[c%6]
    for(let x=-7;x<7;){
      const w=.35+.38*rnd()
      if(y<crest(x+w/2)){
        const z=-3.12-c*.035+.06*sin(x*1.4+c)
        put('rock',col,x+w/2,y,z,w*.6,.1+.04*rnd(),.24+.08*rnd(),[0,(rnd()-.5)*.25,(rnd()-.5)*.1])
        if(y+.2>crest(x+w/2)||rnd()<.07){
          cluster(shrub,x+w/2,y+.13,z+.16,.13,.07,.09,5,.1+.04*rnd(),rnd,'drift',6)
          for(let j=0;j<9;j++)blade('ribbon',grass[j%3],x+w*rnd(),y+.08,z+.18,[(rnd()-.5)*.6,1,.25+.3*rnd()],[0,0,1],.18+.1*rnd(),.03,'drift')
        }
      }
      x+=w
    }
  }
  // Tide line along the front lip of the ledge and against the cliff foot.
  for(let x=-6.9;x<6.9;x+=.28+.2*rnd()){
    put('rock',0x39433f,x,3.36,-1.72,.17+.08*rnd(),.07,.12,[0,rnd()*3,0])
    if(rnd()<.5)for(let j=0;j<3;j++)blade('ribbon',rnd()<.5?0x5d6b2e:0x7a6a2c,x+.04*j,3.35,-1.62,[(rnd()-.5)*.5,.35,1],[0,1,0],.12+.05*rnd(),.025,'drift')
    put('rock',0x4d4a44,x,3.43,-3.02,.2+.1*rnd(),.08,.14,[0,rnd()*3,0])
  }
  // Shrubs crowning the cliff top and clinging to the upper courses.
  for(let x=-6.9;x<6.9;x+=.34+.22*rnd()){
    const y=crest(x)
    cluster(shrub,x,y+.12,-3.1,.24,.12,.14,6,.13+.05*rnd(),rnd,'drift',7)
    if(rnd()<.6)spray(shrub,x+.1,y+.05,-3,[(rnd()-.5)*.5,-1,.35],.3+.25*rnd(),.1,7,rnd)
  }
  // Wind-bent coastal trees on the ledge, with hanging foliage.
  for(const [tx,th,lean] of [[-5.5,.62,.3],[-3.7,.5,-.22],[4.1,.55,.25],[5.6,.7,-.3]]){
    const z=-2.95+.12*sin(tx),top=[tx+lean,3.43+th,z+.04]
    beam(0x5a4636,[tx,3.4,z],top,.075,'wall','cone')
    for(let j=0;j<4;j++){const a=j*1.6+rnd()*.6;beam(0x4f3d30,[tx+.28*cos(a),3.4,z+.12*sin(a)],[tx,3.66,z],.038,'wall','cone')}
    cluster(shrub,top[0],top[1]+.05,z+.05,.55,.2,.3,18,.15,rnd,'drift',8)
    for(let j=0;j<4;j++){
      const a=j*1.57+.4+rnd()*.5,h=top[1]-.45+.25*rnd()
      const q=[tx+lean*.7+.55*cos(a),h+.15,z+.08+.25*sin(a)]
      beam(0x5a4636,[tx+lean*.7,h,z],q,.03,'wall','cone')
      cluster(shrub,q[0],q[1],q[2],.32,.17,.2,8,.15,rnd,'drift',8)
    }
    for(let j=0;j<3;j++)spray(shrub,tx+lean+.35*(j-1),top[1]-.05,z+.18,[.05*(j-1),-1,.08],.45+.25*rnd(),.11,9,rnd)
  }
  // Tufts and low shrubs along the front of the ledge, and sand-coloured pebbles.
  for(let x=-6.8;x<6.8;x+=.3+.2*rnd()){
    if(Math.abs(x)<2.6&&rnd()<.6)continue
    for(let j=0;j<5;j++)blade('ribbon',grass[j%3],x+.2*rnd(),3.43,-2.35-.5*rnd(),[(rnd()-.5)*.6,1,.2],[0,0,1],.14+.12*rnd(),.026,'drift')
    if(rnd()<.35)cluster(shrub,x,3.5,-2.55,.15,.08,.1,4,.11,rnd,'drift',6)
  }
  const pebble=[0xbfae92,0xa39580,0xd4c7a6,0x8c8070,0x9e8f78]
  for(let j=0;j<220;j++){
    const s=.4+.9*rnd()**1.6
    put('rock',pebble[j%5],6.8*(2*rnd()-1),3.43,-2.9+1.2*rnd(),.045*s,.028*s,.04*s,[0,rnd()*3,0])
  }
  k.finish()
}

export function riverWalk(g,b){
  const {box,beam}=b
  for(const side of [-1,1]){
    box(0xffcf5a,0,.046,5.71+side*1.04,14,.012,.045,0,'lamp')
    box(0x202e37,0,.178,5.71+side*2,14,.36,.28)
    box(0x605246,side*6.89,2.54,5.88,.58,5.08,4.88)
    box(0x091a22,side*6.58,1.41,5.71,.072,2.82,2.34)
  }
  const arc=a=>[.1+3.26*sin(a),5.6+2.16*cos(a)]
  for(let x=-6;x<=6;x+=3)for(let k=0;k<30;k++)
    beam(0x213441,[x,...arc(PI*k/30)],[x,...arc(PI*(k+1)/30)],.048)
  const mat=new T.MeshBasicMaterial({color:0x308c89,transparent:true,depthWrite:false,opacity:.18,side:T.DoubleSide})
  const tube=new T.Mesh(new T.CylinderGeometry(1,1,13.8,48,1,true,0,PI).rotateZ(PI/2).scale(1,3.27,2.16),mat)
  tube.position.set(0,.1,5.6);g.add(tube)
  box(0x204a4e,0,2.56,8.04,14,5.05,.21)
  sign(g,'열대우림의 강','TROPICAL RIVER',3.2,0,1.74,7.89,PI)
}
