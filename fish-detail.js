// The last component denotes flank (1), fin (2), iris (3) or jaw (4).
// Geometry carries local coordinates so the markings bend with the swimmer.
export function breathing(kind,base,hasCover){
  if(kind==='beluga')return `
    float neck=smoothstep(.71,1.72,p.x);
    p.z+=neck*.128*sin(.82*t+id);
    p.y+=neck*.036*sin(1.25*t)+.025*sin(1.63*t)*smoothstep(.37,.63,p.y)*neck;
  `
  if(base==='shark')return `
    float breath=.5+.5*sin(3.12*t+id);
    p.y-=.021*breath*smoothstep(1.39,1.72,p.x)*(1.-smoothstep(-.11,-.06,p.y));
    p.z*=1.+.029*breath*smoothstep(.8,.97,p.x)*(1.-smoothstep(1.22,1.33,p.x));
  `
  if(!hasCover)return ''
  return `
    float breath=.5+.5*sin(t*(4.3+.48*sin(id))+id+instanceMatrix[3].x*.14);
    if(detail.w==1.){
      p.z*=1.+.083*breath*detail.z;
      p.y-=.014*(1.-breath)*smoothstep(.36,.49,p.x)*(1.-smoothstep(-.012,.005,p.y));
    }
    if(detail.w==4.)p.y-=.011*(1.-breath)*detail.z;
    if(detail.w==2.&&bone==1.){
      p.z+=.023*sign(position.z)*detail.y*sin(t*6.1+id);
      p.y=mix(position.y,p.y,detail.y);
    }
  `
}

export function finishSkin(kind,base,scaleCount){
  const shader=[]
  if(scaleCount)shader.push(`
    if(detail.w==1.){
      vec2 st=objectCoord.xy*vec2(${scaleCount.toFixed(1)},${(scaleCount*1.24).toFixed(1)});
      float fade=(1.-smoothstep(.23,.78,length(fwidth(st))))*(1.-smoothstep(.16,.31,objectCoord.x));
      st.x+=.5*mod(floor(st.y),2.);
      vec2 q=fract(st)-.5;
      float ridge=fract(q.x-.86*q.y*q.y+.35+.035*sin(floor(st.y)*9.+floor(st.x)*4.));
      float glint=exp(-220.*pow(abs(ridge-.86),2.));
      float etched=1.-smoothstep(.0,.13,ridge);
      float shift=sin(st.y*.51+st.x*.24+normal.x*4.);
      outgoingLight*=1.+fade*(.19*glint-.26*etched+.12*q.y+.06*shift);
      outgoingLight+=fade*glint*vec3(.042,.069,.08)*(.55+.45*shift);
    }
  `)
  if(base==='shark'||kind==='beluga')shader.push(`
    float grain=fract(sin(dot(floor(objectCoord.xy*295.),vec2(12.13,47.34)))*1458.3);
    outgoingLight*=.949+.069*grain;
  `)
  if(kind==='beluga')shader.push(`
    float fold=objectCoord.x-.95+objectCoord.y*.18+.13*sin(3.*objectCoord.y);
    float creases=sin(64.*fold)*exp(-33.*fold*fold);
    outgoingLight*=.77+.052*creases;
    outgoingLight+=vec3(.021,.042,.051)*contour;
  `)
  if(kind==='shark')shader.push(`
    if(region>8.8){
      float stripes=sin(objectCoord.y*71.+sin(objectCoord.x*15.));
      outgoingLight*=.93+.024*stripes+.052*sin(objectCoord.x*4.);
    }
  `)
  if(kind==='seahorse')shader.push(`
    if(region>8.8){
      vec2 st=objectCoord.xy*vec2(71.,62.);
      float freckle=length(fract(st)-.5+.18*sin(5.*floor(st.yx)));
      outgoingLight*=1.-.56*(1.-smoothstep(.04,.21,freckle));
    }
  `)
  if(kind==='glasscat')shader.push(`
    if(detail.w==1.)diffuseColor.a=.18+.36*contour+.46*smoothstep(.19,.37,objectCoord.x);
    else diffuseColor.a=detail.w==2.?.25:.92;
  `)
  shader.push(`
    if(detail.w==1.){
      float lid=detail.z;
      float curve=cos(detail.y*6.283185);
      float crease=objectCoord.x-.22-.074*curve*curve+.022*curve;
      float arc=exp(-135.*abs(crease))*smoothstep(.02,.31,lid);
      outgoingLight*=1.-.55*arc;
      outgoingLight*=1.-.46*pow(lid,5.)+.18*lid;
      outgoingLight+=vec3(.01,.028,.036)*lid;
    }else if(detail.w==2.){
      float f=detail.x*15.+.14*detail.y*detail.y;
      float aa=1.-smoothstep(.13,.74,fwidth(f));
      float vein=1.-smoothstep(.018,.139,abs(fract(f)-.5));
      outgoingLight*=.89+.13*detail.y+aa*(.48*vein-.07);
      outgoingLight+=vec3(.026,.047,.052)*(1.-vein)*detail.y;
      float fringe=smoothstep(.92,.991,detail.y);
      outgoingLight*=1.-.32*fringe;
      if(detail.z>.5 && detail.y>.14){
        diffuseColor.a*=1.-(.14+.19*detail.y)*(1.-vein);
      }
    }else if(detail.w==3.){
      vec2 q=detail.xy;
      float radius=length(q),theta=atan(q.y,q.x+.00001);
      float fibres=sin(39.*theta+3.*sin(theta*13.)+radius*4.);
      outgoingLight*=.77+.19*fibres+.16*sin(theta*37.)+.13*q.y;
      outgoingLight=mix(vec3(.002,.004,.009),outgoingLight,smoothstep(.57,.65,radius));
      outgoingLight+=vec3(.11,.17,.22)*smoothstep(.16,.87,q.y);
      outgoingLight+=vec3(1.,1.,1.)*(1.-smoothstep(.045,.164,length(q-vec2(.24,.38))));
      outgoingLight+=vec3(.4,.62,.75)*(1.-smoothstep(.02,.076,length(q+vec2(.31,.21))));
    }
  `)
  return shader.join('\n')
}
