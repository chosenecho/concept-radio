import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上方两人围绕缠成一团的争论气泡面红耳赤；经过中央放大镜拆解概念后，纠缠气泡分成两条清晰连线指向下方两张卡片：左卡是三人齐站同一条起跑线代表机会均等，右卡是三根柱子全部齐平同一条水平线代表结果相同，中间亮起不等号点明两人只是概念错位。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

function drawSpeaker(b, x, y, coat, facingRight) {
  const { oval, paint, at } = b
  at(x, y, () => {
    const d = facingRight ? 1 : -1
    // Torso
    paint('M-16 32Q-16 2 0 0Q16 2 16 32Z', coat, ink, 2.4)
    // Head
    oval(0, -14, 13, 13.5, '#f4c79c', ink, 2.4)
    paint('M-13 -16Q0 -30 13 -16Q6 -21 0 -21Q-6 -21 -13 -16Z', ink)
    // Expressive raised gesturing hand
    paint(`M${12 * d} 12L${24 * d} 2`, null, ink, 3.6)
    oval(25 * d, 1, 4, 4, '#f4c79c', ink, 1.8)
  })
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Backdrop & warm tabletop strip
  box(0, 0, 640, 356, 0, grad(0, 0, 0, 356, '#ddeae2', '#f2efe0'))
  box(0, 356, 640, 44, 0, '#eadcc3')
  paint('M0 356H640', null, '#d4c3a4', 2)

  // Timeline:
  // 0.00..0.28: Two speakers argue over a tangled speech cloud with red sparks
  // 0.26..0.50: Magnifying lens enters center & splits the tangle into two clean lines
  // 0.44..0.72: Bottom cards fully reveal: Left = Equal Start Line, Right = Equal Result Heights, Center = ≠
  const lensU = ease(.24, .48, p)
  const splitU = ease(.36, .62, p)
  const cardsU = ease(.44, .72, p)
  const sparkFade = 1 - ease(.40, .64, p)

  // =========================================================================
  // 1. TOP ZONE: Two disputants & tangled argument bubble
  // =========================================================================
  drawSpeaker(b, 86, 86, teal, true)
  drawSpeaker(b, 554, 86, gold, false)

  // Speech bubble container in center-top (x=156..484, y=24..128)
  box(156, 24, 328, 100, 22, paper, sparkFade > 0.3 ? red : '#8fa6a2', 2.8)
  // Bubble tails pointing toward both speakers
  paint('M156 76L134 82L156 92Z', paper, sparkFade > 0.3 ? red : '#8fa6a2', 2.4)
  paint('M484 76L506 82L484 92Z', paper, sparkFade > 0.3 ? red : '#8fa6a2', 2.4)

  // Tangled scribble yarn inside bubble (untangles slightly / calms as lens clarifies)
  ctx.save()
  ctx.globalAlpha = 0.32 + 0.68 * sparkFade
  paint(
    'M224 76C236 40 278 40 292 74C306 108 264 114 254 84C244 54 298 34 328 66C358 98 318 116 306 84C294 52 348 36 378 68C406 96 368 112 356 80C348 56 392 48 416 74',
    null,
    ink,
    3
  )
  ctx.restore()

  // Red conflict sparks when arguing (disappear cleanly once clarified)
  if (sparkFade > 0.02) {
    ctx.save()
    ctx.globalAlpha = sparkFade
    paint('M320 34L312 52H324L316 72L334 48H322Z', gold, red, 2.2)
    paint('M186 48L200 58M198 44L188 60', null, red, 2.6)
    paint('M454 48L440 58M442 44L452 60', null, red, 2.6)
    ctx.restore()
  }

  // Once clarified, two clean parallel strands (teal & gold) show separation inside top bubble
  if (splitU > 0.05) {
    ctx.save()
    ctx.globalAlpha = splitU
    paint('M192 60H290', null, teal, 4.2)
    paint('M350 88H448', null, gold, 4.2)
    ctx.restore()
  }

  // =========================================================================
  // 2. MIDDLE ZONE: Analytic Magnifying Lens & Split Connectors
  // =========================================================================
  if (splitU > 0.02) {
    ctx.save()
    ctx.globalAlpha = splitU
    // Left branch (teal) down to Left Card
    paint('M298 164H166V200', null, teal, 3.4)
    paint('M158 192L166 202L174 192', null, teal, 3.4)
    // Right branch (gold) down to Right Card
    paint('M342 164H474V200', null, gold, 3.4)
    paint('M466 192L474 202L482 192', null, gold, 3.4)
    ctx.restore()
  }

  if (lensU > 0.02) {
    ctx.save()
    ctx.globalAlpha = lensU
    const ly = 136 + lensU * 26
    at(320, ly, () => {
      // Handle pointing down-right
      paint('M18 18L34 34', null, ink, 6.5)
      paint('M18 18L34 34', null, '#c79662', 3)
      // Lens ring & clear glass
      oval(0, 0, 24, 24, '#e6f5f2', ink, 3.4)
      oval(0, 0, 18, 18, '#f5fcfb')
      // Crisp prism split lines inside lens
      paint('M0 -12V0L-11 10M0 0L11 10', null, teal, 2.6)
    })
    ctx.restore()
  }

  // =========================================================================
  // 3. BOTTOM ZONE: Two Clarified Meaning Cards + Central "≠"
  // =========================================================================
  if (cardsU > 0.01) {
    ctx.save()
    ctx.globalAlpha = cardsU
    const lift = (1 - cardsU) * 14

    // --- LEFT CARD (x=34..294, y=208..366): EQUAL OPPORTUNITY (Same Starting Line) ---
    at(34, 208 + lift, () => {
      box(0, 0, 260, 158, 14, paper, teal, 3.2)
      box(6, 6, 248, 22, 8, '#e0f2ee')

      // Three horizontal lanes
      const lanes = [56, 94, 132]
      lanes.forEach((ly) => {
        paint(`M22 ${ly}H238`, null, '#d4ddd9', 14)
        paint(`M22 ${ly}H238`, null, '#b9cbc6', 1.4)
      })

      // Prominent vertical starting line (ALL three aligned exactly at x=62!)
      paint('M62 36V148', null, teal, 4.4)
      // Starting flag at top of line
      paint('M62 36L82 42L62 49Z', teal, ink, 1.6)

      // Three runners/tokens of slightly different sizes/progress arrows, ALL starting flush on x=62
      const arrowLens = [144, 108, 162]
      const dotCols = [teal, '#4d9c90', '#2b6e65']
      lanes.forEach((ly, i) => {
        // Runner token aligned cleanly behind start line
        oval(48, ly, 10, 10, dotCols[i], ink, 2.2)
        // Forward trajectory arrow of differing lengths (same start, different outcomes)
        const endX = 66 + arrowLens[i]
        paint(`M68 ${ly}H${endX}`, null, dotCols[i], 3)
        paint(`M${endX - 7} ${ly - 5}L${endX + 1} ${ly}L${endX - 7} ${ly + 5}`, null, dotCols[i], 2.8)
      })
    })

    // --- RIGHT CARD (x=346..606, y=208..366): EQUAL OUTCOME (Same Final Height) ---
    at(346, 208 + lift, () => {
      box(0, 0, 260, 158, 14, paper, gold, 3.2)
      box(6, 6, 248, 22, 8, '#fcf2d4')

      // Baseline floor inside card
      paint('M26 142H234', null, ink, 2.6)

      // Three bars starting from different base blocks / pedestals, ALL reaching exact same top line y=64!
      const barXs = [48, 114, 180]
      const baseHeights = [18, 42, 28]
      barXs.forEach((bx, i) => {
        const bh = baseHeights[i]
        // Lower starting portion (muted gray-teal)
        box(bx, 142 - bh, 34, bh, 3, '#c8d6d3', ink, 2)
        // Top-up portion reaching exact horizontal level y=64 (gold)
        box(bx, 64, 34, 142 - bh - 64, 3, gold, ink, 2.2)
      })

      // Prominent horizontal equal-outcome level line flush across all three bar tops (y=64)
      paint('M24 64H236', null, red, 3.6)
      // End caps on the horizontal level line
      oval(24, 64, 4.5, 4.5, red, ink, 1.5)
      oval(236, 64, 4.5, 4.5, red, ink, 1.5)
    })

    // --- CENTER NOT-EQUAL SYMBOL (x=320, y=287) ---
    at(320, 287 + lift, () => {
      oval(0, 0, 20, 20, '#fdf0ec', red, 2.8)
      paint('M-9 -4H9M-9 4H9M-7 10L7 -10', null, red, 3.2)
    })

    ctx.restore()
  }
}
