import { pen, ink, teal, red, grey } from '../core/pen.mjs'

export const alt = '医生与护士从分散的坐标走近，扳手与它们保持较远。虚线表示语境相似程度与距离的关系。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, line, arrow, label, dash } = pen(c, p)
  const q=t(.07,.88),a=[174,151],b=[385-144*q,293-63*q],d=[486,102]
  arrow(67,335,67,55,grey,3);arrow(67,335,581,335,grey,3)
  dash(()=>line(...a,...d,grey,3));line(...a,...b,teal,6)
  for(const [pt,word,col] of [[a,'医生',teal],[b,'护士',teal],[d,'扳手',red]]){
    const [x,y]=pt;dot(x,y,13,col,ink);label(x,y-37,word,ink,28)
  }
}
