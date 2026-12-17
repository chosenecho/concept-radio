import { ease, kit, tau } from './_shared.mjs'

export const alt = '露台上的吉他声飘上楼，住户关了窗还是皱着眉睡不着。路人却停下脚步，笑着跟着节拍点头。'
export const beats = [[0,0],[2,.21],[3,.33],[4,.44],[5,.59],[6,.70],[7,.9]]
const navy = '#13213c', gold = '#ffdf79', cream = '#fff2c9', skin = '#ffb47c'
export function draw(ctx, p) {
  const {box, oval, path, line, grad} = kit(ctx)
  const beat = Math.sin(p*tau*12)
  const awake = ease(p,.452,.498)
  const closed = ease(p,.514,.576)
  const arrival = ease(p,.694,.819)
  const hum = ease(p,.817,.85)

  box(0,0,640,400,0,grad(0,0,0,400,'#17294a','#465282','#be8892'))
  for (const [x,y,r] of [[361,24,3],[431,74,2],[491,30,2],[606,92,3],[448,133,3],[388,94,2]]) {
    oval(x,y,r,r,cream)
  }
  oval(541,71,57,57,'#ffdd6c12')
  oval(541,71,46,46,'#ffdd6c15')
  path('M555 35 A39 39 0 1 0 578 89 Q531 93 555 35',gold)
  for (const [x,y,w] of [[310,252,98],[401,203,94],[484,246,72],[547,167,108]]) {
    box(x,y,w,400,0,'#2b3b60')
    box(x+15,y-19,w*.5,20,0,'#2b3b60')
    for(let j=0;j<3;j++) for(let i=0;i<2;i++) {
      box(x+16+30*i,y+17+34*j,12,19,1,(i+j)%3?'#566089':'#fac081')
    }
  }
  path('M330 388 Q325 338 388 346 Q409 302 447 338 Q510 287 566 322 Q640 252 662 302 V400H331Z','#1e384b')
  box(290,362,370,38,0,'#505176')
  line('M332 378 H460 M550 378 H630','#77739a',4)

  // Upstairs. The sash comes down after the first notes wake the resident.
  box(0,0,303,400,0,'#4d5477')
  box(288,0,15,400,0,'#333d5e')
  box(24,9,242,144,8,navy)
  box(33,18,224,128,3,'#303866')
  path('M33 18 H84 Q82 70 33 91Z M257 18 H210 Q202 65 257 94Z','#77669d')
  box(39,81,137,60,27,'#f4dfd1')
  ctx.save()
  ctx.translate(117,93-13*awake)
  ctx.rotate(-.21+.21*awake)
  oval(0,-3,47,43,navy)
  box(-37,-26,74,65,28,skin)
  path('M-40 -6 Q-48 -42 -79 -30 Q-33 -97 24 -43 Q41 -32 42 -9 Q11 -26 -40 -6Z','#5faab2')
  line('M-42 -8 Q-1 -27 40 -12',cream,9)
  oval(-78,-28,11,11,cream)
  oval(-36,9,9,10,skin)
  for(const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    if (awake>.38) {
      oval(15,8,4,6,navy)
      line('M8 0 L23 -6',navy,4)
      line('M10 18 Q17 21 23 15','#b96c52',3)
    } else line('M8 7 Q15 14 23 7',navy,4)
    ctx.restore()
  }
  if (awake>.38) line('M-8 28 Q0 19 8 28',navy,4)
  else oval(0,24,5,6,'#924237')
  ctx.restore()
  path('M56 145 Q67 115 136 118 Q183 78 257 107 V145Z','#348889')
  line('M65 139 Q80 119 137 125 Q192 85 251 111','#71c1b6',10)
  if(awake>.1) {
    ctx.save()
    ctx.globalAlpha=awake
    line('M180 54 l15 -18 M187 67 l23 -5 M169 43 l2 -16','#ff8e6b',6)
    ctx.restore()
  }
  ctx.save()
  ctx.beginPath()
  ctx.rect(33,18,224,128)
  ctx.clip()
  ctx.translate(0,-126*(1-closed))
  box(33,18,224,128,0,'#88bafe24')
  path('M33 78 L82 18 H99 L33 101Z M217 141 L256 86 V112 L231 141Z','#fffaff4a')
  box(211,18,7,127,0,'#98b1ce')
  box(33,139,224,7,0,'#98b1ce')
  ctx.restore()
  box(13,146,263,11,3,'#8381a1')

  // A warm pool of stage light below the bedroom.
  box(0,184,286,216,0,grad(0,180,0,400,'#c54532','#ffaf4e'))
  path('M104 178 H179 L273 400 H-2Z','#ffeb7955')
  for (let i=0;i<7;i++) {
    const x=i*43
    box(x,168,43,37,[2,2,19,19],i%2?'#f3b684':'#ad3638')
    box(x,167,43,20,0,i%2?cream:'#e95441')
  }
  path('M-4 400 V300 Q-2 248 37 237 Q32 271 23 281 Q57 256 67 277 Q43 308 31 308 Q56 291 70 307 L25 400Z','#2a584e')
  ctx.save()
  ctx.translate(126,275)
  path('M-69 125 Q-68 36 -27 24 H33 Q72 35 71 125Z','#216164')
  path('M-19 23 L5 66 L27 19Z',cream)
  ctx.save()
  ctx.rotate(-.11+.081*beat)
  oval(-6,-9,47,43,navy)
  box(-33,-26,74,63,29,'#d98054')
  oval(-35,3,10,10,'#d98054')
  line('M-13 1 q6 -7 12 0 M18 0 q6 -7 12 0',navy,4)
  oval(10,17,8,9,navy)
  path('M-49 -27 L-35 -59 Q-28 -67 -7 -61 L17 -61 Q34 -60 39 -26Z',navy)
  box(-43,-38,80,11,2,'#e55443')
  box(-65,-29,125,12,6,navy)
  ctx.restore()
  ctx.translate(-2,78)
  ctx.rotate(-.42)
  line('M52 -18 Q71 54 102 12','#216164',24)
  line('M83 28 L102 9','#d98054',18)
  path('M-53 0 C-53 -45 -12 -46 7 -31 C24 -18 33 -36 50 -27 C76 -14 72 24 50 29 C28 36 21 21 5 33 C-19 49 -53 40 -53 0Z','#eb8a31',navy,4)
  oval(5,0,18,18,navy,cream)
  box(32,-9,132,18,3,'#623534',navy)
  box(139,-13,37,26,5,'#ba5735',navy)
  for(const x of [146,158,170]) for(const side of [-1,1]) oval(x,side*15,4,4,cream)
  box(-31,-14,8,28,2,navy)
  line('M-26 -3H149 M-26 3H149',cream,2)
  box(90,-15,22,30,10,'#d98054')
  line('M-38 -52 Q-67 -32 -47 -9','#216164',26)
  const strum = 14*beat
  line(`M-46 -13 L-9 ${strum}`,'#d98054',19)
  oval(-7,strum,12,12,'#e89a61')
  ctx.restore()

  function note(x,y,angle,alpha) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.globalAlpha = alpha
    oval(-6,8,11,8,gold,navy,2)
    line('M3 7 V-22 Q9 -16 17 -13',gold,6)
    ctx.restore()
  }
  for(let i=0;i<3;i++) {
    const t=(p*4.7+i/3)%1
    const up = ease(p,.293,.433)
    const out = ease(p,.62,.79)
    const turn = up-out
    const x=214+(225-144*turn)*t + 60*turn*Math.sin(t*Math.PI)
    const y=254-(108+124*turn)*t+16*Math.cos(t*tau)+out*69*t
    note(x,y,.33*Math.sin(tau*t),Math.min(1,t*11,(1-t)*8))
  }

  // The foreground passerby steps into view, then nods in place.
  ctx.save()
  ctx.translate(758-245*arrival,262+7*Math.cos(arrival*5*Math.PI)*(1-arrival))
  path('M-86 152 Q-79 65 -41 56 H31 Q85 57 94 152Z','#ed883b',navy,4)
  line('M40 80 Q59 106 57 151',navy,16)
  ctx.save()
  ctx.rotate(.075 - hum*(.14+.09*beat))
  oval(47,-26,39,44,navy)
  oval(0,-10,63,62,navy)
  box(-59,-45,101,100,45,skin)
  path('M-67 -12 Q-38 -9 -14 -35 Q-2 -18 23 -11 Q22 22 42 33 Q76 15 47 -45 Q-29 -98 -67 -12Z',navy)
  oval(30,5,13,15,skin)
  oval(4,19,12,7,'#ec7b57')
  if (hum>.3) {
    line('M-51 5 q7 -12 14 0 M-16 4 q7 -12 14 0',navy,5)
    path('M-35 20 Q-21 25 -9 17 Q-17 47 -35 20Z',navy)
  } else {
    oval(-45,5,4,6,navy)
    oval(-12,4,4,6,navy)
    line('M-35 24 h12',navy,4)
  }
  ctx.restore()
  line('M-28 74 L-42 149','#bf3943',34)
  line('M-48 54 Q-6 78 43 48','#f25148',33)
  line('M-40 51 Q-5 68 28 51','#ff9063',5)
  if(hum>0) {
    ctx.globalAlpha=hum
    ctx.translate(-69,-88-5*beat)
    path('M0 24 C-58 -11 -19 -39 0 -14 C25 -41 54 -10 0 24Z','#ff6158',cream,3)
  }
  ctx.restore()
}
