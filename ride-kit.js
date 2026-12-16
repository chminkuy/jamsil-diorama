// Batched ride geometry shared by the outdoor rides (ride-park.js) and the
// indoor ones (indoor-rides.js). Parts are merged per moving group into one
// vertex-coloured mesh; `bulb` marks vertices that glow with the night clock.
export function createKit(T,night){
  const { PI }=Math;
  const V=T.Vector3;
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
    return {box,ball,tube,beam,hoop,build,add,parent};
  }
  return {material,node,builder,gem,cube};
}
