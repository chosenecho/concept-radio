import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="同一个公平词牌下，先出现两人拿相同工具却达到不同高度的场景，再分开显示机会相同与结果相同的两个定义。词义澄清后可以看到分歧。"
export const beats=[]
export function draw(c,p){setup(c);const q=smooth(p),centers=[190-35*q,450+35*q];for(let k=0;k<2;k++){const x=centers[k];line(c,x-90,280,x+90,280);for(let i=0;i<2;i++){const h=i?80:110,b=k&&p>.4?(i?60:30):30;box(c,x-65+i*80,280-b,50,b,gold);dot(c,x-40+i*80,280-b-h,13);line(c,x-40+i*80,280-b-h+16,x-40+i*80,280-b,teal,9)}}c.fillStyle=ink;c.font='22px sans-serif';c.fillText('同样起点',125-35*q,80);c.fillText('同样终点',390+35*q,80);}

