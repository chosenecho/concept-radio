import { pen, ink, teal, gold, mist, peach } from './_pen.mjs'

export const alt = '主板两边的部件保持固定。故障内存条拔出，另一块沿同样的接点插回原槽。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, rect, line, mark } = pen(c, p)
  rect(64,126,514,210,mist);for(const x of [97,427]){rect(x,166,117,128,teal);for(let i=0;i<4;i++)line(x+15,190+22*i,x+101,190+22*i,mist,7)}
  rect(246,260,148,32,ink)
  const board=(x,y,bad)=>{rect(x-60,y-42,120,84,bad?peach:teal);for(let i=0;i<5;i++)rect(x-48+i*21,y+33,12,23,gold,ink,2,2);if(bad)mark(x,y,false);else rect(x-35,y-25,70,45,ink)}
  board(320-201*t(.24,.47),213-144*t(0,.24),true);board(521-201*t(.36,.58),69+144*t(.58,.86),false)
}
