import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '中央源头生出一对相连旋转的双粒子分飞至左右两端；当左侧探测眼睁开并射出光束，瞬间将左粒子定格为向上青态时，远在右侧的伙伴粒子同步瞬时翻定为向下红态。'
export const beats = [[0, 0], [2, .25], [4, .54], [6, .78]]

function drawSpinArrow(paint, cx, cy, ang, len, col) {
  const x1 = cx - Math.cos(ang) * len
  const y1 = cy - Math.sin(ang) * len
  const x2 = cx + Math.cos(ang) * len
  const y2 = cy + Math.sin(ang) * len
  paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, col, 3.8)
  const hx1 = x2 + Math.cos(ang + 2.5) * 10
  const hy1 = y2 + Math.sin(ang + 2.5) * 10
  const hx2 = x2 + Math.cos(ang - 2.5) * 10
  const hy2 = y2 + Math.sin(ang - 2.5) * 10
  paint(`M${hx1.toFixed(1)} ${hy1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${hx2.toFixed(1)} ${hy2.toFixed(1)}`, null, col, 3.6)
}

function drawObserverEye(ctx, b, cx, cy, openU) {
  const { paint, oval } = b
  // Outer eye housing / mounting bracket
  oval(cx, cy, 34, 24, paper, ink, 2.6)
  if (openU < 0.08) {
    // Closed sleepy eyelid arc
    paint(`M${cx - 22} ${cy}Q${cx} ${cy + 12} ${cx + 22} ${cy}`, null, ink, 3)
  } else {
    const ry = 2 + openU * 15
    // Open almond eye outline
    paint(
      `M${cx - 25} ${cy}Q${cx} ${cy - ry * 1.45} ${cx + 25} ${cy}Q${cx} ${cy + ry * 1.45} ${cx - 25} ${cy}Z`,
      '#eef8f6', ink, 2.6
    )
    // Teal iris + ink pupil + glint
    const irisR = Math.min(ry * 0.88, 11)
    oval(cx, cy, irisR, irisR, teal, ink, 2)
    oval(cx, cy, irisR * 0.45, irisR * 0.45, ink)
    oval(cx - 3, cy - 3, 2.4, 2.4, paper)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall + lab table
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  const srcX = 320, trackY = 204
  const leftStationX = 114
  const rightStationX = 526

  // --- LEFT & RIGHT DISTANT RECEIVER STATIONS ---
  for (const sx of [leftStationX, rightStationX]) {
    // Pedestal leg resting firmly on y = 336
    paint(`M${sx} ${trackY + 46}V336`, null, ink, 4)
    box(sx - 34, 326, 68, 12, 5, '#c7b89c', ink, 2.4)
    // Circular detector ring
    oval(sx, trackY, 46, 46, '#f8f2e2', '#9fb0ab', 2.6)
    oval(sx, trackY, 36, 36, null, '#d6cbb4', 1.6)
  }

  // --- CENTRAL ENTANGLEMENT SOURCE EMITTER ---
  paint(`M${srcX} ${trackY + 20}V336`, null, ink, 3.6)
  box(srcX - 28, 324, 56, 14, 5, '#c7b89c', ink, 2.4)
  // Emitter crystal housing
  paint(`M${srcX} ${trackY - 22}L${srcX + 20} ${trackY}L${srcX} ${trackY + 22}L${srcX - 20} ${trackY}Z`, gold, ink, 2.8)
  oval(srcX, trackY, 6, 6, paper, ink, 1.8)

  // --- MOTION & COLLAPSE TIMELINES ---
  const spawnU = ease(0.02, 0.14, p)
  const flyU = ease(0.14, 0.44, p)
  const eyeOpenU = ease(0.46, 0.56, p)
  const beamU = ease(0.52, 0.60, p)
  const collapseU = ease(0.57, 0.65, p)

  const curLX = srcX - flyU * (srcX - leftStationX)
  const curRX = srcX + flyU * (rightStationX - srcX)

  // --- ENTANGLED CONNECTION WAVE SPANNING BETWEEN BOTH PARTICLES ---
  if (flyU > 0.04) {
    const xStart = curLX + 24
    const xEnd = curRX - 24
    if (xEnd > xStart + 4) {
      ctx.save()
      ctx.beginPath()
      const amp = (1 - collapseU) * 11 + collapseU * 4.5
      for (let x = xStart; x <= xEnd; x += 4) {
        const u = (x - xStart) / (xEnd - xStart)
        const env = Math.sin(u * Math.PI)
        const wy = trackY + Math.sin(u * Math.PI * 8 - p * Math.PI * 10) * amp * env
        if (x === xStart) ctx.moveTo(x, wy)
        else ctx.lineTo(x, wy)
      }
      ctx.strokeStyle = collapseU > 0.5 ? gold : '#c99732'
      ctx.lineWidth = collapseU > 0.5 ? 3.2 : 2.4
      ctx.stroke()

      // Instantaneous correlation resonance rings along the central link once collapsed
      if (collapseU > 0.2) {
        ctx.globalAlpha = collapseU
        oval(srcX - 58, trackY, 6, 6, teal, ink, 1.6)
        oval(srcX + 58, trackY, 6, 6, red, ink, 1.6)
        // Symmetrical pulse brackets around central source showing non-local link
        paint(`M${srcX - 82} ${trackY - 14}Q${srcX - 92} ${trackY} ${srcX - 82} ${trackY + 14}`, null, gold, 2.8)
        paint(`M${srcX + 82} ${trackY - 14}Q${srcX + 92} ${trackY} ${srcX + 82} ${trackY + 14}`, null, gold, 2.8)
      }
      ctx.restore()
    }
  }

  // --- LEFT DETECTOR EYE & MEASUREMENT BEAM ---
  const eyeY = 80
  if (beamU > 0.01) {
    ctx.save()
    ctx.globalAlpha = beamU * 0.36
    paint(
      `M${leftStationX - 10} ${eyeY + 22}L${leftStationX + 10} ${eyeY + 22}L${leftStationX + 34} ${trackY - 24}L${leftStationX - 34} ${trackY - 24}Z`,
      grad(leftStationX, eyeY + 22, leftStationX, trackY - 24, '#32877ccc', '#32877c11')
    )
    ctx.globalAlpha = beamU * 0.85
    ctx.setLineDash([5, 5])
    paint(`M${leftStationX} ${eyeY + 24}V${trackY - 28}`, null, teal, 2.6)
    ctx.restore()
  }
  drawObserverEye(ctx, b, leftStationX, eyeY, eyeOpenU)

  // --- INSTANT COLLAPSE LOCK RINGS ON BOTH SIDES SIMULTANEOUSLY ---
  if (collapseU > 0.05) {
    ctx.save()
    ctx.globalAlpha = collapseU * 0.3
    oval(leftStationX, trackY, 36, 36, teal)
    oval(rightStationX, trackY, 36, 36, red)
    ctx.globalAlpha = collapseU
    oval(leftStationX, trackY, 46, 46, null, teal, 3.6)
    oval(rightStationX, trackY, 46, 46, null, red, 3.6)
    ctx.restore()
  }

  // --- THE TWO ENTANGLED PARTICLES ---
  if (spawnU > 0.01) {
    const r = 21 * spawnU
    // Before collapse: continuous anti-correlated spin; at collapse: snap left to UP (-PI/2) & right to DOWN (+PI/2)
    const spinBase = p * Math.PI * 5.2
    const leftAng = collapseU < 0.01 ? spinBase : (1 - collapseU) * spinBase + collapseU * (-Math.PI / 2)
    const rightAng = leftAng + Math.PI // Strictly opposite at every instant!

    // Left particle: blurred blended neutral -> crisp TEAL UP!
    const leftFill = collapseU > 0.45
      ? grad(curLX - 10, trackY - 10, curLX + 12, trackY + 12, '#52b5a8', teal)
      : grad(curLX - 14, trackY - 14, curLX + 14, trackY + 14, '#7bb8b0', '#d88b73')
    oval(curLX, trackY, r, r, leftFill, ink, 3)
    drawSpinArrow(paint, curLX, trackY, leftAng, r * 0.62, paper)

    // Right particle: blurred blended neutral -> crisp RED DOWN!
    const rightFill = collapseU > 0.45
      ? grad(curRX - 10, trackY - 10, curRX + 12, trackY + 12, '#e26e4d', red)
      : grad(curRX - 14, trackY - 14, curRX + 14, trackY + 14, '#d88b73', '#7bb8b0')
    oval(curRX, trackY, r, r, rightFill, ink, 3)
    drawSpinArrow(paint, curRX, trackY, rightAng, r * 0.62, paper)
  }

  // --- CLEAR EXTERNAL STATE INDICATOR ARROWS BESIDE LOCKED STATIONS (100% crisp at p=0.78) ---
  if (collapseU > 0.3) {
    const badgeA = ease(0.60, 0.70, p)
    ctx.save()
    ctx.globalAlpha = badgeA
    // Left badge on table: UP teal chevron
    oval(leftStationX, 366, 16, 16, '#eaf7f4', teal, 2.6)
    paint(`M${leftStationX} 374V358M${leftStationX - 6} 364L${leftStationX} 357L${leftStationX + 6} 364`, null, teal, 3)
    // Right badge on table: DOWN red chevron
    oval(rightStationX, 366, 16, 16, '#fdf2ee', red, 2.6)
    paint(`M${rightStationX} 358V374M${rightStationX - 6} 368L${rightStationX} 375L${rightStationX + 6} 368`, null, red, 3)
    ctx.restore()
  }
}
