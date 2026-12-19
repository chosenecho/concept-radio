import { studio, ink, teal, red, gold, mint, stone, step, each } from '../core/studio.mjs'
export const alt='申请表从窗口依次传递。最后一关处理时间延长，盖章检查替代了实际问题的处理。发现缺章后，申请被退回。'
export const beats=[]
export function draw(ctx,p){
 const {box,person,line,arrow,dot,label,tick}=studio(ctx)
 each(3,i=>{const x=117+i*203;box(x-65,62,130,112,mint,ink,17);person(x,135,i<Math.floor(p*3)?teal:gold,1.13);line(x-65,151,x+65,151,ink,7);label(['受理','核对','处理'][i],x,195)})
 const x=111+196*Math.min(2,p*3),y=250
 box(x-40,y-37,80,86,'#fffcf3',ink,5);each(2,i=>line(x-25,y-18+i*20,x+24,y-18+i*20,stone,3))
 if(p<.68)arrow(x+42,y+3,Math.min(533,x+88),y+3,teal,5)
 if(p>.68){const q=step(p,.68,.89);label('只查手续',421,72,red);dot(501,126,22,null,red,4);line(485,110,517,142,red,4);arrow(515,y+3,515-150*q,y+3,red,5);label('退回',445,y+53,red)}
 if(p>.4&&p<.68)tick(320,292,teal)
}
