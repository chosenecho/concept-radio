import { pen, teal, red, gold, paper, mist } from '../core/pen.mjs'

export const alt = '同一科学框架里，研究者累积解题成果。右侧反常证据增加到无法解释后，整个解释图景切换。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, arrow, label, fade } = pen(c, p)
  for(let i=0;i<5;i++)fade(t(.06+i*.1,.24+i*.1),()=>{rect(57+i*75,145,59,56,mist);dot(85+i*75,173,11,teal)})
  for(let i=0;i<3;i++)fade(t(.37+i*.12,.52+i*.12),()=>{dot(408,105+i*52,12,red);dot(453,128+i*52,9,red)})
  arrow(488,207,528,207,gold,5);fade(t(.62,.83),()=>{rect(513,248,78,66,gold);label(552,281,'新框架',paper,15)})
}
