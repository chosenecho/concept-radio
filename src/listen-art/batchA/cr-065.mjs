import { pen, ink, red, gold, paper, grey, peach, floor, lerp } from './_pen.mjs'

export const alt = '两种蛾在同一株树上起始各半。鸟只捕食更显眼的一色，幸存者繁殖后该色比例上升。树皮变浅时优势转向另一色，数量变化由存活和繁殖造成。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, arrow, label, line } = pen(c, p)
  rect(48,65,544,268,'#c98e55');rect(50,65,268,268,'#c98e55');rect(322,65,270,268,'#553f36')
  const shift=t(.16,.78),darkShare=shift<.5?.5+shift*.58:.79-(shift-.5)*.58
  for(let i=0;i<20;i++){const dark=i<Math.round(darkShare*20);const x=83+i%5*43,y=112+floor(i/5)*47,col=dark?ink:paper;dot(x,y,9,col,grey,2);dot(x-9,y,4,col,grey,1);dot(x+9,y,4,col,grey,1)}
  if(p>.23&&p<.67){const prey=shift<.58?paper:ink;dot(300,105,11,prey,red,2);line(275,83,289,98,red,3);line(319,83,305,98,red,3)}
  arrow(271,216,369,216,gold,5);label(183,42,'淺樹皮 · 淺色易見');label(457,42,'暗樹皮 · 深色易見');label(320,367,'起始各半 → 選擇存活 → 後代比例改變',ink,17)
}
