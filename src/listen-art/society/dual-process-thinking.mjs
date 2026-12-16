import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '上半部从家到健身房只有很短的步行虚线，红棕色闪电般的快思考瞬间弹出七天全打勾的乐观幻觉；下半部展开一周七个等宽日程格，青色放大镜逐格核对，前五格与第七格全被忙碌色块和叉号占满，唯独第六格空出来亮起青色对勾。'
export const beats = [[0, 0], [2, .18], [4, .44], [6, .78]]

function drawHouse(b, cx, cy) {
  const { box, paint } = b
  // House body
  box(cx - 28, cy - 8, 56, 46, 4, paper, ink, 2.8)
  // Pitched roof
  paint(`M${cx - 36} ${cy - 4}L${cx} ${cy - 36}L${cx + 36} ${cy - 4}Z`, red, ink, 2.8)
  // Chimney
  box(cx + 14, cy - 30, 10, 16, 2, '#9e4a31', ink, 2.2)
  // Door
  box(cx - 8, cy + 12, 16, 26, 3, teal, ink, 2.2)
  // Warm window
  box(cx - 22, cy + 2, 11, 11, 2, gold, ink, 1.8)
}

function drawDumbbell(b, cx, cy) {
  const { box, paint, at } = b
  at(cx, cy, () => {
    // Bar
    paint('M-34 0H34', null, ink, 6.5)
    // Inner plates
    box(-24, -18, 10, 36, 3, teal, ink, 2.4)
    box(14, -18, 10, 36, 3, teal, ink, 2.4)
    // Outer plates
    box(-33, -13, 8, 26, 2.5, '#26665e', ink, 2.2)
    box(25, -13, 8, 26, 2.5, '#26665e', ink, 2.2)
  }, -0.32)
}

