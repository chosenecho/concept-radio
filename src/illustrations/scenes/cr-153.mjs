import { frame } from '../core/art.mjs'

export const alt = '道路和救灾依靠稳定税收与基层执行。公共服务沿道路抵达居民。若过度抽取资源，居民留下的储备会变少，社会也难以承受。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, M, S, z, line, dot, box, label } = frame(ctx, p)
  const reserve=1-.34*z
  for(let i=0;i<6;i++){
   const x=91+i*91
   box(x-29,138,58,147,12,M,I,4)
   box(x-15,164+121*(1-reserve),30,105*reserve,8,G)
   dot(x,319,11,T);line(x,307,x,278,I,4)
  }
  line(70,305,570,305,S,4)
  label(320,80,'税基 → 公共服务',I,27)
  label(320,350,'治理也需要守住承受底线',R,22)
}
