import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="人的需求泡泡先传到代码窗口，再生成喝水记录界面。反馈返回需求端后，界面增加第二次记录，体现描述、运行与修改的循环。"
export const beats=[]
export function draw(c,p){setup(c);box(c,50,100,150,105);box(c,265,100,120,105,ink);box(c,450,85,140,230,'#ddebe0');line(c,205,150,260,150,gold,4);line(c,390,150,445,150,gold,4);c.fillStyle='#f9f3e6';c.font='21px sans-serif';c.fillText('喝水打卡',65,150);for(let i=0;i<4;i++)line(c,280,120+i*19,355-i%2*15,120+i*19,gold,3);if(p>.3)for(let i=0;i<(p>.7?2:1);i++)box(c,473,145+i*65,92,43,teal);if(p>.55){line(c,520,330,120,330,gold,3);line(c,120,330,120,220,gold,3)}}

