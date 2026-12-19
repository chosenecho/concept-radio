import { frame } from '../core/art.mjs'

export const alt = '当年原始账本与后人写成的史书放在同一画面。账本直接接近当年记录，史书提供整理后的叙述，两者都需与其他材料核对。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, q, line, fade, label, page } = frame(ctx, p)
  page(167,195,1.45,G,3);page(475,195,1.45,T,4)
  label(167,311,'原始账本',I,26);label(475,311,'后代史书',I,26)
  fade(q,()=>{
    for(let i=0;i<3;i++)line(247+i*54,196,393+i*13,196+(i-1)*14,R,4)
    label(321,339,'交叉核对',R,23)
  })
}
