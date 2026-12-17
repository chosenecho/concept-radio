import { frame } from './_art.mjs'

export const alt = '挤满页面的文字让每行都在争抢视线。增加留白后，突出大的标题和孤立的出口箭头，小信息退到后方。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, W, S, b, box, fade, label, arrow } = frame(ctx, p)
  if(p<.47){
    for(let r=0;r<4;r++)for(let c=0;c<4;c++)box(75+c*124,83+r*66,106,42,5,[T,G,R,I][(r+c)%4])
  }else{
    box(81,100,478,196,22,W,I,4)
    label(320,151,'出口',I,66)
    arrow(320,187,320,251,T,10)
    fade(1-b,()=>{for(let r=0;r<3;r++)for(let c=0;c<5;c++)box(92+c*92,105+r*57,72,34,5,S)})
  }
}
