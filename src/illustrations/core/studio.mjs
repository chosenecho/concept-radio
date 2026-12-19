// Canvas 640 by 400. The player owns the timeline.
export const ink='#1c4143',teal='#188577',red='#cb5c43',gold='#e8a639',mint='#b8ded0',stone='#92a9a0',white='#fffcf3',blue='#397bb1',clay='#b57d5c',paper='#f9f3e6'
export const {sin,cos}=Math, tau=2*Math.PI
export const lerp=(a,b,t)=>a+(b-a)*t
export const range=(p,a=0,b=1)=>Math.min(1,Math.max(0,(p-a)/(b-a)))
export const step=(p,a=0,b=1)=>{const t=range(p,a,b);return t*t*(3-2*t)}
export const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
export function studio(c){
  c.fillStyle=paper;c.fillRect(0,0,640,400);c.lineCap='round';c.lineJoin='round'
  function finish(fill,stroke,w){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function box(x,y,w,h,fill=white,s=ink,r=10,l=3){
    c.beginPath();c.roundRect(x,y,w,h,r);finish(fill,s,l)
  }
  function oval(x,y,rx,ry,f=teal,s=null,w=3,tilt=0){
    c.beginPath();c.ellipse(x,y,rx,ry,tilt,0,tau);finish(f,s,w)
  }
  const dot=(x,y,r,f,s,w)=>oval(x,y,r,r,f,s,w)
  function path(points,s=ink,w=4,f=null){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(f)c.closePath();finish(f,s,w)
  }
  const line=(x,y,a,b,s=ink,w=4)=>path([[x,y],[a,b]],s,w)
  function arrow(x,y,a,b,s=ink,w=5,h=15){
    const t=Math.atan2(b-y,a-x);line(x,y,a,b,s,w)
    for(const z of [-.6,.6])line(a,b,a-h*cos(t+z),b-h*sin(t+z),s,w)
  }
  function dash(...args){c.setLineDash([9,10]);line(...args);c.setLineDash([])}
  function label(msg,x,y,color=ink,size=25){
    c.fillStyle=color;c.font='bold '+size+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(msg,x,y)
  }
  function curve(fn,s=teal,w=5,p=1,n=150){path(Array.from({length:n+1},(_,i)=>fn(i*p/n)),s,w)}
  function wave(y,cycles,amp,phase=0,s=teal,x=65,length=510){curve(t=>[x+t*length,y-amp*sin(tau*t*cycles+phase)],s)}
  function arc(x,y,r,a,b,s=ink,w=4){c.beginPath();c.arc(x,y,r,a,b);finish(null,s,w)}
  function person(x,y,s=teal,k=1){box(x-20*k,y,40*k,28*k,s,ink,12*k);dot(x,y-10*k,15*k,'#f9d1a2',ink);dot(x-5*k,y-9*k,1.8*k,ink);dot(x+5*k,y-9*k,1.8*k,ink)}
  function face(x,y,k=1,mood=0){dot(x,y,36*k,'#ffd9a8',ink);for(const d of [-1,1])dot(x+d*13*k,y-6*k,3*k,ink);curve(t=>[x+(t-.5)*25*k,y+(12+mood*6*sin(t*Math.PI))*k],ink,3*k)}
  function tree(x,y,k=1){line(x,y,x,y-70*k,clay,11*k);dot(x,y-80*k,36*k,teal,ink);dot(x-17*k,y-87*k,12*k,mint)}
  function sun(x,y,r=26){each(12,i=>{const a=i*tau/12;line(x+(r+8)*cos(a),y+(r+8)*sin(a),x+(r+18)*cos(a),y+(r+18)*sin(a),gold,5)});dot(x,y,r,gold,ink)}
  function house(x,y,s=red,k=1){box(x-38*k,y-35*k,76*k,65*k,white,ink,4);path([[x-50*k,y-35*k],[x,y-72*k],[x+50*k,y-35*k]],ink,3,s);box(x-10*k,y-5*k,20*k,35*k,s,ink,3)}
  function star(x,y,r=18,s=gold){path(Array.from({length:10},(_,i)=>{const a=i*tau/10-tau/4,l=i%2?r*.46:r;return [x+l*cos(a),y+l*sin(a)]}),ink,2,s)}
  function coin(x,y,k=1){dot(x,y,19*k,gold,ink);dot(x,y,12*k,null,white,2);line(x,y-5*k,x,y+5*k,ink,3)}
  function tick(x,y,s=teal){path([[x-12,y],[x-3,y+9],[x+13,y-12]],s,6)}
  function axes(){path([[80,52],[80,320],[575,320]],ink,4)}
  function bird(x,y,s=gold){oval(x,y,23,15,s,ink);dot(x+14,y-12,11,s,ink);dot(x+17,y-14,2,ink);path([[x+25,y-15],[x+34,y-12],[x+25,y-9]],ink,2,red);oval(x-5,y,13,7,white,ink,2,-.25)}
  return {box,dot,oval,line,path,arrow,dash,label,curve,arc,person,face,tree,sun,house,star,coin,tick,axes,wave,bird}
}
