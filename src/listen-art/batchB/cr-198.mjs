import { studio, ink, teal, gold, stone, white, step, each } from '../batchC/_studio.mjs'
export const alt='开环按固定指令运行，不看结果。闭环测量输出并反馈修正。'
export const beats=[]
export function draw(ctx,p){const {dot,line,arrow,label}=studio(ctx);each(2,g=>{const x=g?445:190,c=g?gold:teal;label(g?'闭环':'开环',x,83);const xs=g?[340,445,550]:[340,550];xs.forEach((v,i)=>{dot(v,205,23,i===1?c:ink,white);label((g?['目标','系统','测量']:['指令','系统'])[i],v,271)});arrow(365,205,419,205,c,5);if(g){arrow(470,205,524,205,c,5);line(550,229,550,340,c,4);arrow(550,340,340,340,c,4);arrow(340,340,340,230,c,4);label('测量结果反馈',445,374)}else if(p>.55)arrow(470,205,524,205,stone,4)});if(p>.45)dot(445,205,9,white)}
