import { studio, ink, teal, gold, stone, white, step, each } from '../core/studio.mjs'

export const alt = '两个独立镜头并置产生新的意义。两条平行行动交替剪切时，镜头节奏加快。'
export const beats = [] // Silent scene, normalized playhead.
export function draw(ctx, p) {
  const { box, dot, line, label, person } = studio(ctx)
  const q=step(p,.08,.92),frame=Math.floor((p*7)%(2+Math.floor(8*q)));for(let i=0;i<4;i++){const x=78+i*126,w=106,h=i===frame%4?91:64,y=115+(91-h)/2;box(x,y,w,h,i%2?'#e9b968':'#c96c54',ink,9);if(i%2){dot(x+53,y+44,17,gold);each(4,j=>line(x+26+j*16,y+16,x+26+j*16,y+36,white,2))}else person(x+53,y+54,teal,.7)};label(q>.5?'剪切加快':'两个画面并置',320,270);line(83,334,557,334,stone,3);each(5,i=>dot(87+i*470/4,334,7,i%2?gold:teal))
}
