import { pen, ink, teal, red, mist, grey, lerp } from '../core/pen.mjs'

export const alt = '可检验理论画出一条明确预测线。观察结果落在预测线外，理论被反例推翻；若始终能解释任何结果就无法检验。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, path, line, label, mark, fade, dash } = pen(c, p)
  rect(54,68,532,261,mist);path([[95,278],[167,215],[243,166],[318,124],[394,111]],teal,6)
  const x=lerp(394,520,t(.35,.67)),y=lerp(111,258,t(.35,.67));dot(x,y,16,red,ink)
  dashed()
  function dashed(){dash(()=>line(95,278,542,278,ink,3));dash(()=>line(394,90,394,302,grey,2))}
  fade(t(.45,.73),()=>mark(521,254,false,22));label(140,95,'预测范围')
}
