import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '同一阵强风从左侧吹来，左边的粗石柱硬扛住风力纹丝不动，展示鲁棒性；右边的竹子大幅向右弯曲卸去风力，风弱后又稳稳弹回直立原位，展示韧性。'
export const beats = [[0, 0], [2, .28], [4, .56], [6, .80]]

function drawBamboo(ctx, b, baseX, baseY, bendRad, ghost = false) {
  const segCount = 6
  const segLen = 33
  const pts = [{ x: baseX, y: baseY, a: 0 }]
  let x = baseX, y = baseY, ang = 0
  for (let i = 1; i <= segCount; i++) {
    // Tip bends progressively more than base (cantilever beam curve)
    ang = bendRad * Math.pow(i / segCount, 1.35)
    x += Math.sin(ang) * segLen
    y -= Math.cos(ang) * segLen
    pts.push({ x, y, a: ang })
  }

  if (ghost) {
    ctx.save()
    ctx.strokeStyle = '#32877c44'
    ctx.lineWidth = 4
    ctx.setLineDash([6, 6])
    ctx.beginPath()
    ctx.moveTo(pts[0].x, pts[0].y)
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
    ctx.stroke()
    ctx.restore()
    return pts[pts.length - 1]
  }

  const { paint, box } = b
  // Draw bamboo stalk segments
  for (let i = 0; i < segCount; i++) {
    const p0 = pts[i], p1 = pts[i + 1]
    const midX = (p0.x + p1.x) / 2
    const midY = (p0.y + p1.y) / 2
    const w = 16 - i * 1.3
    const segAng = Math.atan2(p1.x - p0.x, -(p1.y - p0.y))
    b.at(midX, midY, () => {
      box(-w / 2, -segLen / 2 - 1, w, segLen + 2, 3, i % 2 === 0 ? teal : '#449c90', ink, 2.2)
      box(-w / 2 + 2.5, -segLen / 2 + 3, 3.2, segLen - 6, 1.5, '#a4ded588')
    }, segAng)
  }

  // Node rings between segments
  for (let i = 1; i < segCount; i++) {
    const pt = pts[i]
    const w = 18 - i * 1.2
    b.at(pt.x, pt.y, () => {
      box(-w / 2, -2.5, w, 5, 2, '#d8e6c8', ink, 1.6)
    }, pt.a)
  }

  // Bamboo leaves on upper 3 nodes, streaming slightly with the bend
  const leafNodes = [
    { idx: 3, side: -1, len: 30 },
    { idx: 4, side: 1, len: 34 },
    { idx: 5, side: -1, len: 28 },
    { idx: 6, side: 1, len: 36 },
    { idx: 6, side: -0.4, len: 28 },
  ]
  leafNodes.forEach(({ idx, side, len }) => {
    const pt = pts[idx]
    const la = pt.a + side * 0.65 + bendRad * 0.45
    b.at(pt.x, pt.y, () => {
      paint(
        `M0 0Q${(len * 0.5).toFixed(1)} -9 ${len.toFixed(1)} 0Q${(len * 0.5).toFixed(1)} 9 0 0Z`,
        '#4ea89b', ink, 1.8
      )
    }, la - Math.PI / 2)
  })

  return pts[pts.length - 1]
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & ground
  box(0, 0, 640, 322, 0, grad(0, 0, 0, 322, '#ddeae2', '#f2efe0'))
  box(0, 322, 640, 78, 0, '#eadcc3')
  paint('M0 322H640', null, '#d4c3a4', 2)

  // Wind intensity envelope: ramps up (0.10..0.28), peaks (0.28..0.56), subsides (0.56..0.72)
  const windUp = ease(0.10, 0.28, p)
  const windDown = 1 - ease(0.56, 0.72, p)
  const wind = windUp * windDown

  // Bamboo bend angle: bends deeply to ~0.92 rad (~53 deg), then springs back with damped elastic rebound
  let bend = 0.92 * wind
  if (p > 0.56) {
    const s = Math.max(0, Math.min(1, (p - 0.56) / 0.24))
    bend = 0.92 * Math.exp(-s * 4.8) * Math.cos(s * Math.PI * 2.4)
  }

  // ================= LEFT: THICK STONE PILLAR (ROBUSTNESS) =================
  const px = 196
  const baseY = 322
  oval(px, baseY + 6, 74, 11, '#8c765833')

  // Vertical reference plumb line behind pillar
  ctx.save()
  ctx.strokeStyle = '#9aa8a466'
  ctx.lineWidth = 2
  ctx.setLineDash([5, 5])
  ctx.beginPath()
  ctx.moveTo(px, 84)
  ctx.lineTo(px, 122)
  ctx.stroke()
  ctx.restore()

  // Tiny micro-vibration during peak gale (< 0.8px) to show it is taking force rigidly
  const micro = Math.sin(p * Math.PI * 44) * 0.7 * wind

  // Stepped stone plinth
  box(px - 56, baseY - 18, 112, 18, 4, '#b8ae9c', ink, 2.6)
  box(px - 46, baseY - 30, 92, 14, 3, '#cbc2b1', ink, 2.4)

  // Massive fluted stone shaft (unyielding!)
  const shaftX = px - 36 + micro
  box(shaftX, 136, 72, 158, 5, grad(shaftX, 136, shaftX + 72, 136, '#e6dfd1', '#c5bba8'), ink, 3)
  // Stone flutes / carved vertical grooves
  paint(`M${(shaftX + 18).toFixed(1)} 148V282`, null, '#9f9686', 2.4)
  paint(`M${(shaftX + 36).toFixed(1)} 148V282`, null, '#9f9686', 2.4)
  paint(`M${(shaftX + 54).toFixed(1)} 148V282`, null, '#9f9686', 2.4)
  // Heavy stone capital
  box(px - 46 + micro, 120, 92, 18, 4, '#dad2c2', ink, 2.6)
  box(px - 52 + micro, 110, 104, 12, 3, '#c8bfb0', ink, 2.4)

  // Wind impact deflection puffs on the left face of stone pillar
  if (wind > 0.15) {
    ctx.save()
    ctx.globalAlpha = wind * 0.85
    paint('M152 178Q142 164 156 150', null, '#ffffffcc', 3)
    paint('M152 224Q140 238 156 250', null, '#ffffffcc', 3)
    paint('M146 202H158', null, gold, 3.2)
    ctx.restore()
  }

  // ================= RIGHT: BAMBOO STALK (RESILIENCE) =================
  const bx = 434
  oval(bx, baseY + 6, 52, 9, '#8c765833')
  // Earth mound
  paint(`M${bx - 38} ${baseY}Q${bx} ${baseY - 26} ${bx + 38} ${baseY}Z`, '#c7b08e', ink, 2.4)

  // Vertical upright reference line behind bamboo
  ctx.save()
  ctx.strokeStyle = '#32877c55'
  ctx.lineWidth = 2
  ctx.setLineDash([5, 5])
  ctx.beginPath()
  ctx.moveTo(bx, 98)
  ctx.lineTo(bx, baseY - 12)
  ctx.stroke()
  ctx.restore()

  // Show max-bend ghost arc once bamboo has bent (remains subtly visible at p=0.78!)
  if (p > 0.36) {
    const ghostAlpha = ease(0.36, 0.48, p)
    ctx.save()
    ctx.globalAlpha = ghostAlpha
    drawBamboo(ctx, b, bx, baseY - 10, 0.92, true)
    // Curved return arrow showing elastic spring-back at p >= 0.62
    const retA = ease(0.62, 0.74, p)
    if (retA > 0.02) {
      ctx.globalAlpha = retA * 0.85
      paint(`M${bx + 108} 164Q${bx + 70} 112 ${bx + 18} 118`, null, teal, 2.8)
      paint(`M${bx + 26} 111L${bx + 16} 118L${bx + 26} 125`, null, teal, 2.8)
    }
    ctx.restore()
  }

  // Live flexing bamboo
  drawBamboo(ctx, b, bx, baseY - 10, bend, false)

  // ================= SHARED STRONG WIND STREAMLINES =================
  // Visible strongly during gale, and faint directional breeze lines remain at p=0.78 so cause stays readable
  const streamAlpha = Math.max(0.24 * ease(0.10, 0.22, p), wind * 0.92)
  const windRows = [
    { y: 122, len: 138, phase: 0.0 },
    { y: 176, len: 168, phase: 0.33 },
    { y: 232, len: 152, phase: 0.67 },
    { y: 278, len: 120, phase: 0.18 },
  ]
  ctx.save()
  ctx.globalAlpha = streamAlpha
  windRows.forEach((row, idx) => {
    const u = (p * 2.4 + row.phase) % 1
    const sx = -40 + u * 640
    const ex = sx + row.len * (0.65 + 0.35 * wind)
    const wave = Math.sin(u * Math.PI * 4 + idx) * 6
    const col = idx % 2 === 0 ? '#5b8f89' : '#80aba5'
    paint(
      `M${sx.toFixed(1)} ${(row.y + wave).toFixed(1)}Q${((sx + ex) / 2).toFixed(1)} ${(row.y - wave).toFixed(1)} ${ex.toFixed(1)} ${(row.y + wave * 0.4).toFixed(1)}`,
      null, col, 2.8 + wind * 1.4
    )
    // Curled gust tail
    paint(
      `M${ex.toFixed(1)} ${(row.y + wave * 0.4).toFixed(1)}C${(ex + 10).toFixed(1)} ${(row.y - 10).toFixed(1)} ${(ex + 2).toFixed(1)} ${(row.y - 18).toFixed(1)} ${(ex - 6).toFixed(1)} ${(row.y - 12).toFixed(1)}`,
      null, col, 2.2
    )
  })
  // Drifting leaves during gale
  if (wind > 0.08) {
    for (let i = 0; i < 4; i++) {
      const u = (p * 2.8 + i * 0.27) % 1
      const lx = 24 + u * 590
      const ly = 140 + i * 42 + Math.sin(u * Math.PI * 5 + i) * 14
      b.at(lx, ly, () => {
        paint('M-7 0Q0 -5 7 0Q0 5 -7 0Z', gold, ink, 1.4)
      }, u * Math.PI * 4 + i)
    }
  }
  ctx.restore()
}
