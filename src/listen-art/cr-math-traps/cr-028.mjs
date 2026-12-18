import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧十乘十总体格阵中仅有一颗红色真阳性点，其余九十九颗都是青色健康点；筛查光束扫过后，除了红点外还有五颗健康青点被金圈误报。右侧阳性结果盘把六颗带金圈的点并排聚齐，一颗红点被五颗青点包围，直观展示基础比率极低时阳性仍多半健康。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

// 10x10 population grid geometry inside left panel
const LEFT_X = 24
const LEFT_Y = 24
const LEFT_W = 316
const LEFT_H = 296
const GRID_COLS = 10
const GRID_ROWS = 10
const GRID_PITCH = 25
const GRID_X0 = LEFT_X + 45 // spans 69..294 (well inside 24..340)
const GRID_Y0 = LEFT_Y + 35 // spans 59..284 (well inside 24..320)

// Deterministic single true positive + 5 healthy false positives (5% false positive rate)
const TRUE_POS = { r: 2, c: 2 }
const FALSE_POS = [
  { r: 0, c: 7 },
  { r: 3, c: 8 },
  { r: 5, c: 1 },
  { r: 7, c: 5 },
  { r: 9, c: 8 },
]

function isFalsePos(r, c) {
  return FALSE_POS.some((pt) => pt.r === r && pt.c === c)
}

