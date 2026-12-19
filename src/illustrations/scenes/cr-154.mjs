import { frame } from '../core/art.mjs'

export const alt = '两个时代的城市看起来相似，但其中一个多出不同的交通工具与人口结构。历史类比能提示风险，不能让旧故事直接等同于新结果。'
export const beats = []

export function draw(ctx, p) {
  const { I, G, R, M, q, line, dot, box, fade, label, car } = frame(ctx, p)
  for(let j=0;j<2;j++){
   const x=j?429:177
   line(x-95,305,x+95,305,I,5)
   for(let i=0;i<3;i++)box(x-78+i*62,222-(i===1?54:0),49,83,5,j?M:'#e7deca',I,3)
   if(j){car(x,315,G,.47);for(let i=0;i<3;i++)dot(x-51+i*48,190,5,R,null)}
   else {box(x+5,284,80,18,3,G,I)}
  }
  fade(q,()=>line(320,101,320,330,R,4))
  label(177,351,'过去',I);label(429,351,'今天',I)
}
