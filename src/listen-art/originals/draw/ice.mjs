// Keep the floating ice anchored at the waterline while both faces recede.
export function draw(ctx, p) {
  const tau = 2 * Math.PI
  const ease = x => {
    const t = Math.max(0, Math.min(1, x))
    return t*t*(3-2*t)
  }
  const sun = .5 + .5 * Math.sin(p * tau * 3)
  const ice = Math.pow(1 - ease((p - .035)/.59), .46)
  const level = 208 - 132 * ease((p - .65)/.29)
  const ink = '#203f3b'
  const white = '#fffef3'
  ctx.lineCap = ctx.lineJoin = 'round'

  function grad(x,y,u,v,...colors) {
    const g = ctx.createLinearGradient(x,y,u,v)
    colors.forEach((c,i) => g.addColorStop(i/(colors.length-1), c))
    return g
  }
  function path(shape, fill, line, width=2) {
    const a = typeof shape === 'string' ? new Path2D(shape) : shape
    if (fill) { ctx.fillStyle=fill; ctx.fill(a) }
    if (line) { ctx.lineWidth=width; ctx.strokeStyle=line; ctx.stroke(a) }
  }
  function oval(x,y,w,h,...colors) {
    const a = new Path2D()
    a.ellipse(x,y,w,h,0,0,tau)
    path(a,...colors)
  }
  function gleam(x,y,r) {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(r,r)
    path('M0 -1.4 Q.1 -.1 1 0 Q.1 .1 0 1.4 Q-.1 .1 -1 0 Q-.1 -.1 0 -1.4',white)
    ctx.restore()
  }

  // Slanting light, warm wall, cool tabletop.
  path('M0 0H640V400H0Z',grad(0,140,630,10,'#ffda81','#fff0bd','#f4deb7'))
  path('M0 0H116L535 309H312Z M163 0H235L614 289H558Z',grad(0,0,400,265,'#fff5bc55','#ffffdcd5'))
  path('M0 267H640V400H0Z',grad(0,267,0,400,'#73b7a0','#a3cfad'))
  path('M0 267H271L472 400H132Z M325 267H404L587 400H505Z','#fff2a560')
  oval(85,76,65+sun*4,65+sun*4,'#fff6c559')
  ctx.save()
  ctx.translate(85,76)
  for(let i=0;i<12;i++) {
    path('M0 -46V-'+(53+sun*5),null,'#efae39',5)
    ctx.rotate(tau/12)
  }
  ctx.restore()
  oval(85,76,36,36,grad(55,40,98,115,'#ffce36','#f69119'))
  path('M63 62Q69 53 79 51',null,'#fff2a9',4)
  path('M195 342L386 293Q535 292 640 342V395Q456 397 277 371Z','#30837788')
  path('M429 312Q559 318 632 370Q585 343 470 341L518 356L388 336Z','#aadebd')
  oval(330,348,155,28,'#17665988')
  oval(325,342,151,27,'#144e4b92')

  // Back wall of a heavy tumbler, followed by water and its surface.
  const glass = 'M151 91C151 53 501 53 501 91L476 336C473 380 180 380 176 336Z'
  path(glass, grad(148,80,500,87,'#fffef2cd','#fff9d845','#ffffee56','#b8dbc08f','#fffadbcc'),ink,4)
  oval(326,91,175,28,'#fffae87d',ink,3)
  oval(326,91,168,23,null,'#fffef6',4)
  path('M160 155L178 337C188 378 467 374 474 336L492 155V167L326 190L160 167Z',
    grad(0,160,0,370,'#fffee600','#7aa49268','#215f58b8','#72c7b2','#f8ffe2'))
  const water = 'M167 160L184 321C193 360 455 360 468 321L485 160Z'
  path(water,grad(320,169,348,349,'#53c6c6','#309ea3','#338786','#75d3be'))
  path(water,grad(168,0,485,0,'#11495680','#99fffb29','#88f1ff20','#12526468'))
  oval(326,160,159,26,grad(291,130,297,186,'#6fc8c0','#b0f2e0'),'#236864',2.5)
  path('M188 311Q251 332 352 303Q301 327 226 327L266 338Q189 332 188 311 M331 342Q419 313 463 317Q432 324 420 334Z','#c0fff486')

  // Spreading reflections outlast the last sliver by a fraction of a second.
  for (const start of [.11,.275,.42,.55]) {
    const u = (p-start)/.134
    if (u<=0 || u>=1) continue
    ctx.save()
    ctx.globalAlpha *= .76*Math.sin(Math.PI*u)
    const radius = 103*ice + (1-ice)*95*Math.sqrt(u)
    oval(278,159,radius,radius*.21,null,'#e3fff9',2.2)
    ctx.restore()
  }

  // Round the silhouette more and more as the corners melt away.
  if (ice > .0001) {
    const x = 278 + 4*Math.sin(tau*1.7*p)
    const y = 159 + 1.4*Math.sin(tau*3*p)
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(ice,ice)
    ctx.rotate(.034*Math.sin(tau*2*p))
    oval(0,0,107,23,null,'#f2fff3bd',3)
    const r = 19 + (1-ice)*55
    const solid = new Path2D()
    solid.moveTo(-47,-39)
    for (const a of [[-5,-55,87,-22],[87,-22,79,96],[79,96,5,135],
        [5,135,-76,102],[-76,102,-89,-23],[-89,-23,-5,-55]]) {
      solid.arcTo(...a,r)
    }
    solid.closePath()
    ctx.save()
    ctx.clip(solid)
    path(solid,grad(-51,-19,-12,113,'#ffffff','#c1f4ff','#72cfe4'))
    path('M4 13L93 -29L90 120L5 149Z',grad(30,0,64,117,'#b1eaff','#66c1df','#3294b2'))
    path('M-90 -23L4 13L90 -23V-59H-90Z',grad(0,-52,15,10,'#fffef4','#e7ffff'))
    path('M-88 -11L4 24L87 -11L87 -21L4 13L-89 -23Z','#ddffff')
    path('M-89 -20L4 13L87 -21 M4 13L5 136',null,'#ffffff',5)
    path('M-83 -16L-74 92L-54 107L-69 2Z M-64 86L-40 103L-21 99L-2 121L-64 102Z M10 121L66 82L77 45L76 94Z M6 21L33 8L8 87Z','#f5fffc90')
    path('M-70 -23L-9 -47L33 -34L-15 -34Z M36 0L-4 -17L-41 -8L2 7Z','#a6e5ee66')
    path('M-77 75L-34 5L-11 15L-70 99Z M-54 100L-4 24L-7 44Z M33 96L69 9L66 41Z','#f6fffc63')
    path('M-90 -6Q-12 33 23 19L90 -8',null,'#3cacc077',3)
    path('M-90 -8Q-12 31 23 17L90 -10',null,'#fff',3)
    path(solid,grad(-90,0,90,0,'#0286be42','#c9faff00','#f6ffff00','#0286be25'))
    for(const [u,v,s] of [[-27,72,6],[-18,60,2],[-41,83,3],[52,43,4],[43,55,2]]) {
      oval(u,v,s,s,'#e4ffff70','#fff',1.5)
    }
    ctx.restore()
    path(solid,null,'#efffff',4)
    gleam(-53,-35,10+sun*4)
    ctx.restore()
  }

  // The red column is anchored to the long graduation throughout melting.
  const stem='M395 248V53A22 22 0 0 1 439 53V248A32 32 0 1 1 395 248Z'
  path(stem,grad(395,0,440,0,'#b8dcd2','#fffff7','#fffae7','#e9e3cf'),ink,4)
  path('M401 65V53Q401 40 413 38',null,'#ffffff',4)
  path('M412 64V270',null,'#938f7a',16)
  path('M412 64V270',null,'#ffefd9',12)
  for(let i=0;i<16;i++){
    const y=64+12*i
    path('M434 '+y+'h'+(i%3===0?-11:-5),null,i===12?'#c04b2b':ink,i===12?4:2)
  }
  const red=grad(396,263,431,285,'#f86132','#d83720','#ae2b19')
  path('M412 272V'+(level+5),null,'#dd4024',12)
  path('M410 248V'+(level+5),null,'#ff9162',3)
  oval(417,271,22,22,red)
  path('M402 268Q404 261 409 260',null,'#ffd9ae',4)

  // The lip and glancing reflections are on the near side of the glass.
  path('M151 91C151 130 501 130 501 91',null,grad(380,0,450,0,'#44857a','#44857a36','#44857a'),3)
  path('M151 88C151 126 501 126 501 88',null,grad(380,0,450,0,white,'#fffef33d',white),5)
  path('M167 160C170 190 479 198 485 160',null,grad(380,0,450,0,'#edfff6cd','#edfff633','#edfff6cd'),3)
  path('M158 102L180 333Q182 352 240 355Q194 344 192 324L173 111Z M182 118L194 241L194 117Z','#fffef2bf')
  path('M490 107L466 334Q459 351 368 358Q455 344 455 328L475 113Z','#f4ffeba8')
  path('M187 302L191 328M209 345Q239 355 307 356',null,'#fffdf0',4)
  for (const [x,y,r] of [[213,282,5],[205,267,2],[364,273,3],[352,294,5],[338,308,2],[259,305,3]]) {
    oval(x,y,r,r,'#dbffff44','#ebffefd9',1.5)
  }
  gleam(165,102,10+sun*3)
  gleam(464,331,7)
}
