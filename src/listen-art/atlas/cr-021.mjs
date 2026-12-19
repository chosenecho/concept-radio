import {setup,line,dot,box,teal,gold,red} from './_draw.mjs';
export const alt='列车车厢和车内的小球一起向右移动，球相对车厢保持不动。窗外固定路标从车旁经过，显出同一运动在不同参照系中的差别。';export const beats=[[0,0],[2,.3],[4,.7],[6,1]];
export function draw(c,p){setup(c);line(c,50,310,590,310);for(let i=0;i<6;i++){line(c,70+i*100,290,70+i*100,325);box(c,60+i*100,225,20,40,gold)}const x=85+180*p;box(c,x,110,280,155,teal);box(c,x+25,130,230,75,'#dff0e7');dot(c,x+140,175,17,red);dot(c,x+55,275,20);dot(c,x+225,275,20)}
