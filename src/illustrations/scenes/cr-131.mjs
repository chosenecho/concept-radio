import { frame } from '../core/art.mjs'

export const alt = '同一叠混杂资料被分成三个独立岗位，每个岗位只拿相关材料，再把各自结果汇成一份报告。连线保持单向，避免角色互相覆盖。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, M, a, b, box, fade, label, arrow, page } = frame(ctx, p)
  const ys=[99,201,303]
  ys.forEach((y,i)=>{
    box(241,y-35,156,70,16,M,I,4)
    label(319,y,['查资料','起草','核验'][i],I,25)
    page(94+113*a,y,.5,[T,G,R][i],2)
    fade(b,()=>arrow(406,y,493,200,[T,G,R][i],5))
  })
  fade(b,()=>page(542,200,1.03,T,3))
}
