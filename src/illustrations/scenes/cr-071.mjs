import { pen, ink, teal, red, gold, mist, peach } from '../core/pen.mjs'

export const alt = '双方口头主张放在天平两边。谁提出欠款或伤害的具体主张，谁就先提交可核对凭证；证据不足一侧下降。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, person, doc, fade } = pen(c, p)
  for(let i=0;i<2;i++){
   const x=202+i*233;person(x,107,i?red:teal);rect(x-70,165,140,116,mist);label(x,188,i?'主张方':'答辩方')
   fade(i===0?t(.23,.5):t(.62,.83),()=>doc(x,255,.35,gold))
  }
  line(183,322,420,322,ink,6);dot(302,323,16,gold,ink);line(302,323,302,225,ink,5)
  line(164,224,434,224,teal,7);for(const x of [198,399]){line(x,224,x,285,ink,4);rect(x-48,281,96,13,peach,ink)}
}
