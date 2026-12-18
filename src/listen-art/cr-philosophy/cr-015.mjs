import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左上为经验论：手靠近烛火被烫缩回，留下三次亲历观察点但第四次仍是未知虚线圆；右上为唯理论：三角形三个彩色内角顺滑拼成一条平直半圆，但图形悬在半空缺少落地支点；底部红青双轨交汇，将事实证据与逻辑推演榫卯咬合成稳固基座。'
export const beats = [[0, 0], [2, 0.28], [4, 0.54], [6, 0.78]]

function drawCandle(ctx, b, cx, baseY) {
  const { paint, box, oval, grad } = b
  // Candle saucer
  oval(cx, baseY, 34, 8, '#d9cbb2', ink, 2.2)
  // Wax body
  box(cx - 14, baseY - 64, 28, 62, 5, grad(cx - 14, baseY - 64, cx + 14, baseY, '#fffdf5', '#ebdcb9'), ink, 2.4)
  // Wick
  paint(`M${cx} ${baseY - 64}V${baseY - 73}`, null, ink, 2.4)
  // Outer flame
  paint(
    `M${cx} ${baseY - 108}C${cx + 16} ${baseY - 90} ${cx + 14} ${baseY - 72} ${cx} ${baseY - 72}C${cx - 14} ${baseY - 72} ${cx - 16} ${baseY - 90} ${cx} ${baseY - 108}Z`,
    red, ink, 2.2
  )
  // Inner hot core
  paint(
    `M${cx} ${baseY - 96}C${cx + 7} ${baseY - 86} ${cx + 6} ${baseY - 75} ${cx} ${baseY - 75}C${cx - 6} ${baseY - 75} ${cx - 7} ${baseY - 86} ${cx} ${baseY - 96}Z`,
    gold
  )
}

function drawHand(ctx, b, x, y) {
  const { paint, box } = b
  // Forearm from right
  paint(`M${x + 28} ${y + 6}L${x + 76} ${y + 18}L${x + 70} ${y + 38}L${x + 22} ${y + 24}Z`, '#3b6461', ink, 2.4)
  // Hand & extended index finger pointing left toward flame
  box(x + 2, y - 4, 28, 28, 9, '#f4c7a3', ink, 2.4)
  box(x - 20, y + 1, 26, 11, 5, '#f4c7a3', ink, 2.4)
}

