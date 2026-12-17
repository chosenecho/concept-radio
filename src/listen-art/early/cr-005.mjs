import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="船的外形和位置始终相同，船身六块旧木板逐块换成新木板。旧板保存在旁边，凸显材料变化与结构延续的分歧。"
export const beats=[]
export function draw(c,p){setup(c);line(c,65,270,570,270,teal,2);c.beginPath();c.moveTo(170,180);c.lineTo(490,180);c.lineTo(440,255);c.lineTo(220,255);c.closePath();c.fillStyle=ink;c.fill();for(let i=0;i<6;i++){const replaced=p>(i+1)/7;box(c,215+i*37,193,32,44,replaced?gold:teal);if(replaced)box(c,110+i*65,315,50,14,teal)}line(c,330,180,330,70);c.beginPath();c.moveTo(338,75);c.lineTo(405,160);c.lineTo(338,160);c.fillStyle='#e9dfc3';c.fill();}

