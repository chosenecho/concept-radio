import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="相同的三种形状保持不变，不同年代的分类框移动，将对象划进不同类别。对象与分类标准分开显示，提示标准有历史背景，事实仍可核对。"
export const beats=[]
export function draw(c,p){setup(c);for(let i=0;i<6;i++){const x=100+i*86;dot(c,x,210,23,i%2?gold:teal)}const x=60+Math.floor(p*2)*86;c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(x,160,270,100);c.fillStyle=ink;c.font='20px sans-serif';c.fillText(p<.5?'早期分类':'后来的分类',210,100);}

