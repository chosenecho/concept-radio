import { studio, ink, white, step, each } from '../core/studio.mjs'

export const alt = '两边得到相同的淀粉片。知道自己正在接受治疗的一侧表情舒缓，另一侧仍然皱眉。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, line, label, face, star } = studio(ctx)
  each(2,i=>{
    const x=175+290*i,q=step(p,.2,.82)
    face(x,183,1.68,i?-1:-1+q*2)
    box(x-33,81-31*step(p),66,31,white,ink,18);line(x,81-31*step(p),x,111-31*step(p))
    if(!i)star(x+73,95,15+q*7)
    label(i?'不知情':'期待缓解',x,307)
  })
}
