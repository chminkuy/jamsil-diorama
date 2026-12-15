// Water splash for animals crossing the surface: flung droplets, a crown of
// foam, expanding ripple rings and a trail of bubbles below the surface.
// Everything lives in the tank's local frame; level is the water surface height.
export function createSplash(T,root,level){
  const N=900,RINGS=5
  const pos=new Float32Array(N*3),col=new Float32Array(N*3)
  const vel=new Float32Array(N*3),life=new Float32Array(N),age=new Float32Array(N),kind=new Uint8Array(N)
  life.fill(0)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('color',new T.BufferAttribute(col,3))
  const cv=document.createElement('canvas');cv.width=cv.height=32
  const cx=cv.getContext('2d'),gr=cx.createRadialGradient(16,16,0,16,16,16)
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)')
  cx.fillStyle=gr;cx.fillRect(0,0,32,32)
  const points=new T.Points(geo,new T.PointsMaterial({
    size:.095,map:new T.CanvasTexture(cv),vertexColors:true,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,sizeAttenuation:true}))
  points.frustumCulled=false;points.renderOrder=4
  root.add(points)
  const rings=[]
  for(let k=0;k<RINGS;k++){
    const m=new T.Mesh(new T.RingGeometry(.9,1,40),new T.MeshBasicMaterial({color:0xe8fbff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
    m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=4
    m.userData={age:9,life:1,size:.3};root.add(m);rings.push(m)
  }
  let next=0,ring=0,last=null,wakeDebt=0
  function spawn(x,y,z,vx,vy,vz,l,k){
    const i=next;next=(next+1)%N
    pos.set([x,y,z],i*3);vel.set([vx,vy,vz],i*3);life[i]=l;age[i]=0;kind[i]=k
  }
  // power 0..1: how hard the animal hits the water. dirX/dirZ: its horizontal heading.
  function burst(x,z,power=.6,dirX=0,dirZ=0,up=false){
    const n=Math.round(16+34*power)
    for(let k=0;k<n;k++){
      const a=Math.random()*6.2832,r=.02+.09*Math.random()*(.5+power)
      const out=.25+.9*Math.random()*(.4+power)
      // A crown: most droplets leave sideways and up, the rest follow the animal.
      spawn(x+Math.cos(a)*r,level+.01,z+Math.sin(a)*r,
        Math.cos(a)*out+dirX*.35,(up?1.25:1.8)*(.5+Math.random())*(.35+power),Math.sin(a)*out+dirZ*.35,
        .55+.45*Math.random(),0)
    }
    // A fine spray that hangs a little longer.
    for(let k=0;k<Math.round(8+14*power);k++){
      const a=Math.random()*6.2832
      spawn(x,level+.02,z,Math.cos(a)*.15*Math.random(),.9+1.4*Math.random()*power,Math.sin(a)*.15*Math.random(),.8+.5*Math.random(),1)
    }
    // Bubbles dragged under the surface, rising slowly.
    for(let k=0;k<Math.round(10+16*power);k++){
      const a=Math.random()*6.2832,r=.2*Math.random()
      spawn(x+Math.cos(a)*r,level-.04-.35*Math.random(),z+Math.sin(a)*r,(Math.random()-.5)*.05,.22+.3*Math.random(),(Math.random()-.5)*.05,.9+1.1*Math.random(),2)
    }
    for(const s of up?[.55,.9]:[.5,.85,1.2]){
      const m=rings[ring];ring=(ring+1)%RINGS
      m.position.set(x,level+.004,z);m.userData={age:-(s-.5)*.28,life:1.3+s*.5,size:.35+.7*power*s};m.visible=true
    }
  }
  // Bubbles and foam shed by an animal that swims fast under the surface.
  // amount: particles to emit this frame; dir: its heading, so the wake trails behind.
  function wake(x,y,z,amount,dirX=0,dirY=0,dirZ=0){
    wakeDebt+=amount
    const n=Math.floor(wakeDebt);wakeDebt-=n
    for(let k=0;k<n;k++){
      const a=Math.random()*6.2832,r=.12*Math.random()
      spawn(x+Math.cos(a)*r,Math.min(level-.05,y+(Math.random()-.5)*.1),z+Math.sin(a)*r,
        -dirX*.12+(Math.random()-.5)*.25,-dirY*.05+.25+.35*Math.random(),-dirZ*.12+(Math.random()-.5)*.25,
        .7+.9*Math.random(),3)
    }
  }
  function update(time){
    const dt=last===null?0:Math.min(.05,Math.max(0,time-last));last=time
    if(dt>0)for(let i=0;i<N;i++){
      if(age[i]>=life[i]){col[i*3]=col[i*3+1]=col[i*3+2]=0;continue}
      age[i]+=dt
      const k=kind[i],u=1-age[i]/life[i]
      if(k>=2){vel[i*3+1]+=.2*dt;vel[i*3]*=.99;vel[i*3+2]*=.99}
      else vel[i*3+1]-=5.2*dt
      pos[i*3]+=vel[i*3]*dt;pos[i*3+1]+=vel[i*3+1]*dt;pos[i*3+2]+=vel[i*3+2]*dt
      // Droplets that fall back into the water die in a tiny flash.
      if(k<2&&pos[i*3+1]<level&&vel[i*3+1]<0)age[i]=life[i]
      if(k>=2&&pos[i*3+1]>level)age[i]=life[i]
      const b=k===3?.95*Math.min(1,u*2):k===2?.5*u:.95*Math.min(1,u*1.6)
      col[i*3]=b*.9;col[i*3+1]=b;col[i*3+2]=b
    }
    for(const m of rings){
      if(!m.visible)continue
      const d=m.userData;d.age+=dt
      if(d.age<0){m.material.opacity=0;continue}
      const u=d.age/d.life
      if(u>=1){m.visible=false;continue}
      const s=d.size*(.15+1.4*Math.sqrt(u))
      m.scale.set(s,s,1);m.material.opacity=.42*(1-u)*(1-u)
    }
    geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true
  }
  return {burst,wake,update}
}
