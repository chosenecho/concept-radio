import { pen, ink, red, gold, paper, grey, peach, cos, sin } from '../core/pen.mjs'

export const alt = '火光经过花瓶在洞壁投下扁平影子。视线从影子转向花瓶和洞外的阳光，显示影子只是现实的局部投影。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { paint, oval, at, t, dot, rect, path, arrow, person } = pen(c, p)
  rect(34,50,570,301,ink,null);rect(48,74,42,253,grey,null)
  const q=t(.25,.81)
  oval(566,200,32+q*22,129,paper);dot(555,114,27,gold)
  path([[467,208],[88,80],[88,314],[467,208]],null,0,'#efae393d')
  const vase=(x,y,k,col)=>at(x,y,()=>paint('M-15 -44H15V-22Q51 9 22 48H-22Q-51 9 -15 -22Z',col,ink,3),0,k)
  vase(72,193,1.55,ink);vase(306,207,1.1,peach)
  paint('M447 228 Q414 183 467 151 Q461 180 485 195 Q501 224 473 237Z',gold,red)
  person(179,283,gold);const a=3.65+q*2.26
  arrow(179+28*cos(a),269+28*sin(a),179+88*cos(a),269+88*sin(a),paper,5)
}
