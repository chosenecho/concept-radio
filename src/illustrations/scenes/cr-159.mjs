import { frame } from '../core/art.mjs'

export const alt = '每次统计发布都混入少量随机扰动，单个人是否入组很难从结果反推。重复查询太多次，随机保护额度耗尽后差异会重新显露。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, W, b, e, line, dot, box, fade, label } = frame(ctx, p)
  for(let i=0;i<16;i++){
   const x=88+(i%8)*67,y=132+Math.floor(i/8)*73
   dot(x,y,15,i%2?T:G)
  }
  for(let i=0;i<8;i++){
   const t=e(.05+i*.08,.28+i*.08),x=88+(i%4)*70,y=239+Math.floor(i/4)*57
   fade(1-.46*t,()=>{dot(x,y,11,R);dot(x+18*Math.sin(i*3),y+18,8,W)})
  }
  fade(b,()=>{
   box(468,89,100,228,12,'#f8e2d8',R,4)
   for(let i=0;i<5;i++)line(491,119+i*39,540,119+i*39,R,4)
   label(518,340,'额度',R,22)
  })
  label(270,356,'整体仍近似 · 个体难反推',I,22)
}
