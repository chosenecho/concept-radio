import { pen, ink, teal, red, paper, peach, sin } from '../core/pen.mjs'

export const alt = '相同总高度的能量柱中，机械能逐渐转成热能。右侧双手摩擦，显示能量来源与去向。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { at, t, rect, label, trace, fade } = pen(c, p)
  const q=t(.08,.84)
  rect(80,72,111,255,paper);rect(87,79+239*q,97,239*(1-q),teal,null);rect(87,79,97,239*q,red,null)
  label(138,357,'总能量不变')
  for(let i=0;i<2;i++)at(396,188+i*49,()=>rect(-94+sin(p*36)*(i?1:-1)*18,-16,188,32,peach,ink,3,18),i?-.12:.12)
  fade(q,()=>{for(let i=0;i<3;i++)trace(v=>[335+62*i+sin(v*8)*8,284-v*60],red,5)})
}
