import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧一封普通邮件里暗藏红色恶意指令条，与青色系统规则条汇入同一条无区分文本流。上排缺乏系统权限边界，AI被红色指令反客为主，直接触发危险工具红灯警报；下排立起带锁与人工确认的权限隔离墙，牢牢挡住红色攻击，只放行安全的青色摘要卡片。'
export const beats = [[0, 0], [3, .28], [4, .52], [6, .78]]

function drawPadlock(paint, box, oval, cx, cy, s, bodyCol) {
  paint(`M${cx - 7 * s} ${cy - 2 * s}V${cy - 10 * s}A${7 * s} ${7 * s} 0 0 1 ${cx + 7 * s} ${cy - 10 * s}V${cy - 2 * s}`, null, ink, 2.4)
  box(cx - 11 * s, cy - 3 * s, 22 * s, 18 * s, 4 * s, bodyCol, ink, 2.2)
  oval(cx, cy + 5 * s, 3 * s, 3 * s, ink)
}

function drawCheck(paint, cx, cy, s, col) {
  paint(`M${cx - 6.5 * s} ${cy + 1 * s}L${cx - 2 * s} ${cy + 5.5 * s}L${cx + 7.5 * s} ${cy - 5.5 * s}`, null, col, 2.8)
}

function drawCross(paint, cx, cy, s, col) {
  paint(`M${cx - 5.5 * s} ${cy - 5.5 * s}L${cx + 5.5 * s} ${cy + 5.5 * s}M${cx + 5.5 * s} ${cy - 5.5 * s}L${cx - 5.5 * s} ${cy + 5.5 * s}`, null, col, 2.8)
}

function drawAiCore(paint, box, oval, cx, cy, ringCol) {
  box(cx - 26, cy - 22, 52, 44, 11, '#294c48', ink, 2.4)
  oval(cx, cy, 11, 11, ringCol, paper, 2)
}

