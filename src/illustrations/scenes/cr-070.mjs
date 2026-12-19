import { pen, ink, teal, red, gold } from '../core/pen.mjs'

export const alt = '一棵树冠上不同高度的鸟取食不同区域。它们住在同一棵树，却因食物与活动位置错开而各自拥有生态位。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, arrow, paint, oval, fade, label } = pen(c, p)
  rect(282,75,76,285,'#79503a');oval(320,103,166,60,teal);oval(320,153,153,54,'#388469');oval(320,207,126,49,'#27765d');oval(320,254,97,45,'#1f684f')
  for(let i=0;i<7;i++){const y=127+i*30;line(310,y,114+i*52,y-9,'#a07350',5)}
  const bird=(x,y,scale,col)=>{paint(`M${x} ${y} q15 -20 29 0 q-12 17 -29 0 M${x+21} ${y-2} l12 -5 l-8 10Z`,col,ink,2);dot(x+24,y-4,2,ink)}
  for(let i=0;i<3;i++){const x=156+i*153,y=121+i*73;bird(x,y,1,red);const food=122+80*i;dot(food,y+20,7,gold);fade(t(i*.16,.28+i*.16),()=>arrow(food,y+28,x+10,y+13, gold,3));label(x+16,y+44,['樹冠取食','中層取食','低層取食'][i],ink,16)}
  label(320,373,'真實鳥類沿不同枝層覓食')
}
