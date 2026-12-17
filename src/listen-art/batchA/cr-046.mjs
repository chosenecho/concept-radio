import { pen, ink, teal, red, gold, mist, grey, peach } from './_pen.mjs'

export const alt = '相同方案卡递给两位评审，带奖章的提案先获得通行。换到另一评价场域后，奖章不再自动获得认可。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, path, arrow, label, mark, person, doc, fade } = pen(c, p)
  for(const x of [127,319]){person(x,267);doc(x,158,.65)}
  const q=t(.06,.45);dot(337,202,22,gold,ink);path([[324,219],[318,247],[338,236],[349,250],[351,220]],red,3,peach)
  rect(475,93,106,203,mist);label(528,117,'评审');mark(528,193,p<.66,22)
  arrow(370,158,460,158,p>.66?grey:teal);fade(t(.6,.82),()=>label(318,70,'换个场域'))
}
