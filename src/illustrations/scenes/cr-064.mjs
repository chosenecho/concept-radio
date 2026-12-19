import { pen, teal, red, gold, paper, mist } from '../core/pen.mjs'

export const alt = '网络断开时，两台副本机器彼此看不见。若各自继续接受写入，短时数据不同。坚持一致的一侧则暂停写入。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, line, label, mark, fade } = pen(c, p)
  rect(64,94,190,216,mist);rect(389,94,190,216,mist);label(158,125,'副本甲');label(484,125,'副本乙')
  rect(110,178,94,48,teal);rect(435,178,94,48,teal)
  fade(t(.17,.38),()=>{line(284,106,350,298,red,9);line(350,106,284,298,red,9)})
  rect(112+275*t(.35,.58),174,42,42,gold);fade(t(.62,.82),()=>mark(484,203,false,27));fade(t(.82,.95),()=>{rect(434,177,96,50,paper);label(482,203,'暂停',red,17)})
}
