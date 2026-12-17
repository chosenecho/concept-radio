import { pen, ink, teal, gold, grey, cos, sin } from './_pen.mjs'

export const alt = '厨房负荷增加，支路开关跳开，厨房用电器停止。并联支路上的灯仍然亮着。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, path, line, label, fade } = pen(c, p)
  path([[81,117],[81,293],[495,293]],teal,8)
  line(81,117,217,117,teal,8);line(306,117,550,117,p>.45?grey:teal,8)
  const a=t(.42,.54)*.88;line(217,117,217+89*cos(a),117-89*sin(a),ink,9)
  for(const x of [217,306])dot(x,117,10,gold,ink)
  for(let i=0;i<3;i++)fade(t(.13*i,.13*i+.12),()=>{rect(353+i*77,89,58,58,p>.45?grey:gold);line(364+i*77,118,398+i*77,118,ink)})
  dot(495,293,42,gold,ink);label(213,252,'客厅');label(447,53,'厨房')
}
