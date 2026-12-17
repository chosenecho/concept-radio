import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '一只大机械飞轮四周分布四个循环环节图标：起初小手使劲推动，飞轮沉重缓慢转动；积攒几圈动量后，小手撤离，金色速度环亮起，飞轮靠惯性越转越快进入自驱动飞旋。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawStarIcon(ctx, b, cx, cy, rOuter, rInner) {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? rOuter : rInner
    pts.push(`${i === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`)
  }
  b.paint(pts.join('') + 'Z', gold, ink, 1.8)
}

function drawCycleStation(ctx, b, x, y, kind, litU) {
  const { oval, box, paint } = b
  const bg = litU > 0.5 ? '#fff8e2' : paper
  const ringCol = litU > 0.5 ? teal : '#9eb2ac'
  if (litU > 0.2) {
    ctx.save()
    ctx.globalAlpha = litU * 0.45
    oval(x, y, 31, 31, '#efae3944', gold, 2)
    ctx.restore()
  }
  oval(x, y, 25, 25, bg, ringCol, 2.8)

  if (kind === 0) {
    // Top-left: Better experience (golden star)
    drawStarIcon(ctx, b, x, y, 12, 5.5)
  } else if (kind === 1) {
    // Top-right: Traffic growth (3 little user dots)
    oval(x - 7, y - 4, 4, 4, teal, ink, 1.5)
    oval(x + 7, y - 4, 4, 4, teal, ink, 1.5)
    oval(x, y - 6, 4.5, 4.5, gold, ink, 1.5)
    paint(`M${x - 12} ${y + 9}Q${x - 7} ${y + 2} ${x - 2} ${y + 9}Z`, teal, ink, 1.4)
    paint(`M${x + 2} ${y + 9}Q${x + 7} ${y + 2} ${x + 12} ${y + 9}Z`, teal, ink, 1.4)
    paint(`M${x - 6} ${y + 11}Q${x} ${y + 2} ${x + 6} ${y + 11}Z`, gold, ink, 1.5)
  } else if (kind === 2) {
    // Bottom-right: Scale efficiency (stacked boxes / coins)
    box(x - 11, y + 3, 22, 7, 2, teal, ink, 1.6)
    box(x - 9, y - 4, 18, 7, 2, gold, ink, 1.6)
    box(x - 6, y - 11, 12, 7, 2, '#f5d478', ink, 1.6)
  } else {
    // Bottom-left: Lower cost / price (downward arrow badge)
    paint(`M${x} ${y - 11}V${y + 9}M${x - 8} ${y + 2}L${x} ${y + 10}L${x + 8} ${y + 2}`, null, teal, 3.2)
  }
}

