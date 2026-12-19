import { frame } from '../core/art.mjs'

export const alt = '发出的邮件渐渐淡出视野。写到一半的草稿停在原地，一圈圈提示反复出现，提醒人回去收尾。'
export const beats = []

export function draw(ctx, p) {
  const { I, G, R, W, a, dot, path, box, fade, label, mark, page } = frame(ctx, p)
  fade(1-.7*a,()=>{
    box(75,144-60*a,175,114,11,W,I,5)
    path('M76 '+(146-60*a)+'l86 68l86 -68',null,I,5)
    mark(235,241-60*a)
  })
  page(436,178,1.36,G,2)
  for(let i=0;i<2;i++){
    const t=(p*2.7+i*.5)%1
    fade(1-t,()=>dot(501,253,26+55*t,null,R,5))
  }
  dot(501,253,25,R);label(501,255,'!',W,34)
  label(164,325,'已发送');label(436,325,'未完成')
}
