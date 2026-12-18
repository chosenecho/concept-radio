import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧AI通过统一的工具协议三针插头接入受控玻璃沙箱，只在沙箱内井然有序地整理测试文件夹；当模型理解跑偏、伸出红色越界触手试图碰触墙外的隐私资料库时，厚实的带锁沙箱边界墙稳稳将其弹回，墙外资料完好无损。'
export const beats = [[0, 0], [2, .28], [4, .52], [5, .78]]

function drawFolder(paint, box, x, y, w, h, fill, tabFill) {
  box(x, y - 8, w * 0.42, 12, 4, tabFill, ink, 2)
  box(x, y, w, h, 7, fill, ink, 2.2)
}

function drawPadlock(paint, box, oval, cx, cy, s, bodyCol) {
  paint(`M${cx - 7 * s} ${cy - 2 * s}V${cy - 10 * s}A${7 * s} ${7 * s} 0 0 1 ${cx + 7 * s} ${cy - 10 * s}V${cy - 2 * s}`, null, ink, 2.4)
  box(cx - 11 * s, cy - 3 * s, 22 * s, 18 * s, 4 * s, bodyCol, ink, 2.2)
  oval(cx, cy + 5 * s, 3 * s, 3 * s, ink)
}

function drawShield(paint, cx, cy, s, fill) {
  const d = `M${cx} ${cy - 11 * s}L${cx + 10 * s} ${cy - 6 * s}V${cy + 2 * s}C${cx + 10 * s} ${cy + 8 * s} ${cx + 4 * s} ${cy + 12 * s} ${cx} ${cy + 14 * s}C${cx - 4 * s} ${cy + 12 * s} ${cx - 10 * s} ${cy + 8 * s} ${cx - 10 * s} ${cy + 2 * s}V${cy - 6 * s}Z`
  paint(d, fill, ink, 1.8)
}

function drawCheck(paint, cx, cy, s, col) {
  paint(`M${cx - 6 * s} ${cy + 1 * s}L${cx - 1.5 * s} ${cy + 5.5 * s}L${cx + 7 * s} ${cy - 5 * s}`, null, col, 2.6)
}

