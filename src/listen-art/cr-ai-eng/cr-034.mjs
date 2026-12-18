import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右都在制作同一个登录页面：左侧仅靠零散口头气泡反复修改，结果漏掉了密码错误提示栏，还把原本正常的登录按钮改歪报错；右侧先立起书面规范清单，写明密码框、错误提示与登录按钮三条验收项，再按规范逐项搭建并一一对齐打勾，成品完整稳固。'
export const beats = [[0, 0], [1, .28], [3, .52], [4, .78]]

function drawCheck(paint, cx, cy, s, col) {
  paint(`M${cx - 6.5 * s} ${cy + 1 * s}L${cx - 2 * s} ${cy + 5.5 * s}L${cx + 7.5 * s} ${cy - 5.5 * s}`, null, col, 2.8)
}

function drawCross(paint, cx, cy, s, col) {
  paint(`M${cx - 5.5 * s} ${cy - 5.5 * s}L${cx + 5.5 * s} ${cy + 5.5 * s}M${cx + 5.5 * s} ${cy - 5.5 * s}L${cx - 5.5 * s} ${cy + 5.5 * s}`, null, col, 2.8)
}

function drawWarnTri(paint, cx, cy, s, fill) {
  paint(`M${cx} ${cy - 8 * s}L${cx + 9 * s} ${cy + 7 * s}H${cx - 9 * s}Z`, fill, ink, 1.8)
  paint(`M${cx} ${cy - 3 * s}V${cy + 2 * s}`, null, ink, 2)
}

function drawLockMini(paint, box, cx, cy) {
  paint(`M${cx - 4} ${cy - 1}V${cy - 5}A4 4 0 0 1 ${cx + 4} ${cy - 5}V${cy - 1}`, null, ink, 1.8)
  box(cx - 6, cy - 2, 12, 9, 2, gold, ink, 1.6)
}

