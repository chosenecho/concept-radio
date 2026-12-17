import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="左边用四次实际观察形成归纳，右边从几何前提一步步推演，两条路径都汇向结论框。经验与推演的来源不同。"
export const beats=[]
export function draw(c,p){setup(c);for(let i=0;i<4;i++){const x=70+i%2*70,y=110+Math.floor(i/2)*70;dot(c,x,y,18,teal)}line(c,170,150,230,260,teal,4);line(c,470,150,410,260,gold,4);c.beginPath();c.moveTo(440,190);c.lineTo(510,80);c.lineTo(580,190);c.closePath();c.strokeStyle=gold;c.lineWidth=5;c.stroke();if(p>.25)line(c,455,155,560,155,gold,3);box(c,230,260,180,70,'#dbe9de');if(p>.5){line(c,290,295,310,313,teal,4);line(c,310,313,350,277,teal,4)}}

