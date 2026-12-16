import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧是一张两条实际等长、仅两端箭头方向相反的视觉错觉题卡；右上轨道金色闪电瞬间抢答冲进不等长错误格踩坑打红叉；右下轨道青色双齿轮匀速转动，同时在题卡上拉出两条青色垂直对齐标尺证明两端完全齐平，慢路径逐格核对后稳稳命中等长正解亮起青勾。'
export const beats = [[0, 0], [2, .22], [4, .54], [6, .78]]

function drawGear(b, cx, cy, r, teeth, angle, fill) {
  const { oval, paint, at } = b
  at(cx, cy, () => {
    const pts = []
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2
      const rad = i % 2 === 0 ? r + 5.5 : r - 1.5
      pts.push(`${i === 0 ? 'M' : 'L'}${(Math.cos(a) * rad).toFixed(1)} ${(Math.sin(a) * rad).toFixed(1)}`)
    }
    paint(pts.join('') + 'Z', fill, ink, 2.2)
    oval(0, 0, r * 0.42, r * 0.42, paper, ink, 2)
  }, angle)
}

function drawBolt(b, cx, cy, scale = 1) {
  const { paint, at } = b
  at(cx, cy, () => {
    paint('M-11 -4H2L-3 -22L16 3H3L8 22Z', gold, red, 2.4)
  }, 0, scale)
}

