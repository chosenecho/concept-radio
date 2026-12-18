import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '餐桌左侧放着一碗朴素微温、筷子未动的真实面条；中间竖立的手机用滤镜扫描后将其变成金光闪闪、不断复制的精修打卡大片；右侧食客的视线与手完全被屏幕里的精修图和红心吸走，忽略了身前真正的碗。'
export const beats = [[0, 0], [2, .24], [4, .52], [6, .78]]

function drawSparkle(b, x, y, r, color) {
  const { paint } = b
  paint(
    `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`,
    color,
    ink,
    1.2
  )
}

function drawHeart(b, x, y, s, fill) {
  const { paint } = b
  paint(
    `M${x} ${y + s * 0.9}C${x - s * 1.4} ${y + s * 0.1} ${x - s * 1.3} ${y - s * 0.9} ${x} ${y - s * 0.25}C${x + s * 1.3} ${y - s * 0.9} ${x + s * 1.4} ${y + s * 0.1} ${x} ${y + s * 0.9}Z`,
    fill,
    ink,
    1.5
  )
}

function drawGourmetBowl(b, cx, cy, scale, fancy) {
  const { oval, paint, at } = b
  at(cx, cy, () => {
    // Bowl rim & body
    paint('M-46 0Q-42 36 0 38Q42 36 46 0Z', fancy ? red : '#c9bca8', ink, 2.4)
    oval(0, 0, 46, 13, fancy ? '#fff0c4' : '#e6dfd1', ink, 2.2)
    // Soup & noodles inside
    oval(0, 1, 38, 9, fancy ? gold : '#cfc4ae')
    paint('M-22 2Q-10 -5 0 2Q10 8 22 1', null, fancy ? '#fff9e6' : '#b2a68f', 3)
    if (fancy) {
      // Glossy garnish: red + teal vivid toppings + shine
      oval(-16, -2, 8, 6, '#fff8e1', ink, 1.5)
      oval(-16, -2, 4, 3, gold)
      oval(14, -1, 10, 6, teal, ink, 1.5)
      paint('M-30 14Q-22 26 -8 28', null, '#f5a58c', 2.4)
    } else {
      // Modest plain garnish
      oval(-10, 0, 5, 3.5, '#a89f8b')
      oval(12, 1, 6, 3.5, '#95a399')
    }
  }, 0, scale)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Warm restaurant wall + wooden dining table
  box(0, 0, 640, 266, 0, grad(0, 0, 0, 266, '#ddeae2', '#f2efe0'))
  box(0, 266, 640, 134, 0, '#eadcc3')
  paint('M0 266H640', null, '#cbb591', 2.4)
  paint('M0 332H640', null, '#dcc9a8', 1.4)

  const filterU = ease(0.16, 0.48, p)
  const copyU = ease(0.42, 0.70, p)
  const gazeU = ease(0.26, 0.62, p)

  // =========================================================================
  // LEFT TABLE: THE REAL MODEST BOWL + UNTOUCHED CHOPSTICKS
  // =========================================================================
  const realX = 114, realY = 266
  // Placemat & shadow
  oval(realX, realY + 34, 68, 12, '#8c76582a')
  drawGourmetBowl(b, realX, realY - 4, 1.0, false)

  // Faint modest steam wisps (tiny & quiet)
  paint('M102 246Q98 234 104 224', null, '#a8b8b2', 2)
  paint('M124 244Q128 234 122 226', null, '#a8b8b2', 1.8)

  // Untouched chopsticks lying flat on chopstick rest below the bowl
  box(realX - 38, realY + 46, 16, 8, 3, '#c4a982', ink, 1.6)
  paint(`M${realX - 50} ${realY + 48}L${realX + 54} ${realY + 43}`, null, '#7a5c3d', 3.4)
  paint(`M${realX - 50} ${realY + 55}L${realX + 54} ${realY + 53}`, null, '#7a5c3d', 3.4)

  // Subtle camera capture rays from real bowl -> back of phone
  const capA = ease(0.06, 0.24, p)
  if (capA > 0.01) {
    ctx.save()
    ctx.globalAlpha = capA * 0.55
    ctx.setLineDash([5, 5])
    paint('M152 246L230 144M154 274L230 212', null, ink, 2)
    ctx.restore()
  }

  // =========================================================================
  // CENTER: REPLICATED PHOTO CARDS + MAIN FILTERED SPECTACLE PHONE
  // =========================================================================
  const phX = 232, phY = 44, phW = 152, phH = 258

  // Replicated glossy photo cards fanning out behind right edge of phone (Simulacra copies!)
  if (copyU > 0.02) {
    for (let k = 2; k >= 1; k--) {
      const offX = copyU * k * 24
      const offY = copyU * k * 10
      const rot = copyU * k * 0.09
      ctx.save()
      ctx.globalAlpha = copyU
      at(phX + phW / 2 + offX, phY + phH / 2 + offY, () => {
        box(-62, -108, 124, 216, 14, paper, ink, 2.2)
        box(-52, -96, 104, 152, 8, '#fff2cf', gold, 1.8)
        drawGourmetBowl(b, 0, -14, 0.85, true)
        drawHeart(b, 26, 78, 7, red)
        box(-42, 74, 48, 8, 4, '#d9b574')
      }, rot)
      ctx.restore()
    }
  }

  // Phone desk stand & shadow
  oval(phX + phW / 2, phY + phH + 14, 72, 9, '#8c765830')
  box(phX + 46, phY + phH - 4, 60, 14, 4, '#7d6b58', ink, 2)

  // Main Phone Outer Frame
  box(phX, phY, phW, phH, 20, ink, ink, 2)
  // Phone Inner Screen
  box(phX + 9, phY + 12, phW - 18, phH - 24, 13, '#fff6dd', '#3b5954', 1.6)

  // Clip inside screen for filter sweep & glowing spectacle
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(phX + 9, phY + 12, phW - 18, phH - 24, 13)
  ctx.clip()

  // Warm radiant gold halo behind filtered dish
  if (filterU > 0.1) {
    ctx.save()
    ctx.globalAlpha = filterU * 0.45
    oval(phX + phW / 2, phY + 126, 68, 68, gold)
    ctx.restore()
  }

  // Base modest bowl inside screen, morphing into oversized glossy gourmet dish
  drawGourmetBowl(b, phX + phW / 2, phY + 132, 1.0 + filterU * 0.22, filterU > 0.42)

  // Golden filter scan bar sweeping downward during p = 0.16..0.48
  if (p > 0.16 && p < 0.50) {
    const scanY = phY + 20 + filterU * 200
    paint(`M${phX + 10} ${scanY}H${phX + phW - 10}`, null, gold, 4)
  }

  // Crisp 4-point sparkles around filtered dish (100% solid at p=0.78)
  if (filterU > 0.4) {
    const spA = ease(0.4, 0.72, filterU)
    ctx.save()
    ctx.globalAlpha = spA
    drawSparkle(b, phX + 34, phY + 66, 11, gold)
    drawSparkle(b, phX + phW - 30, phY + 84, 9, gold)
    drawSparkle(b, phX + 36, phY + 186, 8, paper)
    ctx.restore()
  }

  // Bottom social-like bar inside phone screen
  box(phX + 18, phY + phH - 54, phW - 36, 28, 8, paper, ink, 1.8)
  drawHeart(b, phX + 38, phY + phH - 40, 8, filterU > 0.4 ? red : '#c4bdb0')
  box(phX + 54, phY + phH - 45, 58 * Math.max(0.25, filterU), 10, 5, filterU > 0.4 ? red : '#c4bdb0')
  ctx.restore()

  // Floating like/heart pills popping above the phone screen (settled solid at p=0.78)
  const heartU = ease(0.46, 0.72, p)
  if (heartU > 0.05) {
    ctx.save()
    ctx.globalAlpha = heartU
    drawHeart(b, phX + 116, phY - 12, 9, red)
    drawHeart(b, phX + 144, phY + 14, 7.5, gold)
    ctx.restore()
  }

  // =========================================================================
  // RIGHT: DINER SEATED ON CHAIR, LOCKED ONTO SCREEN & IGNORING REAL BOWL
  // =========================================================================
  const dx = 542, dy = 216
  // Ground shadow under chair & feet (well clear of right summary capsule x<=488)
  oval(dx + 4, 376, 44, 7, '#8c76582a')
  // Chair legs grounded cleanly on floor
  box(dx - 20, dy + 100, 10, 58, 3, '#9a7449', ink, 2)
  box(dx + 24, dy + 100, 10, 58, 3, '#9a7449', ink, 2)
  // Chair backrest connected into seat
  box(dx + 22, dy - 16, 16, 120, 6, '#b58d5e', ink, 2.4)
  // Chair seat plank supporting diner's hips
  box(dx - 28, dy + 88, 68, 14, 5, '#c79e6d', ink, 2.4)

  // Diner seated lower body (hips on chair seat + bent leg + grounded shoe)
  paint(
    `M${dx + 18} ${dy + 88}Q${dx + 20} ${dy + 68} ${dx - 4} ${dy + 68}L${dx - 30} ${dy + 70}Q${dx - 40} ${dy + 72} ${dx - 40} ${dy + 86}L${dx - 38} ${dy + 150}H${dx - 20}L${dx - 22} ${dy + 96}H${dx + 14}Q${dx + 20} ${dy + 96} ${dx + 18} ${dy + 88}Z`,
    '#354d4a',
    ink,
    2.4
  )
  // Grounded shoe resting at floor level (y = 366..376)
  box(dx - 45, dy + 148, 26, 11, 5, ink, ink, 1.6)

  // Diner torso seated firmly over hips, leaning eagerly toward the phone screen
  paint(`M${dx - 22} ${dy + 78}Q${dx - 25} ${dy + 22} ${dx - 4} ${dy + 16}Q${dx + 21} ${dy + 20} ${dx + 22} ${dy + 78}Z`, teal, ink, 2.6)
  // White collar accent
  paint(`M${dx - 12} ${dy + 18}L${dx - 2} ${dy + 34}L${dx + 8} ${dy + 18}`, paper, ink, 1.8)

  // Diner arm reaching out toward the glowing phone screen (instead of chopsticks!)
  const handX = dx - 54 - gazeU * 34
  const handY = dy + 42 - gazeU * 20
  paint(`M${dx - 14} ${dy + 34}Q${dx - 44} ${dy + 48} ${handX} ${handY}`, null, ink, 7)
  paint(`M${dx - 14} ${dy + 34}Q${dx - 44} ${dy + 48} ${handX} ${handY}`, null, teal, 3.6)
  oval(handX, handY, 6.5, 6.5, '#f4c79c', ink, 1.8)

  // Diner head tilting slightly up toward screen as spectacle lights up
  const headTilt = 0.14 - gazeU * 0.22
  at(dx - 4, dy - 12, () => {
    oval(0, 0, 21, 22, '#f4c79c', ink, 2.4)
    paint('M-16 -14Q2 -34 22 -10Q24 4 16 14Q12 0 4 -6Q-6 -10 -16 -14Z', ink)
    // Eye facing left toward phone
    oval(-11, -2, 2.6, 2.6, ink)
    // Absorbed smile
    paint('M-15 8Q-10 12 -6 9', null, ink, 2)
  }, headTilt)

  // Golden gaze beam locking diner's eyes strictly onto the phone screen (bypassing real bowl!)
  if (gazeU > 0.08) {
    ctx.save()
    ctx.globalAlpha = gazeU * 0.72
    paint(`M${dx - 26} ${dy - 14}L${phX + phW + 4} ${phY + 94}L${phX + phW + 4} ${phY + 178}Z`, '#efae3936')
    paint(`M${dx - 26} ${dy - 14}L${phX + phW + 4} ${phY + 132}`, null, gold, 2.8)
    ctx.restore()
  }

  // =========================================================================
  // BOTTOM TABLE SUMMARY BADGES (Untouched Real vs Glossy Spectacle)
  // =========================================================================
  box(42, 352, 146, 32, 10, '#f4ece0', '#a99e8e', 2)
  oval(74, 368, 8, 5, '#b8ab96', ink, 1.4)
  paint('M94 365H168M94 372H168', null, '#8f7d67', 2.2)

  // Right spectacle heat capsule synced with filter completion (grows smoothly to 100% by p=0.64)
  const heatU = ease(0.24, 0.64, p)
  const spectacleLit = filterU > 0.42
  box(232, 352, 256, 32, 10, spectacleLit ? '#fff4d6' : '#f4ece0', spectacleLit ? gold : '#b8ad9b', 2.4)
  drawSparkle(b, 260, 368, 8, spectacleLit ? gold : '#c4bdb0')
  drawHeart(b, 294, 368, 7, spectacleLit ? red : '#c4bdb0')
  // Recessed meter track + growing red heat bar
  box(316, 363, 152, 10, 5, '#e8dcc4')
  box(316, 363, 20 + heatU * 132, 10, 5, spectacleLit ? red : '#c4bdb0')
}
