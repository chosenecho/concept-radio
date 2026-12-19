import { studio, teal, red, stone, step, each } from '../core/studio.mjs'

export const alt = '三次预期都是两枚金币。拿到两枚波形平稳，三枚出现正峰，一枚出现负峰。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, dash, curve, coin } = studio(ctx)
  each(3,i=>{
    const x=138+i*182, k=step(p,i*.22,i*.22+.26)
    each(2,j=>dot(x-22+44*j,68,18,null,stone))
    each([2,3,1][i],j=>coin(x+(j-[.5,1,0][i])*43,70+76*k))
    dash(x-78,268,x+78,268,stone,2)
    curve(t=>[x-77+154*t,268-[0,60,-60][i]*Math.exp(-90*(t-.5)**2)],i===2?red:teal,6,k)
  })
}