function drawTrackNodes(b, y, xList, reachedCount, color) {
  const { oval } = b
  xList.forEach((nx, i) => {
    const done = i < reachedCount
    oval(nx, y, 6.5, 6.5, done ? color : paper, done ? ink : '#b6a88e', 2)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Backdrop & warm editorial desk
  box(0, 0, 640, 352, 0, grad(0, 0, 0, 352, '#ddeae2', '#f2efe0'))
  box(0, 352, 640, 48, 0, '#eadcc3')
  paint('M0 352H640', null, '#cbb896', 2)

  // --- Timing ---
  // Fast System (Top): snaps immediately in [0.08, 0.24], hits trap & X at [0.22, 0.30]
  const fastMove = ease(.08, .23, p)
  const fastFail = ease(.22, .30, p)

  // Slow System (Bottom): gears spin [0.32, 0.74], ruler lines drop on card [0.36, 0.56],
  // slow dot checks 3 nodes and lands on check [0.34, 0.72], badge pops [0.68, 0.76]
  const slowActive = ease(.30, .38, p)
  const rulerDrop = ease(.36, .58, p)
  const slowMove = ease(.34, .70, p)
  const slowWin = ease(.68, .76, p)
  const gearSpin = ease(.30, .86, p) * Math.PI * 2.4

  // =========================================================================
  // LEFT: Visual Illusion Card (Muller-Lyer — two strictly equal-length bars)
  // =========================================================================
  const cx = 36, cy = 54, cw = 216, ch = 266
  box(cx + 5, cy + 7, cw, ch, 16, '#203f3b1f')
  box(cx, cy, cw, ch, 16, paper, ink, 3)
  // Top card header band (no text)
  box(cx + 3, cy + 3, cw - 6, 30, 13, '#e7dcc6')
  box(cx + 3, cy + 20, cw - 6, 13, 0, '#e7dcc6')
  paint(`M${cx} ${cy + 33}H${cx + cw}`, null, ink, 2)
  // Eye emblem in header indicating "visual puzzle"
  oval(cx + cw / 2, cy + 18, 13, 7, paper, ink, 2)
  oval(cx + cw / 2, cy + 18, 4.5, 4.5, ink)

  // Two strictly equal horizontal shafts: x from 92 to 196 (length = 104)
  const xL = 92, xR = 196
  const yTop = 148, yBot = 244

  // Vertical teal alignment rulers dropped by System 2 to reveal equal length!
  if (rulerDrop > 0.01) {
    const rTop = 114
    const rBot = rTop + rulerDrop * 168
    ctx.save()
    ctx.strokeStyle = teal
    ctx.lineWidth = 3
    ctx.setLineDash([7, 5])
    paint(`M${xL} ${rTop}V${rBot}`, null, teal, 3)
    paint(`M${xR} ${rTop}V${rBot}`, null, teal, 3)
    ctx.setLineDash([])
    // Equal-length bracket bar at bottom once ruler finishes
    if (rulerDrop > 0.8) {
      const eqA = ease(.52, .62, p)
      ctx.globalAlpha = eqA
      paint(`M${xL} 282H${xR}`, null, teal, 3.5)
      paint(`M${xL} 274V290M${xR} 274V290`, null, teal, 3)
      // Highlight matching endpoints
      oval(xL, yTop, 5.5, 5.5, teal, paper, 2)
      oval(xR, yTop, 5.5, 5.5, teal, paper, 2)
      oval(xL, yBot, 5.5, 5.5, teal, paper, 2)
      oval(xR, yBot, 5.5, 5.5, teal, paper, 2)
    }
    ctx.restore()
  }

  // Top bar: inward-pointing wings >----< (looks longer!)
  paint(`M${xL} ${yTop}H${xR}`, null, ink, 5)
  paint(`M${xL - 18} ${yTop - 16}L${xL} ${yTop}L${xL - 18} ${yTop + 16}`, null, red, 3.6)
  paint(`M${xR + 18} ${yTop - 16}L${xR} ${yTop}L${xR + 18} ${yTop + 16}`, null, red, 3.6)

  // Bottom bar: outward-pointing wings <----> (looks shorter!)
  paint(`M${xL} ${yBot}H${xR}`, null, ink, 5)
  paint(`M${xL + 18} ${yBot - 16}L${xL} ${yBot}L${xL + 18} ${yBot + 16}`, null, ink, 3.6)
  paint(`M${xR - 18} ${yBot - 16}L${xR} ${yBot}L${xR - 18} ${yBot + 16}`, null, ink, 3.6)

  // =========================================================================
  // RIGHT TOP: System 1 — Fast Lightning Path (snaps immediately into trap!)
  // =========================================================================
  const rx = 278, rw = 326
  const topY = 54, laneH = 122
  box(rx, topY, rw, laneH, 16, '#fdf5ea', fastFail > 0.2 ? red : '#cbbba0', 2.8)

  // Lightning badge on left of lane
  oval(rx + 42, topY + 61, 26, 26, '#fae4c8', red, 2.4)
  drawBolt(b, rx + 42, topY + 61, 0.92 + (1 - fastFail) * fastMove * 0.12)

  // Straight fast track
  const fStart = rx + 76, fEnd = rx + 244, fY = topY + 61
  paint(`M${fStart} ${fY}H${fEnd}`, null, '#dec7a8', 6)
  // Speed lines behind fast ball
  if (fastMove > 0.05 && fastFail < 0.95) {
    const sx = fStart + fastMove * (fEnd - fStart)
    ctx.save()
    ctx.globalAlpha = (1 - fastFail * 0.65)
    paint(`M${Math.max(fStart, sx - 38)} ${fY - 9}H${sx - 10}`, null, gold, 2.8)
    paint(`M${Math.max(fStart, sx - 48)} ${fY}H${sx - 12}`, null, red, 3)
    paint(`M${Math.max(fStart, sx - 32)} ${fY + 9}H${sx - 10}`, null, gold, 2.8)
    ctx.restore()
  }

  // Trap notch on the fast track (visual pitfall)
  paint(`M${rx + 182} ${fY - 12}L${rx + 194} ${fY + 12}L${rx + 206} ${fY - 12}`, null, red, 2.6)

  // Fast answer slot (Right end): Unequal bars icon + Red X stamp
  const fBoxX = rx + 250, fBoxY = topY + 23
  box(fBoxX, fBoxY, 60, 76, 12, fastFail > 0.2 ? '#fae5de' : paper, fastFail > 0.2 ? red : '#cbbba0', 2.6)
  // Icon showing impulsive wrong guess: long bar over short bar (unequal!)
  paint(`M${fBoxX + 12} ${fBoxY + 22}H${fBoxX + 48}`, null, '#8f6b5e', 4)
  paint(`M${fBoxX + 20} ${fBoxY + 34}H${fBoxX + 40}`, null, '#8f6b5e', 4)

  // Fast runner dot
  const fDotX = fStart + fastMove * (fEnd - fStart - 6)
  const fDropY = fastFail > 0.05 ? Math.sin(fastFail * Math.PI) * 7 : 0
  oval(fDotX, fY + fDropY, 10, 10, fastFail > 0.4 ? red : gold, ink, 2.4)

  // Big Red X stamped over wrong guess
  if (fastFail > 0.02) {
    ctx.save()
    ctx.globalAlpha = fastFail
    const s = 0.75 + 0.25 * fastFail
    at(fBoxX + 30, fBoxY + 56, () => {
      oval(0, 0, 16, 16, red, paper, 2.4)
      paint('M-6 -6L6 6M6 -6L-6 6', null, paper, 3.4)
    }, 0, s)
    ctx.restore()
  }

  // =========================================================================
  // RIGHT BOTTOM: System 2 — Slow Gear Path (checks step by step -> hits ✓)
  // =========================================================================
  const botY = 198
  box(rx, botY, rw, laneH, 16, slowWin > 0.2 ? '#edf7f4' : '#f7f3e6', slowActive > 0.2 ? teal : '#cbbba0', 2.8)

  // Interlocking gears on left of lane
  drawGear(b, rx + 34, botY + 52, 16, 8, gearSpin, teal)
  drawGear(b, rx + 58, botY + 76, 12, 6, -gearSpin * (8 / 6) + 0.3, '#63a89d')

  // Slow step-by-step track with 3 inspection checkpoints
  const sStart = rx + 84, sEnd = rx + 244, sY = botY + 61
  paint(`M${sStart} ${sY}H${sEnd}`, null, '#c7d9d4', 6)
  if (slowMove > 0.01) {
    paint(`M${sStart} ${sY}H${sStart + slowMove * (sEnd - sStart)}`, null, teal, 6)
  }

  const checkpoints = [rx + 122, rx + 162, rx + 202]
  const reached = slowMove < 0.25 ? 0 : slowMove < 0.55 ? 1 : slowMove < 0.85 ? 2 : 3
  drawTrackNodes(b, sY, checkpoints, reached, teal)

  // Connector pulse from System 2 gears back to Left Card ruler
  if (rulerDrop > 0.05) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, rulerDrop * 1.4)
    ctx.setLineDash([5, 4])
    paint(`M${rx} ${botY + 58}H${cx + cw + 4}`, null, teal, 2.6)
    ctx.restore()
  }

  // Slow answer slot (Right end): Equal bars icon + Teal Checkmark
  const sBoxX = rx + 250, sBoxY = botY + 23
  box(sBoxX, sBoxY, 60, 76, 12, slowWin > 0.2 ? '#d9f2ec' : paper, slowWin > 0.2 ? teal : '#cbbba0', 2.6)
  // Icon showing verified truth: two equal bars!
  paint(`M${sBoxX + 14} ${sBoxY + 22}H${sBoxX + 46}`, null, ink, 4)
  paint(`M${sBoxX + 14} ${sBoxY + 34}H${sBoxX + 46}`, null, ink, 4)

  // Slow runner dot
  if (slowActive > 0.02) {
    const sDotX = sStart + slowMove * (sEnd - sStart - 6)
    oval(sDotX, sY, 10, 10, teal, ink, 2.4)
    oval(sDotX - 3, sY - 3, 2.5, 2.5, paper)
  }

  // Big Teal Checkmark stamped on correct guess
  if (slowWin > 0.02) {
    ctx.save()
    ctx.globalAlpha = slowWin
    const s = 0.75 + 0.25 * slowWin
    at(sBoxX + 30, sBoxY + 56, () => {
      oval(0, 0, 16, 16, teal, paper, 2.4)
      paint('M-7 0.5L-2 6L8 -6', null, paper, 3.6)
    }, 0, s)
    ctx.restore()
  }
}
