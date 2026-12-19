import { pen, teal, red, paper, peach, floor, lerp } from './_pen.mjs'

export const alt = '十二个格子各站一人。第十三人进入后，至少一格出现两人，具体落在哪一格并不固定。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, person } = pen(c, p)
  for(let i=0;i<12;i++){
    const x=68+i%4*128,y=65+floor(i/4)*94
    rect(x,y,115,81,i===1&&p>.57?peach:paper);person(x+33,y+40,teal,.8)
  }
  const q=t(.05,.71);person(lerp(565,278,q),lerp(38,105,q),red,.8)
}
