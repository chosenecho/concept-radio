export const paper='#f9f3e6',ink='#193e38',teal='#278c82',gold='#d69736',red='#c76551';
export function setup(c){c.fillStyle=paper;c.fillRect(0,0,640,400);c.strokeStyle=ink;c.lineWidth=3;c.lineCap='round'}
export function line(c,x,y,a,b,color=ink,w=3){c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
export function dot(c,x,y,r=12,color=teal){c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,7);c.fill()}
export function box(c,x,y,w,h,color=teal){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,8);c.fill()}
export const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
