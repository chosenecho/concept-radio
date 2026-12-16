import { brushes, ink, milk, step, tau } from './_shared.mjs'

export const alt = '开窗后冷风吹进来，温度柱降到绿带下方，暖气启动。关窗后温度回升到绿带上沿，暖气自动停止。'
export const beats = [[0,0],[1,.084],[2,.20],[3,.303],[4,.447],[5,.543],[6,.725],[7,.871]]

export function draw(ctx,p) {
  const {oval,box,grad,shape,local} = brushes(ctx)
  const phase = (a,b,c,d)=>step(p,a,b)-step(p,c,d)
  const open = 1-step(p,.039,.096)+phase(.303,.366,.543,.59)+step(p,.786,.847)
  const heating = phase(.018,.042,.158,.176)+phase(.462,.48,.68,.70)+step(p,.911,.939)
  const chill = 1-step(p,.064,.162)+phase(.345,.451,.571,.681)+step(p,.817,.902)
  const wood = '#955138'
  const brass = grad(0,173,0,355,'#f8e6b2','#cf9060','#815042')
  box(0,0,640,400,0,grad(0,0,640,340,'#f8e1bb','#fff1d3','#efc58d'))
  ctx.save()
  ctx.globalAlpha = chill*.53
  box(0,0,640,400,0,grad(0,0,640,340,'#99d5eb','#bcdedc','#dfedd7'))
  ctx.restore()
  shape('M405 0L640 244V335H478L264 92Z','#fffbe43d')
  box(0,322,640,78,0,'#b47750')
  box(0,330,640,70,0,grad(0,320,0,400,'#ddb079','#fbd690'))
  shape('M0 348H640M0 380H640M21 330L-12 356M472 330L525 400M242 348L235 380',null,'#ad714b88',2)
  box(0,306,640,20,0,'#bd784c')
  box(0,306,640,7,0,'#ffdf9b')
  oval(253,355,228,19,'#72432340')

  // Snowy landscape behind two sliding sashes, with one moving over the other.
  box(31,-44,399,203,12,'#69423728')
  box(22,-55,393,196,10,wood)
  box(32,-51,374,188,4,grad(0,0,0,134,'#70b5c9','#bfe6eb','#ecfaf1'))
  shape('M33 92Q125 22 255 96Q369 47 405 61V135H33Z','#ddf2f3')
  for (const [x,y,k] of [[76,110,.9],[372,108,.76],[135,116,1.3],[276,131,.73],[335,122,1.22]]) {
    local(x,y,0,()=>{
      ctx.scale(k,k)
      box(-4,-28,8,35,2,wood)
      for(let i=0;i<3;i++) {
        local(0,-81+i*18,0,()=>{
          ctx.scale(.73+i*.2,1)
          shape('M0 0Q-10 21 -29 33Q0 42 29 33Q11 20 0 0','#367272')
          shape('M0 -4Q-9 12 -21 22Q-11 24 0 18Q9 24 21 22Z','#f6fffa')
        })
      }
    })
  }
  shape('M32 117Q119 102 190 123Q339 94 406 117V140H32Z','#fcfff6')
  for (let i=0;i<22;i++) oval(44+i*79%341,(i*37+125*p)%135,3,3,'#fffffa')
  ctx.save()
  ctx.beginPath()
  ctx.rect(32,0,374,136)
  ctx.clip()
  for(const x of [32,214-176*open]) {
    local(x,0,0,()=>{
      box(0,-30,191,164,0,'#cae9e94f',wood,10)
      shape('M14 125L105 0H136L45 125ZM57 125L149 0H162L71 125Z','#fffefa4d')
      box(0,-11,8,141,1,'#e1a36b')
    })
  }
  ctx.restore()
  box(388-176*open,44,20,49,7,ink)
  box(393-176*open,50,7,31,3,'#f8c572')
  box(6,134,425,21,6,wood)
  box(6,132,425,10,5,'#efb86e')
  shape('M12 133H426',null,milk,3)

  ctx.save()
  ctx.globalAlpha = open
  for(const [i,d] of [
    'M280 65C391 66 385 164 467 135C501 122 463 97 451 116',
    'M253 86C332 81 349 174 420 156',
    'M310 49C376 43 396 117 432 107',
  ].entries()) {
    shape(d,null,'#267996',10)
    ctx.setLineDash([48,52])
    ctx.lineDashOffset = -p*1480-i*20
    shape(d,null,'#e8ffff',6)
    ctx.setLineDash([])
  }
  ctx.restore()

  // Thermostat target band stays fixed as the room cools and warms.
  shape('M539 220V265Q539 277 527 277H418',null,ink,12)
  shape('M539 220V265Q539 277 527 277H418',null,'#79a19a',6)
  box(498,36,108,206,38,'#753d272d')
  box(487,24,106,206,37,'#d29968',ink,5)
  box(487,20,106,202,38,milk,ink,5)
  box(499,63,82,48,8,'#ace2bf')
  shape('M501 63H579M501 111H579',null,'#27867a',5)
  box(523,35,34,141,17,'#d3d8c4',ink,5)
  oval(540,178,31,31,'#d3d8c4',ink,5)
  box(526,122,28,55,3,'#d3d8c4')
  box(530,56+79*chill,20,126-79*chill,10,'#de492c')
  oval(540,178,23,23,'#de492c')
  shape('M525 177Q525 168 533 165',null,'#ffdb97',5)
  shape('M535 47V149',null,'#fffefa7d',4)

  for(const x of [118,361]) {
    box(x,307,29,48,9,ink)
    box(x+6,307,14,40,4,'#63857a')
  }
  box(18,234,436,34,9,brass,ink,5)
  box(22,293,446,27,9,brass,ink,5)
  box(11,210,36,61,8,brass,ink,5)
  box(5,202,49,23,8,'#b74428',ink,5)
  box(432,221,38,58,13,milk,ink,5)
  oval(451,243,12,12,ink)
  oval(451,243,8,8,heating>.35?'#f96324':'#91ad96')
  for(let i=0; i<8; i++) {
    const x = 53+i*47
    box(x,202,45,135,19,grad(x,0,x+44,0,'#cfe0d6','#fff7e5','#88aba2'),ink,5)
    ctx.save()
    ctx.globalAlpha = heating
    box(x+2,204,41,131,17,grad(x,0,x+44,0,'#de431f','#ff9942','#ea4b1a','#a62a13'))
    ctx.restore()
    shape(`M${x+12} 249V221q0 -7 8 -7`,null,'#fff9c9',6)
    box(x+21,242,9,78,5,'#42241127')
  }
  ctx.save()
  ctx.globalAlpha = heating
  for(let i=0;i<3;i++) {
    const x = 120+i*92
    const a = 9*Math.sin(p*tau*12+i)
    const d = `M${x} 189 c${-20+a} -26 24 -39 ${a} -67`
    shape(d,null,milk,15)
    shape(d,null,'#e34a1c',8)
  }
  ctx.restore()
}
