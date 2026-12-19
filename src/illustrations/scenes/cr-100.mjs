import { pen, ink, red, gold, paper, grey, peach, floor } from '../core/pen.mjs'

export const alt = '黏土、碗的形状、窑火与盛饭的用途围绕同一只碗。陶土被塑形烧成器皿，最后盛上饭。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { paint, oval, at, t, arrow, label, fade } = pen(c, p)
  const q=t(.05,.46),f=t(.4,.69),r=t(.62,.94)
  oval(320,297,141,14,'#203f3b18');oval(320,261,70,31,peach,ink)
  const y=251-85*q,w=75+51*q
  paint('M'+(320-w)+' '+y+' Q'+(320-w+10)+' 293 320 293 Q'+(320+w-10)+' 293 '+(320+w)+' '+y+'Z',p>.51?red:peach,ink,4)
  oval(320,y,w,28,peach,ink)
  fade(1-f,()=>{for(let i=0;i<5;i++)fade(t(.24,.41),()=>at(242+i*39,275,()=>paint('M0 0Q-24 34 0 41Q24 34 0 0',gold,red)))})
  for(let i=0;i<25;i++){
   const x=320+(i%5-2)*36+(floor(i/5)%2)*9
   fade(r,()=>oval(x,142+floor(i/5)*9-78*(1-r),21,14,paper))
  }
  label(100,130,'黏土');label(530,130,'碗形');label(100,282,'烧制');label(530,282,'盛饭')
  for(const [x,y,a,b] of [[138,139,193,158],[494,139,449,158],[137,274,211,255],[492,274,430,255]])arrow(x,y,a,b,grey,3)
}
