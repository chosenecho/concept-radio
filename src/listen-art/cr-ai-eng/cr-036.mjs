import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧只凭手感临时抽测两道简单样本便上线，未覆盖的尖角刁钻退款案例随即在生产端爆红出错；右侧评估驱动开发使用同一套包含常规与刁钻场景的固定样本架，将改前与改后两版并排重测，既清晰看到刁钻用例转青修复，也当场揪出一条旧用例回退变红。'
export const beats = [[0, 0], [1, .26], [3, .50], [5, .78]]

function drawCheck(paint, cx, cy, s, col) {
  paint(`M${cx - 6 * s} ${cy + 1 * s}L${cx - 1.5 * s} ${cy + 5.5 * s}L${cx + 7 * s} ${cy - 5 * s}`, null, col, 2.8)
}

function drawCross(paint, cx, cy, s, col) {
  paint(`M${cx - 5 * s} ${cy - 5 * s}L${cx + 5 * s} ${cy + 5 * s}M${cx + 5 * s} ${cy - 5 * s}L${cx - 5 * s} ${cy + 5 * s}`, null, col, 2.8)
}

function drawSpikyCase(paint, cx, cy, rOut, rIn, fill) {
  let d = ''
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 6
    const r = i % 2 === 0 ? rOut : rIn
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
  }
  d += 'Z'
  paint(d, fill, ink, 2)
}

