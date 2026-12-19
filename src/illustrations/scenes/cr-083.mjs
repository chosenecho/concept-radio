import { pen, ink, teal, red, gold, paper, mist, tau, cos, sin, lerp } from '../core/pen.mjs'

export const alt = '磁铁与线圈相对移动，穿过线圈的磁场随之改变，电流表指针偏转。磁铁静止时指针回零。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { at, t, dot, rect, line, arrow, label, fade } = pen(c, p)
  rect(80,103,490,205,mist);for(let i=0;i<6;i++)at(313,204,()=>{c.beginPath();c.ellipse(0,0,47,91,0,0,tau);c.strokeStyle=teal;c.lineWidth=6;c.stroke()},i*Math.PI/3)
  rect(lerp(95,406,t(.08,.75)),168,70,75,red);label(130+276*t(.08,.75),207,'N',paper,28)
  for(let i=0;i<7;i++)fade(t(.16+i*.09,.24+i*.09),()=>arrow(165+i*44,194,183+i*44,194,gold,3))
  line(360,151,470,92,ink,4);line(360,256,470,309,ink,4);dot(508,199,35,paper,ink);line(508,199,508+23*sin(p*tau),199-22*cos(p*tau),red,5)
}
