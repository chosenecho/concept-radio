import {setup,line,dot,box,teal,gold,red} from './_draw.mjs';
export const alt='两行观测共享同一条平均水平虚线。一次特别高的结果之后，后续结果大多靠回虚线，也仍有上下波动。并不保证下一次恰好等于平均值。';
export const beats=[[0,0],[2,.3],[4,.65],[6,1]];
export function draw(c,p){setup(c);for(const y of [135,275]){c.setLineDash([8,8]);line(c,80,y,570,y,teal,2);c.setLineDash([])}const vals=[0,8,-6,66,5,-9,14,-3,4];const n=Math.floor(p*8);for(let i=0;i<=n;i++){const x=95+i*55,y=135-vals[i];dot(c,x,y,7,i===3?red:teal);if(i)line(c,x-55,135-vals[i-1],x,y,i===3?red:teal)}for(let i=0;i<=n;i++)dot(c,95+i*55,275-vals[i]*.7,7,i===3?red:gold);if(n>=4){line(c,260,50,320,100,red,3);line(c,320,100,307,96,red)}}
