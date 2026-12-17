import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="桌子保持不动，桌子的信息经眼睛形状的感官窗口传向右侧经验画框。改变感知滤镜只改变画框里的呈现，外部桌子没有消失。"
export const beats=[]
export function draw(c,p){setup(c);const table=(x,y,color)=>{box(c,x,y,110,17,color);line(c,x+10,y+17,x+10,y+85,color,7);line(c,x+100,y+17,x+100,y+85,color,7)};table(60,170,teal);line(c,185,190,265,190,gold,3);c.beginPath();c.ellipse(305,190,45,28,0,0,7);c.strokeStyle=ink;c.stroke();dot(c,305,190,12);line(c,355,190,425,190,gold,3);box(c,430,100,165,220,'#e8dec2');table(455,170,p<.5?teal:gold);}

