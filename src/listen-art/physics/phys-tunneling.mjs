import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '中央矗立着一堵高于粒子能量的厚重红砖高墙，上下两道对照：上方经典金色小球撞向高墙后原路弹回，墙后空无一物并亮起红叉；下方青色量子波包撞墙时在墙内呈指数衰减却未归零，墙右侧竟透出一缕较小的青色波包继续向前并亮起青色对勾。'
export const beats = [[0, 0], [2, .25], [4, .54], [6, .78]]

function drawWaveSegment(ctx, xStart, xEnd, cy, phaseShift, ampFn, color, width = 3.2) {
  ctx.save()
  ctx.beginPath()
  for (let x = xStart; x <= xEnd; x += 2) {
    const a = ampFn(x)
    const y = cy + Math.sin(x * 0.14 - phaseShift) * a
    if (x === xStart) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Shared tall thick energy barrier wall in center (x=286..354, rests solidly on tabletop y=326)
  const wallL = 286
  const wallW = 68
  const wallR = wallL + wallW // 354
  const wallT = 40
  const wallB = 326

  // Horizontal dashed lane divider (left and right of wall)
  ctx.save()
  ctx.setLineDash([7, 6])
  paint(`M36 184H${wallL - 8}`, null, '#c6b89e', 1.8)
  paint(`M${wallR + 8} 184H604`, null, '#c6b89e', 1.8)
  ctx.restore()

  // ================= CENTER TALL BARRIER WALL =================
  // Tabletop contact shadow
  oval(320, 328, 48, 8, '#8c765833')
  // Solid terracotta energy barrier
  box(wallL, wallT, wallW, wallB - wallT, 8, grad(wallL, wallT, wallR, wallT, '#d96b4d', red), ink, 3)
  // Subtle horizontal brick/energy courses on upper solid portion
  for (let y = wallT + 26; y <= 176; y += 26) {
    paint(`M${wallL + 4} ${y}H${wallR - 4}`, null, '#8f2f1844', 1.8)
  }
  // Cutaway translucent window in lower half of the wall to reveal exponential wave decay inside!
  const winT = 204
  const winH = 98
  box(wallL + 4, winT, wallW - 8, winH, 4, '#fff6ebcc', '#8f2f1888', 1.8)

  // ================= TOP LANE: CLASSICAL BALL (BOUNCES BACK + RED X) =================
  const trackY = 148
  const ballR = 16
  // Classical floor track on left and right of wall
  paint(`M44 ${trackY}H${wallL - 2}`, null, '#8c7e6c', 3)
  paint(`M${wallR + 2} ${trackY}H596`, null, '#b5a792', 2.4)

  const hitU = ease(0.04, 0.24, p)
  const bounceU = ease(0.24, 0.42, p)
  const startBallX = 82
  const impactX = wallL - ballR - 2 // 268 (strictly outside wall!)
  const restBounceX = 144
  const ballX = bounceU <= 0
    ? startBallX + (impactX - startBallX) * hitU
    : impactX - (impactX - restBounceX) * bounceU
  const ballY = trackY - ballR

  // Impact spark arcs when ball slams into the wall (p=0.22..0.34)
  const sparkA = ease(0.22, 0.25, p) * (1 - ease(0.28, 0.35, p))
  if (sparkA > 0.01) {
    ctx.save()
    ctx.globalAlpha = sparkA
    paint(`M${wallL - 6} ${ballY - 12}L${wallL - 18} ${ballY - 22}`, null, gold, 3.2)
    paint(`M${wallL - 6} ${ballY}L${wallL - 20} ${ballY}`, null, gold, 3.2)
    paint(`M${wallL - 6} ${ballY + 12}L${wallL - 18} ${ballY + 22}`, null, gold, 3.2)
    ctx.restore()
  }

  // Rebound U-turn trajectory arrow above classical ball (stays 100% solid at p=0.78!)
  const reboundArrowA = ease(0.26, 0.38, p)
  if (reboundArrowA > 0.01) {
    ctx.save()
    ctx.globalAlpha = reboundArrowA
    paint(`M110 92H254Q268 92 268 102Q268 112 254 112H166`, null, red, 3.2)
    paint('M176 105L164 112L176 119', null, red, 3.2)
    ctx.restore()
  }

  // Classical gold sphere (never penetrates the wall!)
  oval(ballX, trackY - 1, ballR * 0.8, 3.5, '#8c765833')
  oval(ballX, ballY, ballR, ballR, grad(ballX - 7, ballY - 8, ballX + 8, ballY + 8, '#ffe28f', gold, '#c77f1d'), ink, 2.6)
  oval(ballX - 5, ballY - 6, 4.2, 3, '#ffffffcc')

  // Right side of top lane: empty + crisp Red X badge
  const xBadgeA = ease(0.32, 0.42, p)
  if (xBadgeA > 0.01) {
    ctx.save()
    ctx.globalAlpha = xBadgeA
    oval(476, 114, 22, 22, '#fdf2ee', red, 3)
    paint('M466 104L486 124M486 104L466 124', null, red, 3.6)
    ctx.restore()
  }

  // ================= BOTTOM LANE: QUANTUM WAVE PACKET (TUNNELS THROUGH + TEAL CHECK) =================
  const waveCy = 253
  // Center equilibrium axis line across left, inside wall window, and right
  paint(`M44 ${waveCy}H${wallL - 2}`, null, '#a8b8b3', 1.8)
  paint(`M${wallL + 6} ${waveCy}H${wallR - 6}`, null, '#c99b8e', 1.5)
  paint(`M${wallR + 2} ${waveCy}H596`, null, '#a8b8b3', 1.8)

  const incGrow = ease(0.36, 0.54, p)
  const decayGrow = ease(0.50, 0.66, p)
  const transGrow = ease(0.60, 0.74, p)
  const phaseShift = p * Math.PI * 10

  // 1) Tall incident teal wave packet on left of wall
  if (incGrow > 0.01) {
    const incEnd = 56 + (wallL - 56) * incGrow
    drawWaveSegment(
      ctx, 56, incEnd, waveCy, phaseShift,
      (x) => {
        // Gentle bell envelope peaking near the middle-right of left lane, meeting wall cleanly at amp=30
        const u = (x - 56) / (wallL - 56)
        return 32 * Math.sin(Math.min(1, u * 1.15) * (Math.PI / 2))
      },
      teal, 3.6
    )
    // Forward arrow above incident wave
    paint('M136 206H204M194 199L205 206L194 213', null, teal, 2.8)
  }

  // 2) Exponentially decaying evanescent curve INSIDE the barrier wall (never drops to 0!)
  if (decayGrow > 0.01) {
    const decEnd = wallL + 2 + (wallW - 4) * decayGrow
    // Soft shaded exponential envelope
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(wallL + 2, waveCy)
    for (let x = wallL + 2; x <= decEnd; x += 2) {
      const u = (x - wallL) / wallW
      const env = 30 * Math.exp(-1.25 * u)
      ctx.lineTo(x, waveCy - env)
    }
    for (let x = decEnd; x >= wallL + 2; x -= 2) {
      const u = (x - wallL) / wallW
      const env = 30 * Math.exp(-1.25 * u)
      ctx.lineTo(x, waveCy + env)
    }
    ctx.closePath()
    ctx.fillStyle = '#32877c28'
    ctx.fill()
    ctx.restore()

    // Upper & lower exponential decay envelope curves (classic textbook signature!)
    ctx.save()
    ctx.beginPath()
    for (let x = wallL + 2; x <= decEnd; x += 2) {
      const u = (x - wallL) / wallW
      const y = waveCy - 30 * Math.exp(-1.25 * u)
      if (x === wallL + 2) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = red
    ctx.lineWidth = 2.6
    ctx.stroke()
    ctx.restore()

    // Oscillating wave inside the barrier following the decaying envelope
    drawWaveSegment(
      ctx, wallL + 2, decEnd, waveCy, phaseShift,
      (x) => 30 * Math.exp(-1.25 * ((x - wallL) / wallW)),
      teal, 2.8
    )
  }

  // 3) Smaller transmitted teal wave packet emerging on the right side of the wall!
  if (transGrow > 0.01) {
    const transEnd = wallR + (530 - wallR) * transGrow
    drawWaveSegment(
      ctx, wallR, transEnd, waveCy, phaseShift,
      (x) => {
        const u = (x - wallR) / (530 - wallR)
        const tailFade = u > 0.78 ? 1 - (u - 0.78) / 0.22 : 1
        return 10.5 * Math.max(0.25, tailFade)
      },
      teal, 3.2
    )
    // Forward teal arrow showing continued motion after tunneling
    if (transGrow > 0.45) {
      const arrA = ease(0.64, 0.73, p)
      ctx.save()
      ctx.globalAlpha = arrA
      paint('M410 222H472M463 216L473 222L463 228', null, teal, 2.8)
      ctx.restore()
    }
  }

  // Crisp Teal Checkmark badge on right side of bottom lane (100% solid by p=0.75)
  const okBadgeA = ease(0.66, 0.75, p)
  if (okBadgeA > 0.01) {
    ctx.save()
    ctx.globalAlpha = okBadgeA
    oval(564, waveCy, 22, 22, '#eaf7f4', teal, 3)
    paint('M553 253L561 261L576 244', null, teal, 3.6)
    ctx.restore()
  }

  // Tabletop minimal contrast pills (left: bounced ball + X, right: wave passing wall + check)
  const pillA = ease(0.66, 0.74, p)
  if (pillA > 0.01) {
    ctx.save()
    ctx.globalAlpha = pillA
    // Left pill
    box(114, 344, 152, 36, 18, paper, ink, 2.2)
    oval(146, 362, 8, 8, gold, ink, 1.8)
    box(176, 351, 10, 22, 2, red, ink, 1.6)
    paint('M222 355L236 369M236 355L222 369', null, red, 3)

    // Right pill
    box(374, 344, 152, 36, 18, paper, ink, 2.2)
    paint('M392 362Q400 351 408 362T424 362', null, teal, 2.8)
    box(432, 351, 10, 22, 2, red, ink, 1.6)
    paint('M446 362Q452 357 458 362T470 362', null, teal, 2.4)
    paint('M486 362L493 369L506 354', null, teal, 3)
    ctx.restore()
  }
}
