import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '一堵厚砖墙把左右两人隔开互不可见。上半部虚线对照显示若双双按下青色合作钮，两人各能拿到四枚大金币；切回现实后，隔墙猜疑让两人同时按下红棕色背叛钮，结果下方收益格双双塌缩，各自只落得一枚金币。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawCoin(b, cx, cy, r = 11, ghost = false) {
  const { oval } = b
  if (ghost) {
    oval(cx, cy, r, r * 0.58, '#efae3933', '#b89756', 1.8)
  } else {
    oval(cx, cy + 3, r, r * 0.56, '#c68820', ink, 1.8)
    oval(cx, cy, r, r * 0.56, gold, ink, 1.8)
    oval(cx - 2, cy - 1, r * 0.35, r * 0.2, '#fff5cc')
  }
}

function drawCoinStack(b, cx, baseY, count, ghost = false) {
  for (let i = 0; i < count; i++) {
    drawCoin(b, cx, baseY - i * 8, 12, ghost)
  }
}

function drawPerson(ctx, b, cx, cy, shirt, side, lookWall, pressRed, pressTeal) {
  const { box, oval, paint } = b
  ctx.save()
  ctx.translate(cx, cy)

  // Torso
  box(-30, 12, 60, 44, [22, 22, 6, 6], shirt, ink, 2.6)
  // Head
  oval(0, -12, 20, 20, '#f5cfa8', ink, 2.6)
  // Eyes shift toward the center wall when suspicious
  const eyeShift = side * (2.5 + lookWall * 4.5)
  oval(-6 + eyeShift, -13, 2.3, 2.8, ink)
  oval(6 + eyeShift, -13, 2.3, 2.8, ink)
  // Worried eyebrows when wall suspicion rises
  if (lookWall > 0.15) {
    ctx.save()
    ctx.globalAlpha = lookWall
    paint(`M${-10 + eyeShift} -21L${-2 + eyeShift} -18`, null, ink, 2.2)
    paint(`M${10 + eyeShift} -21L${2 + eyeShift} -18`, null, ink, 2.2)
    ctx.restore()
  }

  // Reaching arm & hand toward chosen button on desk
  // Buttons in local coords: Coop button is closer to outer edge, Defect button closer to wall
  const tealBtnX = -side * 42
  const redBtnX = side * 42
  const targetX = pressRed > 0.05
    ? tealBtnX + (redBtnX - tealBtnX) * pressRed
    : tealBtnX * Math.max(0.4, pressTeal)
  const handY = 66 + (pressRed > 0.65 || pressTeal > 0.65 ? 5 : 0)

  paint(`M${side * 12} 34Q${targetX * 0.8} 44 ${targetX} ${handY}`, null, ink, 11)
  paint(`M${side * 12} 34Q${targetX * 0.8} 44 ${targetX} ${handY}`, null, shirt, 6)
  oval(targetX, handY, 9, 8, '#f5cfa8', ink, 2.2)

  ctx.restore()
}

