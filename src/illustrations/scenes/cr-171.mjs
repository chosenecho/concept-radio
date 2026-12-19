import { studio, ink, teal, gold, sin, cos, tau, step, each } from '../core/studio.mjs'

export const alt = '左侧五人共有十条连接。右侧同样从五人起步，人数增加至二十，成对连接达到一百九十条。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { dot, line, label } = studio(ctx)
  each(2,i=>{
    const n=i?5+Math.floor(15*step(p,.02,.9)):5,x=i?463:168
    const point=j=>[x+116*cos(j*tau/n-1.57),183+116*sin(j*tau/n-1.57)]
    each(n,j=>each(j,k=>line(...point(j),...point(k),i?'#367c7490':teal,2.5)))
    each(n,j=>dot(...point(j),12,j<5?teal:gold,ink));label(n+'人 · '+n*(n-1)/2+'条',x,347)
  })
}
