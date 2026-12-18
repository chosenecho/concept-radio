import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧是一扇未反锁的家门（已知事实），向右分出两条都能抵达右侧绿色事实靶的解释路径：上方仅经一步简洁的青色路径（昨晚忘了反锁），下方则挂着四个沉重多余假设节点（潜入、翻找、复原、溜走）。银刃木柄的奥卡姆剃刀划过并干脆切断下方冗余假设链，使其褪色下沉亮红叉，上方简洁单步路径被金色与青色高亮锁定。'
export const beats = [[0, 0], [2, 0.28], [4, 0.56], [6, 0.78]]

function drawUnlockedDoor(ctx, b, x, y) {
  const { paint, box, oval, grad } = b
  // Outer door frame
  box(x - 8, y - 8, 128, 252, 8, '#d9cbb2', ink, 2.6)
  // Wooden door leaf
  box(x, y, 112, 244, 4, grad(x, y, x + 112, y, '#f4e8cd', '#e3d0a8'), ink, 2.6)
  // Upper & lower recessed panels
  box(x + 14, y + 18, 84, 74, 4, '#ede0c2', '#c8b490', 2)
  box(x + 14, y + 136, 84, 88, 4, '#ede0c2', '#c8b490', 2)

  // Prominent UNLOCKED padlock emblem mounted at door lock position (clear fact: door is unlocked)
  const lx = x + 84, ly = y + 114
  oval(lx, ly, 24, 24, paper, ink, 2.6)
  // Open shackle (tilted/lifted up on right side -> clearly unlocked!)
  paint(`M${lx - 7} ${ly - 2}V${ly - 10}A7 7 0 0 1 ${lx + 8} ${ly - 10}V${ly - 6}`, null, ink, 2.8)
  // Golden padlock body
  box(lx - 11, ly - 2, 22, 16, 4, gold, ink, 2.2)
  oval(lx, ly + 6, 2.6, 2.6, ink)
}

function drawRazor(ctx, b, x, y, angle) {
  const { paint, box, oval, at, grad } = b
  at(x, y, () => {
    // Wooden handle angled slightly
    box(-38, -6, 42, 13, 6, '#8e5d3b', ink, 2.4)
    // Pivot pin
    oval(0, 0, 4.5, 4.5, gold, ink, 2)
    // Gleaming curved steel razor blade extending right
    paint(
      'M2 -5L56 -11Q64 -10 62 0L54 9Q26 9 2 5Z',
      grad(2, -10, 62, 8, '#ffffff', '#b8cbc7'),
      ink, 2.4
    )
    // Sharp gleaming edge highlight
    paint('M8 4Q32 6 54 6', null, '#ffffff', 1.8)
  }, angle, 1)
}

