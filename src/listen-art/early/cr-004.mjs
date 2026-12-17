import {setup,line,dot,box,smooth,ink,teal,gold,red} from './_draw.mjs'
export const alt="事实卡片和应该卡片之间有缺口，价值前提桥接后才能连通。文字是抽象规范判断所需的提示。"
export const beats=[]
export function draw(c,p){setup(c);const q=smooth((p-.25)/.5);box(c,65,150,150,85);box(c,425,150,150,85,gold);c.fillStyle=ink;c.font='23px sans-serif';c.fillText('大家在加班',77,200);c.fillText('我应该加班',437,200);line(c,215,194,260,194);line(c,380,194,425,194);c.globalAlpha=q;box(c,257,157,126,74,'#e8cab0');c.fillStyle=ink;c.font='20px sans-serif';c.fillText('价值前提',279,200);c.globalAlpha=1;}

