import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧传送带把圆、方、三角三种不同形状的原料送入封闭深色黑箱，箱体轻微震动后，右侧稳定产出对应的星形、菱形和宝石三种加工品；无需看清箱内结构，仅凭上方配对记录的输入输出映射即可把握黑箱行为。'
export const beats = [[0, 0], [2, .26], [4, .56], [6, .82]]

function drawRawShape(ctx, b, type, cx, cy, r) {
  const { oval, box, paint } = b
  if (type === 0) {
    oval(cx, cy, r, r, gold, ink, 2.4)
    oval(cx - r * 0.28, cy - r * 0.28, r * 0.25, r * 0.18, '#fff4cf')
  } else if (type === 1) {
    box(cx - r, cy - r, r * 2, r * 2, 4, teal, ink, 2.4)
    box(cx - r * 0.55, cy - r * 0.55, r * 0.9, r * 0.35, 2, '#9dd6ce88')
  } else {
    const h = r * 1.1
    paint(
      `M${cx} ${cy - h}L${cx + r * 1.15} ${cy + h * 0.85}L${cx - r * 1.15} ${cy + h * 0.85}Z`,
      red, ink, 2.4
    )
    paint(
      `M${cx} ${cy - h * 0.45}L${cx + r * 0.42} ${cy + h * 0.45}L${cx - r * 0.42} ${cy + h * 0.45}Z`,
      '#f29d84aa'
    )
  }
}

function drawProcessedShape(ctx, b, type, cx, cy, r) {
  const { oval, paint } = b
  if (type === 0) {
    // 6-point golden medallion star
    let d = ''
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 - Math.PI / 2
      const rad = i % 2 === 0 ? r * 1.2 : r * 0.62
      const x = cx + Math.cos(a) * rad
      const y = cy + Math.sin(a) * rad
      d += (i === 0 ? 'M' : 'L') + `${x.toFixed(1)} ${y.toFixed(1)}`
    }
    paint(d + 'Z', gold, ink, 2.2)
    oval(cx, cy, r * 0.32, r * 0.32, paper, ink, 1.6)
  } else if (type === 1) {
    // Faceted teal diamond badge
    const s = r * 1.22
    paint(`M${cx} ${cy - s}L${cx + s} ${cy}L${cx} ${cy + s}L${cx - s} ${cy}Z`, teal, ink, 2.2)
    const s2 = r * 0.54
    paint(`M${cx} ${cy - s2}L${cx + s2} ${cy}L${cx} ${cy + s2}L${cx - s2} ${cy}Z`, paper, ink, 1.6)
  } else {
    // Cut red hexagon gem
    let d = ''
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6
      const x = cx + Math.cos(a) * r * 1.16
      const y = cy + Math.sin(a) * r * 1.16
      d += (i === 0 ? 'M' : 'L') + `${x.toFixed(1)} ${y.toFixed(1)}`
    }
    paint(d + 'Z', red, ink, 2.2)
    oval(cx, cy, r * 0.42, r * 0.42, paper, ink, 1.6)
  }
}

