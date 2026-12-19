import { frame } from '../core/art.mjs'

export const alt = '上层人物和战役的轨迹很快改变。下层作物、人口和气候缓慢积累，连起若干年代，限制着上层事件的选择。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, e, line, dot, box, fade, label, plot } = frame(ctx, p)
  plot([[59,145],[137,135],[210,145],[282,131],[355,142],[428,132],[510,140],[580,135]],R,6)
  for(let i=0;i<8;i++)dot(68+i*69,141+8*Math.sin(i*2),6,R)
  for(let i=0;i<9;i++){
   const x=83+i*59,t=e(.05+i*.09,.26+i*.09)
   box(x,289-20*Math.sin(i*1.1),25,24,4,G,I,3)
   if(t>.5)fade(t,()=>dot(x+12,266-20*Math.sin(i*1.1),9,T))
  }
  line(63,332,581,332,I,3)
  label(320,73,'快变事件',I,24);label(320,364,'慢变量层',I,24)
}
