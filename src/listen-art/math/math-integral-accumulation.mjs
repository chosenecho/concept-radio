import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '金色光滑弧线下方先用3根粗糙宽矩形块拼凑，露出明显的红色锯齿误差；随后细分为6根、再细分为18根细条，严丝合缝贴合曲线铺满整个面积，右侧三张缩略对照卡同步展示锯齿逐步消失的过程。'
export const beats = [[0, 0], [2, .24], [4, .50], [6, .78]]

const CARD_X = 36, CARD_Y = 38, CARD_W = 406, CARD_H = 278
const AX0 = 68, AX1 = 410 // width = 342 (divisible by 3, 6, 18)
const BASE_Y = 282
const PLOT_W = AX1 - AX0

function curveY(u) {
  return BASE_Y - (48 + 132 * Math.sin(u * Math.PI) + 26 * Math.sin(u * Math.PI * 2))
}

function curvePath(x0, w, baseY, scaleH) {
  let d = ''
  const steps = 48
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const x = x0 + u * w
    const h = (BASE_Y - curveY(u)) * scaleH
    const y = baseY - h
    d += (i === 0 ? 'M' : 'L') + `${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d
}

function drawRiemannBars(ctx, b, n, x0, w, baseY, scaleH, alpha, showError) {
  if (alpha <= 0.01) return
  const { box, paint } = b
  const sw = w / n
  const gap = n <= 6 ? 2 : 0.8

  ctx.save()
  ctx.globalAlpha = alpha
  for (let i = 0; i < n; i++) {
    const uMid = (i + 0.5) / n
    const h = (BASE_Y - curveY(uMid)) * scaleH
    const bx = x0 + i * sw
    const by = baseY - h
    const fill = n >= 18 ? '#56a69a' : n >= 6 ? '#7abdb2' : '#a8d3cb'
    box(bx + gap * 0.5, by, sw - gap, h, n <= 6 ? 3 : 1, fill, ink, n >= 18 ? 1.2 : 2.2)

    // Highlight coarse stair-step overhang/gap error wedges in warm red on 3 & 6 slices
    if (showError && n <= 6) {
      const uL = i / n
      const uR = (i + 1) / n
      const yL = baseY - (BASE_Y - curveY(uL)) * scaleH
      const yR = baseY - (BASE_Y - curveY(uR)) * scaleH
      // Left wedge between flat bar top and curve
      paint(
        `M${(bx + gap * 0.5).toFixed(1)} ${by.toFixed(1)}L${(bx + sw * 0.5).toFixed(1)} ${by.toFixed(1)}L${(bx + gap * 0.5).toFixed(1)} ${yL.toFixed(1)}Z`,
        '#c04b2b55',
        red,
        1.2
      )
      // Right wedge between flat bar top and curve
      paint(
        `M${(bx + sw * 0.5).toFixed(1)} ${by.toFixed(1)}L${(bx + sw - gap * 0.5).toFixed(1)} ${by.toFixed(1)}L${(bx + sw - gap * 0.5).toFixed(1)} ${yR.toFixed(1)}Z`,
        '#c04b2b55',
        red,
        1.2
      )
    }
  }
  ctx.restore()
}

function drawMiniStage(ctx, b, mx, my, mw, mh, n, active, unlocked) {
  const { box, paint } = b
  box(mx + 4, my + 5, mw, mh, 10, '#8c76582a')
  box(mx, my, mw, mh, 10, active ? '#fffdf3' : paper, active ? gold : ink, active ? 3.2 : 2)

  ctx.save()
  ctx.globalAlpha = unlocked ? 1 : 0.35
  const px = mx + 14
  const pw = mw - 28
  const pBase = my + mh - 14
  const scaleH = 0.27
  drawRiemannBars(ctx, b, n, px, pw, pBase, scaleH, 1, n <= 6)
  paint(`M${px - 4} ${pBase}H${px + pw + 4}`, null, ink, 1.8)
  paint(curvePath(px, pw, pBase, scaleH), null, gold, 2.4)
  ctx.restore()
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop & warm tabletop
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  // Main plotting card
  box(CARD_X + 6, CARD_Y + 8, CARD_W, CARD_H, 14, '#8c765833')
  box(CARD_X, CARD_Y, CARD_W, CARD_H, 14, paper, ink, 3)

  // Subtle horizontal guide lines inside plot
  for (let i = 1; i <= 3; i++) {
    const gy = BASE_Y - i * 58
    paint(`M${AX0} ${gy}H${AX1}`, null, '#203f3b18', 1.4)
  }

  // Smooth cross-fades across 3 -> 6 -> 18 slices; 18 slices solidly locked by p=0.68
  const to6 = ease(0.24, 0.36, p)
  const to18 = ease(0.50, 0.66, p)

  const a3 = 1 - to6
  const a6 = to6 * (1 - to18)
  const a18 = to18

  // Soft golden-teal exact area wash once 18 bars lock in
  if (a18 > 0.2) {
    let area = curvePath(AX0, PLOT_W, BASE_Y, 1)
    area += `L${AX1} ${BASE_Y}L${AX0} ${BASE_Y}Z`
    ctx.save()
    ctx.globalAlpha = a18 * 0.25
    paint(area, teal)
    ctx.restore()
  }

  drawRiemannBars(ctx, b, 3, AX0, PLOT_W, BASE_Y, 1, a3, true)
  drawRiemannBars(ctx, b, 6, AX0, PLOT_W, BASE_Y, 1, a6, true)
  drawRiemannBars(ctx, b, 18, AX0, PLOT_W, BASE_Y, 1, a18, false)

  // Axes (clean L-frame, zero text)
  paint(`M${AX0} 68V${BASE_Y}H${AX1 + 12}`, null, ink, 2.8)
  // Smooth golden target curve on top of bars so fit/gaps are unmistakable
  paint(curvePath(AX0, PLOT_W, BASE_Y, 1), null, gold, 4.2)
  paint(curvePath(AX0, PLOT_W, BASE_Y, 1), null, ink, 1.4)

  // Right-side 3-stage vertical comparison cards (3 -> 6 -> 18)
  const rx = 468, rw = 136, rh = 82
  const stage = p < 0.30 ? 0 : p < 0.58 ? 1 : 2
  drawMiniStage(ctx, b, rx, 38, rw, rh, 3, stage === 0, true)
  drawMiniStage(ctx, b, rx, 136, rw, rh, 6, stage === 1, p >= 0.26)
  drawMiniStage(ctx, b, rx, 234, rw, rh, 18, stage === 2, p >= 0.52)

  // Downward progression arrows between mini cards
  const arrow1A = ease(0.22, 0.32, p)
  if (arrow1A > 0.01) {
    ctx.save()
    ctx.globalAlpha = arrow1A
    paint('M536 122V132M530 127L536 133L542 127', null, ink, 2.4)
    ctx.restore()
  }
  const arrow2A = ease(0.48, 0.58, p)
  if (arrow2A > 0.01) {
    ctx.save()
    ctx.globalAlpha = arrow2A
    paint('M536 220V230M530 225L536 231L542 225', null, teal, 2.6)
    ctx.restore()
  }

  // Bottom tabletop convergence progress meter (3 dots -> check)
  const dotXs = [152, 239, 326]
  paint('M152 360H326', null, '#c9b896', 4)
  const progX = 152 + 174 * ease(0.08, 0.68, p)
  paint(`M152 360H${progX.toFixed(1)}`, null, teal, 4)
  dotXs.forEach((dx, idx) => {
    const lit = (idx === 0) || (idx === 1 && p >= 0.30) || (idx === 2 && p >= 0.58)
    oval(dx, 360, lit ? 9 : 7, lit ? 9 : 7, lit ? (idx === 2 ? teal : gold) : '#e2d4b8', ink, 2.2)
  })

  // Completion badge under right column once 18 slices snap seamlessly
  const doneA = ease(0.64, 0.74, p)
  if (doneA > 0.01) {
    ctx.save()
    ctx.globalAlpha = doneA
    oval(536, 360, 17, 17, '#e8f6f3', teal, 2.6)
    paint('M527 360L533 367L546 353', null, teal, 3.4)
    ctx.restore()
  }
}
