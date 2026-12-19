import { frame } from '../core/art.mjs'

export const alt = '同事迟到时，先看到的是人和时钟。视野展开后才看见排着长队的汽车，判断迟到原因需要考虑当时的处境。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, S, q, z, b, line, dot, box, fade, label, person, clock, car } = frame(ctx, p)
  clock(480,112,3.8*q,.97)
  person(330,120,T,1.5)
  fade(1-b,()=>label(171,116,'不守时？',R))
  fade(q,()=>{
    line(54,326,586,326,S,6)
    for(let i=0;i<4;i++) car(108+i*128+21*z,290,[G,T,R,I][i],.79)
    box(552,209,35,77,8,I);dot(570,229,11,R,null);dot(570,264,11,S,null)
  })
}
