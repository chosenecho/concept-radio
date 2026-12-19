import { pen, ink, red, paper, mist, peach, floor } from '../core/pen.mjs'

export const alt = '门禁能阻止电动车上楼，并存在更轻的充电棚办法。关停整部电梯造成更大损害，因此越过了必要限度。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, label, mark, person, fade } = pen(c, p)
  rect(54,78,173,264,mist);person(136,274);rect(190,143,16,80,red)
  rect(256,98,165,225,paper);label(338,130,'目标')
  for(let i=0;i<3;i++){const y=188+i*55;rect(280,y,115,31,i===2?peach:mist);label(337,y+15,['门禁','充电棚','关电梯'][i],ink,18);fade(t(.2+i*.2,.4+i*.2),()=>mark(405,y+14,i<2,13))}
  rect(468,79,121,260,red);label(527,117,'代价');for(let i=0;i<7;i++)fade(t(.48,.78),()=>dot(490+i%3*25,170+floor(i/3)*45,7,paper))
}
