import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左边是一间暖灯照亮、书架紧挨着排满书脊的老书店，起初被一层冷灰蓝的测绘网格与三角尺滤镜遮住；随后一对青色大括号把测绘滤镜稳稳悬置到右侧一旁，老书店顿时呈现温暖光晕与安静拥挤的直接体验，门口来客随之感受到鲜活氛围。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function drawBookshop(ctx, b, warmU) {
  const { box, oval, paint, grad } = b

  // Outer warm shop frame
  box(38, 34, 344, 302, 14, '#e5d8bf', ink, 3)

  // Interior wall: shifts from cool muted slate to cozy warm cream as filter moves away
  const wallFill = warmU > 0.5
    ? grad(38, 42, 38, 330, '#f7e7c2', '#efe0be')
    : grad(38, 42, 38, 330, '#d7e0dc', '#e3e4d8')
  box(48, 44, 324, 282, 9, wallFill, '#b7a688', 1.8)

  // Overhead pendant lamp cord + warm shade
  paint('M210 44V74', null, ink, 2.8)
  paint('M186 88Q210 66 234 88Z', gold, ink, 2.4)
  oval(210, 90, 8, 5, '#fff6cc', ink, 1.8)

  // Warm cone of light (appears cleanly as filter lifts)
  if (warmU > 0.02) {
    ctx.save()
    ctx.globalAlpha = warmU * 0.42
    paint('M192 92L116 322H304L228 92Z', '#ffd76a')
    ctx.restore()
  }

  // Left tall crowded bookcase (x=58..162, y=72..322)
  box(58, 72, 104, 250, 5, '#b88758', ink, 2.4)
  // Right tall crowded bookcase (x=258..362, y=72..322)
  box(258, 72, 104, 250, 5, '#b88758', ink, 2.4)

  const shelfYs = [132, 192, 252, 312]
  const bookColorsWarm = [teal, red, gold, '#5d8a7e', '#c97b4b', '#4d6f6a', '#d99b38', '#9e4f3b']
  const bookColorsCool = ['#7b8f8c', '#8e9693', '#9aa19c', '#748583', '#87928f', '#6d7e7c', '#929b97', '#7f8c89']
  const palette = warmU > 0.45 ? bookColorsWarm : bookColorsCool

  // Fill shelves densely to convey cozy crowdedness
  const leftWidths = [13, 10, 14, 11, 13, 12, 11, 12]
  const leftHeights = [44, 38, 48, 41, 46, 36, 43, 40]
  const rightWidths = [12, 14, 10, 13, 11, 14, 12, 10]
  const rightHeights = [42, 47, 37, 45, 39, 46, 41, 36]

  shelfYs.forEach((sy, row) => {
    // Shelf boards
    box(58, sy, 104, 8, 2, '#996a41', ink, 1.8)
    box(258, sy, 104, 8, 2, '#996a41', ink, 1.8)

    // Left books
    let bx = 62
    for (let i = 0; i < leftWidths.length; i++) {
      const bw = leftWidths[i]
      const bh = leftHeights[(i + row * 3) % leftHeights.length]
      const col = palette[(i + row * 2) % palette.length]
      box(bx, sy - bh, bw, bh, 2, col, ink, 1.6)
      bx += bw
    }

    // Right books
    bx = 262
    for (let i = 0; i < rightWidths.length; i++) {
      const bw = rightWidths[i]
      const bh = rightHeights[(i + row * 5) % rightHeights.length]
      const col = palette[(i + row * 3 + 1) % palette.length]
      box(bx, sy - bh, bw, bh, 2, col, ink, 1.6)
      bx += bw
    }
  })

  // Stacked books on the floor along left bookcase (crowded old bookshop detail)
  box(166, 312, 26, 10, 2, palette[1], ink, 1.8)
  box(169, 302, 22, 10, 2, palette[2], ink, 1.8)
  box(167, 292, 24, 10, 2, palette[0], ink, 1.8)

  // Quiet wooden stool + open book tucked neatly by right bookcase
  box(228, 302, 28, 7, 3, '#c79662', ink, 2)
  paint('M233 309L231 322M251 309L253 322', null, ink, 2.2)
  // Open book resting on stool
  paint('M230 301Q236 294 242 299Q248 294 254 301Z', paper, ink, 1.6)

  // Visitor standing grounded on bookshop floor (y=322) in the narrow cozy aisle
  const vx = 210
  // Soft sensory aura rings around visitor when direct experience emerges
  if (warmU > 0.05) {
    ctx.save()
    ctx.globalAlpha = warmU
    oval(vx, 236, 26, 26, null, gold, 2.4)
    ctx.globalAlpha = warmU * 0.55
    oval(vx, 236, 38, 38, null, '#e5a432', 2)
    ctx.restore()
  }

  // Visitor body (standing firmly on floor y=322)
  paint(`M${vx - 5} 290L${vx - 7} 322M${vx + 5} 290L${vx + 7} 322`, null, ink, 4.2)
  paint(`M${vx - 14} 292Q${vx - 14} 258 ${vx} 256Q${vx + 14} 258 ${vx + 14} 292Z`, warmU > 0.45 ? teal : '#6d8481', ink, 2.4)
  oval(vx, 240, 11, 11.5, '#f4c79c', ink, 2.2)
  paint(`M${vx - 11} 238Q${vx} 224 ${vx + 11} 238Q${vx + 5} 233 ${vx} 233Q${vx - 5} 233 ${vx - 11} 238Z`, ink)

  // Quiet floating light motes inside shop once direct experience is clear
  if (warmU > 0.1) {
    ctx.save()
    ctx.globalAlpha = warmU
    const motes = [[182, 136], [238, 128], [190, 168], [232, 174], [184, 206], [236, 212]]
    motes.forEach(([mx, my]) => {
      oval(mx, my, 3.2, 3.2, '#fff5cc', gold, 1.2)
    })
    ctx.restore()
  }
}

