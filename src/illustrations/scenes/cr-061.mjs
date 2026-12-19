import { pen, teal, red, gold, paper, mist } from '../core/pen.mjs'

export const alt = '收到请求后，异步任务去等待网络。主循环立即接下下一项工作，网络返回时再取出回调继续处理。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, arrow, label, mark, fade } = pen(c, p)
  rect(66,93,193,214,mist);label(162,123,'事件循环')
  for(let i=0;i<3;i++){const y=171+i*43;rect(91,y,140,31,i===1?gold:teal);label(161,y+15,['请求甲','请求乙','请求丙'][i],paper,17)}
  rect(362,76,202,100,paper);label(463,107,'网络等待');arrow(231,185,365,128,gold,5)
  const q=t(.15,.43);fade(q,()=>{dot(462,145,18,red);arrow(437,157,241,233,red,4);mark(193,232,true,17)})
}
