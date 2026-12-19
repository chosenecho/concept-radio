import { brushes, ease, ink as I, teal as T, gold as G, red as R, paper as W } from '../design/_shared.mjs'
const M = '#d4e9df', S = '#86a8a2'
export function frame(ctx, p) {
  const {box, oval, paint: path, at} = brushes(ctx)
  const e = (start,end) => ease(start,end,p)
  const q = e(.08,.74), z = e(.5,.92), a = e(.06,.4), b = e(.34,.74)
  const line = (x,y,u,v,c=I,w=5) => path('M'+x+' '+y+'L'+u+' '+v,null,c,w)
  const dot = (x,y,r,c=T,edge=I,w=3) => oval(x,y,r,r,c,edge,w)
  function fade(opacity,fn) {
    ctx.save()
    ctx.globalAlpha *= Math.max(0,Math.min(1,opacity))
    fn()
    ctx.restore()
  }
  function label(x,y,s,c=I,size=28) {
    ctx.fillStyle=c
    ctx.font='600 '+size+'px system-ui,"Microsoft YaHei",sans-serif'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillText(s,x,y)
  }
  function arrow(x,y,u,v,c=T,w=6) {
    line(x,y,u,v,c,w)
    at(u,v,()=>path('M-16 -10L0 0L-16 10',null,c,w),Math.atan2(v-y,u-x))
  }
  function mark(x,y,ok=true,r=24) {
    const c=ok?T:R
    dot(x,y,r,c,c)
    at(x,y,()=>path(ok?'M-12 0L-3 9L13 -10':'M-9 -9L9 9',null,W,5),0,r/24)
  }
  function person(x,y,c=T,s=1,gaze=0) {
    at(x,y,()=>{
      box(-37,7,74,47,[29,29,9,9],c,I,4)
      dot(0,-12,28,'#ffd6ab',I,4)
      path('M-26 -18Q-18 -51 13 -38Q27 -34 28 -13Q4 -15 -6 -26Q-15 -16 -26 -18',I,I)
      for(const k of [-1,1]) dot(k*10+gaze*4,-8,3.6,I,null)
    },0,s)
  }
  function page(x,y,s=1,c=T,n=3) {
    at(x,y,()=>{
      box(-56,-68,112,136,10,W,I,4)
      box(-39,-50,52,16,4,c)
      for(let i=0;i<n;i++)line(-37,-12+i*22,i===n-1?15:37,-12+i*22,S,7)
    },0,s)
  }
  function coin(x,y,s=1) {
    at(x,y,()=>{dot(0,0,20,G,I);dot(0,0,13,null,W,2);box(-4,-7,8,14,3,I)},0,s)
  }
  function clock(x,y,t,s=1) {
    at(x,y,()=>{
      dot(0,0,53,W,I,5)
      for(let i=0;i<12;i++)at(0,0,()=>line(0,-45,0,-40,S,3),i*Math.PI/6)
      line(0,0,26,-8,I,7)
      line(0,0,36*Math.sin(t),-36*Math.cos(t),R,5)
      dot(0,0,5,I)
    },0,s)
  }
  function car(x,y,c=T,s=1) {
    at(x,y,()=>{
      path('M-58 -5L-35 -41H22L52 -5Z',M,I,4)
      line(-5,-40,-5,-6)
      box(-76,-8,152,39,12,c,I,4)
      for(const i of [-1,1]){dot(i*44,29,15,I);dot(i*44,29,6,W,null)}
      box(52,0,18,10,4,G)
    },0,s)
  }
  function sun(x,y,s=1) {
    at(x,y,()=>{
      dot(0,0,27,G,I)
      for(let i=0;i<8;i++)at(0,0,()=>line(0,-39,0,-50,G,6),Math.PI*i/4)
    },0,s)
  }
  function lock(x,y,closed,c=G,s=1) {
    at(x,y,()=>{
      at(0,-19*(1-closed),()=>path('M-21 -5V-28A21 21 0 0 1 21 -28V-5',null,I,9))
      box(-35,-14,70,55,10,c,I,4)
      dot(0,7,6,I);line(0,9,0,24,I,6)
    },0,s)
  }
  function plot(points,c=T,w=6) { path('M'+points.map(x=>x.join(' ')).join('L'),null,c,w) }
  function eye(x,y,dx=0,s=1) {
    at(x,y,()=>{
      path('M-42 0Q0 -41 42 0Q0 41 -42 0Z',W,I,4)
      dot(dx,0,13,T);dot(dx,0,6,I)
    },0,s)
  }
  function star(x,y,s=1,c=G) {
    at(x,y,()=>path('M0 -29L8 -10L29 -9L13 5L18 26L0 15L-18 26L-13 5L-29 -9L-8 -10Z',c,I,3),0,s)
  }
  function phone(x,y,s=1) {
    at(x,y,()=>{box(-34,-62,68,124,12,I);box(-27,-48,54,91,5,W);dot(0,54,4,W)},-.2,s)
  }
  return {I,T,G,R,W,M,S,q,z,a,b,e,line,dot,path,box,at,oval,fade,label,arrow,mark,person,page,coin,clock,car,sun,lock,plot,eye,star,phone}
}
