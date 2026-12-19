import { pen, ink, teal, red, gold, mist, peach, floor } from '../core/pen.mjs'

export const alt = '法庭前控方证据不断增加。只有越过清晰证明门槛后，判决才转为有罪；证据未达门槛，仍维持无罪。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, path, line, label, doc, fade } = pen(c, p)
  rect(246,77,141,180,mist);label(316,112,'法庭')
  rect(74,151,122,112,peach);label(135,179,'控方证据');rect(444,151,122,112,mist);label(505,179,'嫌疑人')
  for(let i=0;i<9;i++)fade(t(.08+i*.055,.18+i*.055),()=>doc(97+i%3*35,225+floor(i/3)*36,.18,gold))
  line(210,284,428,284,ink,5);path([[425,284],[407,271],[407,297]],ink,5);line(220,323,412,323,red,4);dot(220+192*t(.55,.78),323,11,teal,ink)
  label(316,356,p>.78?'定罪':'仍按无罪处理',ink,19)
}
