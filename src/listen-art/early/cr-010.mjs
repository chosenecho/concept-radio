import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="左侧混杂的资料卡片经过筛选，仅本周任务、格式和关键数据进入右侧上下文框，无关资料留在外部。"
export const beats=[]
export function draw(c,p){setup(c);box(c,380,95,185,220,'#e0eadf');for(let i=0;i<9;i++){const good=i<3,q=smooth(p),x=good?90+(320+(i%2)*45)*q:75+i%3*70,y=good?100+i*62:235+(i%3)*32;box(c,x,y,52,35,good?teal:'#c9c6b9')}line(c,300,75,300,325,gold,5);}

