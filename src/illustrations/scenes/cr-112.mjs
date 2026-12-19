import { frame } from '../core/art.mjs'

export const alt = '初学者的自评远高于实测。随着学习，实测逐步提高，自评先回落，再与实测渐渐接近。这是可能出现的偏差示例。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, M, S, q, z, a, box, label, arrow } = frame(ctx, p)
  const real=76+259*q,guess=363-145*a+126*z
  for(const [y,s,w,c] of [[144,'自评',guess,G],[251,'实测',real,T]]) {
    label(106,y,s)
    box(173,y-26,393,52,10,M)
    box(173,y-26,w,52,10,c,I)
  }
  label(320,337,'练习增多');arrow(196,313,447,313,S,4)
}
