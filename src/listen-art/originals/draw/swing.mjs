const ink = '#203f3b', teal = '#32877c', gold = '#efae39', red = '#c04b2b'
const peach = '#ffbf8a', warm = '#dc8458', cream = '#fffae9'
const { sin, cos, PI, acos, atan2, hypot, sqrt } = Math

function smooth(x) {
  const t = Math.max(0, Math.min(x, 1))
  return t * t * (3 - 2 * t)
}

// Constant tangential drive just after each reversal, then free motion.
// Match angular position and velocity at release.
function push(a) {
  const b = a + .18, q = .64
  const force = (sqrt(a*a + 2*(b*b-a*a)/(1-cos(q))) - a) / 2
  const peak = q + acos((force - (a + force) * cos(q)) / b)
  return {a,b,q,force,peak}
}
const beats = [.21,.39,.57,.75].map(push)
const duration = beats.reduce((sum, s) => sum+s.peak+PI, 0) - PI
function contact(a) {
  return [358+212*sin(a)-23*cos(a),42+212*cos(a)+23*sin(a)]
}

export function draw(ctx, p) {
  function fill(color, d) {
    ctx.fillStyle = color
    ctx.fill(new Path2D(d))
  }
  function line(color, w, d) {
    ctx.strokeStyle = color
    ctx.lineWidth = w
    ctx.stroke(new Path2D(d))
  }
  function oval(color, x, y, rx, ry=rx, angle=0) {
    ctx.beginPath()
    ctx.ellipse(x,y,rx,ry,angle,0,PI*2)
    ctx.fillStyle = color
    ctx.fill()
  }
  function at(x,y,angle,fn) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    fn()
    ctx.restore()
  }
  function bone(color,w,x,y,u,v) {
    line(color,w,`M${x} ${y}L${u} ${v}`)
  }
  ctx.lineCap = ctx.lineJoin = 'round'
  // A single branch, a low horizon and an unchanging camera give height cues.
  const sky = ctx.createLinearGradient(0,0,0,320)
  sky.addColorStop(0,'#f7e6c4')
  sky.addColorStop(.85,'#fff5dd')
  ctx.fillStyle = sky
  ctx.fillRect(0,0,640,400)
  oval('#ffd783',530,98,40)
  fill(cream,'M491 117Q500 105 518 109C534 84 569 91 575 106Q594 102 613 117Z M63 112Q83 88 112 93C135 65 169 77 175 93Q205 93 220 112Z')
  line('#547d6a',2.3,'M445 96q7 -2 11 4q1 -6 8 -8M467 77q5 -2 9 2q2 -5 7 -6')
  fill('#e2e3bf','M0 242Q87 201 170 239T364 257Q436 221 494 231T640 208V400H0')
  fill('#c3d6b6','M0 255Q60 236 153 253Q250 276 368 260T640 239V399H0')
  for (const [x,y,r] of [[45,258,27],[70,264,17],[581,268,10],[609,261,25],[639,245,30]]) {
    oval('#88b19a',x,y,r,r*1.6)
    line('#6d9a85',3,`M${x} 311V${y-10}m0 23l${r*.42} -14`)
  }
  fill('#e0de9f','M0 292Q149 269 321 289T640 284V400H0')
  fill('#f0df9e','M0 350Q325 280 640 319V400H0')
  fill('#c3cd86','M0 331Q70 330 156 366Q443 397 640 332V400H0')
  fill('#6b9266','M0 348Q82 343 170 400H0M494 400Q544 369 583 371Q582 344 605 347Q624 323 640 332V400')
  function leaf(color,x,y,a,l) {
    at(x,y,a,()=>fill(color,`M0 0Q${l*.28} ${-l*.55} ${l} 0Q${l*.55} ${l*.42} 0 0`))
  }
  for (const [x,y,a,l] of [[21,398,-1.7,80],[35,402,-1.27,62],[36,401,-.72,53],[567,406,-2.2,49],[582,402,-1.3,40],[624,408,-2.1,69],[616,406,-1.48,96],[614,403,-.88,68]]) {
    leaf(l>55?'#275949':teal,x,y,a,l)
  }
  for (const [x,y] of [[68,358],[87,368],[551,378],[572,352],[588,340]]) {
    line('#356752',2,`M${x} ${y}q-5 17 4 43`)
    oval(cream,x,y,8,3.5,.65)
    oval(cream,x,y,8,3.5,-.65)
    oval(gold,x,y,3)
  }
  line('#a9b770',2,'M127 326l-3 -5m6 5l3 -7M474 361l-2 -6m6 5l3 -5M501 317l3 -6m0 6l4 -3M255 378l-2 -5m6 5l4 -4')
  fill('#426856','M-2 342Q41 205 6 111L-5 95V0H421Q398 32 331 36Q95 54 53 107Q36 147 47 244Q49 321 75 337Z')
  fill('#284c42','M0 345Q39 201 7 135L0 84Q127 13 287 29Q71 52 44 100Q23 138 37 218L35 292L49 330L63 343Z')
  fill('#426856','M353 35Q423 36 479 2L423 13L464 -3H396Z')
  for (const [x,y,r] of [[9,45,74],[90,30,45],[151,15,42],[190,-1,37],[258,-21,45],[431,-22,45],[487,-23,39]]) {
    oval('#447c63',x,y,r*1.3,r)
    oval('#659568',x-9,y-12,r*1.28,r*.95)
  }
  for (const [x,y,a,l] of [[58,88,.24,29],[56,88,1.23,32],[135,47,1.1,21],[171,35,.52,34],[169,35,1.92,26],[231,20,.55,30],[407,23,1,24],[409,23,.2,29],[471,16,.35,27]]) {
    leaf(l>28?'#9bad5c':'#558757',x,y,a,l)
  }
  line('#b87e43',5,'M348 9l4 25m3 -25l3 24m4 -25l2 23m4 -23l2 23')
  line('#754d33',3,'M351 32L358 43L367 31')
  oval(ink,358,42,6)
  oval(gold,358,42,3)

  let t = p*duration, i = 0
  while (i<3 && t>=beats[i].peak+PI) t -= beats[i++].peak+PI
  const {a,b,q,force,peak} = beats[i]
  const angle = t<q ? force-(a+force)*cos(t) : b*cos(t-peak)
  const x = 358+250*sin(angle), y = 42+250*cos(angle)
  const velocity = t<q ? (a+force)*sin(t) : -b*sin(t-peak)
  const [backX,backY] = contact(angle)
  const [startX] = contact(-a)
  const step = i<3 ? contact(-b)[0]-startX-7.7 : 0
  const stance = startX-75-i*7.7
  const hip = stance+step*smooth((t-1.6)/3.25)
  const prep = smooth((t-peak-1.75)/1.37)
  const reach = smooth((t/q)**1.55)*(1-smooth((t-q)/1))
  const lean = .20-.04*(i+prep)+(.34+.09*i)*reach
  const shoulderX = hip+75*sin(lean), shoulderY = 268-75*cos(lean)
  const releaseAngle = force-(a+force)*cos(q)
  const release = contact(releaseAngle)
  const withdraw = smooth((t-q)/1.22)
  const restX = shoulderX+30, restY = shoulderY+46
  const target = contact(-b)
  const handX = t<q ? backX : release[0]+(restX-release[0])*withdraw+(target[0]-restX)*prep
  const handY = t<q ? backY : release[1]+(restY-release[1])*withdraw+(target[1]-restY)*prep
  oval('#c6b574',x,354,51-.18*(292-y),5)
  oval('#b8ae71',hip,356,72,6)

  function face() {
    oval(peach,0,0,21,22)
    oval(peach,19,5,5,4)
    oval('#f5916f',8,9,5,3.8)
    line(ink,2.3,'M12 0q2 -4 5 0')
    line('#893b31',1.9,'M14 12q3 2 5 -1')
    fill(ink,'M-19 11C-36 -18 -1 -39 18 -19L23 -8Q14 -8 6 -14Q7 -5 -6 -2L-9 10Z')
    oval(peach,-8,5,5,6)
  }
  // Plant each foot while the other steps back to meet the next return.
  for (const far of [true,false]) {
    const stride = smooth((t-(far?1.6:3.2))/1.65)
    const fx = stance+(far?-34:32)+step*stride
    const fy = 346-(step?9*sin(PI*stride):0)
    const knee = (hip+fx)/2+8+6*reach
    const trouser = far?'#183632':'#28534e'
    bone('#d47843',14,fx,fy+2,fx,fy-17)
    bone(trouser,28,hip,264,knee,303)
    bone(trouser,22,knee,303,fx,fy-13)
    at(fx,fy,0,()=>{
      fill(far?'#993f26':red,'M-9 -3Q-3 0 7 -3Q14 3 21 3Q25 3 25 10H-10Z')
      line(cream,3,'M-9 10H25')
    })
  }
  at(hip,268,lean,()=>{
    fill(teal,'M-28 0Q-23 -17 -23 -54Q-24 -91 7 -89Q30 -86 23 -47L25 2Q-5 10 -28 0')
    fill('#24685e','M-28 0Q-20 -15 -23 -65L-11 -58Q-4 -39 3 5Z')
    line('#75ad95',3,'M-24 -8Q-2 1 23 -5')
    bone(warm,16,2,-78,1,-98)
    fill(gold,'M-12 -87Q-7 -82 14 -85L21 -76Q4 -72 -16 -78Z')
    at(3,-108,atan2(y-75*cos(angle)-(268-108*cos(lean)),x-hip)*.65-lean,()=>{
      oval(ink,-23,-19,16)
      line(gold,4,'M-24 -7l10 -12')
      face()
      oval(gold,-8,11,3)
    })
  })
  const dx = handX-shoulderX, dy = handY-shoulderY
  const h = sqrt(Math.max(0,48**2-(dx*dx+dy*dy)/4))/hypot(dx,dy)
  const ex = shoulderX+dx/2-h*dy, ey = shoulderY+dy/2+h*dx
  bone('#206c62',24,shoulderX,shoulderY,ex,ey)
  bone(peach,13,ex,ey,handX,handY)
  bone('#409583',23,shoulderX-2,shoulderY-1,ex,ey)
  bone('#409583',19,ex,ey,ex+.44*(handX-ex),ey+.44*(handY-ey))
  at(handX,handY,t<q ? -angle : -releaseAngle*(1-withdraw)+withdraw*(1-prep)*1.55+b*prep,()=>{
    oval(peach,0,-2,7,12,-.15)
    line(peach,5,'M-6 2l-5 -8')
  })
  // Two short wakes taper off at each turning point.
  for (const r of [259,269]) {
    const opacity = smooth((velocity-.09)/.22)*smooth((angle+.05)/.22)
    if (!opacity) break
    const u = PI/2-angle+.14
    ctx.beginPath()
    ctx.arc(358,42,r,u,u+velocity*(r===259?.42:.23))
    ctx.strokeStyle = `rgba(213,146,66,${opacity})`
    ctx.lineWidth = r===259?3:2
    ctx.stroke()
  }
  at(x,y,-angle,()=>{
    line('#91704a',3,'M0 -250L-19 0')
    function leg(far) {
      const k = far ? 24 : 32
      bone(far?'#183632':ink,17,-5,-9,k,-9)
      at(k,-9,-.37-.36*angle+(far?.22:0),()=>{
        bone(cream,12,0,16,0,37)
        bone(far?'#183632':ink,16,0,0,0,21)
        line(red,2,'M-5 31h10')
        fill(far?'#984430':red,'M-8 35Q-1 38 6 35Q10 41 16 40Q25 40 23 48H-8Z')
        line(cream,3,'M-8 48H22')
        line(cream,2,'M10 40l-2 3')
      })
    }
    leg(true)
    fill('#76442e','M-29 0H30V8Q30 11 25 11H-25Q-29 11 -29 7Z')
    line('#cf8041',4,'M-27 1H28')
    leg(false)
    fill(red,'M-19 -9Q-22 -53 -8 -56Q14 -60 12 -29L15 -11Q-4 -5 -19 -9')
    fill('#983b24','M-20 -14L-21 -44Q-4 -21 12 -26L14 -15Z')
    at(-4,-73,.34*angle,()=>{
      face()
      fill(gold,'M-25 -5Q-29 -32 -9 -34Q12 -37 20 -16Z')
      oval('#f8bf48',-13,-35,9)
      line('#ffd263',10,'M-25 -4L18 -15')
      line('#d28324',2,'M-19 -7l1 6m5 -7l1 5m5 -7l1 5m5 -7l1 5m5 -7l1 5m5 -7l1 5')
    })
    fill('#e35a30','M-23 -48Q-22 -60 2 -54L8 -49Q-12 -45 -19 -39Z')
    line('#735339',3.6,'M0 -250L30 2')
    oval('#955434',30,2,5)
    bone(peach,11,4,-33,23,-57)
    line('#ef703d',15,'M-7 -43L6 -35L16 -47')
    oval(peach,23,-56,7,7.5)
    line(warm,1.5,'M24 -55l5 1m-6 2l4 1')
  })
  if (t<q+.16) {
    const flash = sin(PI*(.24+.76*t/(q+.16)))
    at(handX-12,handY-10,-angle,()=>{
      for (const r of [-2.55,-1.94,-1.35]) {
        bone('#e18a27',3*flash,13*cos(r),13*sin(r),(13+11*flash)*cos(r),(13+11*flash)*sin(r))
      }
    })
  }
}