function drawSector(ctx, cx, cy, r, a0, a1, fill) {
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.arc(cx, cy, r, a0, a1)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = ink
  ctx.lineWidth = 2.2
  ctx.stroke()
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall + floor
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // --- LEFT PANEL: EMPIRICISM (Touch flame -> burn -> recoil; induction gap on next case) ---
  box(34, 34, 256, 198, 16, paper, ink, 2.8)
  drawCandle(ctx, b, 108, 186)

  // Hand approaches flame (0.04..0.16), gets burned & recoils sharply (0.17..0.28), holds pulled-back position
  const reachIn = ease(0.04, 0.15, p)
  const recoil = ease(0.17, 0.28, p)
  const hx = 194 - reachIn * 50 + recoil * 42
  const hy = 98 - recoil * 14
  drawHand(ctx, b, hx, hy)

  // Heat-burn burst lines (appear at touch moment and stay crisp as cause indicator)
  const burnA = ease(0.15, 0.22, p)
  if (burnA > 0.01) {
    ctx.save()
    ctx.globalAlpha = burnA
    paint('M124 84L138 74M129 94L145 90M126 104L140 108', null, red, 3)
    ctx.restore()
  }

  // Induction dot bar inside bottom of left panel: 3 solid red observed cases + 1 dashed uncertain next case
  const obsU = ease(0.20, 0.34, p)
  for (let i = 0; i < 3; i++) {
    const dotA = ease(0.18 + i * 0.04, 0.24 + i * 0.04, p)
    if (dotA > 0.01) {
      ctx.save()
      ctx.globalAlpha = dotA
      oval(76 + i * 44, 210, 9, 9, red, ink, 2.2)
      ctx.restore()
    }
  }
  if (obsU > 0.01) {
    ctx.save()
    ctx.globalAlpha = obsU
    paint('M87 210H109M131 210H153M175 210H197', null, '#b39d82', 2.2)
    ctx.setLineDash([4, 4])
    oval(208, 210, 10, 10, '#f5efe2', red, 2.2)
    ctx.restore()
  }

  // --- RIGHT PANEL: RATIONALISM (Triangle's 3 angles combine into exact 180° straight line, floating untethered) ---
  // Floating panel slight shadow below to show it hovers above reality
  oval(478, 240, 86, 6, '#c7b89c66')
  box(350, 34, 256, 198, 16, paper, ink, 2.8)

  // Triangle vertices inside right panel
  const ax = 478, ay = 58
  const bx = 398, by = 148
  const cx = 558, cy = 148

  // Triangle interior
  paint(`M${ax} ${ay}L${bx} ${by}L${cx} ${cy}Z`, '#eef6f3', ink, 2.8)

  // Angles of this isosceles triangle:
  // Base half-width = 80, height = 90 -> base angle alpha = atan2(90, 80) ≈ 0.844 rad (~48.37 deg)
  // Apex angle = pi - 2*alpha ≈ 1.453 rad (~83.27 deg)
  const alpha = Math.atan2(by - ay, ax - bx)
  const rCorner = 24

  // Corner colored sectors inside triangle
  drawSector(ctx, bx, by, rCorner, -alpha, 0, gold)
  drawSector(ctx, cx, cy, rCorner, Math.PI, Math.PI + alpha, red)
  drawSector(ctx, ax, ay, rCorner, Math.PI / 2 - (Math.PI / 2 - alpha), Math.PI / 2 + (Math.PI / 2 - alpha), teal)

  // Phase 2 (0.30..0.52): Copy & assemble the 3 sectors onto a straight 180° baseline below the triangle
  const proofU = ease(0.30, 0.52, p)
  const lineY = 208
  paint('M392 208H564', null, ink, 2.8)
  oval(478, lineY, 4, 4, ink)

  if (proofU > 0.01) {
    const rP = 28
    const shift = (1 - proofU) * 34
    // Gold (left): [-PI, -PI + alpha]
    drawSector(ctx, 478 - shift, lineY - shift * 0.5, rP, -Math.PI, -Math.PI + alpha, gold)
    // Teal (center): [-PI + alpha, -alpha]
    drawSector(ctx, 478, lineY - shift * 0.9, rP, -Math.PI + alpha, -alpha, teal)
    // Red (right): [-alpha, 0]
    drawSector(ctx, 478 + shift, lineY - shift * 0.5, rP, -alpha, 0, red)
    oval(478, lineY, 3.5, 3.5, ink)
  }

  // --- BOTTOM CONVERGENCE: EVIDENCE (LEFT) + LOGIC (RIGHT) INTERLOCK INTO SOLID GROUNDED BASE ---
  const mergeU = ease(0.54, 0.72, p)
  const doneA = ease(0.68, 0.76, p)

  // Left red track from Empiricism panel to center base
  const leftTrackA = ease(0.50, 0.60, p)
  if (leftTrackA > 0.01) {
    ctx.save()
    ctx.globalAlpha = leftTrackA
    paint('M162 234V276Q162 296 184 296H246', null, red, 4)
    paint('M236 288L247 296L236 304', null, red, 3.4)
    ctx.restore()
  }

  // Right teal track from Rationalism panel to center base
  const rightTrackA = ease(0.50, 0.60, p)
  if (rightTrackA > 0.01) {
    ctx.save()
    ctx.globalAlpha = rightTrackA
    paint('M478 234V276Q478 296 456 296H394', null, teal, 4)
    paint('M404 288L393 296L404 304', null, teal, 3.4)
    ctx.restore()
  }

  // Two interlocking puzzle blocks sliding together onto the floor y=326
  const gap = (1 - mergeU) * 42
  const lx = 248 - gap
  const rx = 320 + gap
  const byBlock = 272

  if (mergeU > 0.01) {
    ctx.save()
    ctx.globalAlpha = ease(0.54, 0.62, p)
    // Left red empirical block with protruding tenon on right
    paint(
      `M${lx} ${byBlock}H${lx + 72}V${byBlock + 16}H${lx + 86}V${byBlock + 38}H${lx + 72}V${byBlock + 54}H${lx}Z`,
      '#f6d5cb', red, 2.8
    )
    // Mini flame emblem inside left block
    paint(
      `M${lx + 34} ${byBlock + 14}C${lx + 44} ${byBlock + 26} ${lx + 42} ${byBlock + 40} ${lx + 34} ${byBlock + 40}C${lx + 26} ${byBlock + 40} ${lx + 24} ${byBlock + 26} ${lx + 34} ${byBlock + 14}Z`,
      red, ink, 1.8
    )

    // Right teal rational block with matching mortise on left
    paint(
      `M${rx} ${byBlock}H${rx + 72}V${byBlock + 54}H${rx}V${byBlock + 38}H${rx + 14}V${byBlock + 16}H${rx}Z`,
      '#cfeae4', teal, 2.8
    )
    // Mini triangle emblem inside right block
    paint(
      `M${rx + 42} ${byBlock + 14}L${rx + 26} ${byBlock + 40}L${rx + 58} ${byBlock + 40}Z`,
      teal, ink, 1.8
    )
    ctx.restore()
  }

  // Final grounded checkmark seal on the floor directly beneath the interlocked keystone
  if (doneA > 0.01) {
    ctx.save()
    ctx.globalAlpha = doneA
    // Grounding shadow under united keystone
    box(242, 326, 156, 6, 3, '#c8b492')
    oval(320, 360, 18, 18, '#eaf7f4', teal, 3)
    paint('M311 360L318 367L331 352', null, teal, 3.4)
    ctx.restore()
  }
}
