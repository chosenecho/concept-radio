import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="上下两个解释都连接同一组已知事实，上方只需要一个附加假设，下方需要四个。最后保留覆盖同样事实且额外假设较少的上方路径。"
export const beats=[]
export function draw(c,p){setup(c);for(let i=0;i<3;i++)box(c,490,105+i*70,45,40,teal);for(let j=0;j<2;j++){const y=130+j*140,n=j?4:1;line(c,90,y,470,y,j&&p>.65?'#b8c5bf':teal,3);for(let i=0;i<n;i++){dot(c,140+i*72,y,17,j?gold:teal)}if(p>.6&&j){line(c,110,250,380,300,red,4)}}}

