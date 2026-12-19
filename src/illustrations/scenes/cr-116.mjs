import { frame } from '../core/art.mjs'

export const alt = '旧作里的一颗金色星星被新作引用并改写。原作的图案保留，新作里的同一图案多了一层新的背景。'
export const beats = []

export function draw(ctx, p) {
  const { T, R, M, q, b, oval, fade, label, page, star } = frame(ctx, p)
  page(154,196,1.75,T,1);page(482,196,1.75,R,1)
  star(145,251,1.13)
  fade(b,()=>oval(482,246,70,25,M,T,5))
  star(145+337*q,251-5*q-117*Math.sin(Math.PI*q),1.13)
  label(154,351,'旧作');label(482,351,'新作')
}
