import * as T from './assets/three.module.min.js'
import {fallenGLSL} from './weather.js?v=r94'

// Shared metre coordinates for planks, staggered paving stones and fallen petals.
// Anti-alias narrow joints as the camera pulls away from the deck.
function deckMaterial(season,night,spacing){
  const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.89})
  mat.onBeforeCompile=s=>{
    s.uniforms.month=season;s.uniforms.dusk=night;s.uniforms.lampGap={value:spacing}
    s.vertexShader='varying vec2 pathUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npathUV=uv;')
    s.fragmentShader='varying vec2 pathUV;uniform float month,dusk,lampGap;\n'+fallenGLSL+'\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=pathUV;
      float side=abs(p.x);
      float footprint=max(fwidth(p.x),fwidth(p.y));
      float fade=1.-smoothstep(.045,.21,footprint);
      bool board=mod(p.y-96.,250.)<112.;
      vec3 ground=board?vec3(.43,.217,.111):vec3(.57,.403,.276);
      if(fade>0.){
        vec2 tile=board?vec2(2.65,.189):vec2(.50,.255);
        vec2 unit=p/tile;
        unit.x+=board?0.:mod(floor(unit.y),2.)*.5;
        vec2 id=floor(unit);
        vec2 edges=(.5-abs(fract(unit)-.5))*tile;
        float r=seed2(id);
        float joint=1.-smoothstep(.001,.004+footprint*.48,min(edges.x,edges.y));
        float grain=seed2(floor(p*57.));
        float light=.85+.28*r+.12*(grain-.5);
        if(board){
          float fibres=p.y*310.+22.*r+1.78*sin(p.x*1.61+r*90.)+.39*cos(p.x*6.73+15.*r);
          light+=.038*sin(fibres)+.03*sin(fibres*1.69)+.084*(seed2(floor(p*vec2(2.,89.)))-.5);
          float stud=1.-smoothstep(.011,.015+footprint*.32,distance(edges,vec2(.066,.056)));
          light*=1.-.57*stud;
        }else{
          light+=.08*seed2(floor(p*9.));
        }
        ground*=mix(1.,light*(1.-joint*.55*min(1.,.012/(.0001+footprint))),fade);
      }
      if(side>2.49)ground=vec3(.68,.602,.49);
      if(month>2.5){
        float snow=smoothstep(1.55,2.36,side+.18*sin(p.y*3.)+.21*seed2(floor(p*9.)));
        ground=mix(ground,vec3(.90,.939,.99),.45+.54*snow);
      }
      ground*=1.-smoothstep(2.,2.6,side)*.13;
      diffuseColor.rgb=fallen(ground,p,month,.19+.74*smoothstep(.94,2.55,side));
      float lampDelta=mod(p.y+lampGap*3.,lampGap*7.)-lampGap*3.5;
      vec2 offset=vec2(2.444-p.x,lampDelta);
      totalEmissiveRadiance+=ground*vec3(.53,.347,.119)*dusk*exp(-dot(offset,offset)*.051);
    `)
  }
  return mat
}
function trailSign(east){
  const sheet=document.createElement('canvas');sheet.width=800;sheet.height=320
  const ctx=sheet.getContext('2d')
  ctx.fillStyle='#165759';ctx.fillRect(0,0,800,320)
  ctx.lineWidth=5;ctx.strokeStyle='#c5d9bc';ctx.strokeRect(15,15,770,290)
  ctx.fillStyle='#f2cf89';ctx.font='bold 67px sans-serif';ctx.fillText('송파나루길',58,107)
  ctx.fillStyle='white';ctx.font='bold 105px sans-serif';ctx.fillText('석촌호수 '+(east?'동호':'서호'),51,248)
  ctx.fillText('↑',663,208)
  const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace
  return new T.MeshLambertMaterial({map:texture})
}
export function promenade(scene,loop){
  const map=new T.Group(),season={value:0},night={value:0}
  const trim=[],bulbs=[],snow=[],wood='#926040',metal='#324653',alloy='#85918f'
  const pos=[],uv=[],index=[],count=780,length=loop.getLength()
  const signs=[trailSign(false),trailSign(true)],face=new T.PlaneGeometry(1.44,.576)
  const dummy=new T.Object3D(),color=new T.Color()
  function batch(items,mat,shadows=false){
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,items.length)
    items.forEach(([x,y,z,w,h,d,a,k,lean],i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(lean||0,-a,0,'YXZ');dummy.updateMatrix()
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(k))
    })
    mesh.castShadow=shadows;mesh.receiveShadow=true;map.add(mesh)
    return mesh
  }
  const extras=[],base=new T.MeshLambertMaterial()
  let detail=[]
  const point=u=>loop.getPointAt(u),tangent=u=>loop.getTangentAt(u)
  for(let i=0;i<=count;i++){
    const p=point(i/count),normal=tangent(i/count)
    for(const side of [-2.68,2.68]){
      pos.push(p.x-normal.z*side,.155,p.z+normal.x*side);uv.push(side,i*length/count)
    }
    if(i===count)break
    if(i%39===0&&detail.length){extras.push(batch(detail,base));detail=[]}
    const mid=(i+.5)/count,q=tangent(mid),{x,z}=point(mid)
    const angle=Math.atan2(q.z,q.x),c=q.x,s=q.z
    const underpass=Math.abs((x-41)*.81-(z-298)*.585)<26&&Math.abs(z-298)<45
    let k=i*2
    index.push(k,k+1,k+2,k+2,k+1,k+3)
    const add=(lat,y,w,dy,d,col,list=trim,dx=0,lean=0)=>list.push([x-s*lat+c*dx,y,z+c*lat+s*dx,w,dy,d,angle,col,lean])
    // Connect offset endpoints directly so the rail follows the water on bends.
    function link(lat,h,dy,d,col,list=trim){
      const b=point((i+1)/count),n=tangent((i+1)/count)
      const x0=p.x-normal.z*lat,z0=p.z+normal.x*lat,x1=b.x-n.z*lat,z1=b.z+n.x*lat
      list.push([(x0+x1)*.5,h,(z0+z1)*.5,Math.hypot(x1-x0,z1-z0)+.024,dy,d,Math.atan2(z1-z0,x1-x0),col])
    }
    for(const edge of [-2.612,2.612])link(edge,.089,.202,.17,'#c3b6a5')
    for(const dx of [-.25,.25]){
      add(-2.45,.713,.098,1.116,.098,metal,trim,dx*length/count)
      add(-2.45,.204,.177,.098,.177,metal,detail,dx*length/count)
    }
    link(-2.45,1.263,.099,.145,wood)
    link(-2.45,1.062,.056,.057,metal)
    for(const y of [.396,.608,.819])link(-2.45,y,.024,.024,alloy,detail)
    link(-2.45,1.329,.039,.137,'#fafcff',snow)
    if(underpass){
      link(0,-.12,.54,5.34,'#958a7c')
      if(i%3===0)add(1.66,4.55,.78,.074,.29,'#ffe3a9',bulbs)
      continue
    }
    if(i%13===4){
      for(const side of [-.82,.82]){
        add(2.16,.354,.072,.392,.458,metal,trim,side)
        add(2.16,.51,.089,.059,.652,metal,detail,side)
        add(2.41,.851,.068,.726,.058,metal,trim,side,.13)
        add(1.956,.672,.052,.282,.054,metal,detail,side)
        add(2.162,.811,.063,.044,.461,metal,detail,side)
      }
      for(let j=0;j<5;j++)add(1.913+j*.116,.581,2.13,.068,.106,j%2?'#ac7043':'#b87c50')
      for(let j=0;j<3;j++)add(2.342+.019*j,.825+j*.142,2.13,.126,.052,j%2?'#a8663d':wood,trim,0,.13)
      add(2.386,1.188,2.13,.043,.08,'#fdfdff',snow)
      for(const dx of [-.97,.97])add(2.136,.632,.2,.036,.556,'#fffaff',snow,dx)
    }else if(i%7===0){
      add(2.444,2.02,.125,3.73,.125,metal)
      add(2.444,.464,.244,.62,.244,metal)
      for(const y of [.77,3.63])add(2.444,y,.18,.051,.18,'#ae8c54',detail)
      add(2.444,4.098,.394,.543,.394,'#fff5cf',bulbs)
      for(const u of [-1,1])for(const v of [-1,1])add(2.444+v*.199,4.098,.033,.553,.033,metal,detail,u*.199)
      for(const y of [3.802,4.391])add(2.444,y,.499,.065,.499,metal)
      for(let j=0;j<4;j++)add(2.444,4.46+.063*j,.64-.14*j,.067,.64-.14*j,metal,detail)
      add(2.444,4.687,.28,.049,.28,'#f5faff',snow)
    }else if(i%39===1){
      add(2.28,1.4,.107,2.5,.107,metal)
      add(2.28,2.54,.12,.64,1.504,metal)
      const sign=new T.Mesh(face,signs[+(x>25)])
      sign.position.set(x-s*2.28-c*.063,2.54,z+c*2.28-s*.063)
      sign.rotation.y=Math.atan2(-c,-s)
      map.add(sign)
    }
  }
  if(detail.length)extras.push(batch(detail,base))
  for(const item of extras){item.computeBoundingSphere();item.visible=false}
  const lane=new T.BufferGeometry()
  lane.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  lane.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  lane.setIndex(index);lane.computeVertexNormals()
  const path=new T.Mesh(lane,deckMaterial(season,night,length/count));path.receiveShadow=true;map.add(path)
  const lamp=new T.MeshLambertMaterial({emissive:'#ffb85c',emissiveIntensity:0})
  batch(trim,base,true);batch(bulbs,lamp)
  const caps=batch(snow,base);caps.visible=false
  const dots=new T.BufferGeometry().setFromPoints(bulbs.map(([x,y,z])=>new T.Vector3(x,y,z)))
  const glow=new T.PointsMaterial({color:'#ffcc74',size:6,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})
  glow.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_vertex>','gl_PointSize=min(gl_PointSize,112.);\n#include <logdepthbuf_vertex>')
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a *= pow(1.-clamp(distance(gl_PointCoord, vec2(.5))*2.,0.,1.),2.);\n#include <opaque_fragment>')
  }
  map.add(new T.Points(dots,glow));scene.add(map)
  return {
    setNight(f){night.value=f;lamp.emissiveIntensity=1.6*f;glow.opacity=f*.77},
    setSeason(i){season.value=i;caps.visible=i===3},
    update(camera,quality){
      const radius=[65,116,185,285][quality]
      for(const m of extras)m.visible=m.boundingSphere.distanceToPoint(camera.position)<radius
    }
  }
}
