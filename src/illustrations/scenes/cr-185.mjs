import { studio, teal, gold, stone, sin, tau, step, each } from '../core/studio.mjs'

export const alt = '两种音色的基频等高且固定，后面的泛音柱配比不同。对应合成波形逐渐显出差别。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dash, label, curve } = studio(ctx)
  each(2,i=>{
    const y=108+170*i;dash(65,y,270,y,stone,2)
    const w=i?[40,27,18,8]:[40,10,24,19];each(4,j=>box(89+j*43,y-w[j],24,w[j],j?gold:teal,null,3))
    curve(t=>[311+257*t,y-32*sin(t*tau*2)-step(p)*((i?18:8)*sin(t*tau*4)+(i?5:17)*sin(t*tau*6))],i?gold:teal,5)
    label(i?'音色乙':'音色甲',174,y+54)
  })
}
