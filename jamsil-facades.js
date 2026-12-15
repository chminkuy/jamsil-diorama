// Architectural close-up layer. Shop names, apartment lettering and rooftop
// equipment are small illustrative details rather than a tenant directory.
// All dimensions in metres. One moving instance pool covers only nearby blocks.
export function createFacades(T,scene,map) {
  const {abs,cos,sin,PI,max,min,round,hypot,floor}=Math;
  const night={value:0}, snow={value:0};
  const group=new T.Group();
  group.name='주변 건축 세부';
  scene.add(group);
  // Index by 80 m tiles. The gallery's wide view stays at zero extra draws.
  const size=80,grid=new Map(),key=(i,j)=>i*1000+j;
  const all=map.buildings.concat(map.infill||[]);
  for(let id=0;id<all.length;id++){
    const [h,t,poly]=all[id];
    if(h<3.2||poly.length<3)continue;
    let x=0,z=0,r=0,area=0,span=0;
    poly.forEach(([a,b],i)=>{
      x+=a/poly.length;z+=b/poly.length;
      const [c,d]=poly[(i+1)%poly.length];
      area+=a*d-b*c;
      span=max(span,hypot(c-a,d-b));
    });
    if(abs(area)<36||span<4.2)continue;
    for(const [a,b] of poly) r=max(r,hypot(a-x,b-z));
    const cell=key(floor(x/size),floor(z/size));
    if(!grid.has(cell))grid.set(cell,[]);
    // Prefer CCW ordering in X/Z, matching city.js's window coordinates.
    grid.get(cell).push({id,h,t,p:area<0?poly.slice().reverse():poly,x,z,r,span});
  }
  const shops=[
    ['호수 커피','#224f48','#eee2c8'],['잠실약국','#f8faf3','#1a876c'],['나루서점','#293e61','#fff4ce'],
    ['소담분식','#aa442f','#fff1db'],['봄날꽃집','#f4d3c4','#583d38'],['우리부동산','#0d7298','#ffffff'],
    ['가정식당','#5d4236','#f5d89d'],['송파안경','#f2f6f5','#2167ae'],['잠실문구','#f1c354','#23374d'],
    ['골목빵집','#854e3e','#fff2d2'],['정원미용실','#553f56','#fbeedc'],['한강세탁','#28679a','#f0f9ff'],
    ['호수사진관','#262f37','#fffaf0'],['나루국수','#f2e7d0','#423731'],['소풍김밥','#57995b','#ffffff'],
    ['오늘마켓','#21627a','#f7edc6']
  ];
  // Signs, shop interiors, condensers and balcony rails all share one atlas.
  const atlas=document.createElement('canvas');
  const W=atlas.width=1024,H=atlas.height=1024;
  const ctx=atlas.getContext('2d');
  function drawText(str,x,y,size,c,width) {
    ctx.fillStyle=c;ctx.font='bold '+size+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,x,y,width);
  }
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
  function circle(x,y,r,c){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
  }
  ctx.fillStyle='#d5e1de';ctx.fillRect(0,0,W,H);
  for(let id=0;id<64;id++){
    ctx.save();ctx.translate((id%4)*256,floor(id/4)*64);
    if(id<16){
      const [name,bg,fg]=shops[id];
      rect(0,0,256,64,bg);
      drawText(name,128,34,42,fg,222);
    } else if(id<36) {
      rect(0,0,256,64,'#e3e7e4');
      rect(6,4,7,56,['#155870','#e69042','#51a793','#744859'][id%4]);
      drawText((id-16)%9+101+'동',132,35,52,'#37566c',204);
    } else if(id<52) {
      // A miniature store behind glass. Shelves, books, pendant lamps and a
      // diagonal reflection stay sharper than hundreds of sub-pixel boxes.
      const b=id-36;
      const glass=ctx.createLinearGradient(0,0,0,64);
      glass.addColorStop(0,'#294452');glass.addColorStop(.8,'#835f45');glass.addColorStop(1,'#223137');
      rect(0,0,256,64,glass);
      for(let k=0;k<5;k++){
        const x=k*47+22;
        rect(x,0,1,8,'#283c43');circle(x,9,3,'#fff2b0');
        if((k+b)%3===0){
          for(let j=0;j<3;j++){
            rect(x-16,j*12+28,33,2,'#d5ac79');
            for(let i=0;i<8;i++)rect(x-14+i*3.7,j*12+22+(i+k)%2,2.9,5+(i+k)%2,['#e8c392','#7d9b8f','#dab2a1','#b7cfcd'][(b+j+i)%4]);
          }
        } else {
          rect(x-16,43,36,12,'#9f8166');
          rect(x-17,41,38,3,'#e6d2b7');
          if((k+b)%2===0){circle(x,30,10,'#52735c');rect(x-4,35,8,6,'#cca279');}
          else {rect(x-7,31,14,9,'#bed1cc');rect(x-6,32,12,7,'#435f6c');}
        }
      }
      rect(0,12,256,52,'rgba(53,114,146,.24)');
      ctx.fillStyle='rgba(224,249,255,.20)';ctx.beginPath();
      ctx.moveTo(30+b*6,0);ctx.lineTo(76+b*6,0);ctx.lineTo(40+b*6,64);ctx.lineTo(b*6-6,64);ctx.fill();
      for(let x=0;x<256;x+=42)rect(x,0,3,64,'#23333d');
    } else if(id===52) {
      rect(0,0,256,64,'#d5d9d4');
      for(let x=14;x<110;x+=7)rect(x,11,3,42,'#6b8188');
      ctx.save();ctx.scale(1.65,1);
      for(let j=0;j<5;j++)circle(108,32,26-j*5,j%2?'#b7c6c9':'#4c6973');
      ctx.restore();
    } else if(id===53) {
      rect(0,0,256,64,'#94adba');
      rect(0,44,256,20,'#b7c8ca');
      for(let j=0;j<20;j++)rect(3+j*13,0,1.9,64,'#e4e9e8');
      rect(0,3,256,5,'#f3f2e9');
    } else {
      rect(0,0,256,64,'#f4f6f0');
    }
    ctx.restore();
  }
  const texture=new T.CanvasTexture(atlas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=2;
  // Attribute .x is -1 for a painted solid or the sign tile index. .y is
  // emissive at night, negative for horizontal planes collecting snow.
  const material=new T.MeshLambertMaterial();
  material.customProgramCacheKey=()=> 'jamsil-facade-v2';
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{facadeAtlas:{value:texture},facadeNight:night,facadeSnow:snow});
    shader.vertexShader=`attribute vec2 detail;
      varying vec2 vDetail;
      varying vec2 vFacadeUV;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vDetail=detail;
      vFacadeUV=uv;
    `);
    shader.fragmentShader=`varying vec2 vDetail;
      varying vec2 vFacadeUV;
      uniform sampler2D facadeAtlas;
      uniform float facadeNight,facadeSnow;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(vDetail.x>-.5){
        vec2 cell=vec2(mod(floor(vDetail.x+.5),4.),floor((vDetail.x+.5)/4.));
        vec2 p=(cell+vec2(.016,.06)+vec2(vFacadeUV.x,1.-vFacadeUV.y)*vec2(.968,.88))/vec2(4.,16.);
        diffuseColor.rgb*=texture2D(facadeAtlas,vec2(p.x,1.-p.y)).rgb;
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,.99),facadeSnow*max(-vDetail.y,0.));
      totalEmissiveRadiance+=diffuseColor.rgb*facadeNight*max(vDetail.y,0.)*vec3(1.12,.94,.69);
    `);
  };
  const cap=7400;
  function makePool(geometry,capacity) {
    const m=new T.InstancedMesh(geometry,material,capacity);
    geometry.setAttribute('detail',new T.InstancedBufferAttribute(new Float32Array(capacity*2),2).setUsage(T.DynamicDrawUsage));
    m.setColorAt(0,new T.Color());
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.instanceColor.setUsage(T.DynamicDrawUsage);
    m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;
    group.add(m);
    return m;
  }
  const blocks=makePool(new T.BoxGeometry(),cap);
  const rounds=makePool(new T.CylinderGeometry(.5,.5,1,10),470);
  const bushes=makePool(new T.IcosahedronGeometry(.5,0),550);
  const pools=[blocks,rounds,bushes];
  const metal=0xb7c3c7,white=0xf2f3ed,ceramic=0xe6e6e3,dark=0x344f56,brass=0xb89060;
  const color=new T.Color(),colors=new Map(),matrix=new T.Matrix4();
  const palette=[0xa97458,0x8e775e,0x765758,0xbeb595,0x8da499];
  const trimColors=[0x466572,0x959fa4,0xb6bcb8,0x877462,0x556171];
  const target=new T.Vector3(),last=new T.Vector3(1e6,0,0),lastDir=new T.Vector3();
  let baseX=0,baseZ=0,xx=0,xz=1,nx=1,nz=0;
  let budget=0,previous=-1;
  // Local front faces +Z and local right +X. For CCW footprints the
  // outside is [edge.z,-edge.x], so reverse the edge to keep text readable.
  function frame(x,z,c,s){
    baseX=x;baseZ=z;xx=c;xz=s;nx=-s;nz=c;
  }
  function add(c,u,y,v,w,h,d,tile=-1,emission=0,pool=blocks) {
    const i=pool.count;
    if(i>=pool.instanceMatrix.count||pool===blocks&&i>=budget)return;
    matrix.set(xx*w,0,nx*d,baseX+xx*u+nx*v,0,h,0,y,xz*w,0,nz*d,baseZ+xz*u+nz*v,0,0,0,1);
    pool.setMatrixAt(i,matrix);
    if(!colors.has(c))colors.set(c,color.set(c).clone());
    pool.setColorAt(i,colors.get(c));
    pool.geometry.attributes.detail.setXY(i,tile,emission);
    pool.count++;
  }
  function shrub(u,v,y,sz){
    add(0xa46e50,u,y+.21,v,sz,.42,sz);
    add(0x61944b,u,y+.59,v,sz*1.4,sz*1.22,sz*1.18,-1,-.85,bushes);
    add(0x89af58,u+.17,y+.74,v-.18,sz*.9,sz*1.43,sz*.93,-1,-.85,bushes);
  }
  function roof(row,sides,rich) {
    const {x,z,h,id}=row;
    let longest=sides[0];
    for(const edge of sides){
      if(edge.l>longest.l)longest=edge;
      const {a,b,dx,dz,l}=edge;
      frame(a,b,dx,dz);
      add(metal,0,h+.25,-.12,l,.47,.28,-1,-.66);
      if(l<4||!rich)continue;
      add(ceramic,0,h+.94,-.15,l,.07,.07,-1,-.53);
      const count=Math.ceil(l/3);
      for(let j=0;j<=count;j++)add(metal,l*(j/count-.5),h+.69,-.15,.06,.49,.06);
    }
    const {dx,dz,l}=longest;
    if(l<7)return;
    frame(x,z,dx,dz);
    // Reserve the central stair penthouse already present on the coarse mesh.
    let depth=Infinity,width=Infinity;
    for(const e of sides) {
      const du=(x-e.a)*e.dx+(z-e.b)*e.dz;
      const dv=(x-e.a)*-e.dz+(z-e.b)*e.dx;
      if(abs(du)<e.l*.5+1) {
        if(abs(dx*e.dx+dz*e.dz)>.70)depth=min(depth,abs(dv));
        else width=min(width,abs(dv));
      }
    }
    if(!Number.isFinite(depth)||!Number.isFinite(width)||width<3||depth<2.7)return;
    const u=width-1.75, v=depth-1.63;
    if(width>6.45&&depth>4.4&&row.p.length<=10) {
      // Water tank, hoops, riser and an antenna.
      const a=(id%2===0?1:-1)*u;
      add(0x89a6af,a,h+1.23,-v,2.2,2.16,2.2,-1,0,rounds);
      for(const y of [.24,1.12,2.31])add(0xd5dfe2,a,h+y,-v,2.31,.13,2.31,-1,-.5,rounds);
      add(0x7a8a8d,a,h+2.51,-v,.64,.28,.64,-1,-.52,rounds);
      add(metal,a-1.17,h+.79,-v,.16,1.69,.16);
      add(metal,a-.9,h+1.62,-v,.68,.15,.15);
      add(dark,-a,h+2.35,-v,.09,4.7,.09);
      for(let j=0;j<3;j++)add(metal,-a,h+4.2-.42*j,-v,1.35-.17*j,.058,.12);
      if(rich){
        add(0xa16c49,-a,h+.25,v,2.64,.54,1.14);
        for(const j of [-1,0,1])shrub(-a+j*.77,v,h+.23,.64);
        for(let j=0;j<4;j++)add([0x89c85e,0x72a355][j%2],-a+(j-1.5)*.45,h+.89,v+.2,.38,.55,.5,-1,-.93,bushes);
      }
    }
    if(row.p.length<=10)for(let i=0;i<(rich&&width>9?3:1);i++) {
      const u0=u-i*1.52;
      add(0x607074,u0,h+.12,v,1.45,.18,.96);
      add(white,u0,h+.62,v,1.37,.9,.79,52);
    }
  }
  function storefront(id,l,fh,rich) {
    const doorHeight=min(2.35,fh*.69), width=min(11.2,l-.68);
    const doorX=.28*width;
    const signY=doorHeight+min(.57,(fh-doorHeight)*.55);
    const signHeight=min(.85,fh-doorHeight-.16);
    const accent=[0x244e49,0x168673,0x293e61,0xb74a30,0xb47463,0x0d7298,0x654438,0x3169ad][id%8];
    add(dark,0,doorHeight*.5,.15,width+.18,doorHeight,.29);
    add(white,0,doorHeight*.5,.31,width-.07,doorHeight-.16,.045,id+36,.94);
    add(accent,0,signY,.29,width+.3,signHeight+.12,.56);
    add(white,0,signY,.594,min(width,4.9),signHeight,.065,id,.8);
    add(0x5d6972,doorX,.095,.63,1.92,.19,.98);
    add(0x45687a,doorX,doorHeight*.5,.41,1.5,doorHeight,.12,-1,.35);
    for(const sign of [-1,1])add(metal,doorX+.72*sign,doorHeight*.5,.53,.065,doorHeight,.13);
    add(brass,doorX+.43,1.09,.65,.055,.57,.11);
    if((id&3)!==2){
      add(accent,0,doorHeight+.04,.82,width,.13,1.52);
      add(accent,0,doorHeight-.06,1.55,width,.24,.10);
      if(rich&&id%2===0) {
        const stripes=max(3,floor(width*.9));
        for(let j=0;j<stripes;j++){
          const x=width*((j+.5)/stripes-.5);
          add(0xf7e8ce,x,doorHeight+.12,.82,.36,.04,1.52);
          add(0xf7e8ce,x,doorHeight-.052,1.607,.36,.24,.025);
        }
      }
    }
    if(!rich)return;
    for(const sign of [-1,1])add(metal,sign*width*.494,doorHeight*.5,.37,.10,doorHeight,.19);
    shrub(-width*.43,1,.01,.68);
    add(0x7b5945,-width*.3,.62,1.08,.73,1.24,.17);
    add(0x183539,-width*.3,.63,1.19,.62,1,.07);
    for(let j=0;j<4;j++)add(white,-width*.30,.96-j*.14,1.24,.42-.04*j,.028,.02);
  }
  function details(row,q,camera) {
    const {h,t,id,p,x,z}=row;
    const eye=camera.position;
    const nf=max(1,round(h/(t===0?3:3.66))),fh=h/nf;
    const sides=[];
    for(let i=0;i<p.length;i++){
      const [a,b]=p[i],[c,d]=p[(i+1)%p.length],l=hypot(a-c,b-d);
      if(l<.1)continue;
      const dx=(a-c)/l,dz=(b-d)/l;
      const sx=(a+c)*.5,sz=(b+d)*.5;
      const vx=eye.x-sx,vz=eye.z-sz,across=abs(-dz*vx+dx*vz),along=max(0,abs(dx*vx+dz*vz)-l*.5);
      const dist=hypot(across,along);
      sides.push({a:sx,b:sz,l,dx,dz,i,dist,front:(-dz*vx+dx*vz)>-.5});
    }
    if(!sides.length)return;
    const roofDist=hypot(max(0,hypot(x-eye.x,z-eye.z)-row.r),h-eye.y);
    const roofView=eye.y>h-3;
    if(roofView&&roofDist<([136,212,319,456][q]))roof(row,sides,roofDist<[36,76,119,165][q]);
    sides.sort((a,b)=>a.dist-b.dist);
    for(const {a,b,l,dx,dz,i,dist,front} of sides) {
      if(!front||l<3.7||blocks.count>=budget)continue;
      const rich=dist<[35,66,98,138][q];
      const mid=dist<[68,115,164,229][q];
      const cols=max(1,round(l/(t===2?2.2:3.35))),cw=l/cols;
      const trim=trimColors[id%trimColors.length];
      const apart=(t===0||t===3)&&h>25;
      const signWall=apart&&l>=6&&l<row.span*.8;
      const retail=!apart&&l>5&&l>.47*row.span&&h>=3.4;
      frame(a,b,dx,dz);
      if(h>7.5&&l>=6) {
        add(trim,-l*.5+.21,h*.5,.14,.34,h,.28);
        add(white,0,h-.18,.17,l,.38,.37,-1,-.52);
      }
      if(signWall){
        const width=min(4.8,l*.47);
        add(white,0,h*.78,.19,width,2.48,.34,16+id%20,.13);
        add([0x377489,0x6c9199,0xbd8b75][id%3],l*.27,h*.5,.125,.61,h-.26,.24);
      }
      if(retail&&eye.y<[42,74,99,144][q])storefront((id*7+i*13)%16,l,fh,rich);
      if(!mid)continue;
      if(apart){
        add(0x376475,0,1.3,.16,2.9,2.6,.28,-1,.25);
        add(white,0,2.87,1.04,4,.39,2.12,-1,-.76);
        for(const s of [-1,1])add(metal,s*1.62,1.42,1.77,.22,2.84,.22);
      }
      if(t===2) {
        for(let j=0;j<=cols;j++)add(metal,l*.5-cw*j,h*.5,.085,.115,h,.19);
        for(let j=1;j<nf;j+=rich?1:3)add(0x6d8b9d,0,fh*j,.098,l,.153,.22);
        continue;
      }
      const low=max(1,floor((eye.y-38)/fh)),high=min(nf-1,Math.ceil((eye.y+45)/fh));
      for(let j=low;j<=high;j++){
        const y=j*fh;
        if(j%4===0&&l>7)add(0x9da7a2,0,y+.06,.14,l,.16,.26);
        for(let k=0;k<cols;k++) {
          if(apart&&(k+1)%5===0)continue;
          const x=(cols*.5-k-.5)*cw;
          if(apart&&!signWall&&(k+1)%5===1&&k+1<cols){
            const w=cw*1.95,midpoint=x-cw*.5;
            add(ceramic,midpoint,y+.10,.68,w,.21,1.39,-1,-.66);
            add(white,midpoint,y+.71,1.32,w,.97,.073,53);
            add(metal,midpoint,y+1.21,1.32,w,.072,.10);
            for(const s of [-1,1])add(metal,midpoint+s*(w*.5-.03),y+.67,.69,.07,1.04,1.32);
          }
          if(!rich&&(!apart||signWall))continue;
          if(blocks.count>=budget)return;
          const height=fh*.596;
          add(white,x,y+fh*.202,.116,cw*.677,.12,.31,-1,-.66);
          add(trim,x,y+fh*.5,.059,.055,height,.095);
          if(rich){
            add(white,x,y+fh*.798,.067,cw*.625,.08,.14);
            for(const s of [-1,1])add(white,x+s*cw*.30,y+fh*.5,.064,.085,height,.12);
            if(!apart&&(j*7+k*13+id)%9===0)add(white,x+cw*.14,y+.42,.27,.9,.53,.54,52);
          }
        }
      }
    }
  }
  function update(seconds,camera,q=1){
    const eye=camera.position;
    const range=[146,224,335,465][q];
    if(eye.y>range+155){group.visible=false;previous=-1;return;}
    camera.getWorldDirection(target);
    const shift=[6,5,4,3][q];
    if(q===previous&&eye.distanceToSquared(last)<shift*shift&&target.dot(lastDir)>.976)return;
    last.copy(eye);lastDir.copy(target);previous=q;
    const rows=[],far=range+110;
    for(let i=floor((eye.x-far)/size);i<=floor((eye.x+far)/size);i++){
      for(let j=floor((eye.z-far)/size);j<=floor((eye.z+far)/size);j++){
        const cell=grid.get(key(i,j));if(!cell)continue;
        for(const row of cell){
          const x=row.x-eye.x,z=row.z-eye.z;
          const distance=hypot(max(0,hypot(x,z)-row.r),max(0,eye.y-row.h));
          if(distance>range)continue;
          const dot=target.x*x+target.z*z+target.y*(min(row.h,max(0,eye.y))-eye.y);
          if(dot< -row.r-12)continue;
          row.score=distance-.22*dot;
          rows.push(row);
        }
      }
    }
    rows.sort((a,b)=>a.score-b.score);
    budget=[2200,4930,cap,cap][q];
    for(const m of pools)m.count=0;
    for(const row of rows){
      if(blocks.count>=budget)break;
      details(row,q,camera);
    }
    group.visible=blocks.count>0;
    for(const m of pools) {
      m.visible=m.count>0;
      if(!m.visible)continue;
      for(const attr of [m.instanceMatrix,m.instanceColor,m.geometry.attributes.detail]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,attr.itemSize*m.count);attr.needsUpdate=true;
      }
    }
  }
  group.visible=false;
  return {group,update,setNight(n){night.value=n;},setSeason(i){snow.value=i===3?1:0;}};
}
