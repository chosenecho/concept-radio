import { brushes, ink, teal, red, gold, paper } from './_shared.mjs'

export function still(ctx, id) {
  const { box, oval, paint, grad, at } = brushes(ctx)
  box(0,0,640,400,0,grad(0,0,0,400,'#dcebe3','#f9eed5'))
  function label(text,x,y,color=ink) {
    ctx.font='bold 27px system-ui,sans-serif'
    ctx.textAlign='center'
    ctx.fillStyle=color
    ctx.fillText(text,x,y)
  }
  if (id === 'weak') {
    function person(x,y,color,size=1) {
      at(x,y,()=>{
        box(-25,3,50,32,[18,18,6,6],color,ink,3)
        oval(0,-10,19,21,'#ffdab9',ink,3)
        for(const dx of [-7,7]) oval(dx,-9,2.4,3,ink)
        paint('M-6 0Q0 6 6 0',null,ink,2)
      },0,size)
    }
    oval(156,156,133,129,'#bcded3',teal,3)
    oval(509,131,110,101,'#f9e6b9',gold,3)
    paint('M93 112H212L154 207Z M212 112L334 316L154 207',null,teal,6)
    ctx.setLineDash([10,10]);paint('M334 316L468 157',null,ink,4);ctx.setLineDash([])
    paint('M468 157L518 83L560 159Z',null,'#c08834',4)
    for(const [x,y] of [[93,112],[212,112],[154,207]]) person(x,y,teal)
    person(518,83,gold,.8);person(560,159,gold,.8);person(468,157,gold)
    paint('M392 224L374 269L417 245Z',gold,ink,3)
    paint('M264 192L283 233L248 211Z',teal,ink,3)
    label('同一消息',159,380)
    label('新消息',457,389)
    person(334,316,paper,1.32)
    for(const x of [90,159,228,457]) at(x,321,()=>{
      const fresh=x===457,c=fresh?red:teal
      box(-31,-22,62,44,7,fresh?'#fff1bf':paper,c,3)
      paint('M-29 -19L0 3L29 -19',null,c,3)
      if(fresh)paint('M0 -12L5 -3L16 -2L8 5L10 16L0 10L-10 16L-8 5L-16 -2L-5 -3Z',gold,c,2)
      else oval(0,4,7,7,c)
    },0,x===457?1.65:1)
    return
  }
  box(24,22,592,356,22,paper,'#c8bda4',2)
  if(id==='compression') {
    const beads=[teal,teal,gold,teal,teal,teal,red,teal,gold,teal]
    for(const y of [72,328]) {
      paint('M77 '+y+'h486',null,ink,3)
      beads.forEach((c,i)=>{oval(77+i*54,y,18,18,c,ink,3);oval(71+i*54,y-6,4,4,'#ffffff99')})
    }
    for(const y of [125,224]) {
      let x=50
      for(const c of beads){
        const w=y===224 && c===teal?27:54
        box(x+2,y,w-4,51,6,c,ink,2)
        if(w===54)paint('M'+(x+27)+' '+(y+7)+'v37',null,paper,2)
        x+=w
      }
    }
    ctx.setLineDash([6,6]);box(405,224,184,51,7,'#32877c15',teal,2);ctx.setLineDash([])
    label('20 位  →  13 位',224,209)
    label('省 7 位',497,259,teal)
    return
  }
  for(const y of [116,278]) {
    const hot=y===116, c=hot?red:teal, old=hot?teal:red
    label(hot?'调热':'调冷',226,y-36,c)
    label(hot?'仍出冷水':'热水才到',498,y-36,old)
    const pipe='M136 '+y+'h345q34 0 34 34'
    paint(pipe,null,ink,30);paint(pipe,null,old,22)
    paint('M136 '+y+'h197',null,c,22)
    paint('M235 '+(y-13)+'l15 13-15 13M260 '+(y-13)+'l15 13-15 13',null,paper,5)
    oval(111,y,53,53,'#e6e3cc',ink,4)
    at(111,y,()=>{oval(0,0,35,35,paper,ink,3);paint('M-11 3L0 -43L11 3Z',c,ink,3);oval(0,0,10,10,c,ink,3)},hot?1:-1)
    at(515,y+28,()=>{
      paint('M-40 13Q0 -35 40 13Z','#bddad3',ink,4)
      for(const x of [-26,0,26])paint('M'+x+' 24l'+x/4+' 25',null,old,8)
    })
  }
  ctx.setLineDash([7,8]);paint('M55 209H585',null,'#a8bcb2',2)
}
