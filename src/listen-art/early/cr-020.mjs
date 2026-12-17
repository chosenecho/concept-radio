import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="两套教学方案投入同样数量的学生，随后在同一把尺上展示持续练习后的不同成果。观念的价值通过可检验后果比较，尚不能凭短期结果断言永远正确。"
export const beats=[]
export function draw(c,p){setup(c);for(let k=0;k<2;k++){const y=125+k*155;box(c,60,y-35,105,70,k?gold:teal);for(let i=0;i<4;i++)dot(c,220+i*35,y,12);const q=smooth(p);for(let i=0;i<4;i++){const h=(k?38:58)*q;box(c,415+i*30,y+35-h,20,h+1,k?gold:teal)}line(c,400,y+35,555,y+35)}}



