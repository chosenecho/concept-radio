import { pen, red, gold, paper, mist, grey, blue, tau, sin } from '../core/pen.mjs'

export const alt = '体温偏高时，身体开始排汗并散热。偏低时开始发抖产热。两种反向调节将体温拉回窄范围。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, arrow, label, fade, dash } = pen(c, p)
  rect(69,81,501,231,mist);rect(205,121,222,137,paper);label(316,151,'体温')
  const v=180+100*sin(p*tau*1.5);dot(316,v,18,v>230?red:blue)
  for(let i=0;i<7;i++){const x=112+i*57;fade(t(.2,.48),()=>arrow(x,v>230?140:246,x,v>230?96:294,v>230?blue:red,4))}
  line(170,216,463,216,gold,4);dash(()=>{line(170,183,463,183,grey,3);line(170,250,463,250,grey,3)})
}
