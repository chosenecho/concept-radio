import { frame } from '../core/art.mjs'

export const alt = '新信息在短暂工作记忆托盘上容易被干扰冲掉。主动回忆并间隔练习后，卡片进入稳定的长期记忆档案。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, M, S, b, e, line, box, fade, label, arrow, page } = frame(ctx, p)
  box(71,119,205,215,18,M,I,5);box(365,98,204,240,18,'#f3edda',I,5)
  for(let i=0;i<3;i++){
   const x=120+54*i,y=195+27*Math.sin(i*4)
   const t=e(.09+i*.2,.43+i*.2)
   const oldx=x+(426-x)*t,oldy=y+(145-y)*t
   fade(1-t,()=>page(x,y,.42,[T,G,R][i],1))
   fade(t,()=>page(oldx,oldy,.48,[T,G,R][i],1))
  }
  arrow(280,218,359,218,T,5)
  fade(1-b,()=>{for(let i=0;i<6;i++)line(102,139+i*29,244,139+i*29,S,2)})
  label(173,365,'短暂');label(466,365,'长期')
}
