import { pen, ink, red, gold, paper, peach, exp, max, min } from './_pen.mjs'

export const alt = '两口锅同时开火，又同时关火。薄锅升温快也降温快，厚锅变化较慢，关火后保留更多热量。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { paint, at, rect, line, label } = pen(c, p)
  for(let i=0;i<2;i++){
    const x=65+276*i,k=i?3:11,v=(1-exp(-k*min(.5,p)))*exp(-k*max(0,p-.5))
    rect(x,164,163,100,peach,ink,i?15:4,24);line(x+155,174,x+200,156,ink,12)
    label(x+76,111,i?'厚锅':'薄锅')
    rect(x+205,105,23,155,paper);rect(x+210,250-131*v,13,3+131*v,red,null)
    if(p<.5)for(let j=0;j<4;j++)at(x+25+37*j,291,()=>paint('M0 -20Q-27 18 0 18Q23 18 0 -20',gold,red))
  }
}
