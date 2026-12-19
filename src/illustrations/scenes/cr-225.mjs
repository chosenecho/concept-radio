import { studio, ink, teal, red, gold, clay, tau, step, each } from '../core/studio.mjs'

export const alt = '观众先看见桌下定时炸弹，角色仍平静交谈。观众比角色多知道一个危险，悬念持续累积。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, label, arc, person } = studio(ctx)
  box(143,172,354,28,clay,ink,8);each(2,i=>person(220+i*197,136,teal,1.05));const q=step(p,.04,.92);box(290,204,60,35,red,ink,6);dot(320,220,5,gold);line(320,239,320,272,ink,3);line(320,272,298,292,ink,3);line(320,272,343,287,ink,3);arc(320,220,27,-Math.PI/2,-Math.PI/2+tau*(.35+.62*q),gold,5);label('观众看见 · 角色未知',320,79);if(p>.82)label('危险逼近',320,334,red)
}
