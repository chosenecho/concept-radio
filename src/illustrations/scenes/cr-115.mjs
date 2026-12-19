import { frame } from '../core/art.mjs'

export const alt = '同一次分配中，钱币逐枚从钱包转到书本，钟盘也按一样的比例划分出时间。把时间说成可以花费的资源，借用了金钱的框架。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, M, q, e, dot, box, label, coin, clock } = frame(ctx, p)
  box(67,140,170,113,18,T,I,5);box(182,173,63,42,9,M,I);dot(207,194,7,G)
  clock(478,192,Math.PI*1.5*q,1.59)
  ctx.beginPath();ctx.moveTo(478,192);ctx.arc(478,192,63,-Math.PI/2,Math.PI*1.5*q-Math.PI/2);ctx.fillStyle='#efa93999';ctx.fill()
  for(let i=0;i<3;i++){
    const t=e(i*.18,.36+i*.18)
    coin(106+41*i+160*t,150+97*t-104*Math.sin(Math.PI*t),.94)
  }
  label(152,313,'花钱');label(478,313,'花时间')
}
