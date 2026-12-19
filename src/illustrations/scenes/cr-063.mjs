import { pen, teal, red, gold, paper, mist, lerp } from '../core/pen.mjs'

export const alt = '编号不同的数据包经网络发送。接收方按序号排好，回传确认。漏掉的包等待超时后重新发送。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, arrow, label, fade } = pen(c, p)
  rect(51,80,210,254,mist);rect(380,80,210,254,mist)
  for(let i=0;i<5;i++){rect(74+i*35,130,30,34,teal);label(89+i*35,147,''+(i+1),paper,15)}
  for(let i=0;i<5;i++){const q=t(i*.12,.28+i*.12);if(i!==2||p>.7)fade(i===2?t(.73,.9):q,()=>{const x=lerp(74+i*35,403+i*34,q);rect(x,242,30,34,i===2?red:gold);label(x+15,259,''+(i+1),paper,15)})}
  arrow(270,175,378,175,gold,6);fade(t(.47,.7),()=>arrow(420,214,260,105,red,4))
}
