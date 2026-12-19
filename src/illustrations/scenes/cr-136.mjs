import { frame } from '../core/art.mjs'

export const alt = '普通工单沿下方自动通道流转，大额退款的金色工单在分岔处被拦下，送给人判断。两种路径清楚分开。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, M, S, e, line, box, mark, person, page } = frame(ctx, p)
  const t=e(.08,.85)
  line(68,229,338,229,S,8);line(338,229,556,307,S,8);line(338,229,526,117,S,8)
  for(let i=0;i<3;i++){
    const v=Math.max(0,Math.min(1,t*1.7-i*.24))
    page(80+250*Math.min(1,v*1.5)+219*Math.max(0,(v-.667)*3),229+78*Math.max(0,(v-.667)*3),.43,T,1)
  }
  const v=e(.2,.77)
  page(81+257*Math.min(1,v*1.8)+172*Math.max(0,(v-.556)*2.25),229-112*Math.max(0,(v-.556)*2.25),.56,G,1)
  person(540,94,G,1.04,-1)
  box(487,280,93,61,13,M,I);mark(535,310,true,20)
}
