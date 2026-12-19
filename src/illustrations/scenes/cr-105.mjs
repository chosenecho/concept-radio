import { frame } from '../core/art.mjs'

export const alt = '上面同一笔预算重新分配，一方多出的正好是另一方少的。下面两队合作拿下新业务，双方所得同时增加。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, S, q, line, box, label } = frame(ctx, p)
  for(const j of [0,1]) {
    const y=115+170*j,mid=320+(j?0:80*q),w=145+(j?80*q:0)
    label(320,y-56,j?'合作增收':'固定预算')
    box(320-w,y-24,mid-320+w,56,8,T,I)
    box(mid,y-24,320+w-mid,56,8,G,I)
    for(const s of [-1,1])line(320+s*145,y+40,320+s*145,y+54,S,5)
    line(320,y-30,320,y+40,I,3)
  }
}
