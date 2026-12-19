import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="一张带星号的早期要求卡始终留在原位，越来越多旧方案覆盖它。后半段重新整理，清除废案，关键要求重新可见。"
export const beats=[]
export function draw(c,p){setup(c);const clear=smooth((p-.68)/.3),n=Math.floor(Math.min(p/.6,1)*12*(1-clear));box(c,170,95,280,210,'#e2e8dc');box(c,205,125,210,120,teal);c.fillStyle=gold;c.font='50px sans-serif';c.fillText('★',285,200);for(let i=0;i<n;i++)box(c,185+(i*19)%100,105+i*10,210,75,'#d6ccb5');}

