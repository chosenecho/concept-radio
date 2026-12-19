import { frame } from '../core/art.mjs'

export const alt = '石梁受弯时底边开裂。换成拱形后，沿弧线的压缩把负载传向桥墩；若桥墩向外退，拱圈就失去支撑。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, R, W, b, line, path, label, arrow } = frame(ctx, p)
  const shift=82*b
  if(p<.42){
    line(86,233,554,233,I,24)
    arrow(320,72,320,196,R,6)
    path('M87 248L136 260',null,R,7)
  }else{
    path('M86 247Q320 28 554 247',null,T,24)
    for(let i=0;i<7;i++)line(117+i*67,212-Math.abs(3-i)*14,117+i*67,235-Math.abs(3-i)*14, W,2)
    arrow(320,56,320,140,T,6)
    arrow(221,123,151-shift,193,R,5);arrow(419,123,489+shift,193,R,5)
    line(95-shift,247,95-shift,308,I,17);line(545+shift,247,545+shift,308,I,17)
    if(shift>44){path('M111 238Q320 18 529 238',null,R,18);label(320,329,'支座外移，拱圈失稳',R,22)}
  }
}
