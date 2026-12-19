import { pen, ink, teal, red, gold, paper } from '../core/pen.mjs'

export const alt = '双方坐在相同高度，轮流发言。裁判保持中立，听取两边之后才作出决定。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, arrow, person, fade } = pen(c, p)
  rect(45,297,550,23,ink);for(let i=0;i<2;i++){person(185+i*271,252,i?red:teal);const q=t(.1+i*.32,.37+i*.32);fade(q,()=>{rect(213+i*92,133,103,62,paper);dot(235+i*92,166,5,gold)})}
  rect(269,48,101,51,gold);person(320,104,gold,.72);line(320,125,320,164,ink,4);dot(320,166,10,teal)
  arrow(230,222,288,172,teal,4);arrow(410,222,352,172,red,4)
}
