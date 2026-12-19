import { frame } from '../core/art.mjs'

export const alt = '一个神经元末端释放的金色递质跨过突触间隙，触发下一个神经元的信号。信号在电信号和化学信使之间转换。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, M, b, e, line, dot, path, fade, label } = frame(ctx, p)
  path('M66 172Q129 135 192 171L267 195Q287 199 287 223Q287 246 260 250L190 272Q125 299 66 272Z',M,I,4)
  path('M574 172Q511 135 448 171L373 195Q353 199 353 223Q353 246 380 250L450 272Q515 299 574 272Z',M,I,4)
  const t=e(.08,.82)
  line(93,219,244,219,T,7)
  for(let i=0;i<4;i++){
   const x=270+25*i+90*t,y=199+i*12+27*Math.sin(p*6+i)
   fade(1-.67*e(.38+i*.08,.57+i*.08),()=>dot(x,y,8,G))
  }
  fade(b,()=>line(399,219,546,219,R,7))
  label(320,337,'电信号 → 化学递质 → 电信号',I,21)
}
