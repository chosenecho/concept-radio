import { frame } from '../core/art.mjs'

export const alt = '第一把临时密钥通过配对钥匙建立安全通道。公钥把信息锁住，私钥才能打开。之后大段消息走更快的对称加密路径。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, e, fade, label, arrow, person, page, lock } = frame(ctx, p)
  person(110,196,T,1.12,1);person(530,196,G,1.12,-1)
  lock(230,164,1,T,.84);lock(412,164,.45,G,.84)
  for(let i=0;i<3;i++){
   const t=e(.08+i*.16,.36+i*.16)
   fade(t,()=>{
    page(110+420*t,230-67*t,.35,R,1)
    arrow(142+337*t,229-62*t,186+338*t,222-61*t,i===0?T:G,3)
   })
  }
  label(230,257,'公钥',I,22);label(412,257,'私钥',I,22)
  label(320,345,'交换临时密钥 · 加密正文',I,22)
}