export function draw(ctx, p) {
  const { paint, box, oval, grad, at } = brushes(ctx)

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 314, 0, grad(0, 0, 0, 314, '#ddeae2', '#f2efe0'))
  box(0, 314, 640, 86, 0, '#eadcc3')
  paint('M0 314H640', null, '#d4c3a4', 2)

  // Center divider between Left (Verbal Ad-Hoc) and Right (Spec-Driven)
  paint('M272 26V376', null, '#c7b89c', 2)

  // Phase curves (all complete by p = 0.76)
  const leftInitU = ease(0.05, 0.24, p)
  const leftBreakU = ease(0.24, 0.44, p)
  const specU = ease(0.26, 0.48, p)
  const buildU = ease(0.48, 0.66, p)
  const verifyU = ease(0.62, 0.75, p)

  // ========================================================
  // LEFT: Verbal Ad-Hoc Login Page (Missing Error Tip + Broken Button)
  // ========================================================
  // Floating vague speech bubbles
  box(38, 36, 76, 36, 14, paper, '#9a9280', 2.2)
  paint('M54 54H96', null, '#9a9280', 2.4)
  if (leftBreakU > 0.05) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, leftBreakU * 1.4)
    box(134, 42, 88, 36, 14, '#f5eee0', '#9a9280', 2.2)
    paint('M150 60Q166 52 178 60T206 60', null, '#9a9280', 2.4)
    ctx.restore()
  }
  paint('M140 80V106M134 99L140 107L146 99', null, '#9a9280', 2.4)

  // Left Login Page Card
  const lx = 52, ly = 114, lw = 176, lh = 228
  box(lx + 5, ly + 7, lw, lh, 14, '#8c765824')
  box(lx, ly, lw, lh, 14, paper, ink, 2.6)
  // Window top dots
  oval(lx + 18, ly + 16, 3.5, 3.5, '#cbb896')
  oval(lx + 30, ly + 16, 3.5, 3.5, '#cbb896')
  paint(`M${lx} ${ly + 28}H${lx + lw}`, null, '#dcd3bc', 1.8)

  // Field 1: User icon + bar
  box(lx + 18, ly + 42, lw - 36, 26, 6, '#f2eee0', ink, 2)
  oval(lx + 32, ly + 55, 5, 5, '#9cb7af', ink, 1.5)
  paint(`M${lx + 44} ${ly + 55}H${lx + 126}`, null, '#8f9b96', 2.4)

  // Field 2: Password bar with dots
  box(lx + 18, ly + 80, lw - 36, 26, 6, '#f2eee0', ink, 2)
  drawLockMini(paint, box, lx + 32, ly + 94)
  for (let i = 0; i < 4; i++) {
    oval(lx + 50 + i * 14, ly + 93, 3.2, 3.2, ink)
  }

  // Missing Error-Alert Slot (dashed red empty hole!)
  ctx.save()
  ctx.setLineDash([6, 4])
  box(lx + 18, ly + 118, lw - 36, 28, 6, leftBreakU > 0.3 ? '#f9e6e0' : '#f4efe1', leftBreakU > 0.3 ? red : '#b8ae99', 2)
  ctx.restore()
  if (leftBreakU > 0.3) {
    drawCross(paint, lx + lw / 2, ly + 132, 0.9, red)
  }

  // Login Button (starts straight teal, then gets tilted & broken red by ad-hoc edit!)
  if (leftInitU > 0.05) {
    at(lx + lw / 2, ly + 184, () => {
      const broken = leftBreakU > 0.45
      box(-62, -18, 124, 36, 9, broken ? red : teal, ink, 2.4)
      paint('M-28 0H28', null, paper, 3.2)
      if (broken) {
        // Crack zigzag across broken button
        paint('M6 -18L-4 -2L8 8L-2 18', null, paper, 2.4)
      }
    }, leftBreakU * 0.14)
  }

  // Red X badge at top-right of left login card
  if (leftBreakU > 0.45) {
    oval(lx + lw - 14, ly + 14, 15, 15, '#f6ded6', red, 2.4)
    drawCross(paint, lx + lw - 14, ly + 14, 0.9, red)
  }

  // ========================================================
  // RIGHT: Spec Clipboard FIRST -> 1-to-1 Verified Login Page
  // ========================================================
  // Spec Clipboard (center-right: x=298..410)
  const sx = 296, sy = 76, sw = 112, sh = 256
  box(sx + 5, sy + 7, sw, sh, 12, '#8c765824')
  box(sx, sy, sw, sh, 12, '#f7f3e4', ink, 2.6)
  // Clipboard metal clip at top
  box(sx + 30, sy - 10, 52, 20, 6, gold, ink, 2.2)
  oval(sx + 56, sy, 4, 4, paper, ink, 1.5)

  // 3 Spec Rows inside Clipboard (appear BEFORE code is generated!)
  const specRowYs = [sy + 68, sy + 132, sy + 196]
  if (specU > 0.01) {
    ctx.save()
    ctx.globalAlpha = specU
    // Row 1: Password requirement
    box(sx + 12, specRowYs[0] - 20, sw - 24, 40, 8, '#e8f3ef', ink, 2)
    drawLockMini(paint, box, sx + 30, specRowYs[0] + 1)
    paint(`M${sx + 46} ${specRowYs[0]}H${sx + 88}`, null, ink, 2.4)

    // Row 2: Error-tip requirement
    box(sx + 12, specRowYs[1] - 20, sw - 24, 40, 8, '#fbeec8', ink, 2)
    drawWarnTri(paint, sx + 30, specRowYs[1], 0.95, gold)
    paint(`M${sx + 46} ${specRowYs[1]}H${sx + 88}`, null, ink, 2.4)

    // Row 3: Submit button requirement
    box(sx + 12, specRowYs[2] - 20, sw - 24, 40, 8, '#dff2ec', ink, 2)
    box(sx + 20, specRowYs[2] - 8, 22, 16, 4, teal, ink, 1.6)
    paint(`M${sx + 48} ${specRowYs[2]}H${sx + 88}`, null, ink, 2.4)
    ctx.restore()
  }

  // Right Login Page Card (built cleanly to match the spec!)
  const rx = 448, ry = 114, rw = 166, rh = 228
  box(rx + 5, ry + 7, rw, rh, 14, '#8c765824')
  box(rx, ry, rw, rh, 14, paper, ink, 2.6)
  oval(rx + 18, ry + 16, 3.5, 3.5, teal)
  oval(rx + 30, ry + 16, 3.5, 3.5, gold)
  paint(`M${rx} ${ry + 28}H${rx + rw}`, null, '#dcd3bc', 1.8)

  if (buildU > 0.01) {
    ctx.save()
    ctx.globalAlpha = buildU
    // User bar
    box(rx + 16, ry + 40, rw - 32, 24, 6, '#f2eee0', ink, 2)
    oval(rx + 30, ry + 52, 4.5, 4.5, teal, ink, 1.5)
    paint(`M${rx + 42} ${ry + 52}H${rx + 120}`, null, ink, 2.2)

    // Matching Field 1: Password bar
    box(rx + 16, ry + 76, rw - 32, 26, 6, '#e8f3ef', teal, 2.2)
    drawLockMini(paint, box, rx + 30, ry + 90)
    for (let i = 0; i < 4; i++) {
      oval(rx + 48 + i * 13, ry + 89, 3.2, 3.2, ink)
    }

    // Matching Field 2: Clear Error-Alert Tip Banner!
    box(rx + 16, ry + 116, rw - 32, 30, 6, '#fbeec8', gold, 2.2)
    drawWarnTri(paint, rx + 32, ry + 131, 0.9, gold)
    paint(`M${rx + 48} ${ry + 131}H${rx + 132}`, null, ink, 2.4)

    // Matching Field 3: Solid Straight Teal Login Button!
    box(rx + 22, ry + 164, rw - 44, 38, 9, teal, ink, 2.4)
    paint(`M${rx + 56} ${ry + 183}H${rx + 110}`, null, paper, 3.2)
    ctx.restore()
  }

  // 1-to-1 Alignment Check Connectors from Spec Rows -> Right Login Page Modules
  const targetYs = [ry + 89, ry + 131, ry + 183]
  if (verifyU > 0.01) {
    ctx.save()
    ctx.globalAlpha = verifyU
    for (let i = 0; i < 3; i++) {
      paint(`M${sx + sw} ${specRowYs[i]}C${sx + sw + 20} ${specRowYs[i]} ${rx - 20} ${targetYs[i]} ${rx} ${targetYs[i]}`, null, teal, 2.6)
      oval(rx - 14, targetYs[i], 10, 10, '#dff2ec', teal, 2)
      drawCheck(paint, rx - 14, targetYs[i], 0.65, teal)
    }
    // Overall Teal Check badge on top-right of completed Login Page
    oval(rx + rw - 14, ry + 14, 15, 15, '#dff2ec', teal, 2.4)
    drawCheck(paint, rx + rw - 14, ry + 14, 0.9, teal)
    ctx.restore()
  }
}