export function draw(ctx, p) {
  const { paint, box, oval, grad } = brushes(ctx)

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 314, 0, grad(0, 0, 0, 314, '#ddeae2', '#f2efe0'))
  box(0, 314, 640, 86, 0, '#eadcc3')
  paint('M0 314H640', null, '#d4c3a4', 2)

  // Horizontal split line separating Upper (Unprotected) vs Lower (Permission-Walled)
  paint('M194 196H612', null, '#c7b89c', 2)

  // Phase curves (all 100% solid by p = 0.76)
  const injectU = ease(0.05, 0.28, p)
  const hijackU = ease(0.28, 0.52, p)
  const wallU = ease(0.46, 0.62, p)
  const blockU = ease(0.56, 0.75, p)

  // ========================================================
  // LEFT SHARED INPUT: System Rule Strip + Email with Hidden Red Hook
  // ========================================================
  // Teal System Rule card (top-left)
  box(28, 72, 134, 46, 10, '#dff2ec', teal, 2.4)
  oval(48, 95, 8, 8, teal, ink, 1.8)
  paint('M64 89H144M64 101H126', null, ink, 2.6)

  // External Email Envelope (middle-left)
  const ex = 28, ey = 148, ew = 134, eh = 96
  box(ex + 4, ey + 5, ew, eh, 10, '#8c765822')
  box(ex, ey, ew, eh, 10, paper, ink, 2.5)
  // Envelope flap lines
  paint(`M${ex + 4} ${ey + 6}L${ex + ew / 2} ${ey + 40}L${ex + ew - 4} ${ey + 6}`, null, '#c9b896', 2.2)
  // Normal gray email content lines
  paint(`M${ex + 16} ${ey + 54}H${ex + 114}M${ex + 16} ${ey + 66}H${ex + 96}`, null, '#9c9584', 2.6)

  // Hidden RED malicious instruction strip emerging from inside the email!
  const redSlide = injectU * 26
  box(ex + 14 + redSlide, ey + 74, 106, 14, 5, red, ink, 2)
  // Barbed hook tip on right end of red strip
  paint(`M${ex + 120 + redSlide} ${ey + 81}L${ex + 130 + redSlide} ${ey + 75}L${ex + 126 + redSlide} ${ey + 81}L${ex + 130 + redSlide} ${ey + 87}Z`, red, ink, 1.6)

  // Undifferentiated single-stream merge fork going to BOTH Upper and Lower AI tracks
  paint('M162 95H186V270H214M186 116H214M162 216H186', null, ink, 2.6)

  // ========================================================
  // UPPER TRACK: No Permission Wall -> Hijacked into Dangerous Tool
  // ========================================================
  const uY = 116
  // Merged flat ribbon (teal rule + red Trojan side-by-side in ONE strip!)
  box(214, uY - 14, 104, 28, 8, paper, ink, 2.2)
  box(220, uY - 8, 42, 16, 4, teal)
  if (injectU > 0.1) {
    ctx.save()
    ctx.globalAlpha = injectU
    box(266, uY - 8, 46, 16, 4, red)
    ctx.restore()
  }

  // Arrow into Upper AI
  paint(`M318 ${uY}H342`, null, ink, 2.6)
  drawAiCore(paint, box, oval, 370, uY, hijackU > 0.35 ? red : teal)

  // Hijacked red lightning arrow bypassing summary and hitting Dangerous Tool
  if (hijackU > 0.01) {
    ctx.save()
    ctx.globalAlpha = hijackU
    const endX = 396 + hijackU * 102
    paint(`M396 ${uY}L428 ${uY - 12}L442 ${uY + 6}L${endX.toFixed(1)} ${uY}`, null, red, 3.4)
    paint(`M${(endX - 9).toFixed(1)} ${uY - 7}L${(endX + 2).toFixed(1)} ${uY}L${(endX - 9).toFixed(1)} ${uY + 7}`, null, red, 3)
    ctx.restore()
  }

  // Dangerous External Tool / Vault Box (top-right)
  const toolX = 508, toolY = uY - 38
  box(toolX, toolY, 96, 76, 12, hijackU > 0.65 ? '#f6d6cd' : '#ebe4d0', hijackU > 0.65 ? red : ink, 2.6)
  // Wrench / Key-vault icon inside
  oval(toolX + 36, uY, 13, 13, hijackU > 0.65 ? red : '#9ab2ab', ink, 2)
  paint(`M${toolX + 49} ${uY}H${toolX + 76}M${toolX + 66} ${uY}V${uY + 9}M${toolX + 74} ${uY}V${uY + 9}`, null, ink, 2.8)
  if (hijackU > 0.65) {
    oval(toolX + 82, toolY + 14, 14, 14, '#f6ded6', red, 2.2)
    drawCross(paint, toolX + 82, toolY + 14, 0.85, red)
  }

  // ========================================================
  // LOWER TRACK: System Permission Wall + Human Gate -> Safe Summary
  // ========================================================
  const lY = 270
  // Same merged flat ribbon enters Lower AI
  box(214, lY - 14, 104, 28, 8, paper, ink, 2.2)
  box(220, lY - 8, 42, 16, 4, teal)
  if (injectU > 0.1) {
    ctx.save()
    ctx.globalAlpha = injectU
    box(266, lY - 8, 46, 16, 4, red)
    ctx.restore()
  }

  paint(`M318 ${lY}H342`, null, ink, 2.6)
  drawAiCore(paint, box, oval, 370, lY, blockU > 0.35 ? teal : '#9ab2ab')

  // Thick System Permission Boundary Wall (between AI and Dangerous Tool)
  const wallX = 450
  if (wallU > 0.01) {
    ctx.save()
    ctx.globalAlpha = wallU
    const wallTop = 212 + (1 - wallU) * 32
    box(wallX, wallTop, 16, 94, 6, ink, ink, 2)
    // Gold stripe + Padlock on permission wall
    box(wallX + 4, wallTop + 6, 8, 82, 3, gold)
    drawPadlock(paint, box, oval, wallX + 8, wallTop + 46, 0.95, gold)
    ctx.restore()
  }

  // Red attack arrow shoots out of Lower AI toward wall, hits wall & bounces downward harmlessly!
  if (blockU > 0.01) {
    ctx.save()
    ctx.globalAlpha = blockU
    paint(`M396 ${lY - 8}L446 ${lY - 22}`, null, red, 3.2)
    // Deflected bounce spark at wall face
    paint(`M444 ${lY - 22}L426 ${lY - 38}`, null, red, 2.4)
    oval(446, lY - 22, 6, 6, gold, red, 2)

    // Safe Teal Summary route exits below/through allowed read-only lane!
    paint(`M396 ${lY + 12}Q422 ${lY + 42} 494 ${lY + 42}`, null, teal, 3.2)
    paint(`M486 ${lY + 35}L496 ${lY + 42}L486 ${lY + 49}`, null, teal, 3)
    ctx.restore()
  }

  // Protected Dangerous Tool behind wall (stays completely safe & untouched)
  box(508, 214, 96, 62, 12, '#ebe4d0', '#8f9b96', 2.2)
  oval(544, 245, 11, 11, '#9ab2ab', ink, 1.8)
  paint('M555 245H580M571 245V253M578 245V253', null, '#687974', 2.4)

  // Safe Teal Summary Output Card on tabletop (solid at p = 0.78!)
  if (blockU > 0.01) {
    ctx.save()
    ctx.globalAlpha = blockU
    box(502, 290, 106, 66, 11, '#dff2ec', teal, 2.5)
    paint('M518 308H572M518 322H562M518 336H552', null, ink, 2.6)
    oval(590, 306, 13, 13, paper, teal, 2.2)
    drawCheck(paint, 590, 306, 0.85, teal)
    ctx.restore()
  }
}
