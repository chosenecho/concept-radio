import { pen,  } from './_pen.mjs'

export const alt = '对照同一组测试，第二版修好了原有错题，却把原先正确的一题改错。相同列代表同一道题。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, label, mark, doc, fade } = pen(c, p)
  for(let i=0;i<5;i++){
    const x=191+86*i;doc(x,90,.48);rect(x-34,150,68,66);rect(x-34,240,68,66)
    mark(x,182,i!==2&&i!==4);fade(t(.08+i*.12,.28+i*.12),()=>mark(x,273,i!==1))
  }
  label(91,183,'改动前');label(91,273,'改动后')
}
