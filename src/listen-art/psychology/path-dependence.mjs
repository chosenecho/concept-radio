import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '起初平地上第一辆车为绕开小石块偶然压出一道弯弯的浅车辙；随后几辆车都顺着辙走，把弯曲旧沟越压越深、两侧土埂越挤越高；后来上方铺出一条更直更宽的青色新路，驶来的新车试图向上拐进新路，却顶在深车辙厚壁上被弹回，只能继续顺着深沟往前滚。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

// Evaluate the curved old rut path y(x) for x in [48, 592]
function oldRutY(x) {
  const u = Math.max(0, Math.min(1, (x - 48) / 544))
  // Starts at y=224, dips smoothly down around the pebble to y=308, exits at y=282
  return 224 + Math.sin(u * Math.PI * 0.92) * 82 + u * 54 * Math.pow(u, 0.7)
}

function oldRutAngle(x) {
  const dx = 4
  const dy = oldRutY(x + dx) - oldRutY(x - dx)
  return Math.atan2(dy, dx * 2)
}

function buildRutPath(offsetY = 0) {
  const pts = []
  for (let x = 48; x <= 592; x += 12) {
    const y = oldRutY(x) + offsetY
    pts.push(`${x === 48 ? 'M' : 'L'}${x} ${y.toFixed(1)}`)
  }
  return pts.join('')
}