function drawPushHand(ctx, b, x, y, alpha, strain) {
  if (alpha <= 0.01) return
  const { paint, box } = b
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  // Sleeve reaching from left
  paint('M-76 14L-18 -2L-12 24L-70 42Z', '#3b6461', ink, 2.4)
  // Pushing palm / fist pressing right-upward against rim lug
  box(-20, -14, 30, 32, 10, '#f4c7a3', ink, 2.4)
  paint('M-4 -4H6M-4 6H6', null, '#b88360', 2)
  // Red effort / strain ticks while pushing heavy wheel
  if (strain > 0.1) {
    ctx.globalAlpha = alpha * strain
    paint('M-16 -24L-22 -34M-4 -27L-6 -38M8 -24L14 -34', null, red, 2.4)
  }
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad, at } = b

  // Warm editorial backdrop + desk surface
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  const cx = 296, cy = 186, rOuter = 94, rInner = 74

  // Smooth accelerating angular position theta(p):
  // Slow heavy start -> steady acceleration -> rapid self-sustaining spin
  const theta = 1.6 * p + 9.5 * p * p + 12.0 * p * p * p
  const speedU = ease(.24, .72, p)
  const selfDriveU = ease(.54, .72, p)

  // Ground shadow under pedestal
  oval(cx, 330, 88, 9, '#8c765830')

  // Sturdy A-frame mechanical pedestal standing on the desk (y=186..326)
  paint(`M${cx - 56} 326L${cx - 18} ${cy}H${cx + 18}L${cx + 56} 326Z`, '#d9cbb2', ink, 3)
  box(cx - 68, 314, 136, 14, 6, '#5c7c77', ink, 2.8)
  oval(cx - 52, 321, 3, 3, paper)
  oval(cx + 52, 321, 3, 3, paper)

  // --- GOLDEN SPEED RINGS & MOTION STREAKS (light up as momentum peaks) ---
  if (selfDriveU > 0.02) {
    ctx.save()
    ctx.globalAlpha = selfDriveU
    // Outer soft golden halo
    oval(cx, cy, rOuter + 14, rOuter + 14, '#efae3924', gold, 3.2)
    // Dynamic curved golden speed arcs spinning clockwise outside rim
    for (let k = 0; k < 4; k++) {
      const a0 = theta * 0.7 + k * (Math.PI / 2)
      const a1 = a0 + 0.78
      ctx.beginPath()
      ctx.arc(cx, cy, rOuter + 24, a0, a1)
      ctx.strokeStyle = k % 2 === 0 ? gold : '#d98a1e'
      ctx.lineWidth = 4
      ctx.stroke()
      // Crisp chevron tip at leading edge a1
      const tx = cx + Math.cos(a1) * (rOuter + 24)
      const ty = cy + Math.sin(a1) * (rOuter + 24)
      const nx = -Math.sin(a1), ny = Math.cos(a1)
      const rx = Math.cos(a1), ry = Math.sin(a1)
      paint(
        `M${(tx - nx * 9 - rx * 6).toFixed(1)} ${(ty - ny * 9 - ry * 6).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${(tx - nx * 9 + rx * 6).toFixed(1)} ${(ty - ny * 9 + ry * 6).toFixed(1)}`,
        null, gold, 3.2
      )
    }
    ctx.restore()
  }

  // --- ROTATING MECHANICAL FLYWHEEL ---
  at(cx, cy, () => {
    // 12 outer mechanical cogs/lugs around the rim so rotation is unmistakable
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      at(Math.cos(a) * (rOuter + 3), Math.sin(a) * (rOuter + 3), () => {
        box(-6, -5, 12, 10, 3, selfDriveU > 0.5 ? gold : '#5c7c77', ink, 2.2)
      }, a)
    }

    // Outer wheel ring
    oval(0, 0, rOuter, rOuter, '#4c6e6a', ink, 3.2)
    oval(0, 0, rInner, rInner, '#ddeae2', ink, 2.6)

    // 6 thick spokes
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      const x2 = Math.cos(a) * rInner
      const y2 = Math.sin(a) * rInner
      paint(`M0 0L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, ink, 11)
      paint(`M0 0L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, i % 2 === 0 ? teal : '#6b948e', 6)
    }

    // Rim rivets
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      oval(Math.cos(a) * ((rOuter + rInner) / 2), Math.sin(a) * ((rOuter + rInner) / 2), 3.4, 3.4, paper, ink, 1.5)
    }

    // Central brass hub
    oval(0, 0, 22, 22, gold, ink, 2.8)
    oval(0, 0, 8, 8, paper, ink, 2)
  }, theta)

  // --- 4 CYCLE STATIONS AROUND THE FLYWHEEL ---
  const stations = [
    { x: 146, y: 84, lit: ease(.10, .24, p) },   // Top-left
    { x: 446, y: 84, lit: ease(.24, .38, p) },   // Top-right
    { x: 446, y: 274, lit: ease(.38, .52, p) },  // Bottom-right
    { x: 146, y: 274, lit: ease(.50, .64, p) },  // Bottom-left
  ]

  // Curved clockwise connecting arrows between the 4 stations
  const arcColor = selfDriveU > 0.4 ? gold : teal
  ctx.save()
  ctx.globalAlpha = 0.35 + 0.65 * speedU
  // Top arc: station 0 -> station 1
  paint('M178 72Q296 34 414 72', null, arcColor, 3)
  paint('M404 62L416 73L401 77', null, arcColor, 3)
  // Right arc: station 1 -> station 2
  paint('M458 114Q484 179 458 244', null, arcColor, 3)
  paint('M450 232L458 246L468 234', null, arcColor, 3)
  // Bottom arc: station 2 -> station 3
  paint('M414 286Q296 318 178 286', null, arcColor, 3)
  paint('M188 279L176 286L190 295', null, arcColor, 3)
  // Left arc: station 3 -> station 0
  paint('M134 244Q108 179 134 114', null, arcColor, 3)
  paint('M124 126L134 112L142 126', null, arcColor, 3)
  ctx.restore()

  stations.forEach((st, idx) => {
    drawCycleStation(ctx, b, st.x, st.y, idx, st.lit)
  })

  // --- PUSHING HAND (visible early p=0.04..0.58, cleanly exits before p=0.66!) ---
  const handIn = ease(.02, .10, p)
  const handOut = ease(.50, .62, p)
  const handA = handIn * (1 - handOut)
  const pushOsc = p < .52 ? Math.sin(p * Math.PI * 10) * 6 : 0
  const handX = 186 - handOut * 64 + pushOsc
  const handY = 148 - pushOsc * 0.4
  const strain = 1 - ease(.26, .48, p)
  drawPushHand(ctx, b, handX, handY, handA, strain)

  // --- RIGHT: VERTICAL MOMENTUM GAUGE (x: 526..604, y: 54..316) ---
  oval(565, 330, 34, 6, '#8c765828')
  box(526, 54, 78, 262, 16, paper, ink, 3)
  // Inner gauge track
  const gx = 548, gyTop = 82, gyBot = 286, gH = gyBot - gyTop
  box(gx, gyTop, 34, gH, 10, '#ebe3cf', ink, 2.2)

  // Filling momentum bar (starts low red, surges to full glowing gold!)
  const fillU = 0.14 + 0.86 * ease(.10, .74, p)
  const fillH = gH * fillU
  const fillCol = fillU < 0.35
    ? red
    : grad(gx, gyBot - fillH, gx, gyBot, gold, teal)
  box(gx + 3, gyBot - fillH + 3, 28, Math.max(8, fillH - 6), 8, fillCol, ink, 1.8)

  // Gauge tick marks
  for (let i = 1; i <= 4; i++) {
    const ty = gyBot - (gH * i) / 5
    paint(`M${gx - 6} ${ty}H${gx - 1}M${gx + 35} ${ty}H${gx + 40}`, null, ink, 2)
  }

  // Top speed spark when self-driving
  if (selfDriveU > 0.1) {
    ctx.save()
    ctx.globalAlpha = selfDriveU
    paint('M556 72L565 62L574 72', null, red, 3.2)
    ctx.restore()
  }

  // Desk indicator pill under gauge
  if (selfDriveU > 0.05) {
    ctx.save()
    ctx.globalAlpha = selfDriveU
    oval(565, 358, 16, 16, '#fff6df', '#c88d1c', 2.8)
    paint('M557 358L564 365L575 351', null, teal, 3.2)
    ctx.restore()
  }
}
