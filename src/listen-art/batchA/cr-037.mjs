import { pen, ink, teal, red, gold, paper, mist, grey, max, min } from './_pen.mjs'

export const alt = '装瓶线连续送来未贴标的瓶子。贴标速度慢，瓶子在机器前排长队，出口的成品仍然稀疏。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { dot, rect, label } = pen(c, p)
  rect(35,267,573,50,mist);for(let i=0;i<13;i++)dot(60+43*i,292,13,grey,ink)
  rect(378,88,103,175,teal);label(429,132,'贴标',paper)
  for(let i=0;i<10;i++){
    const arrival=405+620*p-i*140,slot=405-49*max(0,i-p*2)
    const x=i<2*p?405+(2*p-i)*135:min(arrival,slot)
    if(x<49||x>587)continue
    rect(x-10,165,20,35,mist);rect(x-20,188,40,77,mist);rect(x-11,160,22,12,red)
    if(x>430)rect(x-20,205,40,35,gold)
  }
}
