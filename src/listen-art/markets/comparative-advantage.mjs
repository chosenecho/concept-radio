import { kit, ease, tau } from './_shared.mjs'

export const alt = '同一盘饺子放到小林的托盘上，要撤走两碗面。放到小周那边，只撤走一碗。'
export const beats = [[0,0],[2,.18],[3,.29],[4,.44],[5,.6],[6,.71],[7,.84]]

const ink = '#253435', cream = '#fff9e6', rust = '#b5402a', jade = '#19796d'
export function draw(ctx, p) {
  const { path, line, oval, box, grad } = kit(ctx)
  const left = ease(p,.29,.37) - ease(p,.431,.50) + ease(p,.71,.785) - ease(p,.84,.92)
  const right = ease(p,.465,.56) - ease(p,.595,.675) + ease(p,.86,.956)
  const pulse = Math.sin(p * tau * 6)

  box(0,0,640,400,0,grad(0,0,0,245,'#f5deac','#fff2d1'))
  for (let x=0;x<=640;x+=80) {
    box(x,0,2,241,1,'#eace9b')
    box(0,x,640,2,1,'#eace9b')
  }
  // Short split curtains at the back of the noodle shop.
  for (let x=-18;x<640;x+=85) {
    box(x,-15,84,59,[0,0,9,9],'#dfbc85')
    box(x,-20,84,58,[0,0,9,9],'#2b534e')
    box(x,24,84,4,0,'#86a38d')
  }

  function chef(x, first, change) {
    ctx.save()
    ctx.translate(x, 0)
    const apron = first ? rust : jade
    const skin = first ? '#eca069' : '#ffc48e'
    path('M-101 248 Q-98 169 -43 163 L43 163 Q98 169 101 248',cream)
    path('M-48 164 L-32 161 V182 H32 V161 L48 164 L52 204 Q55 221 73 229 V258 H-73 V229 Q-55 221 -52 204Z',apron)
    box(-19,136,38,38,10,skin)
    for (const side of [-1,1]) {
      ctx.save()
      ctx.scale(side,1)
      line('M75 217 Q82 222 84 236','#e5d6b4',4)
      ctx.restore()
    }
    ctx.font = 'bold 34px "Microsoft YaHei", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = cream
    ctx.fillText(first?'林':'周',0,219)
    ctx.translate(0,107 + 3*Math.sin(change*Math.PI))
    ctx.rotate(.035*pulse + (first ? .06 : -.06)*change)
    if (!first) oval(52,-20,28,33,ink)
    oval(0,-3,57,55,ink)
    for (const side of [-1,1]) oval(51*side,9,12,13,skin)
    box(-49,-35,98,88,40,skin)
    path(first ? 'M-53 0 Q-36 -9 -39 -25 L30 -23 Q42 -24 50 1 L51 -38 H-51Z' :
      'M-53 0 Q-20 -4 -8 -26 Q23 1 50 -4 V-42 H-51Z',ink)
    for (const side of [-1,1]) {
      oval(34*side,19,9,5,'#dc734c99')
      if (change>.75) line(`M${side*20-7} 9 q7 -10 14 0`,ink,4)
      else oval(side*20,7,4,5,ink)
      if (first) line(`M${side*20-7} -6 q7 -4 14 0`,ink,4)
    }
    line('M-10 24 Q0 34 10 24',ink,4)
    if (first) path('M-21 23 Q-20 12 0 17 Q20 12 21 23 Q8 26 0 22 Q-8 26 -21 23',ink)
    path('M-51 -19 L-53 -44 C-87 -54 -57 -98 -26 -80 C-17 -104 20 -102 28 -81 C61 -94 82 -52 54 -43 L50 -19 Q0 -28 -51 -19Z',cream,'#cdbd9a',3)
    line('M-52 -39 Q0 -47 52 -39 M-25 -73 L-21 -56 M23 -73 L20 -56','#e8d9b8',5)
    path('M-49 -34 Q0 -41 50 -34 V-25 Q0 -32 -49 -25Z',apron)
    ctx.restore()
  }
  chef(166,true,left)
  chef(474,false,right)
  box(0,232,640,168,0,grad(0,232,0,400,'#f0ba75','#d68a4d'))
  line('M0 232H640 M0 388H640','#ad5c36',6)

  function bowl(x) {
    ctx.save()
    ctx.translate(x,279)
    oval(3,64,53,9,'#150d1555')
    box(-27,46,54,18,6,'#a7cdc4',ink)
    path('M-60 0 C-56 74 56 74 60 0Z',grad(-58,0,58,0,'#c3e5d7',cream,cream,'#a8d2c8'),ink)
    line('M-56 14 C-50 35 50 35 56 14',jade,6)
    oval(0,0,60,21,cream,ink)
    oval(0,0,54,16,'#ae4826')
    for (let j=0;j<4;j++) line(`M-44 ${1+2*j} q18 ${-28+j*3} 42 -9 t45 4`,'#ffce57',4)
    oval(17,-2,19,12,cream)
    oval(17,-2,10,8,'#ff9721')
    for (const [u,v] of [[-29,-2],[-18,5],[-11,-7],[-36,-9],[-3,7]])
      box(u,v,8,6,1,'#448042')
    for (const u of [-21,5]) line(`M${u} -30 q${-13+pulse*6} -11 0 -23 t0 -21`,'#fff9dbd6',5)
    ctx.restore()
  }
  function plate() {
    oval(0,331,104,17,'#1e120f55')
    oval(0,309,112,33,'#d6c39e',ink)
    oval(0,303,114,33,cream,ink)
    oval(0,302,101,24,'#fbe2ba',rust,4)
    for (const [x,y,a] of [[-39,286,-.15],[36,283,.25],[-63,309,-.12],[65,311,.12],[0,317,0]]) {
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(a)
      path('M-35 -5 Q-31 -27 -20 -28 Q-13 -38 -5 -35 Q4 -42 11 -34 Q22 -35 26 -23 Q40 -6 33 0 Q6 16 -35 1Z',grad(0,-32,0,8,'#fffef0','#fff5c7','#e6b675'),'#854426',3)
      line('M-20 -27 l8 10 M-5 -34 l5 11 M11 -32 l1 11 M24 -23 l-2 9','#b8793b',3)
      ctx.restore()
    }
  }
  function station(x, two, amount) {
    ctx.save()
    ctx.translate(x,0)
    box(-147,255,294,116,20,'#683621')
    box(-147,248,294,115,20,'#9d5938',ink)
    box(-138,256,276,97,13,'#54352e')
    ctx.save()
    ctx.globalAlpha = 1-ease(amount,0,.55)
    ctx.translate(0,36*amount)
    if (two) { bowl(-67); bowl(67) } else bowl(0)
    ctx.restore()
    if (p<.84) {
      ctx.globalAlpha = ease(amount,.44,.95)
      ctx.translate(0,-44*(1-amount))
      plate()
    }
    ctx.restore()
  }
  station(166,true,left)
  station(474,false,right)
  if (p>=.84) {
    const transfer = ease(p,.84,.956)
    ctx.save()
    ctx.translate(166+308*transfer,-46*Math.sin(Math.PI*transfer))
    plate()
    ctx.restore()
  }
}
