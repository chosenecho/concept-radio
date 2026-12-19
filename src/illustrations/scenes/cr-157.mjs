import { frame } from '../core/art.mjs'

export const alt = '内网墙内外的请求都要经过同一组身份、设备状态和权限检查。账号或设备异常时，这一条连接被中断，无法横向访问其他资源。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, W, M, q, line, box, fade, label, arrow, mark, person } = frame(ctx, p)
  box(74,98,492,230,22,M,I,5)
  for(let i=0;i<3;i++){
   const x=152+168*i
   box(x-48,157,96,75,12,W,I,4)
   label(x,193,['身份','设备','权限'][i],I,24)
   if(i<2)arrow(x+53,194,x+111,194,T,4)
  }
  person(102,96,T,.68);person(535,96,G,.68)
  fade(q,()=>{
   line(102,146,140,194,R,5);mark(140,194,false,19)
   line(500,194,538,146,R,5)
  })
  label(320,290,'每次请求逐项核验',I,24)
}