function drawBlueprintLens(ctx, b, cx, cy, scale) {
  const { box, oval, paint, at } = b
  at(cx, cy, () => {
    const w = 152, h = 152
    // Semi-opaque cool analytical grid card
    box(-w / 2, -h / 2, w, h, 12, '#dce7e6ee', '#4b6c6a', 3)
    // Blueprint grid lines
    for (let g = -48; g <= 48; g += 24) {
      paint(`M${g} -66V66`, null, '#8aa5a3', 1.2)
      paint(`M-66 ${g}H66`, null, '#8aa5a3', 1.2)
    }
    // Set-square / protractor geometry (represents theoretical presets, zero text)
    paint('M-46 44L-46 -34L32 44Z', '#c5d7d5cc', ink, 2.2)
    paint('M-34 32L-34 -8L6 32Z', '#dce7e6', '#5a7875', 1.8)
    // Crosshair target in upper-right corner
    oval(28, -28, 18, 18, null, red, 2.2)
    paint('M28 -52V-4M4 -28H52', null, red, 1.8)
    // Ruler ticks along bottom edge
    for (let t = -52; t <= 52; t += 13) {
      paint(`M${t} 56V66`, null, ink, 1.8)
    }
  }, 0, scale)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop & floor
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Timeline:
  // 0.00..0.22: Blueprint lens sits directly over the bookshop, muting its warmth
  // 0.24..0.54: Lens slides rightward into the epoché (bracketing) brackets on the right
  // 0.44..0.72: Bookshop warmth, light cone, and direct experience fully bloom
  const moveU = ease(.22, .54, p)
  const bracketU = ease(.32, .58, p)
  const warmU = ease(.40, .70, p)

  // 1. Left main stage: the old bookshop
  drawBookshop(ctx, b, warmU)

  // 2. Right suspension zone: large epoché brackets [  ] resting above floor
  const bx = 514, by = 185
  if (bracketU > 0.01) {
    ctx.save()
    ctx.globalAlpha = bracketU
    // Soft resting pad behind bracketed lens
    box(436, 98, 156, 174, 14, '#e7ece8', '#b7c7c4', 2)
    // Heavy teal/ink square brackets on left and right of the suspension zone
    paint('M452 84H424V286H452', null, teal, 5.5)
    paint('M576 84H604V286H576', null, teal, 5.5)
    // Small curved dashed trail showing lens was set aside from the bookshop
    ctx.setLineDash([6, 5])
    paint('M388 185H418', null, teal, 2.8)
    ctx.setLineDash([])
    paint('M411 178L420 185L411 192', null, teal, 2.8)
    ctx.restore()
  }

  // 3. Moving theoretical-preset blueprint lens
  // Starts centered over the bookshop (x=210, y=185, scale=1.35) -> settles cleanly inside right brackets (x=514, y=185, scale=0.84)
  const lensX = 210 + (bx - 210) * moveU
  const lensY = 185 - Math.sin(moveU * Math.PI) * 18
  const lensScale = 1.32 - 0.48 * moveU
  drawBlueprintLens(ctx, b, lensX, lensY, lensScale)

  // 4. Bottom status badges on floor (zero text)
  // Under bookshop: warm glowing eye/perception icon once direct experience blooms
  if (warmU > 0.05) {
    ctx.save()
    ctx.globalAlpha = warmU
    oval(210, 368, 22, 16, paper, teal, 2.6)
    paint('M194 368Q210 356 226 368Q210 380 194 368Z', '#e4f4f0', ink, 2)
    oval(210, 368, 5.5, 5.5, teal, ink, 1.6)
    oval(212, 366, 1.8, 1.8, paper)
    ctx.restore()
  }

  // Under brackets: pause/set-aside two vertical bars badge
  if (bracketU > 0.05) {
    ctx.save()
    ctx.globalAlpha = bracketU
    oval(514, 368, 17, 17, '#eef2f1', '#5a7875', 2.4)
    paint('M509 360V376M519 360V376', null, '#5a7875', 3.4)
    ctx.restore()
  }
}
