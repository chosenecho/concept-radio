import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'
export {ink,teal,red,gold,paper}
export const mist='#d6eae2', grey='#8da7a0', blue='#467d9e', peach='#f7d8b3', tau=2*Math.PI
export const {cos,sin,sqrt,exp,floor,max,min,abs,PI}=Math
export const lerp=(a,b,t)=>a+(b-a)*t
export function pen(c,p){
  const {box,paint,oval,at}=brushes(c)
  const t=(a=0,b=.9)=>ease(a,b,p)
  const dot=(x,y,r,col=teal,edge,w=3)=>oval(x,y,r,r,col,edge,w)
  const rect=(x,y,a,b,f=paper,s=ink,w=3,r=10)=>box(x,y,a,b,r,f,s,w)
  const path=(points,col=ink,w=4,fill)=>{
    const l=new Path2D();points.forEach(([x,y],i)=>i?l.lineTo(x,y):l.moveTo(x,y));paint(l,fill,col,w)
  }
  const line=(x,y,a,b,col,w)=>path([[x,y],[a,b]],col,w)
  const arrow=(x,y,a,b,col=ink,w=5)=>{
    const angle=Math.atan2(b-y,a-x)
    line(x,y,a,b,col,w)
    at(a,b,()=>path([[-14,-10],[0,0],[-14,10]],col,w),angle)
  }
  function label(x,y,text,color=ink,size=25){
    c.fillStyle=color;c.font='bold '+size+'px system-ui, Microsoft YaHei, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)
  }
  const mark=(x,y,good=true,r=16)=>good ? path([[x-r,y],[x-r*.25,y+r*.8],[x+r,y-r*.75]],teal,6) :
    (line(x-r,y-r,x+r,y+r,red,6),line(x+r,y-r,x-r,y+r,red,6))
  function person(x,y,color=teal,k=1){at(x,y,()=>{
    rect(-24,0,48,34,color,ink,3,13);dot(0,-12,18,peach,ink);dot(-6,-11,2,ink);dot(6,-11,2,ink)
  },0,k)}
  function doc(x,y,k=1,col=paper){at(x,y,()=>{
    rect(-50,-62,100,124,col);for(let i=0;i<3;i++)line(-30,i*22-30,i===2?10:30,i*22-30,grey,6)
  },0,k)}
  const trace=(fn,col=teal,w=5,n=120)=>path(Array.from({length:n+1},(_,i)=>fn(i/n)),col,w)
  const fade=(opacity,draw)=>{c.save();c.globalAlpha*=opacity;draw();c.restore()}
  const dash=(draw)=>{c.save();c.setLineDash([8,10]);draw();c.restore()}
  return {box,paint,oval,at,t,dot,rect,path,line,arrow,label,mark,person,doc,trace,fade,dash}
}
