import * as T from './assets/three.module.min.js'
import {rng} from './indoor-kit.js?v=r62'

// Metre coordinates stay relative to the tank when the gallery moves to the walking route.
export const poolLight=`
float sunlight(vec3 pos,float t){
  vec2 p=pos.xz-pos.y*vec2(.31,.17);
  t*=.56;
  p+=.22*vec2(cos(p.y*3.1+t),sin(p.x*2.45-t));
  vec2 a=vec2(p.x*4.2+sin(p.y*3.17+t)+t,p.y*4.86+sin(p.x*3.-t)-t);
  vec2 line=abs(sin(a+.64*cos(a.yx+t*.57)));
  float net=min(line.x,line.y);
  float focus=1.-smoothstep(.015,.32,net);
  return focus*focus*(.54+.46*cos(dot(p,vec2(1.8,1.2))+t))
    +.33*(1.-smoothstep(.03,.47,net));
}
`
export const rippleBed=`
float bedHeight(vec2 p){
  float crest=p.y*8.+2.1*sin(p.x*1.9+p.y*.83)+.65*sin(4.1*p.x+p.y);
  return .022*sin(crest)+.006*sin(2.*crest)+.03*sin(p.x*1.2+p.y*1.4)-.019;
}`
export function relief(id){return [2,3,5,11].includes(id)}

// Reuse each decoration's original vertex animation, including the soft coral sway.
export function illuminate(root,time,level){
  const seen=new Set()
  for(const mesh of root.children){
    const mat=mesh.material
    if(!mat||seen.has(mat)||!(mat.isMeshLambertMaterial||mat.isMeshPhongMaterial))continue
    seen.add(mat)
    const base=mat.onBeforeCompile,key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-submerged'
    mat.onBeforeCompile=(s,r)=>{
      base.call(mat,s,r)
      s.uniforms.waterClock=time
      s.uniforms.waterLine={value:level}
      s.vertexShader='varying vec3 waterPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
        #ifdef USE_INSTANCING
          waterPos=(instanceMatrix*vec4(transformed,1.)).xyz;
        #else
          waterPos=transformed;
        #endif
        #include <project_vertex>`)
      s.fragmentShader='varying vec3 waterPos; uniform float waterClock,waterLine;\n'+poolLight+s.fragmentShader.replace('#include <opaque_fragment>',`
        float sub=1.-smoothstep(waterLine-.12,waterLine+.05,waterPos.y);
        float ray=sunlight(waterPos,waterClock);
        float ao=smoothstep(.02,.76,waterPos.y);
        outgoingLight*=mix(vec3(1.),vec3(.72,.86,.93)*(.66+.34*ao)+vec3(.48,.67,.72)*ray,sub);
        #include <opaque_fragment>`)
    }
  }
}

export function gravel(root,w,d,id,mobile){
  const rand=rng(615+id),river=id>=7&&id<=9
  // Pebbles: a once-subdivided, gently dented icosahedron.
  const geo=new T.IcosahedronGeometry(1,1),gp=geo.attributes.position
  for(let i=0;i<gp.count;i++){
    const x=gp.getX(i),y=gp.getY(i),z=gp.getZ(i),k=1+.12*Math.sin(5*x+3*z)*Math.sin(4*y+1.3)
    gp.setXYZ(i,x*k,y*k,z*k)
  }
  geo.computeVertexNormals()
  const count=Math.floor(w*d*(mobile?1.9:3.6))
  const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),count)
  const node=new T.Object3D(),color=new T.Color()
  for(let i=0;i<count;i++){
    const edge=i%5!==0,side=rand()>.5?1:-1
    const x=(edge?.34+rand()*.15:rand()*.48)*w*side,z=(rand()-.5)*d*.96
    if(id===3&&Math.abs(x)<3.3){node.scale.setScalar(0);node.updateMatrix();mesh.setMatrixAt(i,node.matrix);continue}
    const s=.024+rand()**3*(edge?.159:.048)
    node.position.set(x,relief(id)?-.024:0,z)
    node.scale.set(s*1.43,s*.74,s)
    node.rotation.set(.3*rand(),6*rand(),.24*rand())
    node.updateMatrix()
    mesh.setMatrixAt(i,node.matrix)
    color.set(river?0xbaa781:id===5?0xb1d3da:0x86a6a8).multiplyScalar(.24+rand()*.88)
    mesh.setColorAt(i,color)
  }
  mesh.name='물가 자갈';root.add(mesh)
}

// One instanced, soft projected footprint for each large swimmer.
export function shadows(root,id){
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2,10,6),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 xy;varying float alpha;
    ${rippleBed}
    void main(){
      xy=position.xy;
      vec3 p=(instanceMatrix*vec4(position.x,0.,position.y,1.)).xyz;
      alpha=.34/(1.+.49*p.y);
      p.xz-=vec2(.31,.17)*p.y;
      p.y=${relief(id)?'bedHeight(p.xz)+.013':'.012'};
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`varying vec2 xy;varying float alpha;
      void main(){gl_FragColor=vec4(.005,.037,.06,alpha*(1.-smoothstep(.02,1.,dot(xy,xy))));}`
  }),48)
  mesh.frustumCulled=false;mesh.count=0;mesh.name='수중 그림자'
  root.add(mesh)
  return mesh
}