function drawButtons(b, cx, deskY, side, tealPressed, redPressed) {
  const { box, oval, paint } = b
  const tealX = cx - side * 42
  const redX = cx + side * 42

  // Cooperate button (Teal rounded pad with gentle circle)
  box(tealX - 24, deskY - 6, 48, 12, 4, '#b8ab92', ink, 2)
  const tDrop = tealPressed * 5
  box(tealX - 18, deskY - 16 + tDrop, 36, 12 - tDrop * 0.5, 6, teal, ink, 2.2)
  oval(tealX, deskY - 10 + tDrop, 4.5, 2.5, paper)

  // Defect button (Red jagged/bold pad)
  box(redX - 24, deskY - 6, 48, 12, 4, '#b8ab92', ink, 2)
  const rDrop = redPressed * 5
  box(redX - 18, deskY - 16 + rDrop, 36, 12 - rDrop * 0.5, 6, red, ink, 2.2)
  // Tiny X mark on red button
  paint(`M${redX - 4} ${deskY - 12 + rDrop}L${redX + 4} ${deskY - 8 + rDrop}M${redX + 4} ${deskY - 12 + rDrop}L${redX - 4} ${deskY - 8 + rDrop}`, null, paper, 2)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Backdrop
  box(0, 0, 640, 244, 0, grad(0, 0, 0, 244, '#ddeae2', '#f2efe0'))
  // Desk surface
  box(0, 244, 640, 156, 0, '#eadcc3')
  paint('M0 244H640', null, '#c6b28f', 2.4)

  // --- Phase Timing ---
  // 0.04..0.28: Hypothetical mutual cooperation (both get 4 big coins!)
  const coopShow = ease(.04, .12, p)
  const coopFade = 1 - ease(.28, .36, p)
  const coopActive = coopShow * coopFade

  // 0.30..0.46: Thick opaque wall slams down between them, eyes turn suspicious
  const wallUp = ease(.28, .42, p)
  const suspect = ease(.36, .50, p)

  // 0.46..0.60: Both switch and slam the RED defect button!
  const defectMove = ease(.44, .56, p)
  const defectPress = ease(.54, .62, p)

  // 0.60..0.74: Payoff trays collapse into tight red cells with only 1 coin each
  const trapLock = ease(.60, .74, p)

  // =========================================================================
  // TOP REFERENCE BANNER: "If Both Cooperate" (4 coins each) — stays as ghost
  // =========================================================================
  const refY = 22
  ctx.save()
  ctx.globalAlpha = 0.35 + 0.65 * coopActive
  ctx.setLineDash(coopActive > 0.3 ? [] : [6, 5])
  box(176, refY, 288, 66, 14, coopActive > 0.3 ? '#e4f5f1' : '#f4eee0', coopActive > 0.3 ? teal : '#b7aa92', 2.4)
  ctx.setLineDash([])
  // Left & Right 4-coin stacks in reference banner
  drawCoinStack(b, 236, refY + 52, 4, coopActive < 0.3)
  drawCoinStack(b, 404, refY + 52, 4, coopActive < 0.3)
  // Mutual teal handshake/link emblem between the two stacks
  oval(320, refY + 33, 18, 18, coopActive > 0.3 ? teal : '#c9c2b2', ink, 2)
  paint(`M312 ${refY + 33}L318 ${refY + 39}L329 ${refY + 27}`, null, paper, 3.2)
  ctx.restore()

  // =========================================================================
  // LEFT & RIGHT PLAYERS (separated by center wall)
  // =========================================================================
  const leftX = 148, rightX = 492, charY = 172, deskY = 244

  drawPerson(ctx, b, leftX, charY, teal, 1, suspect, defectMove, coopActive)
  drawPerson(ctx, b, rightX, charY, '#5b8a82', -1, suspect, defectMove, coopActive)

  drawButtons(b, leftX, deskY, 1, coopActive, defectPress)
  drawButtons(b, rightX, deskY, -1, coopActive, defectPress)

  // Suspicion bubbles toward the wall (pure geometric question/warning dots, zero text)
  if (suspect > 0.1) {
    ctx.save()
    ctx.globalAlpha = suspect * (1 - trapLock * 0.45)
    // Left player's thought toward wall
    oval(222, 134, 17, 17, '#fdf0ec', red, 2.2)
    paint('M217 130C217 125 227 125 227 131C227 135 222 135 222 139', null, red, 2.8)
    oval(222, 143, 1.8, 1.8, red)
    // Right player's thought toward wall
    oval(418, 134, 17, 17, '#fdf0ec', red, 2.2)
    paint('M413 130C413 125 423 125 423 131C423 135 418 135 418 139', null, red, 2.8)
    oval(418, 143, 1.8, 1.8, red)
    ctx.restore()
  }

  // =========================================================================
  // CENTER DIVIDING WALL (Opaque brick barrier blocking mutual sight)
  // =========================================================================
  const wallH = 110 + wallUp * 168
  const wallTop = 378 - wallH
  box(306, wallTop, 28, wallH, 6, '#b99c7b', ink, 2.8)
  // Brick seams
  for (let by = wallTop + 22; by < 372; by += 24) {
    paint(`M308 ${by}H332`, null, '#8f7458', 1.8)
  }
  // Blocked-sight emblem on top of wall once fully raised
  if (wallUp > 0.5) {
    ctx.save()
    ctx.globalAlpha = (wallUp - 0.5) * 2
    oval(320, wallTop + 14, 13, 13, red, paper, 2.2)
    paint(`M314 ${wallTop + 8}L326 ${wallTop + 20}M326 ${wallTop + 8}L314 ${wallTop + 20}`, null, paper, 2.8)
    ctx.restore()
  }

  // =========================================================================
  // BOTTOM PAYOFF TRAYS: Collapse from open hope -> tight 1-coin red trap!
  // =========================================================================
  const trayY = 278, trayH = 98
  const trays = [
    { x: 54, cx: 148 },
    { x: 398, cx: 492 },
  ]

  trays.forEach((tr) => {
    // Outer dashed ghost frame showing the lost 4-coin capacity
    ctx.save()
    ctx.setLineDash([5, 4])
    box(tr.x, trayY, 188, trayH, 12, '#f5ecd9', '#bfa989', 2)
    ctx.setLineDash([])
    ctx.restore()

    if (coopActive > 0.05) {
      // During initial cooperation preview: full teal tray with 4 coins!
      ctx.save()
      ctx.globalAlpha = coopActive
      box(tr.x, trayY, 188, trayH, 12, '#e2f4f0', teal, 2.8)
      drawCoinStack(b, tr.cx, trayY + 72, 4, false)
      ctx.restore()
    }

    if (trapLock > 0.02) {
      // Reality trap: tray shrinks into small red pit holding ONLY 1 coin!
      const shrink = trapLock * 44
      const rx = tr.x + shrink
      const rw = 188 - shrink * 2
      const ry = trayY + trapLock * 24
      const rh = trayH - trapLock * 24

      ctx.save()
      ctx.globalAlpha = trapLock
      // Ghost outline of the 3 lost coins above the 1 remaining coin
      drawCoinStack(b, tr.cx, trayY + 72, 4, true)
      // Tight red trap box
      box(rx, ry, rw, rh, 10, '#fae5de', red, 3)
      // Only 1 coin remains inside!
      drawCoinStack(b, tr.cx, trayY + 76, 1, false)
      // Downward loss arrow beside tray
      paint(`M${tr.cx + 34} ${trayY + 26}V${trayY + 60}`, null, red, 3)
      paint(`M${tr.cx + 28} ${trayY + 52}L${tr.cx + 34} ${trayY + 62}L${tr.cx + 40} ${trayY + 52}`, null, red, 3)
      ctx.restore()
    }
  })
}
