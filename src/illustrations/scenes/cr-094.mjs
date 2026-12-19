import { pen, teal, gold, mist } from '../core/pen.mjs'

export const alt = '先把问题送入资料库，相关原文被检索出来，再与问题一起送给模型生成回答。没有检索到的段落不应冒充证据。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, arrow, label, doc, fade } = pen(c, p)
  rect(43,76,149,245,mist);label(117,110,'资料库');for(let i=0;i<4;i++)doc(119,158+i*40,.23)
  rect(253,157,144,85,gold);label(325,198,'问题')
  rect(466,107,130,189,mist);label(531,131,'模型')
  arrow(193,197,253,197,teal,4);arrow(397,183,463,183,teal,5);arrow(194,264,464,264,gold,4)
  fade(t(.25,.52),()=>doc(418,263,.27,gold));fade(t(.48,.73),()=>label(531,250,'依据原文回答',teal,16))
}
