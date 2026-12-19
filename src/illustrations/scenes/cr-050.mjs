import { pen, ink, red, gold, paper, grey } from '../core/pen.mjs'

export const alt = '第一条路移开了栏杆，行者可以前进。第二条路没有人阻拦，却缺一段桥，需要补上条件才能成行。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, line, label, person } = pen(c, p)
  for(const y of [137,293])line(54,y+35,590,y+35,grey,4)
  const q=t(.08,.5);person(90+165*q,111);line(285,117-90*q,285,170-90*q,red,8);label(444,93,'移开阻拦')
  rect(232,313,194,45,paper,null);line(233,296,233,348,ink);line(425,296,425,348,ink)
  const r=t(.47,.85);person(90+95*r,267);line(234,313-83*(1-r),423,313-83*(1-r),gold,15);label(450,244,'具备条件')
}