export function draw(ctx, p) {
  const { paint, box, oval, grad } = brushes(ctx)

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 314, 0, grad(0, 0, 0, 314, '#ddeae2', '#f2efe0'))
  box(0, 314, 640, 86, 0, '#eadcc3')
  paint('M0 314H640', null, '#d4c3a4', 2)

  // Phase curves (all complete by p = 0.76)
  const plugU = ease(0.06, 0.28, p)
  const sortU = ease(0.28, 0.50, p)
  const probeU = ease(0.48, 0.64, p)
  const bounceU = ease(0.60, 0.75, p)

  // ========================================================
  // LEFT: AI Core + Standardized Tool Protocol Plug (统一接口)
  // ========================================================
  const aiX = 40, aiY = 148
  box(aiX + 4, aiY + 6, 84, 88, 14, '#8c765824')
  box(aiX, aiY, 84, 88, 14, '#294c48', ink, 2.6)
  oval(aiX + 42, aiY + 44, 18, 18, teal, paper, 2.4)
  oval(aiX + 42, aiY + 44, 6, 6, gold, ink, 1.6)

  // Standardized Protocol Plug sliding cleanly into the Sandbox Socket
  const plugShift = plugU * 26
  const plugX = 124 + plugShift
  const midY = 192
  // Cable from AI to plug
  paint(`M124 ${midY}H${plugX}`, null, ink, 5)
  paint(`M124 ${midY}H${plugX}`, null, gold, 2.2)
  // Plug body
  box(plugX, midY - 22, 34, 44, 7, teal, ink, 2.4)
  // 3 uniform protocol pins (standardized interface!)
  for (let i = -1; i <= 1; i++) {
    paint(`M${plugX + 34} ${midY + i * 11}H${plugX + 48}`, null, gold, 4)
    paint(`M${plugX + 34} ${midY + i * 11}H${plugX + 48}`, null, ink, 1.4)
  }

  // Protocol Socket mounted on left wall of Sandbox
  const sbX = 216, sbY = 66, sbW = 246, sbH = 248
  box(sbX - 20, midY - 26, 20, 52, 6, '#d8d0bc', ink, 2.4)
  for (let i = -1; i <= 1; i++) {
    oval(sbX - 10, midY + i * 11, 3.2, 3.2, plugU > 0.85 ? teal : ink)
  }

  // ========================================================
  // CENTER: Thick-Walled Glass Sandbox Cage (受控空间)
  // ========================================================
  // Shadow under sandbox
  box(sbX + 6, sbY + 8, sbW, sbH, 16, '#8c765822')
  // Translucent glass interior
  box(sbX, sbY, sbW, sbH, 16, 'rgba(223, 242, 236, 0.72)', ink, 4.6)
  box(sbX + 5, sbY + 5, sbW - 10, sbH - 10, 12, null, teal, 2.4)

  // Subtle diagonal glass highlight inside sandbox
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(sbX + 6, sbY + 6, sbW - 12, sbH - 12, 11)
  ctx.clip()
  paint(`M${sbX - 10} ${sbY + 120}L${sbX + 120} ${sbY - 10}L${sbX + 150} ${sbY - 10}L${sbX + 20} ${sbY + 120}Z`, '#ffffff45')
  ctx.restore()

  // Lock emblem mounted on the RIGHT thick wall of the sandbox (minimum-privilege boundary!)
  box(sbX + sbW - 7, sbY + 34, 14, 180, 5, gold, ink, 2)
  drawPadlock(paint, box, oval, sbX + sbW, sbY + 124, 1.05, gold)

  // Inside Sandbox: Test Folder being organized cleanly
  const fX = sbX + 44, fY = 170
  drawFolder(paint, box, fX, fY, 108, 82, '#f2e6c8', gold)

  // 3 neat file cards inside the Test Folder sorting into tidy alignment
  const files = [
    { x0: fX + 12, y0: fY - 38, x1: fX + 14, y1: fY + 14, col: teal },
    { x0: fX + 52, y0: fY - 52, x1: fX + 14, y1: fY + 36, col: '#6ba59c' },
    { x0: fX + 86, y0: fY - 28, x1: fX + 14, y1: fY + 58, col: gold },
  ]
  files.forEach((f) => {
    const cx = f.x0 + (f.x1 - f.x0) * sortU
    const cy = f.y0 + (f.y1 - f.y0) * sortU
    box(cx, cy, 80, 16, 4, paper, ink, 1.8)
    box(cx + 5, cy + 4, 16, 8, 2, f.col)
    paint(`M${cx + 27} ${cy + 8}H${cx + 70}`, null, ink, 2)
  })

  // Pipe from socket to test folder inside sandbox
  paint(`M${sbX + 8} ${midY}H${fX}`, null, plugU > 0.8 ? teal : '#9cb7af', 3.4)

  // Checkmark badge above Test Folder once sorted
  if (sortU > 0.7) {
    oval(fX + 94, fY - 12, 13, 13, '#dff2ec', teal, 2.2)
    drawCheck(paint, fX + 94, fY - 12, 0.85, teal)
  }

  // ========================================================
  // STRAY RED PROBE ARM (模型理解跑偏 -> Stopped by Sandbox Wall!)
  // ========================================================
  if (probeU > 0.01) {
    const wallInnerX = sbX + sbW - 12
    const tipX = fX + 108 + probeU * (wallInnerX - (fX + 108))
    const tipY = 204 - probeU * 22
    // Jagged stray red probe shooting right toward the outside vault folders
    paint(`M${fX + 108} 204L${fX + 134} 190L${fX + 148} 208L${tipX.toFixed(1)} ${tipY.toFixed(1)}`, null, red, 3.6)
    oval(tipX, tipY, 6, 6, red, ink, 1.8)

    // Impact sparks & bounce-back arc strictly INSIDE the sandbox wall
    if (bounceU > 0.05) {
      ctx.save()
      ctx.globalAlpha = bounceU
      const hitX = wallInnerX
      const hitY = 182
      // Impact star on inner wall face
      paint(`M${hitX - 10} ${hitY - 14}L${hitX} ${hitY}L${hitX - 10} ${hitY + 14}`, null, gold, 2.6)
      paint(`M${hitX - 16} ${hitY - 6}L${hitX - 4} ${hitY - 2}M${hitX - 16} ${hitY + 6}L${hitX - 4} ${hitY + 2}`, null, red, 2.4)
      // Rebound arc curling safely back inside the glass box
      paint(`M${hitX - 4} ${hitY + 6}Q${hitX - 28} ${hitY + 38} ${hitX - 48} ${hitY + 22}`, null, red, 2.4)
      ctx.restore()
    }
  }

  // ========================================================
  // FAR RIGHT (OUTSIDE SANDBOX): Protected Private Vault Folders
  // ========================================================
  // Safe gap between sandbox wall (x=462) and private folders (x=504)
  const vX = 506
  // Vault Folder 1
  box(vX + 4, 102, 98, 72, 8, '#8c765820')
  drawFolder(paint, box, vX, 98, 98, 72, '#e8dcc0', '#c9b48a')
  drawShield(paint, vX + 49, 134, 1.1, teal)
  drawCheck(paint, vX + 49, 135, 0.72, paper)

  // Vault Folder 2
  box(vX + 4, 218, 98, 72, 8, '#8c765820')
  drawFolder(paint, box, vX, 214, 98, 72, '#e8dcc0', '#c9b48a')
  drawShield(paint, vX + 49, 250, 1.1, teal)
  drawCheck(paint, vX + 49, 251, 0.72, paper)
}
