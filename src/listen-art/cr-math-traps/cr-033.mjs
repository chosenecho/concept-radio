import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '十二个月份抽屉先被十二枚青色小人一格一个全部占满；第十三枚红色小人从上方滑过找不到空位，必然落入已有青色小人的抽屉中，将该格点亮为双人重合框，底部一一对应尺同时标出十三个点多出十二个格。'
export const beats = [[0, 0], [2, .26], [4, .54], [6, .78]]

// 4 columns x 3 rows = 12 drawers (12 months)
const CAB_X = 128
const CAB_Y = 98
const CAB_W = 384
const CAB_H = 228
const COLS = 4
const ROWS = 3
const CELL_W = 84
const CELL_H = 62
const GAP = 10
const PAD_X = 9
const PAD_Y = 11

// Target collision drawer: Row 0, Col 2 (clean straight drop from top!)
const HIT_ROW = 0
const HIT_COL = 2

function drawerRect(r, c) {
  return {
    x: CAB_X + PAD_X + c * (CELL_W + GAP),
    y: CAB_Y + PAD_Y + r * (CELL_H + GAP),
    w: CELL_W,
    h: CELL_H,
  }
}

function drawPawn(b, cx, cy, fillColor, scale = 1) {
  const { oval, paint } = b
  const r = 7.5 * scale
  // Rounded shoulders/torso
  paint(
    `M${cx - 11 * scale} ${cy + 15 * scale}Q${cx - 11 * scale} ${cy + 1 * scale} ${cx} ${cy + 1 * scale}Q${cx + 11 * scale} ${cy + 1 * scale} ${cx + 11 * scale} ${cy + 15 * scale}Z`,
    fillColor, ink, 2.2
  )
  // Head
  oval(cx, cy - 8 * scale, r, r, fillColor, ink, 2.2)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm paper editorial backdrop & tabletop
  box(0, 0, 640, 326, 0, grad(0, 0, 0, 326, '#ddeae2', '#f2efe0'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 326H640', null, '#d4c3a4', 2)

  // Cabinet wooden outer casing sitting squarely on y=326 tabletop
  box(CAB_X - 8, CAB_Y - 8, CAB_W + 16, CAB_H + 8, 14, '#d9c8a9', ink, 2.8)
  box(CAB_X, CAB_Y, CAB_W, CAB_H, 10, '#c8b390', ink, 2)

  // Animation phases for 13th red pawn
  const scanU = ease(0.46, 0.58, p) // 13th pawn glides across top finding no empty drawer
  const dropU = ease(0.58, 0.72, p) // 13th pawn drops into HIT_ROW, HIT_COL
  const hitGlow = ease(0.64, 0.74, p)

  // Draw all 12 drawers and the first 12 teal pawns
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const idx = r * COLS + c
      const rect = drawerRect(r, c)
      const isHit = r === HIT_ROW && c === HIT_COL

      // Drawer interior (lights up gold when double-occupied!)
      const bg = isHit && hitGlow > 0.05 ? '#fff2cc' : paper
      const border = isHit && hitGlow > 0.05 ? red : '#8f7d60'
      const borderW = isHit && hitGlow > 0.05 ? 3.2 : 2
      box(rect.x, rect.y, rect.w, rect.h, 8, bg, border, borderW)

      // Tiny brass drawer handle at bottom center of each drawer
      box(rect.x + rect.w / 2 - 11, rect.y + rect.h - 8, 22, 4.5, 2, '#d1a34b', ink, 1.2)

      // Teal pawn #1..#12 settling one-to-one into each drawer
      const pawnU = ease(0.06 + idx * 0.028, 0.14 + idx * 0.028, p)
      if (pawnU > 0.01) {
        const nudgeX = isHit ? -16 * dropU : 0
        const px = rect.x + rect.w / 2 + nudgeX
        const py = rect.y + rect.h / 2 - 2 - (1 - pawnU) * 14
        ctx.save()
        ctx.globalAlpha = pawnU
        drawPawn(b, px, py, teal, 0.96)
        ctx.restore()
      }
    }
  }

  // 13th Red Pawn entering above the full 12-drawer cabinet and forcing a collision
  const redAppear = ease(0.42, 0.48, p)
  if (redAppear > 0.01) {
    const hitRect = drawerRect(HIT_ROW, HIT_COL)
    const startX = CAB_X + 42
    const targetX = hitRect.x + hitRect.w / 2 + 16
    const topY = 52
    const targetY = hitRect.y + hitRect.h / 2 - 2

    const curX = startX + (targetX - startX) * scanU
    const curY = topY + (targetY - topY) * dropU

    // Subtle travel trail arc above the cabinet so static frame p=0.78 shows where #13 came from
    if (dropU > 0.1) {
      ctx.save()
      ctx.globalAlpha = ease(0.60, 0.72, p)
      ctx.setLineDash([5, 4])
      paint(`M${targetX - 38} 44Q${targetX} 44 ${targetX} ${hitRect.y - 6}`, null, red, 2.6)
      ctx.setLineDash([])
      paint(`M${targetX - 7} ${hitRect.y - 13}L${targetX} ${hitRect.y - 4}L${targetX + 7} ${hitRect.y - 13}`, null, red, 2.8)
      ctx.restore()
    }

    ctx.save()
    ctx.globalAlpha = redAppear
    drawPawn(b, curX, curY, red, 0.96)
    ctx.restore()

    // Collision emphasis corner ticks around the double-occupied drawer
    if (hitGlow > 0.01) {
      ctx.save()
      ctx.globalAlpha = hitGlow
      const rx = hitRect.x - 4
      const ry = hitRect.y - 4
      const rw = hitRect.w + 8
      const rh = hitRect.h + 8
      box(rx, ry, rw, rh, 11, null, gold, 3.2)
      ctx.restore()
    }
  }

  // ================= BOTTOM TABLETOP 1-TO-1 COUNT RULER (12 BOXES vs 13 DOTS) =================
  const stripX0 = 136
  const step = 28

  // Row 1: 12 drawer boxes
  for (let i = 0; i < 12; i++) {
    const bx = stripX0 + i * step
    const isHitBox = i === HIT_ROW * COLS + HIT_COL
    box(
      bx - 9, 340, 18, 14, 3,
      isHitBox && hitGlow > 0.2 ? '#fff2cc' : paper,
      isHitBox && hitGlow > 0.2 ? red : ink,
      isHitBox && hitGlow > 0.2 ? 2.2 : 1.6
    )
  }

  // Row 2: 12 teal dots aligned 1-to-1 under the 12 boxes
  for (let i = 0; i < 12; i++) {
    const u = ease(0.08 + i * 0.026, 0.15 + i * 0.026, p)
    if (u <= 0.01) continue
    ctx.save()
    ctx.globalAlpha = u
    oval(stripX0 + i * step, 370, 6, 6, teal, ink, 1.6)
    ctx.restore()
  }

  // 13th red dot sticking out past the 12th box + curved red arrow forcing it back into the 12-box span!
  if (redAppear > 0.01) {
    const x13 = stripX0 + 12 * step + 10
    ctx.save()
    ctx.globalAlpha = redAppear
    oval(x13, 370, 7, 7, red, ink, 1.8)
    ctx.restore()

    if (hitGlow > 0.01) {
      ctx.save()
      ctx.globalAlpha = hitGlow
      // Clean vertical overflow divider between 12th box and 13th red dot
      const divX = stripX0 + 11 * step + 18
      ctx.setLineDash([3, 3])
      paint(`M${divX} 338V382`, null, red, 2)
      ctx.setLineDash([])
      // Crisp curved left-pointing arrow forcing the 13th red dot back into the 12-box span
      paint(`M${x13} 359Q${x13} 346 ${divX + 6} 346`, null, red, 2.6)
      paint(`M${divX + 13} 340L${divX + 4} 346L${divX + 13} 352`, null, red, 2.6)
      ctx.restore()
    }
  }
}