function drawPositiveDot(b, cx, cy, r, fillColor, ringColor, ringW = 3.2) {
  const { oval } = b
  oval(cx, cy, r + 5, r + 5, '#fff6dc', ringColor, ringW)
  oval(cx, cy, r, r, fillColor, ink, 2)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & tabletop
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Left Panel: 10x10 Population Grid
  box(LEFT_X, LEFT_Y, LEFT_W, LEFT_H, 16, paper, '#cbbca0', 2.4)

  // Right Panel: Extracted Screened-Positive Tray
  const RIGHT_X = 384
  const RIGHT_Y = 24
  const RIGHT_W = 232
  const RIGHT_H = 296
  box(RIGHT_X, RIGHT_Y, RIGHT_W, RIGHT_H, 16, paper, '#cbbca0', 2.4)

  const gridReveal = ease(0.02, 0.18, p)
  const scanProg = ease(0.20, 0.46, p)
  const scanVis = ease(0.18, 0.22, p) * (1 - ease(0.46, 0.51, p))
  const scanX = GRID_X0 - 16 + scanProg * (GRID_PITCH * (GRID_COLS - 1) + 32)
  const arrowU = ease(0.46, 0.56, p)

  // ================= LEFT PANEL: 10x10 POPULATION GRID =================
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const cx = GRID_X0 + c * GRID_PITCH
      const cy = GRID_Y0 + r * GRID_PITCH
      const isTrue = r === TRUE_POS.r && c === TRUE_POS.c
      const isFP = isFalsePos(r, c)
      const scanned = scanProg > 0 && cx <= scanX + 4

      const dotReveal = ease(0.02 + c * 0.012, 0.12 + c * 0.012, p)
      if (dotReveal <= 0.01) continue

      ctx.save()
      ctx.globalAlpha = dotReveal
      if (scanned && (isTrue || isFP)) {
        // Highlighted positive ring (gold) around both true positive and false positives
        oval(cx, cy, 10.2, 10.2, '#fff4cf', gold, 2.6)
      }
      oval(
        cx, cy,
        isTrue ? 7.2 : 6.4,
        isTrue ? 7.2 : 6.4,
        isTrue ? red : (scanned && isFP ? teal : '#82b6ae'),
        ink,
        isTrue || (scanned && isFP) ? 1.8 : 1.2
      )
      ctx.restore()
    }
  }

  // Golden scanner bar sweeping across the 10x10 grid (vanishes cleanly by p=0.51)
  if (scanVis > 0.01) {
    ctx.save()
    ctx.globalAlpha = scanVis
    box(scanX - 6, GRID_Y0 - 14, 12, GRID_PITCH * (GRID_ROWS - 1) + 28, 6, '#efae3955')
    paint(`M${scanX} ${GRID_Y0 - 14}V${GRID_Y0 + GRID_PITCH * (GRID_ROWS - 1) + 14}`, null, gold, 3.2)
    ctx.restore()
  }

  // ================= MIDDLE CONNECTING ARROW =================
  if (arrowU > 0.01) {
    ctx.save()
    ctx.globalAlpha = arrowU
    const ax0 = LEFT_X + LEFT_W + 6
    const ax1 = RIGHT_X - 6
    const ay = 164
    paint(`M${ax0} ${ay}H${ax1 - 4}M${ax1 - 14} ${ay - 9}L${ax1 - 2} ${ay}L${ax1 - 14} ${ay + 9}`, null, gold, 4.2)
    ctx.restore()
  }

  // ================= RIGHT PANEL: SCREENED-POSITIVE TRAY (1 RED vs 5 TEAL) =================
  const trayX = RIGHT_X + 20
  const trayY = RIGHT_Y + 26
  const trayW = RIGHT_W - 40
  const trayH = 192
  box(trayX, trayY, trayW, trayH, 14, '#fffaf0', gold, 2.8)

  // 3 columns x 2 rows of equal-sized positive tokens (1 red + 5 teal)
  const slotCols = [trayX + 42, trayX + 96, trayX + 150]
  const slotRows = [trayY + 62, trayY + 132]
  const positives = [
    { x: slotCols[0], y: slotRows[0], color: red, t0: 0.48, t1: 0.56 },
    { x: slotCols[1], y: slotRows[0], color: teal, t0: 0.52, t1: 0.60 },
    { x: slotCols[2], y: slotRows[0], color: teal, t0: 0.56, t1: 0.64 },
    { x: slotCols[0], y: slotRows[1], color: teal, t0: 0.60, t1: 0.68 },
    { x: slotCols[1], y: slotRows[1], color: teal, t0: 0.63, t1: 0.71 },
    { x: slotCols[2], y: slotRows[1], color: teal, t0: 0.66, t1: 0.74 },
  ]

  positives.forEach((item) => {
    const u = ease(item.t0, item.t1, p)
    if (u <= 0.01) return
    ctx.save()
    ctx.globalAlpha = u
    const dropY = item.y - (1 - u) * 14
    drawPositiveDot(b, item.x, dropY, 15.5, item.color, gold, 3.2)
    ctx.restore()
  })

  // Direct proportion bar inside right panel: 1/6 red vs 5/6 teal
  const barU = ease(0.62, 0.75, p)
  const pBarX = trayX
  const pBarY = trayY + trayH + 22
  const pBarW = trayW
  const pBarH = 26
  box(pBarX, pBarY, pBarW, pBarH, 13, '#e5dac3', ink, 2.2)
  if (barU > 0.01) {
    const innerW = pBarW - 4
    const redW = (innerW / 6) * barU
    const tealW = (innerW * 5 / 6) * barU
    box(pBarX + 2, pBarY + 2, Math.max(8, redW), pBarH - 4, 10, red)
    if (tealW > 4) {
      box(pBarX + 2 + redW, pBarY + 2, tealW, pBarH - 4, 10, teal)
    }
    // Crisp divider between 1 red and 5 teal
    paint(`M${pBarX + 2 + redW} ${pBarY + 2}V${pBarY + pBarH - 2}`, null, paper, 2.2)
  }

  // ================= BOTTOM TABLETOP SAME-RULER BASE RATE BAR =================
  // Under Left Panel: Base rate in total population (1/100 red vs 99/100 teal)
  const bBarX = LEFT_X + 28
  const bBarY = 356
  const bBarW = 260
  const bBarH = 22
  box(bBarX, bBarY, bBarW, bBarH, 11, '#e5dac3', ink, 2)
  if (gridReveal > 0.01) {
    const fullW = (bBarW - 4) * gridReveal
    box(bBarX + 2, bBarY + 2, fullW, bBarH - 4, 9, '#82b6ae')
    box(bBarX + 2, bBarY + 2, 7 * gridReveal, bBarH - 4, 4, red)
  }

  // Under Right Panel: Compact 1-red vs 5-teal bead verdict strip
  if (barU > 0.01) {
    ctx.save()
    ctx.globalAlpha = barU
    const vx0 = RIGHT_X + 46
    for (let i = 0; i < 6; i++) {
      oval(vx0 + i * 28, 367, 8, 8, i === 0 ? red : teal, ink, 1.8)
    }
    ctx.restore()
  }
}