function drawMagnifier(ctx, b, cx, cy, scale = 1) {
  const { oval, paint, at } = b
  at(cx, cy, () => {
    // Handle
    paint('M18 18L36 36', null, ink, 7.5)
    paint('M18 18L36 36', null, teal, 3.8)
    // Lens glass
    oval(0, 0, 24, 24, 'rgba(50, 135, 124, 0.16)', teal, 4)
    oval(0, 0, 26, 26, null, ink, 2)
    // Glint
    paint('M-12 -10Q-6 -16 4 -14', null, paper, 2.8)
  }, 0, scale)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint, at } = b

  // Backdrop
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 400, '#ddeae2', '#f2efe0'))
  // Subtle editorial desk strip at bottom
  box(0, 360, 640, 40, 0, '#eadcc3')

  // Divider between Top (Fast Thinking) and Bottom (Slow Thinking)
  paint('M38 184H602', null, '#cbbba0', 2)

  // =========================================================================
  // 1. TOP HALF: Short Walk (Home -> Gym) + Fast-Thinking Optimistic Illusion
  // =========================================================================
  drawHouse(b, 80, 96)

  // Short dashed walking path between Home and Gym
  ctx.save()
  ctx.setLineDash([6, 6])
  paint('M126 106H236', null, teal, 3)
  ctx.restore()
  paint('M228 98L238 106L228 114', null, teal, 3)
  // Tiny walking steps dots above path (emphasizing "just a few steps!")
  for (let i = 0; i < 4; i++) {
    oval(146 + i * 22, 92 + (i % 2) * 4, 3.5, 2.5, teal)
  }

  drawDumbbell(b, 286, 100)

  // Fast-Thinking Lightning Bolt (snaps instantly at p ∈ [0.10, 0.20])
  const boltU = ease(.09, .18, p)
  const illusionFade = 1 - 0.32 * ease(.78, .92, p)
  if (boltU > 0.01) {
    ctx.save()
    ctx.globalAlpha = boltU * illusionFade
    at(356, 100, () => {
      paint('M-16 -6H4L-2 -24L22 2H2L10 24Z', gold, red, 2.8)
    }, 0, 0.8 + boltU * 0.2)
    ctx.restore()
  }

  // Fast-Thinking Optimistic Bubble: ALL 7 day boxes stamped with checks at once!
  const illusionU = ease(.16, .26, p)
  if (illusionU > 0.01) {
    ctx.save()
    ctx.globalAlpha = illusionU * illusionFade
    const pop = 0.86 + illusionU * 0.14
    at(498, 98, () => {
      // Thought bubble frame (dashed red outline = impulsive snap impression)
      ctx.save()
      ctx.setLineDash([6, 4])
      box(-98, -58, 196, 116, 18, '#fdf4ea', red, 2.8)
      ctx.restore()

      // Big optimistic checkmark emblem on top
      oval(0, -24, 18, 18, '#fae2d8', red, 2.4)
      paint('M-9 -24L-2 -17L10 -31', null, red, 3.4)

      // 7 mini day-squares ALL optimistically checked (same 7-slot scale as below!)
      for (let i = 0; i < 7; i++) {
        const sx = -82 + i * 24
        const sy = 14
        box(sx, sy, 20, 26, 4, '#fff9ec', red, 1.8)
        paint(`M${sx + 4} ${sy + 14}L${sx + 8.5} ${sy + 19}L${sx + 16} ${sy + 9}`, null, red, 2.4)
      }
    }, 0, pop)
    ctx.restore()
  }

  // =========================================================================
  // 2. BOTTOM HALF: Slow Thinking — 7 Equal-Width Weekly Calendar Cells
  // =========================================================================
  const calIn = ease(.26, .34, p)
  if (calIn > 0.01) {
    ctx.save()
    ctx.globalAlpha = calIn

    // Calendar outer card
    box(38, 202, 564, 166, 14, paper, ink, 3)
    // Calendar header strip (purely graphical, zero text)
    box(41, 205, 558, 26, 11, '#e6dbc5')
    box(41, 219, 558, 12, 0, '#e6dbc5')
    paint('M38 231H602', null, ink, 2)
    // Binder rings along top of calendar
    for (let r = 0; r < 4; r++) {
      const rx = 128 + r * 128
      box(rx - 5, 192, 10, 22, 5, '#c7b597', ink, 2.2)
    }

    // 7 equal-width day cells (Mon..Sun; index 5 = Saturday is the ONLY free day!)
    const cellW = 68, cellH = 108, gap = 8, startX = 58, cellY = 246
    for (let i = 0; i < 7; i++) {
      const cx = startX + i * (cellW + gap)
      const isFree = i === 5
      // Each cell is inspected sequentially across p ∈ [0.32, 0.74]
      const checkStart = .32 + i * .058
      const checked = ease(checkStart, checkStart + .055, p)

      // Base cell fill & border
      const fillCol = checked > 0.5
        ? (isFree ? '#dbf3ed' : '#f7ebe4')
        : '#f6f0e1'
      const strokeCol = checked > 0.5
        ? (isFree ? teal : '#c98873')
        : '#cfc2aa'
      const strokeW = checked > 0.5 && isFree ? 3.2 : 2

      box(cx, cellY, cellW, cellH, 8, fillCol, strokeCol, strokeW)

      if (checked > 0.02) {
        ctx.save()
        ctx.globalAlpha *= checked
        if (isFree) {
          // OPEN DAY (Day 6): Clean open space + bright teal checkmark!
          const popScale = 0.7 + 0.3 * ease(checkStart + .01, checkStart + .07, p)
          at(cx + cellW / 2, cellY + cellH / 2, () => {
            oval(0, 0, 22, 22, teal, ink, 2.2)
            paint('M-10 1L-3 8L11 -8', null, paper, 4)
          }, 0, popScale)
        } else {
          // BUSY DAYS (Days 1-5 & Day 7): 3 stacked busy blocks + red X
          box(cx + 8, cellY + 10, cellW - 16, 14, 3, '#d9987e', ink, 1.4)
          box(cx + 8, cellY + 29, cellW - 16, 14, 3, '#c8b496', ink, 1.4)
          box(cx + 8, cellY + 48, cellW - 16, 14, 3, '#d9987e', ink, 1.4)
          // Bold red X in lower section
          const mx = cx + cellW / 2
          const my = cellY + 84
          paint(`M${mx - 9} ${my - 9}L${mx + 9} ${my + 9}M${mx + 9} ${my - 9}L${mx - 9} ${my + 9}`, null, red, 3.4)
        }
        ctx.restore()
      }
    }

    // Highlight halo on Saturday (index 5) once scan finishes
    const satFocus = ease(.74, .82, p)
    if (satFocus > 0.02) {
      const satX = startX + 5 * (cellW + gap)
      ctx.save()
      ctx.globalAlpha *= satFocus
      box(satX - 4, cellY - 4, cellW + 8, cellH + 8, 11, null, gold, 3.6)
      ctx.restore()
    }

    // Teal Scan Frame + Magnifying Glass sweeping cells 0 -> 6, then resting on Day 6!
    const scanAppear = ease(.30, .35, p)
    if (scanAppear > 0.01) {
      // Compute smooth cell index: 0 -> 6 across [0.32, 0.72], then settle back to 5 across [0.73, 0.79]
      let scanIdx = 0
      if (p < .73) {
        scanIdx = ease(.32, .72, p) * 6
      } else {
        scanIdx = 6 - ease(.73, .79, p)
      }
      const frameX = startX + scanIdx * (cellW + gap)
      ctx.save()
      ctx.globalAlpha *= scanAppear
      // Crisp teal scan outline around current cell
      box(frameX - 2, cellY - 2, cellW + 4, cellH + 4, 9, null, teal, 3)
      // Magnifying glass floating over the lower-right of the scanned cell
      drawMagnifier(ctx, b, frameX + cellW - 10, cellY + cellH - 12, 0.92)
      ctx.restore()
    }

    ctx.restore()
  }
}
