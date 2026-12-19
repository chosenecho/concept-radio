import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="观察、工具执行和检查形成三点闭环，小标记按顺序走过节点，前两轮出现问题，最后一次检查通过时停止。"
export const beats=[]
export function draw(c,p){setup(c);const pts=[[145,115],[495,115],[320,295]];for(let i=0;i<3;i++){const a=pts[i],b=pts[(i+1)%3];line(c,...a,...b,teal,5);dot(c,...a,36,teal)}const t=Math.min(p*2.9,2.9),edge=Math.floor((t*3)%3),u=(t*3)%1,a=pts[edge],b=pts[(edge+1)%3];dot(c,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,13,gold);c.fillStyle=ink;c.font='22px sans-serif';c.fillText('观察',120,60);c.fillText('工具',470,60);c.fillText('检查',295,365);if(p>.9){line(c,294,293,314,313,gold,5);line(c,314,313,350,267,gold,5)}}

