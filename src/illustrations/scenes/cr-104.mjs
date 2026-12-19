import { frame } from '../core/art.mjs'

export const alt = '两位卖家承诺同等质保，故障多的旧车不断产生维修支出，另一辆车的赔付很少。同一承诺对不同车况代价不同。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, a, e, path, fade, label, page, coin, car } = frame(ctx, p)
  for(let j=0;j<2;j++) {
    const y=114+j*170
    car(147,y,j?G:T,1.2)
    page(318,y,.68)
    label(318,y+19,'保',I,26)
    for(let i=0;i<4;i++) {
      const t=e(.1+i*.16,.31+i*.16)
      if(j||!i) fade(t,()=>coin(405+i*47,y+24*(1-t)))
    }
    if(j) fade(a,()=>path('M112 88L132 75L126 56L141 38',null,R,7))
  }
  label(480,197,'质保支出')
}