export function draw(ctx, p) {
  const { paint, box, oval, grad } = brushes(ctx)

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 314, 0, grad(0, 0, 0, 314, '#ddeae2', '#f2efe0'))
  box(0, 314, 640, 86, 0, '#eadcc3')
  paint('M0 314H640', null, '#d4c3a4', 2)

  // Center divider: Left (Spot-Check 2 cases) vs Right (Fixed 6-Case Eval Matrix)
  paint('M232 26V376', null, '#c7b89c', 2)

  // Phase curves (all 100% solid by p = 0.76)
  const spotCheckU = ease(0.05, 0.24, p)
  const prodBoomU = ease(0.22, 0.40, p)
  const run1U = ease(0.26, 0.48, p)
  const run2U = ease(0.48, 0.68, p)
  const catchU = ease(0.64, 0.75, p)

  // ========================================================
  // LEFT: Spot-Check Only 2 Simple Cases -> Edge Case Blows Up!
  // ========================================================
  const lx = 44, lw = 152
  // Small casual test tray with only 2 round simple cases
  box(lx, 54, lw, 98, 12, paper, ink, 2.4)
  for (let i = 0; i < 2; i++) {
    const ry = 82 + i * 42
    oval(lx + 34, ry, 13, 13, '#8fb8ae', ink, 2)
    paint(`M${lx + 56} ${ry}H${lx + 104}`, null, ink, 2.4)
    if (spotCheckU > 0.25 + i * 0.35) {
      oval(lx + 126, ry, 12, 12, '#dff2ec', teal, 2.2)
      drawCheck(paint, lx + 126, ry, 0.78, teal)
    }
  }

  // Ship arrow down to production tabletop
  paint(`M${lx + lw / 2} 152V194M${lx + lw / 2 - 6} 187L${lx + lw / 2} 195L${lx + lw / 2 + 6} 187`, null, ink, 2.6)

  // Production box where an untested spiky edge-case hits and fails red!
  const py = 202
  box(lx + 4, py + 6, lw, 130, 14, '#8c765824')
  box(lx, py, lw, 130, 14, prodBoomU > 0.4 ? '#f6ded6' : paper, prodBoomU > 0.4 ? red : ink, 2.6)

  // Two simple cases sit calmly at top of prod
  oval(lx + 42, py + 30, 10, 10, '#8fb8ae', ink, 1.8)
  oval(lx + 72, py + 30, 10, 10, '#8fb8ae', ink, 1.8)

  // Untested spiky edge-case arrives & triggers red burst
  if (prodBoomU > 0.01) {
    const spX = lx + 82
    const spY = py + 84
    ctx.save()
    ctx.globalAlpha = prodBoomU
    oval(spX, spY, 34, 34, '#c04b2b33')
    drawSpikyCase(paint, spX, spY, 24, 13, gold)
    oval(spX + 34, spY - 22, 15, 15, paper, red, 2.4)
    drawCross(paint, spX + 34, spY - 22, 0.9, red)
    ctx.restore()
  }

  // ========================================================
  // RIGHT: Fixed 6-Sample Eval Rack (Run v1 vs Run v2 Same Ruler!)
  // ========================================================
  const rackX = 264, rackY = 44, rackW = 342, rackH = 296
  box(rackX + 5, rackY + 7, rackW, rackH, 14, '#8c765824')
  box(rackX, rackY, rackW, rackH, 14, paper, ink, 2.6)

  // Top column headers (visual icons only, zero text!):
  // Col 1: Fixed Test Suite column (x=318), Col 2: v1 (x=444), Col 3: v2 (x=548)
  const colSampleX = 318
  const colV1X = 442
  const colV2X = 548

  // Header pills
  box(282, 56, 74, 24, 8, '#e5dec8', ink, 2)
  paint('M296 68H342', null, ink, 2.6)

  // v1 header pill (muted slate)
  box(408, 56, 68, 24, 8, '#cfd8d4', ink, 2)
  oval(442, 68, 6, 6, '#6e8782', ink, 1.6)

  // v2 header pill (gold/teal updated build)
  box(514, 56, 68, 24, 8, '#fbeec8', ink, 2)
  oval(540, 68, 6, 6, teal, ink, 1.6)
  oval(556, 68, 6, 6, gold, ink, 1.6)

  // Arrow from v1 header to v2 header indicating a prompt/model tweak
  paint('M479 68H508M502 62L509 68L502 74', null, gold, 2.6)

  // 6 Fixed Test Samples:
  // Rows 0, 1, 2, 4 are common round cases; Rows 3 & 5 are spiky tricky edge-cases!
  // v1 results: [ok, ok, ok, ERR, ok, ERR] -> 4/6
  // v2 results: [ok, ok, ERR (REGRESSION CAUGHT!), ok (FIXED!), ok, ok (FIXED!)] -> 5/6
  const rows = [
    { spiky: false, v1: true, v2: true },
    { spiky: false, v1: true, v2: true },
    { spiky: false, v1: true, v2: false, regressed: true },
    { spiky: true, v1: false, v2: true, fixed: true },
    { spiky: false, v1: true, v2: true },
    { spiky: true, v1: false, v2: true, fixed: true },
  ]

  rows.forEach((row, i) => {
    const ry = 108 + i * 38
    // Subtle alternating row guide
    if (i % 2 === 1) {
      box(276, ry - 15, 318, 30, 6, '#f4efe1')
    }

    // Fixed Test Sample icon in Column 1
    if (row.spiky) {
      drawSpikyCase(paint, colSampleX, ry, 13, 7, gold)
    } else {
      oval(colSampleX, ry, 10, 10, '#8fb8ae', ink, 2)
    }

    // Horizontal ruler line connecting Sample -> v1 -> v2
    paint(`M${colSampleX + 18} ${ry}H${colV1X - 22}`, null, '#c9b896', 2)
    paint(`M${colV1X + 22} ${ry}H${colV2X - 22}`, null, '#c9b896', 2)

    // v1 result badge
    const r1 = ease(0.26 + i * 0.03, 0.36 + i * 0.03, p)
    if (r1 > 0.01) {
      ctx.save()
      ctx.globalAlpha = r1
      oval(colV1X, ry, 12.5, 12.5, row.v1 ? '#dff2ec' : '#f6ded6', row.v1 ? teal : red, 2.2)
      if (row.v1) drawCheck(paint, colV1X, ry, 0.78, teal)
      else drawCross(paint, colV1X, ry, 0.78, red)
      ctx.restore()
    }

    // v2 result badge
    const r2 = ease(0.48 + i * 0.03, 0.58 + i * 0.03, p)
    if (r2 > 0.01) {
      ctx.save()
      ctx.globalAlpha = r2
      oval(colV2X, ry, 12.5, 12.5, row.v2 ? '#dff2ec' : '#f6ded6', row.v2 ? teal : red, 2.2)
      if (row.v2) drawCheck(paint, colV2X, ry, 0.78, teal)
      else drawCross(paint, colV2X, ry, 0.78, red)
      ctx.restore()
    }
  })

  // Highlighting ring on Row 2 (caught regression!) & green upgrade pips on Rows 3 & 5
  if (catchU > 0.01) {
    ctx.save()
    ctx.globalAlpha = catchU
    // Bold gold/red catch-frame around Row 2's regression so viewer immediately spots "修好一处又带坏了别处"
    const regY = 108 + 2 * 38
    box(colV1X - 20, regY - 16, colV2X - colV1X + 40, 32, 16, null, red, 2.6)
    // Teal improvement arrows on the two fixed spiky edge-cases (Row 3 and Row 5)
    ;[3, 5].forEach((idx) => {
      const fy = 108 + idx * 38
      paint(`M${colV1X + 20} ${fy}H${colV2X - 22}M${colV2X - 28} ${fy - 5}L${colV2X - 21} ${fy}L${colV2X - 28} ${fy + 5}`, null, teal, 2.6)
    })
    ctx.restore()
  }

  // Bottom tabletop score-comparison bars (v1: 4/6 vs v2: 5/6)
  const barY = 352
  box(406, barY, 72, 14, 7, '#e2dac6', ink, 2)
  box(408, barY + 2, 46 * run1U, 10, 5, '#6ba59c')

  box(512, barY, 72, 14, 7, '#e2dac6', ink, 2)
  box(514, barY + 2, 58 * run2U, 10, 5, teal)
}
