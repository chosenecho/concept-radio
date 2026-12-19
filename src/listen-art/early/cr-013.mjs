import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="外部邮件携带红色命令走向工具，固定权限边界阻止越权命令通过，正常资料走向摘要窗口。"
export const beats=[]
export function draw(c,p){setup(c);box(c,60,115,145,160,'#e4e9de');for(let i=0;i<3;i++)line(c,80,145+i*27,180,145+i*27,teal,5);const q=smooth(p),x=210+110*q;box(c,x,225,50,32,red);line(c,350,70,350,330,ink,10);box(c,425,105,140,165,'#e6e4d5');if(p>.45){line(c,315,215,340,240,red,5);line(c,340,215,315,240,red,5)}box(c,235+165*q,90,45,30,teal);}