function drawCart(b, cx, cy, angle, bodyColor) {
  const { box, oval, paint, at } = b
  at(cx, cy, () => {
    // Ground contact shadow
    oval(0, 14, 24, 6, '#203f3b26')
    // Wooden wagon body
    box(-22, -16, 44, 22, 5, bodyColor, ink, 2.4)
    // Cargo planks detail
    paint('M-12 -15V5M0 -15V5M12 -15V5', null, '#203f3b44', 1.6)
    // Wheels (front & back)
    oval(-13, 9, 8.5, 8.5, '#c7a474', ink, 2.4)
    oval(-13, 9, 2.5, 2.5, ink)
    oval(13, 9, 8.5, 8.5, '#c7a474', ink, 2.4)
    oval(13, 9, 2.5, 2.5, ink)
  }, angle)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm meadow / flat plain backdrop
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))
  // Ground plain area
  box(0, 74, 640, 326, 0, grad(0, 74, 0, 400, '#e5ecd9', '#eadcc3'))
  paint('M0 74H640', null, '#c7d3bc', 2)

  // --- Phase Timing (Monotonic Rut Depth — never resets!) ---
  // Cart 1 (0.04..0.24): Accidental first pass curving around a small stone -> shallow rut (depth 0 -> 0.30)
  const pass1 = ease(.04, .24, p)
  // Cart 2 (0.24..0.40): Second cart follows rut -> deeper (depth 0.30 -> 0.65)
  const pass2 = ease(.24, .40, p)
  // Cart 3 (0.40..0.54): Third cart carves deep trench + tall berms (depth 0.65 -> 1.0)
  const pass3 = ease(.40, .54, p)
  // New Straight Wide Road appears above (0.50..0.60)
  const newRoadA = ease(.50, .60, p)
  // Cart 4 (0.60..0.90): Enters rut, tries to steer UP toward new road at fork, bumps deep berm and stays trapped in rut!
  const pass4 = ease(.60, .92, p)

  // Monotonic rut depth factor ∈ [0, 1]
  const rutDepth = pass1 * 0.28 + pass2 * 0.34 + pass3 * 0.38

  // --- Early Accidental Obstacle (Small Stone near start that caused the first bend) ---
  oval(162, 206, 16, 11, '#a99e8b', ink, 2.2)
  oval(157, 203, 5, 3, '#d4cab8')

  // =========================================================================
  // NEW STRAIGHT WIDE ROAD (Upper straight path — clearly shorter & smoother!)
  // =========================================================================
  if (newRoadA > 0.01) {
    ctx.save()
    ctx.globalAlpha = newRoadA
    // Smooth wide straight teal-stone highway from fork (116, 202) straight to (594, 134)
    paint('M116 218L594 128', null, '#b7dcd4', 44)
    paint('M116 218L594 128', null, teal, 36)
    paint('M116 218L594 128', null, '#d9f2ec', 26)
    // Clean center dashed guide line + straight destination arrow
    ctx.setLineDash([12, 10])
    paint('M152 211L568 133', null, teal, 3)
    ctx.setLineDash([])
    // Arrowhead at right end of new road
    paint('M556 125L576 132L560 144', null, teal, 3.6)
    // Checkmark badge on the clean empty new road
    oval(490, 148, 16, 16, teal, paper, 2.4)
    paint('M483 148.5L488 154L498 142', null, paper, 3.2)
    ctx.restore()
  }

  // =========================================================================
  // OLD CURVED RUT (Starts faint & shallow, deepens monotonically into a trench!)
  // =========================================================================
  const rutReveal = Math.min(1, pass1 * 1.06)
  if (rutReveal > 0.01) {
    ctx.save()
    // Clip horizontally as Cart 1 carves the initial track
    const clipRight = pass1 < 0.99 ? 48 + pass1 * 544 + 14 : 640
    ctx.beginPath()
    ctx.rect(0, 0, clipRight, 400)
    ctx.clip()

    const centerPath = buildRutPath(0)
    const upperWall = buildRutPath(-17 - rutDepth * 7)
    const lowerWall = buildRutPath(17 + rutDepth * 7)

    // Raised mud berms along both sides of the trench (grow thicker as rut deepens!)
    const bermW = 3 + rutDepth * 10
    paint(upperWall, null, '#b99b72', bermW)
    paint(lowerWall, null, '#b99b72', bermW)

    // Deep trench base shadow (darkens & widens with rutDepth)
    const trenchW = 14 + rutDepth * 22
    const trenchAlpha = (0.28 + rutDepth * 0.65).toFixed(2)
    paint(centerPath, null, `rgba(128, 78, 44, ${trenchAlpha})`, trenchW)

    // Twin deep wheel grooves inside the trench
    const grooveW = 3 + rutDepth * 5.5
    paint(buildRutPath(-7 - rutDepth * 2), null, rutDepth > 0.55 ? '#6d3a1f' : '#9c7852', grooveW)
    paint(buildRutPath(7 + rutDepth * 2), null, rutDepth > 0.55 ? '#6d3a1f' : '#9c7852', grooveW)

    // Bold high-contrast upper berm wall highlight once deeply locked
    if (rutDepth > 0.45) {
      const wallA = (rutDepth - 0.45) / 0.55
      ctx.save()
      ctx.globalAlpha = wallA
      paint(upperWall, null, red, 3.2)
      ctx.restore()
    }
    ctx.restore()
  }

  // =========================================================================
  // CARTS ROLLING ALONG THE RUT (Passes 1 -> 2 -> 3 -> 4 Trapped Attempt)
  // =========================================================================
  // Pass 1 cart (0.04..0.24)
  if (p >= .03 && p < .26) {
    const x1 = 56 + pass1 * 532
    drawCart(b, x1, oldRutY(x1) - 6, oldRutAngle(x1), '#d6a45c')
  }
  // Pass 2 cart (0.24..0.40)
  if (p >= .24 && p < .42) {
    const x2 = 56 + pass2 * 532
    drawCart(b, x2, oldRutY(x2) - 5, oldRutAngle(x2), '#c9884e')
  }
  // Pass 3 cart (0.40..0.54)
  if (p >= .40 && p < .56) {
    const x3 = 56 + pass3 * 532
    drawCart(b, x3, oldRutY(x3) - 4, oldRutAngle(x3), '#bf6f44')
  }

  // Pass 4 cart (0.60..1.0): Attempts to turn UP onto the straight teal road, hits the deep red wall & falls back!
  if (p >= .58) {
    // At p=0.78, pass4 ≈ 0.56 -> x4 ≈ 324, right at the bump-and-bounce climax!
    const x4 = 64 + pass4 * 468
    // Attempt window around pass4 ∈ [0.28, 0.64] (x around 195..365)
    const bumpT = ease(.69, .78, p) * (1 - ease(.82, .91, p))
    const climbY = -bumpT * 16
    const tiltUp = -bumpT * 0.28
    const y4 = oldRutY(x4) - 4 + climbY
    const ang4 = oldRutAngle(x4) + tiltUp

    drawCart(b, x4, y4, ang4, gold)

    // Visual "Blocked Switch" cue: dashed curved attempt arrow hitting the thick red berm wall + X!
    const cueA = ease(.68, .76, p)
    if (cueA > 0.02) {
      ctx.save()
      ctx.globalAlpha = cueA
      // Dashed attempt arc toward the upper straight road
      ctx.setLineDash([5, 4])
      paint('M278 274Q294 232 328 206', null, red, 3)
      ctx.setLineDash([])
      // Impact / bounce-back mark right on the upper berm wall
      const bx = 298, by = 248
      paint(`M${bx - 10} ${by - 12}L${bx - 2} ${by - 4}M${bx + 12} ${by - 10}L${bx + 4} ${by - 2}`, null, red, 2.8)
      oval(314, 214, 15, 15, red, paper, 2.4)
      paint('M308 208L320 220M320 208L308 220', null, paper, 3)
      ctx.restore()
    }
  }
}