function drawAssumptionIcon(ctx, b, cx, cy, kind, cut) {
  const { paint, box, oval } = b
  const stroke = cut ? '#7f8a87' : ink
  const accent = cut ? '#b6aba0' : red

  oval(cx, cy, 20, 20, cut ? '#e4dfd6' : '#fdf0ec', cut ? '#9aa39f' : red, 2.6)

  if (kind === 0) {
    // 1. Stealth intruder / picklock hook
    paint(`M${cx - 8} ${cy + 8}L${cx + 3} ${cy - 6}L${cx + 9} ${cy - 3}`, null, stroke, 2.4)
    oval(cx - 8, cy + 8, 3.5, 3.5, accent, stroke, 1.8)
  } else if (kind === 1) {
    // 2. Rummaged crooked boxes inside room
    box(cx - 10, cy - 6, 11, 11, 2, accent, stroke, 1.8)
    paint(`M${cx + 1} ${cy - 2}L${cx + 11} ${cy - 6}L${cx + 13} ${cy + 6}L${cx + 3} ${cy + 10}Z`, paper, stroke, 1.8)
  } else if (kind === 2) {
    // 3. Sweeping broom erasing traces
    paint(`M${cx - 6} ${cy - 10}L${cx + 4} ${cy + 2}`, null, stroke, 2.4)
    paint(`M${cx - 2} ${cy + 2}L${cx + 10} ${cy + 2}L${cx + 12} ${cy + 11}H${cx - 5}Z`, accent, stroke, 1.8)
  } else {
    // 4. Sneaking footprints leaving door unlocked
    oval(cx - 6, cy - 4, 4, 6, accent, stroke, 1.8)
    oval(cx + 6, cy + 4, 4, 6, accent, stroke, 1.8)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Backdrop wall + floor
  box(0, 0, 640, 324, 0, grad(0, 0, 0, 324, '#ddeae2', '#f2efe0'))
  box(0, 324, 640, 76, 0, '#eadcc3')
  paint('M0 324H640', null, '#d4c3a4', 2)

  // --- LEFT: KNOWN FACT (Unlocked Front Door) ---
  drawUnlockedDoor(ctx, b, 38, 80)

  // --- RIGHT: SHARED FACT-MATCH TARGET (Both hypotheses explain the unlocked door) ---
  const targetX = 574, targetY = 194
  const selectA = ease(0.62, 0.74, p)

  // Outer golden highlight ring once simple explanation is chosen
  if (selectA > 0.01) {
    ctx.save()
    ctx.globalAlpha = selectA
    oval(targetX, targetY, 34, 34, '#fff4c7', gold, 3)
    ctx.restore()
  }
  oval(targetX, targetY, 24, 24, '#eaf7f4', teal, 3)
  paint(`M${targetX - 9} ${targetY}L${targetX - 2} ${targetY + 7}L${targetX + 11} ${targetY - 7}`, null, teal, 3.6)

  // --- TOP ROUTE: SIMPLE EXPLANATION (1 single assumption: forgot to lock) ---
  const topA = ease(0.06, 0.24, p)
  const topWidth = 3.6 + selectA * 2.2
  if (topA > 0.01) {
    ctx.save()
    ctx.globalAlpha = topA
    // Clean direct teal curve from door lock -> 1 node -> target
    paint('M150 184Q210 106 348 106T550 184', null, teal, topWidth)
    paint('M540 174L552 184L538 190', null, teal, 3.2)

    // Single crisp node: minimalist key-not-turned / forgot-to-lock icon
    const nx = 348, ny = 106
    if (selectA > 0.01) {
      oval(nx, ny, 28, 28, '#fff4c7', gold, 2.8)
    }
    oval(nx, ny, 21, 21, paper, teal, 3)
    // Simple key silhouette
    oval(nx - 6, ny, 6, 6, gold, ink, 2.2)
    paint(`M${nx} ${ny}H${nx + 13}M${nx + 8} ${ny}V${ny + 5}M${nx + 12} ${ny}V${ny + 5}`, null, ink, 2.4)
    ctx.restore()
  }

  // --- BOTTOM ROUTE: COMPLEX EXPLANATION (4 extra unsupported assumptions) ---
  const botA = ease(0.14, 0.38, p)
  const cutU = ease(0.46, 0.66, p) // razor slices across bottom route
  const dropU = ease(0.56, 0.72, p) // severed nodes sink & grey out cleanly by p=0.72
  const isCut = dropU > 0.2

  const nodeXs = [212, 294, 376, 458]
  const baseBotY = 252
  const botY = baseBotY + dropU * 22

  if (botA > 0.01) {
    ctx.save()
    ctx.globalAlpha = botA

    if (!isCut) {
      // Intact convoluted red chain connecting door -> 4 nodes -> target
      paint('M150 204Q172 252 212 252H458Q516 252 550 208', null, red, 3.2)
      paint('M538 208L551 206L547 219', null, red, 2.8)
    } else {
      // Severed chain: broken dashed stubs at left & right, greyed sunken chain in middle
      ctx.save()
      ctx.setLineDash([5, 5])
      paint('M150 204Q168 232 184 242', null, '#a39990', 2.6)
      paint('M496 244Q524 232 544 212', null, '#a39990', 2.6)
      ctx.restore()
      paint(`M212 ${botY}H458`, null, '#a39990', 2.6)
    }

    // 4 heavy assumption nodes
    for (let i = 0; i < 4; i++) {
      const nA = ease(0.16 + i * 0.05, 0.24 + i * 0.05, p)
      if (nA > 0.01) {
        ctx.save()
        ctx.globalAlpha = nA
        drawAssumptionIcon(ctx, b, nodeXs[i], botY, i, isCut)
        ctx.restore()
      }
    }

    // Crisp red X badge at the severed end of the complex chain
    if (dropU > 0.05) {
      ctx.save()
      ctx.globalAlpha = dropU
      oval(506, 274, 15, 15, '#fdf2ee', red, 2.6)
      paint('M499 267L513 281M513 267L499 281', null, red, 3)
      ctx.restore()
    }

    ctx.restore()
  }

  // --- OCCAM'S RAZOR SWEEP & RESTING POSE ---
  // Enters at p=0.44, slices diagonally across the redundant chain (0.46..0.64), settles solidly at bottom-right by p=0.72!
  const razorIn = ease(0.42, 0.48, p)
  if (razorIn > 0.01) {
    // Golden slash arc across the cut point (stays as crisp cut mark once cut completes)
    if (cutU > 0.15) {
      ctx.save()
      ctx.globalAlpha = ease(0.48, 0.58, p)
      paint('M176 232L196 254M476 232L496 254', null, gold, 3.4)
      ctx.restore()
    }

    // Razor travels from left-middle cut (x=190, y=236) across chain to settled resting spot on floor (x=548, y=358)
    const parkU = ease(0.64, 0.72, p)
    const rx = 186 + cutU * 314 + parkU * 48
    const ry = 232 + Math.sin(cutU * Math.PI) * 18 + parkU * 124
    const rAngle = -0.32 + cutU * 0.42 - parkU * 0.14

    ctx.save()
    ctx.globalAlpha = razorIn
    drawRazor(ctx, b, rx, ry, rAngle)
    ctx.restore()
  }

  // Bottom floor visual summary: 1 crisp teal dot (chosen) vs 4 crossed-out grey dots
  if (selectA > 0.01) {
    ctx.save()
    ctx.globalAlpha = selectA
    oval(224, 360, 11, 11, teal, ink, 2.4)
    paint('M250 360H292', null, '#94a8a2', 2.4)
    for (let i = 0; i < 4; i++) {
      oval(318 + i * 28, 360, 8, 8, '#d5cfc4', '#8f9894', 2)
    }
    paint('M306 370L416 350', null, red, 2.8)
    ctx.restore()
  }
}
