import { pen, teal, red, gold, mist, grey, blue, sin } from '../core/pen.mjs'

export const alt = '安全位置观看风暴时先感到震撼再生敬畏。平静的花园则以匀称比例带来柔和愉悦。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, label, fade } = pen(c, p)
  for(let i=0;i<5;i++){const x=79+i*47;line(x,142,x,284,teal,5);dot(x,140,9,gold);for(let j=0;j<2;j++)dot(x+(j?14:-14),195+j*33,7,red)}
  rect(357,246,240,65,mist);for(let i=0;i<8;i++)line(367+i*31,246,387+i*31,206-i%2*22,grey,3)
  fade(t(.15,.45),()=>{for(let i=0;i<8;i++){const x=356+i*32;line(x,151,x+sin(i*4+p*25)*34,245,blue,4)}dot(479,94,38,gold)})
  label(162,349,'和谐匀称');label(480,349,'宏大风暴')
}
