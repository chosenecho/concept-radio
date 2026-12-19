import { frame } from '../core/art.mjs'

export const alt = '讲述者声称分得一样多，话框里的两边始终各有两枚钱币。现实中却把一枚从右边移到了左边，暴露了叙述矛盾。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, R, W, M, S, q, b, line, path, box, fade, label, person, coin } = frame(ctx, p)
  person(112,138,T,1.28,1)
  box(209,53,350,112,28,W,I,5)
  path('M215 104L179 138L222 134',W,I,5)
  for(let i=0;i<4;i++) coin(266+i*56+(i>1?68:0),109,.99)
  line(385,74,385,146,S,4)
  for(const x of [198,462])box(x-100,295,200,25,11,M,I,4)
  for(let i=0;i<4;i++)coin([137,197,432-175*q,493][i],267-(i===2?81*Math.sin(Math.PI*q):0),1.2)
  fade(b,()=>label(330,354,'实际分配',R))
}
