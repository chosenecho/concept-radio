import { frame } from '../core/art.mjs'

export const alt = '账号只拿工作所需的最小权限，外围访问、身份核验和数据隔离构成多道门。外围被突破后，内侧仍保留额外的检查。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, q, oval, fade, label, arrow, mark, page, lock } = frame(ctx, p)
  for(let i=0;i<3;i++){
   oval(320,202,98+i*71,60+i*43,null,[R,G,T][i],i===2?4:6)
  }
  for(let i=0;i<3;i++){
   const x=166+i*154
   lock(x,202,i===2?1:.35,[R,G,T][i],.72)
  }
  page(320,198,.52,T,1)
  fade(q,()=>{
   arrow(75,202,176,202,R,5)
   mark(201,202,false,19)
  })
  label(320,354,'入口 · 身份 · 最小权限',I,22)
}
