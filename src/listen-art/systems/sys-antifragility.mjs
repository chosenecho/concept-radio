import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '同一只重锤依次敲击桌上的三件物体：左侧瓷杯一击碎裂成片（脆弱），中间橡胶球受压扁平后弹回原样（韧性），右侧小树受震后反而树干变粗、树冠茂盛长高超出基准线（反脆弱）。'
export const beats = [[0, 0], [2, .24], [4, .52], [6, .78]]

function drawImpactBurst(ctx, b, cx, cy, u, color) {
  if (u <= 0.01 || u >= 0.99) return
  const { paint } = b
  ctx.save()
  ctx.globalAlpha = (1 - u) * 0.92
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI + (i / 5) * Math.PI
    const r1 = 12 + u * 16
    const r2 = 24 + u * 28
    const x1 = cx + Math.cos(a) * r1
    const y1 = cy + Math.sin(a) * r1
    const x2 = cx + Math.cos(a) * r2
    const y2 = cy + Math.sin(a) * r2
    paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, color, 3)
  }
  ctx.restore()
}

function drawHammer(ctx, b, pivotX, pivotY, swingRad, alpha) {
  if (alpha <= 0.01) return
  const { box, paint } = b
  ctx.save()
  ctx.globalAlpha = alpha
  b.at(pivotX, pivotY, () => {
    // Wooden handle extending from pivot to hammer head
    box(-7, -94, 14, 98, 5, '#c9935b', ink, 2.6)
    box(-3, -84, 4, 72, 2, '#e4b885aa')
    // Heavy dark iron hammer head at top
    box(-34, -118, 68, 30, 6, '#394f4d', ink, 2.8)
    box(-30, -114, 60, 8, 3, '#5d7a76')
    // Flat striking face on bottom-left of head
    paint('M-34 -88H34', null, '#1a2b29', 2)
  }, swingRad)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop & sturdy workbench
  box(0, 0, 640, 322, 0, grad(0, 0, 0, 322, '#ddeae2', '#f2efe0'))
  box(0, 322, 640, 78, 0, '#eadcc3')
  paint('M0 322H640', null, '#d4c3a4', 2)

  const baseY = 322
  const refTopY = 216 // Shared original-height reference line across all 3 objects!

  // Subtle shared dashed baseline across the stage so growth vs unchanged vs shattered is immediately measurable
  ctx.save()
  ctx.strokeStyle = '#7e969266'
  ctx.lineWidth = 2
  ctx.setLineDash([6, 5])
  ctx.beginPath()
  ctx.moveTo(46, refTopY)
  ctx.lineTo(594, refTopY)
  ctx.stroke()
  ctx.restore()

  // ================= 1. LEFT (cx = 128): PORCELAIN CUP (FRAGILE) =================
  const lx = 128
  oval(lx, baseY + 6, 54, 9, '#8c765833')
  const cupHit = ease(0.16, 0.28, p)
  if (cupHit < 0.02) {
    // Intact cream porcelain mug (top at y = 216)
    // Handle
    paint(`M${lx + 30} 236C${lx + 54} 236 ${lx + 54} 288 ${lx + 30} 288`, null, ink, 7)
    paint(`M${lx + 30} 236C${lx + 54} 236 ${lx + 54} 288 ${lx + 30} 288`, null, paper, 3.2)
    // Body
    box(lx - 32, refTopY, 64, baseY - refTopY, 10, grad(lx - 32, refTopY, lx + 32, refTopY, '#fffdf6', '#efe5cf'), ink, 2.8)
    // Delicate rim band
    box(lx - 30, refTopY + 14, 60, 8, 2, '#7da7a1', ink, 1.4)
    box(lx - 22, refTopY + 28, 7, 56, 3, '#ffffffaa')
  } else {
    // Permanently shattered ceramic shards settled on workbench
    const shards = [
      { dx: -44, dy: -6, rot: -0.65, path: 'M-18 8L-4 -14L16 6Z', fill: paper },
      { dx: -14, dy: -8, rot: 0.35, path: 'M-14 10L-6 -12L14 -4L10 12Z', fill: '#f3ead5' },
      { dx: 18, dy: -6, rot: -0.45, path: 'M-16 8L4 -14L18 4Z', fill: paper },
      { dx: 46, dy: -4, rot: 0.82, path: 'M-12 6L0 -10L14 8Z', fill: '#7da7a1' },
      { dx: -28, dy: 4, rot: 1.1, path: 'M-10 4L4 -6L12 6Z', fill: '#e8dcc3' },
      { dx: 30, dy: 5, rot: -0.9, path: 'M-12 2Q2 -12 12 4', fill: null }, // Broken handle arc
    ]
    shards.forEach((sh) => {
      const sx = lx + sh.dx * cupHit
      const sy = baseY - 34 * (1 - cupHit) + sh.dy * cupHit - Math.sin(cupHit * Math.PI) * 26
      b.at(sx, sy, () => {
        paint(sh.path, sh.fill, ink, 2.2)
      }, sh.rot * cupHit)
    })
    // Subtle red broken-X mark above shattered pile
    const markA = ease(0.24, 0.32, p)
    ctx.save()
    ctx.globalAlpha = markA * 0.85
    paint(`M${lx - 10} 266L${lx + 10} 286M${lx + 10} 266L${lx - 10} 286`, null, red, 3.2)
    ctx.restore()
  }
  drawImpactBurst(ctx, b, lx, refTopY + 12, ease(0.15, 0.25, p), red)

  // ================= 2. MIDDLE (cx = 320): RUBBER BALL (RESILIENT) =================
  const mx = 320
  const ballR = 52 // Diameter 104 => top sits right at refTopY = 218!
  let squash = 0
  if (p >= 0.38 && p <= 0.56) {
    const u = (p - 0.38) / 0.18
    // Sharp compression on impact then damped elastic bounce back to exact original shape
    squash = Math.exp(-u * 4.5) * Math.cos(u * Math.PI * 2.5) * 0.42
  }
  const rxBall = ballR * (1 + squash * 0.72)
  const ryBall = ballR * (1 - squash * 0.72)
  const ballCy = baseY - ryBall
  oval(mx, baseY + 6, rxBall * 0.95, 9, '#8c765833')

  // Rubber ball body
  oval(mx, ballCy, rxBall, ryBall, grad(mx - rxBall, ballCy - ryBall, mx + rxBall, ballCy + ryBall, '#f9d16b', gold), ink, 2.8)
  // Elastic equator stripe
  ctx.save()
  ctx.strokeStyle = '#c4811c'
  ctx.lineWidth = 3.2
  ctx.beginPath()
  ctx.ellipse(mx, ballCy, rxBall * 0.96, ryBall * 0.24, 0, 0.15, Math.PI - 0.15)
  ctx.stroke()
  ctx.restore()
  // Gloss highlight
  oval(mx - rxBall * 0.34, ballCy - ryBall * 0.34, rxBall * 0.22, ryBall * 0.14, '#fff6d6cc')
  drawImpactBurst(ctx, b, mx, refTopY + 12, ease(0.37, 0.47, p), gold)

  // ================= 3. RIGHT (cx = 512): SAPLING -> STRONG TREE (ANTIFRAGILE) =================
  const rx = 512
  const shockDip = p >= 0.61 && p <= 0.67 ? Math.sin(ease(0.61, 0.67, p) * Math.PI) : 0
  const grow = ease(0.65, 0.78, p)

  oval(rx, baseY + 6, 48 + grow * 20, 9, '#8c765833')

  // Sturdy terracotta pot
  const potW = 60 + grow * 14
  const potH = 38
  paint(
    `M${rx - potW / 2} ${baseY - potH}H${rx + potW / 2}L${rx + potW / 2 - 8} ${baseY}H${rx - potW / 2 + 8}Z`,
    '#c86f4c', ink, 2.6
  )
  box(rx - potW / 2 - 4, baseY - potH - 6, potW + 8, 10, 3, '#d98462', ink, 2.4)

  // Tree trunk & canopy (starts at refTopY = 216, then grows MUCH thicker and taller above refTopY!)
  const trunkH = 54 + grow * 62 - shockDip * 14
  const trunkW = 12 + grow * 16
  const trunkTopY = baseY - potH - 4 - trunkH

  // Trunk
  paint(
    `M${rx - trunkW * 0.65} ${baseY - potH - 4}L${rx - trunkW * 0.42} ${trunkTopY}H${rx + trunkW * 0.42}L${rx + trunkW * 0.65} ${baseY - potH - 4}Z`,
    '#7c593e', ink, 2.6
  )

  // Side branches sprouting as it grows
  if (grow > 0.15) {
    const br = ease(0.15, 0.85, grow)
    paint(`M${rx - trunkW * 0.3} ${trunkTopY + 34}L${rx - 18 - br * 22} ${trunkTopY + 14 - br * 12}`, null, '#7c593e', 6 + br * 3)
    paint(`M${rx + trunkW * 0.3} ${trunkTopY + 28}L${rx + 18 + br * 22} ${trunkTopY + 8 - br * 12}`, null, '#7c593e', 6 + br * 3)
  }

  // Lush foliage canopy
  const cr = 26 + grow * 28
  const cyCanopy = trunkTopY - cr * 0.35 + shockDip * 8
  // Side foliage lobes (emerge strongly with growth)
  if (grow > 0.08) {
    const lr = 16 + grow * 24
    oval(rx - 22 - grow * 20, cyCanopy + 14, lr, lr * 0.88, '#287369', ink, 2.4)
    oval(rx + 22 + grow * 20, cyCanopy + 14, lr, lr * 0.88, '#287369', ink, 2.4)
  }
  oval(rx, cyCanopy, cr, cr * 0.92, teal, ink, 2.8)
  oval(rx - cr * 0.25, cyCanopy - cr * 0.25, cr * 0.38, cr * 0.28, '#5eb5a8aa')

  // Vitality upward chevrons & golden sparkles after growth
  if (grow > 0.2) {
    const spA = ease(0.2, 0.9, grow)
    ctx.save()
    ctx.globalAlpha = spA
    // Small golden star sparkles around taller crown
    const sparks = [[rx - 52, cyCanopy - 22], [rx + 56, cyCanopy - 18], [rx, cyCanopy - cr - 18]]
    sparks.forEach(([sx, sy]) => {
      paint(`M${sx} ${sy - 7}V${sy + 7}M${sx - 7} ${sy}H${sx + 7}`, null, gold, 2.8)
    })
    ctx.restore()
  }
  drawImpactBurst(ctx, b, rx, refTopY + 10, ease(0.60, 0.70, p), teal)

  // ================= SINGLE HEAVY HAMMER STRIKING ALL 3 IN SEQUENCE =================
  let hx = 190, hy = 210, hAng = -0.75, hAlpha = 0
  if (p >= 0.04 && p < 0.28) {
    // Strike 1: Left cup at p = 0.16
    hAlpha = ease(0.04, 0.09, p) * (1 - ease(0.23, 0.28, p))
    hx = lx + 86
    hy = refTopY + 30
    const windup = ease(0.06, 0.12, p)
    const strike = ease(0.12, 0.16, p)
    const lift = ease(0.17, 0.26, p)
    hAng = -0.35 + windup * 0.65 - strike * 1.62 + lift * 1.15
  } else if (p >= 0.28 && p < 0.52) {
    // Strike 2: Middle rubber ball at p = 0.38
    hAlpha = ease(0.28, 0.32, p) * (1 - ease(0.47, 0.52, p))
    hx = mx + 86
    hy = refTopY + 30
    const windup = ease(0.29, 0.34, p)
    const strike = ease(0.34, 0.38, p)
    const lift = ease(0.39, 0.49, p)
    hAng = -0.35 + windup * 0.65 - strike * 1.62 + lift * 1.15
  } else if (p >= 0.52 && p < 0.76) {
    // Strike 3: Right sapling at p = 0.62
    hAlpha = ease(0.52, 0.56, p) * (1 - ease(0.69, 0.76, p))
    hx = rx + 82
    hy = refTopY + 30
    const windup = ease(0.53, 0.58, p)
    const strike = ease(0.58, 0.62, p)
    const lift = ease(0.63, 0.73, p)
    hAng = -0.35 + windup * 0.65 - strike * 1.62 + lift * 1.15
  }
  drawHammer(ctx, b, hx, hy, hAng, hAlpha)
}
