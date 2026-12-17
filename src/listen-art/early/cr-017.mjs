import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="一个人起初没有预定标签，沿分岔路作出选择，走过的道路留下连续足迹。围墙限制可选方向，说明选择发生在具体境遇中。"
export const beats=[]
export function draw(c,p){setup(c);const paths=[[300,300,180,165],[300,300,440,165],[180,165,115,70],[180,165,260,70],[440,165,525,70]];for(const a of paths)line(c,...a,'#c9c6b2',10);line(c,300,350,300,300,ink,5);const q=smooth(p),x=q<.5?300-240*q:180-130*(q-.5),y=300-230*q;line(c,300,300,x,y,teal,7);dot(c,x,y,17,gold);line(c,65,50,65,345,ink,8);line(c,575,50,575,345,ink,8);}

