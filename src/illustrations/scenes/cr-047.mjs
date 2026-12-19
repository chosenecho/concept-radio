import { pen, ink, teal, red, paper, mist, peach, floor, lerp } from '../core/pen.mjs'

export const alt = '多数人得到急救通道，右侧两户却要搬迁。总体收益增加的同时，少数人的代价仍然可见。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, path, mark, person, fade } = pen(c, p)
  rect(63,54,381,292,mist);rect(219,52,69,294,paper,null);rect(58,182,393,60,paper,null)
  const x=lerp(105,368,t());rect(x-37,192,75,41,paper);rect(x-8,200,17,26,red);rect(x-13,210,27,7,red)
  for(let i=0;i<6;i++)person(95+i%3*121,106+floor(i/3)*205,teal,.68)
  for(let i=0;i<2;i++){const y=123+i*133;rect(493,y,89,67,peach);path([[486,y],[537,y-39],[590,y]],ink,5);fade(t(.35,.7),()=>mark(537,y+34,false,23))}
}
