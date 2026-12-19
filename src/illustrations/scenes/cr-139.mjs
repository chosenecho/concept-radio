import { frame } from '../core/art.mjs'

export const alt = '左侧交出一颗电子，右侧同时接收这颗电子，失去和得到成对发生。电子从一个原子移动到另一个，没有凭空产生或消失。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, R, W, M, S, q, b, dot, oval, fade, label } = frame(ctx, p)
  for(let j=0;j<2;j++){
    const x=161+318*j
    dot(x,200,67,M,T,5)
    label(x,200,j?'B':'A',I,45)
    oval(x,200,107,87,null,S,3)
  }
  const t=q
  const x=244+154*t,y=200-112*Math.sin(Math.PI*t)
  dot(x,y,12,R);label(x,y-1,'−',W,22)
  fade(b,()=>{label(161,320,'失电子 · 氧化',I,26);label(479,320,'得电子 · 还原',I,26);label(161,200,'A⁺',I,45);label(479,200,'B⁻',I,45)})
}
