import { pen, ink, teal, gold, mist, grey } from './_pen.mjs'

export const alt = '主供电支路断开，独立的备用机组接手。右侧灯泡持续发光，断开的主路仍可见。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, path, line, label, mark, fade } = pen(c, p)
  const q=t(.28,.47)
  for(let i=0;i<2;i++){
    const y=112+172*i,col=i?q>.5?teal:grey:q<.5?teal:grey
    rect(48,y-42,142,84,mist);label(119,y,i?'备用':'主电源')
    path([[190,y],[410,y],[410,198]],col,7)
    if(!i)fade(q,()=>mark(302,y,false,23))
    if(col===teal)dot(210+(p*520)%190,y,11,gold,ink)
  }
  line(410,198,490,198,teal,7);dot(525,198,74,'#efae392e');rect(504,235,42,36,grey);dot(525,198,48,gold,ink)
}
