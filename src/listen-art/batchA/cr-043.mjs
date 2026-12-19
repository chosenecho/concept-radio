import { pen, ink, teal, gold, paper, mist, grey } from './_pen.mjs'

export const alt = '手机首页反复推送金色议题，读者上方的讨论泡泡逐渐被同一种议题占据。另一个议题仍存在但曝光少。'
export const beats = [[0, 0], [2, .32], [4, .68]]

export function draw(c, p) {
  const { t, dot, rect, line, person, fade } = pen(c, p)
  rect(60,48,193,300,mist);rect(77,76,159,231,paper);dot(157,325,8,grey)
  for(let i=0;i<4;i++){rect(91,92+50*i,132,39,i===3?teal:gold);line(105,108+50*i,205,108+50*i,paper,5)}
  for(let i=0;i<3;i++){person(350+102*i,275);const q=t(.14*i,.26+.14*i);fade(q,()=>{rect(317+102*i,150,71,62,gold);line(349+102*i,212,349+102*i,237,ink)})}
}
