import { pen, teal, grey } from '../core/pen.mjs'

export const alt = '一人说谎获利的准则被推广给每个人。信息卡都被打叉，原本依靠承诺连接的人际信任链断开。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, line, mark, person, doc, fade } = pen(c, p)
  const pts=[[107,207],[245,207],[389,207],[532,207]]
  for(let i=0;i<4;i++){
    person(...pts[i]);doc(pts[i][0],103,.48)
    const q=t(i*.16,i*.16+.18);fade(q,()=>mark(pts[i][0],103,false,17))
    if(i<3){const x=pts[i][0]+35,y=217;line(x,y,x+69,y,q>.6?grey:teal,7);fade(q,()=>mark(x+35,y,false,13))}
  }
}
