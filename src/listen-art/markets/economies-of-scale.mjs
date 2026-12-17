import { kit, ease, tau } from './_shared.mjs'

export const alt = '揉面机转起来，烤好的面包从一个增加到三个。总花费从四枚金币增加到六枚，每个面包分到的却从四枚降到两枚。'
export const beats = [[0,0],[2,.18],[3,.32],[4,.47],[5,.57],[6,.8]]
const ink = '#502d27', cream = '#fff8dd'

export function draw(ctx, p) {
  const { box, oval, line, path, grad } = kit(ctx)
  box(0,0,640,400,0,grad(0,0,0,250,'#98ceb8','#dff1cc'))
  // Sunlight across the tiles.
  for (let x=0; x<640; x+=94) box(x,0,4,235,2,'#fff5d655')
  for (let y=34; y<235; y+=94) box(0,y,640,4,2,'#fff5d655')
  path('M550 0 H640 V101 L464 239 H227Z M471 0 H515 L184 239 H132Z','#fffad640')
  box(0,199,640,201,0,grad(0,201,0,400,'#f4c582','#e7a361'))
  line('M0 199H640 M0 385H640','#a46139',7)
  line('M0 299H640 M0 377H640','#c58049',3)
  const start = ease(p,.32,.40)
  const angle = tau * 7 * Math.max(0,p-.345) * start
  const swing = Math.sin(angle)

  function mixer() {
    oval(123,342,110,17,'#91533570')
    const red = grad(18,0,99,0,'#993429','#ff7960','#dd4633','#9e2a21')
    path('M22 325 Q39 251 29 96 H96 L88 277 L108 321Z',red,ink,4)
    box(18,305,197,36,15,'#bd3928',ink,4)
    box(25,310,180,10,5,'#fa7b55')
    oval(142,300,53,13,'#75271e',ink)
    oval(142,208,78,17,'#748c89',ink,4)
    // The dough wraps around the orbiting hook, then folds back into the bowl.
    const dx = swing*21
    const hook = `M143 114 V133 Q143 143 ${143+dx} 153 v20 q0 23 -20 16`
    line(hook,ink,15)
    line(hook,'#bed2c7',9)
    line(hook,cream,3)
    const pull = 11*Math.cos(angle)
    const dough = `M78 213 Q81 181 113 180 Q${128+dx} ${146-pull} ${150+dx} ${163-pull}
      C${183+dx} ${180-pull} 196 168 209 210 Q171 254 78 213`
    path(dough,grad(0,164,0,224,cream,'#ecb968'),'#9d6839')
    line(`M114 206 Q${157+dx} 203 ${154+dx} ${176-pull}`,'#db9d51',5)
    path('M64 208 Q142 235 220 208 Q217 309 143 305 Q70 307 64 208Z',
      grad(67,0,215,0,'#678488','#bfdcd1','#fffde7','#a6c5bc','#63898c'),ink,4)
    line('M66 211 Q142 235 219 211','#fffeed',5)
    line('M85 236 Q92 268 110 274','#fffcee',7)
    box(115,101,55,30,9,'#86a59c',ink,4)
    path('M18 95 Q12 41 70 40 H159 Q212 40 212 94 Q212 114 192 114 H40 Q18 114 18 95Z',
      grad(0,41,0,113,'#ff9373','#ec5138','#b53023'),ink,5)
    line('M37 73 Q44 54 69 54 H141','#ffbf8f',7)
    box(20,87,191,14,5,'#f8d597',ink)
    oval(59,93,23,23,'#6d352e',ink)
    oval(59,93,17,17,'#ffedc0')
    line(`M59 93 l${13*start} ${-13*(1-start)}`,ink,6)
    oval(181,93,9,9,start>.5?'#95ff92':'#925849',ink)
  }
  mixer()

  function loaf(x, arrival) {
    ctx.save()
    ctx.translate(x,207)
    oval(3,24,65,15,'#8b472960')
    path('M-57 8 Q-58 31 -33 31 H37 Q60 30 59 1 L58 -29 H-57Z','#b35524',ink,4)
    path('M-61 -18 C-65 -68 -25 -83 11 -82 Q60 -79 63 -32 Q68 13 26 15 H-33 Q-59 16 -61 -18Z',
      grad(0,-82,0,16,'#ffce63','#ef842a','#c9561e'),ink,4)
    for (const i of [-1,0,1]) {
      ctx.save()
      ctx.translate(i*32,Math.abs(i)*11)
      path('M-14 -69 Q-28 -48 6 -29 Q-5 -43 -4 -69Z','#ae481d')
      path('M-15 -69 Q-10 -46 7 -31 Q9 -54 -4 -69Z','#ffe49a')
      ctx.restore()
    }
    line('M-50 -25 Q-48 -5 -31 -2 M-20 -2 H-14','#ffb54a',5)
    for (const [u,v] of [[19,-7],[29,-17],[38,-11],[47,-22],[-8,-15]]) oval(u,v,3,2,'#913916')
    if (arrival<1) {
      ctx.globalAlpha=1-arrival
      for (const u of [-17,16]) {
        const drift = Math.cos(tau*p*5 + u*.03)
        line(`M${u} -100 q${-16+10*drift} -14 0 -28 t${drift*11} ${-28+10*drift}`,'#fffef0',6)
      }
    }
    ctx.restore()
  }

  function coin(x,y) {
    ctx.save()
    ctx.translate(x,y)
    path('M-45 -5 H45 V7 C45 31 -45 31 -45 7Z',grad(-45,0,45,0,'#d78211','#ffc52f','#f3a414','#c4750f'),ink,4)
    for (let i=-3;i<=3;i++) line(`M${i*11} ${17-i*i*.54} v-6`,'#b76811',3)
    oval(0,-5,45,18,'#ffd751',ink,4)
    oval(0,-5,36,13,'#ffe782','#e09a18',3)
    line('M-12 -12 L0 -5 L12 -12 M0 -5 V4 M-11 -4 H11 M-11 1 H11','#a95918',3)
    ctx.restore()
  }

  const spread = ease(p,.522,.642)
  const x = 431-137*spread
  const centers = [x,431+286*(1-ease(p,.551,.689)),568+294*(1-ease(p,.588,.733))]
  for (let i=0; i<3; i++) {
    loaf(centers[i], i===0 ? ease(p,.21,.39) : ease(p,.71,.89))
    oval(centers[i],363,51,11,'#9d552b66')
  }
  // The two extra coins raise total spending. Redistribute the original
  // top two coins one by one so the cost per loaf remains easy to follow.
  coin(x,340)
  coin(x,316)
  for (const i of [1,2]) {
    const u = ease(p,.69+i*.021,.755+i*.021)
    coin(centers[i],340+100*(1-u))
  }
  for (const i of [2,1]) {
    const t = ease(p,.803+(i-1)*.076,.884+(i-1)*.076)
    const top = 244 + i*24
    coin(x+(centers[i]-x)*t,top+(316-top)*t-76*Math.sin(t*Math.PI))
  }
}
