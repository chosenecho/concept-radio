import { frame } from '../core/art.mjs'

export const alt = '文件抵达后重新计算摘要，收到的摘要必须与原签名核验一致。文件即使传输内容被改动，新摘要也不同，签名验证失败。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, M, q, a, b, box, fade, label, arrow, page } = frame(ctx, p)
  page(144,192,1.25,T,4);page(497,192,1.25,G,4)
  fade(a,()=>{
   box(205,84,105,53,8,M,I,4);label(258,110,'摘要',I,24)
   box(331,84,105,53,8,'#f8e2d8',R,4);label(384,110,'签名',R,24)
   arrow(274,192,356,192,T,5)
  })
  fade(b,()=>{
   box(255,291,128,48,8,q>.65?'#f8e2d8':M,q>.65?R:T,4)
   label(319,315,q>.65?'不一致':'比对摘要',q>.65?R:T,21)
  })
}
