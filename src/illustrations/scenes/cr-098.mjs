import { pen, red, paper, mist, grey, blue, lerp } from '../core/pen.mjs'

export const alt = '船身触礁的现实风险让船长过于靠近利害。乘客暂时拉开一点距离后，雾中景象成为可欣赏的形态。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, path, label, person, fade } = pen(c, p)
  rect(60,225,260,31,mist);path([[78,225],[152,131],[246,225]],blue,5);rect(108,192,88,45,paper)
  fade(1-t(.12,.42),()=>{path([[52,90],[248,90],[312,280],[52,280]],grey,7);label(161,330,'切身风险',red)})
  const q=t(.4,.8);for(let i=0;i<4;i++)fade(q,()=>{c.beginPath();c.arc(90+45*i,124,45+i*24,0,Math.PI);c.strokeStyle=blue;c.lineWidth=4;c.stroke()})
  person(lerp(240,390,q),300)
}
