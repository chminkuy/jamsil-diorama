// Only free-swimming schools scale. A single exhibit animal keeps its identity.
export const population={mode:2}
const dense=new Set(['sardine','tetra','rummynose','xray','sweetfish','cherry'])
export function capacity(kind,count){
  return Math.ceil(count*(kind==='sardine'?1.86:dense.has(kind)?1.6:count>=8?1.33:1))
}
export function visibleCount(kind,base,max,quality,mobile){
  const budget=[.38,.6,.83,1][quality]??.83
  const factor=budget*(mobile?.9:1)
  const limit=population.mode===2?max:population.mode===0?base*.58:base*(dense.has(kind)?1.32:1.08)
  const n=Math.round(limit*factor)
  return Math.min(max,Math.max(Math.min(base,base<8?2:3),n))
}
// Distribute each prefix over all parts of an elongated school, including at low quality.
export function layers(offsets,phase){
  const bands=offsets.length>=70?3:2
  for(let i=0;i<offsets.length;i++){
    const v=offsets[i],band=i%bands
    const side=band/(bands-1)*2-1
    const u=2*((i*.61803399+.37)%1)-1
    const width=Math.sqrt(1-.86*u*u)
    v[0]=.63*u+.32*side
    v[1]=.68*width*v[1]+.27*side
    v[2]=.65*width*v[2]-.31*side
    v[3]=.8+.13*v[3]+.115*side+.084*Math.sin(i*7.1)
    v[4]=phase+band*2.4+u*1.4
  }
}
