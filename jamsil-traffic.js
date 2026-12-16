import {bridgeY} from './lake-bridge.js?v=r72'
// Vehicle locations use the same road centre lines as the street texture.
// The vehicles and their signal timing are illustrative.
export function createTraffic(T, map) {
  const group = new T.Group()
  group.name = '송파대로 · 올림픽로 · 석촌호수로'
  const {hypot, min, max, ceil} = Math
  const wrap = (v,period) => v - Math.floor(v/period)*period
  const cycle = 96 // Two 48 s phases, shared with the station signals.
  const density=h=>{
    const demand=[.21,.15,.09,.08,.09,.16,.38,.8,1,.9,.75,.73,.78,.74,.72,.75,.83,.96,1,.97,.83,.69,.54,.36,.21]
    h=wrap(h,24)
    const i=Math.floor(h)
    return demand[i]+(h-i)*(demand[i+1]-demand[i])
  }
  const cars = [], classes = [[],[],[]]
  const turns=[],stationC=Math.cos(.99),stationS=Math.sin(.99)
  function turn(points,phase,shade){
    const curve=new T.CatmullRomCurve3(points.map(([u,v])=>new T.Vector3(
      -210+stationC*u-stationS*v,.064,-76+stationS*u+stationC*v)))
    curve.arcLengthDivisions=180
    const item={curve,phase,color:new T.Color(shade)}
    turns.push(item);classes[0].push(item)
  }
  const colors = [0xfaf9f0,0x47566b,0xacc4cc,0xe6ecef,0xc54133,0x344655,0xfafafa,0xa4b9c4,0x526e8c,0xebe4d8]
  let seed=1342
  const random = () => (seed=(seed*16807)%2147483647)/2147483647
  // Join the directed OSM ways into one continuous track. Each lane stays
  // a fixed distance to the right of the track, even on the curved lake road.
  function route(width,x,z,reverse,speed,phase,lanes) {
    const ways=map.roads.filter(([w])=>w===width).map(([,p])=>p)
    const points=[[x,z]]
    for (let i=0;i<ways.length;i++) {
      const [a,b]=points[points.length-1]
      const segments=ways.filter(([[u,w]])=>u===a && w===b)
      if (segments.length!==1) break
      points.push(...segments[0].slice(1))
    }
    if (points.length<2) return
    if (reverse) points.reverse()
    const [cx,cz]=width===16?[132,426]:[-210,-76]
    const path=[]
    let length=0,cross=0,nearest=Infinity
    for(let i=1;i<points.length;i++) {
      const [x,z]=points[i-1],[a,b]=points[i]
      const d=hypot(a-x,b-z),dx=(a-x)/d,dz=(b-z)/d
      const u=min(d,max(0,(cx-x)*dx+(cz-z)*dz))
      const delta=hypot(x+dx*u-cx,z+dz*u-cz)
      if(delta<nearest){nearest=delta;cross=length+u}
      path.push({x,z,dx,dz,start:length,end:length+d})
      length+=d
    }
    // Fillet each join within a few metres so orientation and lateral
    // lane offsets change continuously along the polyline.
    for(let i=1;i<path.length;i++) {
      const a=path[i-1],b=path[i]
      a.out=b.into=min(9,(a.end-a.start)*.45,(b.end-b.start)*.45)
    }
    // Curbs are modelled at their mapped positions. Both major signals on
    // Songpa-daero share the same cycle. Cars brake, queue and accelerate
    // without resetting their positions at either end of the junction.
    const signals=[cross]
    if(width===21) {
      let nearest=Infinity,lake=0
      for(const seg of path) {
        const a=132-seg.x,b=426-seg.z
        const u=max(0,min(seg.end-seg.start,a*seg.dx+b*seg.dz))
        const distance=hypot(a-u*seg.dx,b-u*seg.dz)
        if(distance<nearest){nearest=distance;lake=seg.start+u}
      }
      signals.push(lake);signals.sort((a,b)=>a-b)
    }
    const stopAt=s=>width===21?(s===cross?53:36):width===20?35:30
    const groups=ceil((length/speed+66+38*(signals.length-1))/cycle)
    for(let g=0;g<groups;g++) {
      for (let k=0;k<lanes.length;k++) {
        const lane=lanes[k]
        const rows=width===16?9:12
        for(let j=0;j<rows;j++) {
          const r=random(),bus=width!==16&&k===0&&j===0
          const type=bus?1:r<.245?2:0
          const color=type===1?(random()>.3?0x177ae0:0x60af49):type===2?0xff982e:colors[Math.floor(random()*colors.length)]
          const setback=(width!==16&&k===0&&j>0?4.1:0)+j*8.4+k*1.8
          const stop=signals[0]-stopAt(signals[0])-setback
          const next=signals.length===2?signals[1]-stopAt(signals[1])-setback:null
          const depart=j*1.51+k*1.13
          const arrive=-46+j*5.55+k*.41
          const braking=speed/2.65
          const start=arrive-braking*.5-stop/speed
          const busBay=bus&&width===21?(next>1600?1009.2:1340.6):null
          const car={path,length,lane,type,busBay,color:new T.Color(color),speed,stop,next,depart,arrive,start,braking,
            rank:(j+.72*random())/rows+k*.04,
            period:cycle*groups,offset:g*cycle-phase}
          classes[type].push(car);cars.push(car)
        }
      }
    }
  }
  route(21,-787.1,-1010,false,11.7,0,[-2.65,1.65])
  route(21,620.7,1080,false,11.7,0,[-2.65,1.65])
  route(20,-1110,112.1,false,11.8,48,[4,0])
  route(20,848.7,-538.5,false,11.8,48,[0,-4])
  route(16,-1110,543.8,false,10.2,48,[2.8])
  route(16,-1110,543.8,true,10.2,48,[2.8])
  // A short right turn runs in the closing phase, after the pedestrians
  // have finished crossing. The curve remains inside the swept outer lane.
  turn([[-149,18.8],[-114,20.4],[-66,20.2],[-44,20.4],[-34,22.3],[-27.6,28.4],[-26.5,36],[-29,52],[-34,73],[-46,115]],31.8,0xeeeeea)
  turn([[121,-19],[78,-21.5],[44,-20.3],[36,-24],[29.6,-34],[30,-52],[37,-92],[41,-125]],34.8,0xed9a35)
  // Signed displacement from the final stop whilst decelerating, or from
  // the first stop after departure. Position and speed match at every join.
  function distance(t,d,v) {
    if(t<=0)return 0
    if(t<d)return t*t*.5*v/d
    return (t-d*.5)*v
  }
  function travel(car,seconds) {
    const {speed,period,start,arrive,depart,offset,stop,next,braking}=car
    const t=wrap(seconds+offset-start,period)+start
    if(car.busBay!==null) {
      if(car.busBay<stop&&t<depart) {
        const span=(stop-car.busBay)/speed
        const time=t-arrive+span
        const travelTime=2*Math.sqrt((stop-car.busBay)/2.12)
        if(time<0)return car.busBay-distance(-time,braking,speed)
        const f=Math.max(0,Math.min(1,(time-20)/travelTime))
        return car.busBay+(stop-car.busBay)*f*f*(3-2*f)
      }
      if(car.busBay>stop&&t>=depart+cycle*.47&&t<depart+cycle){
        const span=(car.busBay-stop)/speed
        const time=t-(span+braking)
        if(time<0)return car.busBay-distance(-time,braking,speed)
        const f=Math.max(0,Math.min(1,(time-17)/7.65))
        return car.busBay+(next-car.busBay)*f*f*(3-2*f)
      }
    }
    if(t<depart)return stop-distance(arrive-t,braking,speed)
    if(next===null)return stop+distance(t-depart,braking,speed)
    const cruise=(next-stop)/speed
    if(t<depart+cruise)return stop+distance(t-depart,braking,speed)
    if(t<depart+cycle)return next-distance(depart+cruise+braking-t,braking,speed)
    return next+distance(t-depart-cycle,braking,speed)
  }
  const chassis = new T.MeshStandardMaterial({vertexColors:true,metalness:.34,roughness:.27})
  const lamps = new T.MeshBasicMaterial({vertexColors:true})
  const paint = new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.33})
  const matrix = new T.Matrix4()
  const shapes = [[2.08,4.65],[2.62,11.2],[2.09,4.84]]
  const white=0xffffff, glass=0x354d62, wheel=0x293444
  function instanced(data,material,n) {
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(data.xyz,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(data.rgb,3))
    geo.computeVertexNormals()
    const mesh=new T.InstancedMesh(geo,material,n)
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.receiveShadow=true
    group.add(mesh)
    return mesh
  }
  const meshes=classes.map((vehicles,type)=>{
    const [w,l]=shapes[type],bus=type===1
    const body={xyz:[],rgb:[]},trim={xyz:[],rgb:[]},lights={xyz:[],rgb:[]}
    const half=w*.5,nose=l*.5
    function quad(data,color,a,b,c,d){
      const rgb=new T.Color(color).toArray()
      data.xyz.push(...a,...b,...c,...a,...c,...d)
      for(let i=0;i<6;i++)data.rgb.push(...rgb)
    }
    function box(data,color,width,depth,bottom,top,roof=true) {
      const x=width/2,z=depth/2
      for(const s of [-1,1]) {
        quad(data,color,[-s*x,bottom,s*z],[s*x,bottom,s*z],[s*x,top,s*z],[-s*x,top,s*z])
        quad(data,color,[s*x,bottom,s*z],[s*x,bottom,-s*z],[s*x,top,-s*z],[s*x,top,s*z])
      }
      if(roof)quad(data,color,[-x,top,-z],[-x,top,z],[x,top,z],[x,top,-z])
    }
    box(trim,wheel,w*.85,l*.88,.04,.32,false)
    box(body,white,w,l,.30,bus?3.15:.92)
    if(bus) {
      box(trim,0xf8f7e9,w*.88,l*.89,3.14,3.26)
      box(trim,0xc1cfd2,1.2,3,3.26,3.51)
      for(const s of [-1,1]) {
        const x=s*(half+.018)
        quad(trim,glass,[-s*1.17,1.12,s*(nose+.02)],[s*1.17,1.12,s*(nose+.02)],[s*1.17,2.88,s*(nose+.02)],[-s*1.17,2.88,s*(nose+.02)])
        quad(trim,0xeeeee7,[x,.78,s*nose],[x,.78,-s*nose],[x,1.01,-s*nose],[x,1.01,s*nose])
        for(let i=0;i<6;i++) {
          const z=s*(5.4-i*1.8)
          quad(trim,glass,[x,1.35,z],[x,1.35,z-s*1.68],[x,2.86,z-s*1.68],[x,2.86,z])
        }
      }
    } else {
      for(const s of [-1,1]) {
        quad(trim,glass,[-s*.98,.91,s*1.57-.15],[s*.98,.91,s*1.57-.15],[s*.83,1.57,s*.96-.15],[-s*.83,1.57,s*.96-.15])
        quad(trim,glass,[s*.98,.91,s*1.57-.15],[s*.98,.91,-s*1.57-.15],[s*.83,1.57,-s*.96-.15],[s*.83,1.57,s*.96-.15])
        quad(body,white,[s*.99,.91,s*.08],[s*.99,.91,-s*.08],[s*.84,1.57,-s*.08],[s*.84,1.57,s*.08])
      }
      quad(body,white,[-.85,1.57,-1.13],[-.85,1.57,.83],[.85,1.57,.83],[.85,1.57,-1.13])
      if(type===2)box(lights,0xfff3d2,.94,.39,1.58,1.86)
    }
    for(const side of [-1,1]) {
      const x=side*(half+.015)
      for (const sign of [-1,1]) {
        const z=sign*nose*.61, r=(bus?.52:.33)*side
        quad(trim,wheel,[x,.03,z+r],[x,.03,z-r],[x,bus?.8:.53,z-r],[x,bus?.8:.53,z+r])
        const p=sign*nose+sign*.028, a=side*half*.68
        const y=bus?.79:.76
        quad(lights,sign>0?0xfff8d8:0xff271c,[a-sign*.27,.41,p],[a+sign*.27,.41,p],[a+sign*.27,y,p],[a-sign*.27,y,p])
      }
    }
    // Plates, bumpers, wheel rims, lamp housings, door reveals and mirrors.
    for(const side of [-1,1]){
      const z=side*(nose+.04)
      quad(trim,0xdce2d5,[-.267*side,.438,z],[.267*side,.438,z],[.267*side,.628,z],[-.267*side,.628,z])
      quad(trim,0x9da8ab,[-w*.472*side,.326,z],[w*.472*side,.326,z],[w*.472*side,.401,z],[-w*.472*side,.401,z])
      const x=side*(half+.028)
      const y=bus?.429:.29
      for(const sign of [-1,1]){
        const depth=sign*nose*.61,r=bus?.275:.19
        for(let a=0;a<6;a++){
          const p=(i,scale)=>[x,y+Math.sin(Math.PI*i/3)*r*scale,depth+side*Math.cos(Math.PI*i/3)*r*scale]
          quad(trim,0xaeb5b8,p(a,1),p(a,.36),p(a+1,.36),p(a+1,1))
        }
      }
      if(bus) {
        for(const s of [-1,1]){
          const u=s*3.61
          if(side===1)quad(trim,0x294352,[x,.42,u+.56],[x,.42,u-.56],[x,2.59,u-.56],[x,2.59,u+.56])
          if(side===1)quad(trim,0x89969f,[x+.013,.43,u+.055],[x+.013,.43,u-.055],[x+.013,2.77,u-.055],[x+.013,2.77,u+.055])
        }
        quad(trim,0x263943,[-.89*side,2.37,z],[.89*side,2.37,z],[.89*side,2.82,z],[-.89*side,2.82,z])
        for(let q=0;q<4;q++){
          const u=q*.24-.39
          quad(lights,0xffc25c,[u*side,2.497,z+.012*side],[(u+.125)*side,2.497,z+.012*side],[(u+.125)*side,2.72,z+.012*side],[u*side,2.72,z+.012*side])
        }
      }else {
        quad(trim,0xcbd2d5,[x,.88,1.48*side],[x,.88,-1.61*side],[x,.926,-1.61*side],[x,.926,1.48*side])
        quad(trim,0xa4b4b9,[x,.764,.24*side],[x,.764,.002*side],[x,.803,.002*side],[x,.803,.24*side])
        quad(body,white,[x,1.02,.98],[x+side*.18,1.02,.98],[x+side*.18,1.18,.98],[x,1.18,.98])
      }
    }
    const colored=instanced(body,paint,vehicles.length)
    vehicles.forEach((car,i)=>colored.setColorAt(i,car.color))
    colored.instanceColor?.setUsage(T.DynamicDrawUsage)
    return [colored,instanced(trim,chassis,vehicles.length),instanced(lights,lamps,vehicles.length)]
  })

  // Twin pools of light lying on the pavement, in a single additive pass.
  const spotMaterial=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  const beam={xyz:[],rgb:[]}
  for(const x of [-.7,.7]){
    beam.xyz.push(x-.24,.13,0,x-1.37,.13,6,x+1.37,.13,6,x-.24,.13,0,x+1.37,.13,6,x+.24,.13,0)
    for(const value of [1,0,0,1,0,1])beam.rgb.push(value,value*.84,value*.52)
  }
  const beams=instanced(beam,spotMaterial,cars.length+turns.length)
  const rear=new T.MeshBasicMaterial({color:0xff2119,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.8})
  const brake=new T.InstancedMesh(new T.PlaneGeometry(1.94,.23),rear,cars.length+turns.length)
  brake.frustumCulled=false
  brake.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(brake)
  const pools=new T.InstancedMesh(new T.PlaneGeometry(2.47,3.27).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:0xff3824,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),cars.length+turns.length)
  pools.material.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 poolUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npoolUV=uv-.5;')
    s.fragmentShader='varying vec2 poolUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=pow(1.-smoothstep(.05,.49,length(poolUV)),1.38);\n#include <opaque_fragment>')
  }
  pools.frustumCulled=false
  pools.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(pools)
  let darkness=0
  function setNight(amount) {
    darkness=amount
    rear.opacity=.53+.47*amount
    pools.visible=amount>.025
    pools.material.opacity=amount*.42
    lamps.color.setScalar(.73+1.5*amount)
    beams.visible=amount>.01
    spotMaterial.opacity=amount*.63
  }
  function update(seconds,hour=14) {
    const busy=density(hour)
    let index=0,brakingCount=0
    const totals=[0,0,0]
    for(const car of cars) {
      if(car.rank>busy)continue
      const {path,length,lane,type}=car
      const s=travel(car,seconds)
      if(s>=length||s<0)continue
      const idx=totals[type]++
      meshes[type][0].setColorAt(idx,car.color)
      {
        let i=0
        while(path[i].end<s)i++
        const seg=path[i],u=s-seg.start
        let {x,z,dx,dz}=seg
        if(u<seg.into || seg.end-s<seg.out) {
          const knot=u<seg.into?i:i+1
          const a=path[knot-1],b=path[knot],r=b.into,t=(s-b.start+r)/(2*r)
          x=b.x+r*(t*t*b.dx-(1-t)*(1-t)*a.dx)
          z=b.z+r*(t*t*b.dz-(1-t)*(1-t)*a.dz)
          dx=a.dx+t*(b.dx-a.dx)
          dz=a.dz+t*(b.dz-a.dz)
          const d=hypot(dx,dz)
          dx/=d;dz/=d
        } else {
          x+=u*dx;z+=u*dz
        }
        let offset=lane
        if(car.busBay!==null){
          const a=Math.abs(s-car.busBay)
          offset-=5.86*(1-T.MathUtils.smoothstep(a,136,230))
        }
        x-=offset*dz;z+=offset*dx
        const fade=max(.001,min(1,s/26,(length-s)/26))
        const lift=bridgeY(x,z),y=lift+.044
        const slope=lift>0?(bridgeY(x+dx,z+dz)-bridgeY(x-dx,z-dz))*.5:0
        const a=dx*fade,b=dz*fade
        matrix.set(b,-slope*a,a,x, 0,fade,slope*fade,y, -a,-slope*b,b,z, 0,0,0,1)
        for(const m of meshes[type])m.setMatrixAt(idx,matrix)
        const d=shapes[type][1]*.5
        const delta=travel(car,seconds+.09)-s
        if(delta>=0&&delta<car.speed*.074&&fade>.8) {
          matrix.set(-b,0,-a,x-a*(d+.05),0,fade,0,y+.654,-(-a),0,-b,z-b*(d+.05),0,0,0,1)
          brake.setMatrixAt(brakingCount,matrix)
          if(darkness>.025){
            matrix.set(b,0,a,x-a*(d+1.13),0,fade,slope*fade,y+.081,-a,0,b,z-b*(d+1.13),0,0,0,1)
            pools.setMatrixAt(brakingCount,matrix)
          }
          brakingCount++
        }
        if(beams.visible){
          matrix.set(b,-slope*a,a,x, 0,fade,slope*fade,y+slope*d, -a,-slope*b,b,z, 0,0,0,1)
          matrix.setPosition(x+a*d,y+slope*d,z+b*d)
          beams.setMatrixAt(index,matrix)
        }
      }
      index++
    }
    if(busy>.36)for(const {curve,phase,color} of turns) {
      const dt=wrap(seconds-phase,cycle)
      if(dt>=27)continue
      const f=dt/27,fade=min(1,dt*.57,(27-dt)*.57)
      const {x,y,z}=curve.getPointAt(f),q=curve.getTangentAt(f)
      const a=q.x*fade,b=q.z*fade
      matrix.set(b,0,a,x,0,fade,0,y,-a,0,b,z,0,0,0,1)
      const idx=totals[0]++
      meshes[0][0].setColorAt(idx,color)
      for(const m of meshes[0])m.setMatrixAt(idx,matrix)
      if(beams.visible)beams.setMatrixAt(index,matrix.setPosition(x+a*2.3,y,z+b*2.3))
      index++
    }
    brake.count=pools.count=brakingCount
    beams.count=index
    for(let i=0;i<3;i++){
      meshes[i][0].instanceColor.needsUpdate=true
      for(const m of meshes[i])m.count=totals[i]
    }
    for(const m of group.children)if(m.visible)m.instanceMatrix.needsUpdate=true
  }
  setNight(0)
  update(0)
  // Closed aerial driving route. It runs on the right-hand carriageway
  // and looks along a short chord ahead, smoothing yaw before each turn.
  const routePoints=[[83,332],[66,309],[38,274],[1,219],[-47,147],[-100,65],[-153,-19],[-173,-53],[-174,-71],[-147,-88],[-95,-108],[43,-170],[166,-222],[277,-269],[339,-297],[358,-305],[369,-306],[375,-299],[380,-282],[401,-221],[428,-134],[459,-54],[484,25],[494,52],[479,76],[452,103],[386,169],[317,238],[253,304],[193,367],[160,399],[146,406],[133,402],[116,380]]
  const roadTrip=new T.CatmullRomCurve3(routePoints.map(([x,z])=>new T.Vector3(x,0,z)),true)
  roadTrip.arcLengthDivisions=1920
  const length=roadTrip.getLength(),forward=new T.Vector3(),position=new T.Vector3()
  function drive(time) {
    const s=wrap(time*10.35,length)
    const p=roadTrip.getPointAt(s/length,position)
    roadTrip.getPointAt(wrap(s+18,length)/length,forward).sub(p).normalize()
    const angle=Math.atan2(-forward.x,-forward.z)
    const elevation=12.7+3.8*Math.pow(Math.sin(Math.PI*s/length),2)+bridgeY(p.x,p.z)
    const d=44.6,tilt=.163
    const r=d*Math.cos(tilt)
    return {x:p.x+r*forward.x,y:elevation-d*Math.sin(tilt),z:p.z+r*forward.z,d,tilt,angle}
  }

  return {group,setNight,update,drive}
}
