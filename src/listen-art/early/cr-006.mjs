import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="六个人的真实立场保持不变，三人的意见泡泡先出现，另两人的不同意见泡泡逐渐缩回。沉默后可见发言一边倒，人物本身并没有改变立场。"
export const beats=[]
export function draw(c,p){setup(c);for(let i=0;i<6;i++){const x=90+i*90;dot(c,x,245,22,i<3?teal:gold);box(c,x-20,272,40,45,i<3?teal:gold);const a=i<3?1:1-smooth(p*1.5-i*.08);c.globalAlpha=a;box(c,x-28,125,56,55,i<3?teal:gold);line(c,x,180,x,199,i<3?teal:gold);c.globalAlpha=1} }

