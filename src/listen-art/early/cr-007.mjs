import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="六个互不认识的人分散在画面周围，共同的公共符号逐渐出现在每个人手上，随后出现连接。符号与共同信息促进认同，人物没有彼此逐一见面。"
export const beats=[]
export function draw(c,p){setup(c);const q=smooth(p);for(let i=0;i<6;i++){const a=i*Math.PI/3,x=320+220*Math.cos(a),y=205+135*Math.sin(a);dot(c,x,y,19);if(p>.25){c.globalAlpha=q;line(c,x,y,320,205,gold,2);box(c,x-12,y+25,24,32,gold);c.globalAlpha=1}}box(c,287,173,66,66,gold);c.fillStyle=ink;c.font='32px sans-serif';c.fillText('★',299,217);}

