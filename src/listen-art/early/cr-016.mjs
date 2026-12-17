import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="书店轮廓始终在场，带有预设分类的外框逐渐移到旁边。随后目光依次停在拥挤书架、狭窄通道和光线，示意先悬置预设再描述体验。"
export const beats=[]
export function draw(c,p){setup(c);for(let i=0;i<3;i++){box(c,150+i*125,110,90,180,'#d5c4a4');for(let j=0;j<6;j++)box(c,157+i*125,120+j*26,75,15,j%2?gold:teal)}const q=smooth(p);c.strokeStyle=red;c.lineWidth=4;c.strokeRect(120-100*q,80-50*q,420*(1-.65*q),240*(1-.65*q));if(p>.4){const x=195+Math.min(2,Math.floor((p-.4)*5))*125;c.beginPath();c.arc(x,210,48,0,7);c.strokeStyle=teal;c.stroke()}}