function drawConveyor(ctx, b, x, y, w, rollAngle) {
  const { box, oval, paint } = b
  // Legs
  box(x + 16, y + 18, 12, 68, 3, '#a99577', ink, 2.2)
  box(x + w - 28, y + 18, 12, 68, 3, '#a99577', ink, 2.2)
  // Belt frame
  box(x, y, w, 24, 12, '#4a625e', ink, 2.6)
  box(x + 6, y + 4, w - 12, 7, 3.5, '#68827e')
  // Rollers
  const count = 4
  for (let i = 0; i < count; i++) {
    const rx = x + 16 + (i / (count - 1)) * (w - 32)
    const ry = y + 12
    oval(rx, ry, 6.5, 6.5, '#e8dcc3', ink, 1.8)
    const dx = Math.cos(rollAngle) * 4.5
    const dy = Math.sin(rollAngle) * 4.5
    paint(`M${(rx - dx).toFixed(1)} ${(ry - dy).toFixed(1)}L${(rx + dx).toFixed(1)} ${(ry + dy).toFixed(1)}`, null, ink, 1.6)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & workbench
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Ground shadow under central black box
  oval(320, 328, 118, 13, '#8c765833')

  // Conveyor belts (left input & right output)
  const rollAngle = p * Math.PI * 10
  drawConveyor(ctx, b, 34, 240, 192, rollAngle)
  drawConveyor(ctx, b, 414, 240, 192, rollAngle)

  // Direction chevrons subtly stamped below belts
  for (let i = 0; i < 3; i++) {
    const lx = 74 + i * 38
    paint(`M${lx} 280L${lx + 9} 288L${lx} 296`, null, '#7e9692', 2.6)
    const rx = 460 + i * 38
    paint(`M${rx} 280L${rx + 9} 288L${rx} 296`, null, '#7e9692', 2.6)
  }

  // Three item journeys: [enterStart, enterEnd, exitStart, exitEnd, restingSlotX]
  const items = [
    { type: 0, inA: 0.04, inB: 0.22, outA: 0.26, outB: 0.44, slotX: 566 },
    { type: 1, inA: 0.26, inB: 0.44, outA: 0.48, outB: 0.66, slotX: 516 },
    { type: 2, inA: 0.48, inB: 0.64, outA: 0.68, outB: 0.84, slotX: 466 },
  ]

  // Compute black box hum/vibration when any item is inside
  let hum = 0
  let steamU = 0
  items.forEach((it) => {
    if (p >= it.inB - 0.02 && p <= it.outA + 0.03) {
      const mid = (it.inB + it.outA) / 2
      const env = Math.max(0, 1 - Math.abs(p - mid) / 0.055)
      hum = Math.max(hum, env)
      steamU = Math.max(steamU, ease(it.inB - 0.02, it.outA + 0.03, p))
    }
  })

  // Draw moving items BEFORE the box so they cleanly disappear into intake and emerge from chute
  items.forEach((it) => {
    if (p >= it.inA - 0.04 && p <= it.inB + 0.02) {
      const u = ease(it.inA, it.inB, p)
      const ix = 54 + u * 186
      const iy = 222
      drawRawShape(ctx, b, it.type, ix, iy, 15)
    }
    if (p >= it.outA) {
      const u = ease(it.outA, it.outB, p)
      const ox = 406 + u * (it.slotX - 406)
      const oy = 222
      drawProcessedShape(ctx, b, it.type, ox, oy, 15)
    }
  })

  // Dashed system boundary around the black box
  ctx.save()
  ctx.strokeStyle = teal
  ctx.lineWidth = 2.6
  ctx.setLineDash([8, 6])
  ctx.beginPath()
  ctx.roundRect(198, 108, 244, 206, 18)
  ctx.stroke()
  ctx.restore()

  // Intake funnel (left of box) and output chute (right of box)
  paint('M204 198L230 206V240L204 248Z', '#3b5753', ink, 2.4)
  paint('M436 198L410 206V240L436 248Z', '#3b5753', ink, 2.4)

  // Central sealed Black Box (slight hum bounce when processing)
  const vibX = Math.sin(p * Math.PI * 52) * 2.2 * hum
  const vibY = -Math.abs(Math.sin(p * Math.PI * 26)) * 2.5 * hum
  ctx.save()
  ctx.translate(vibX, vibY)

  // Top vent chimney
  box(304, 114, 32, 20, 4, '#36504d', ink, 2.4)
  box(298, 110, 44, 9, 3, '#4c6965', ink, 2.2)

  // Main sealed dark casing
  box(228, 130, 184, 166, 14, grad(228, 130, 228, 296, '#2d4744', '#1b2e2c'), ink, 3.2)
  // Recessed inner opaque shield
  box(244, 146, 152, 134, 9, '#192b29', '#3f625d', 2)

  // Corner rivets
  const rivets = [[238, 140], [402, 140], [238, 286], [402, 286]]
  rivets.forEach(([rx, ry]) => oval(rx, ry, 3.2, 3.2, '#73918c', ink, 1.2))

  // Sealed padlock emblem in center (pure geometric icon — zero text!)
  paint('M306 206V194C306 183 334 183 334 194V206', null, '#9db5b0', 4.2)
  box(298, 204, 44, 34, 6, '#395753', '#9db5b0', 2.4)
  oval(320, 218, 4.5, 4.5, gold)
  paint('M320 220V229', null, gold, 3)

  // Subtle indicator lamp on top-right of box that glows gold while processing
  oval(382, 162, 6, 6, hum > 0.1 ? gold : '#44635f', ink, 1.8)
  ctx.restore()

  // Small steam puff above chimney when processing
  if (hum > 0.05) {
    ctx.save()
    ctx.globalAlpha = hum * 0.7
    oval(320 - steamU * 8, 98 - steamU * 14, 9 + steamU * 5, 7 + steamU * 3, '#ffffffcc', '#9bb3ae', 1.6)
    oval(330 + steamU * 6, 92 - steamU * 18, 6 + steamU * 4, 5 + steamU * 3, '#ffffffaa', '#9bb3ae', 1.4)
    ctx.restore()
  }

  // Top mapping cards: pure visual [raw shape -> processed shape] pairs
  // Each card illuminates as its corresponding item exits the black box!
  items.forEach((it, idx) => {
    const cx = 148 + idx * 172
    const cy = 54
    const cardAlpha = 0.26 + 0.74 * ease(it.outA, it.outA + 0.1, p)
    const activeGlow = ease(it.outA, it.outA + 0.08, p)
    ctx.save()
    ctx.globalAlpha = cardAlpha
    box(cx - 66, cy - 26, 132, 52, 10, paper, activeGlow > 0.5 ? teal : '#b6a88e', activeGlow > 0.5 ? 2.6 : 2)
    drawRawShape(ctx, b, it.type, cx - 34, cy, 12)
    // Clean arrow between input and output
    paint(`M${cx - 10} ${cy}H${cx + 10}M${cx + 5} ${cy - 5}L${cx + 11} ${cy}L${cx + 5} ${cy + 5}`, null, ink, 2.4)
    drawProcessedShape(ctx, b, it.type, cx + 34, cy, 12)
    ctx.restore()
  })
}
