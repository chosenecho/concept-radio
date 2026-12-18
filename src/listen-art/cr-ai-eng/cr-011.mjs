import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧长对话窗口远未触及顶部容量上限，但十几轮废弃方案与灰色旧消息不断堆高，逐渐淹没底部最早定下的禁止夜车规则，导致输出误派了暗夜火车票；右侧重开干净新对话，只带入精炼后的禁止夜车规则，立刻输出明媚的白天火车方案。'
export const beats = [[0, 0], [2, .28], [4, .54], [5, .78]]

function drawMoon(paint, cx, cy, r, fill) {
  const d = `M${cx + r * 0.25} ${cy - r * 0.9}A${r} ${r} 0 1 0 ${cx + r * 0.25} ${cy + r * 0.9}A${r * 0.72} ${r * 0.72} 0 1 1 ${cx + r * 0.25} ${cy - r * 0.9}Z`
  paint(d, fill, ink, 1.6)
}

function drawSun(paint, oval, cx, cy, r, fill) {
  oval(cx, cy, r, r, fill, ink, 1.6)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const x1 = cx + Math.cos(a) * (r + 3)
    const y1 = cy + Math.sin(a) * (r + 3)
    const x2 = cx + Math.cos(a) * (r + 6.5)
    const y2 = cy + Math.sin(a) * (r + 6.5)
    paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, gold, 2)
  }
}

function drawTrain(paint, box, oval, cx, cy, s, col) {
  box(cx - 18 * s, cy - 10 * s, 36 * s, 20 * s, 5 * s, col, ink, 1.9)
  box(cx - 12 * s, cy - 6 * s, 10 * s, 7 * s, 2 * s, paper, ink, 1.3)
  box(cx + 2 * s, cy - 6 * s, 10 * s, 7 * s, 2 * s, paper, ink, 1.3)
  oval(cx - 10 * s, cy + 11 * s, 3.6 * s, 3.6 * s, ink)
  oval(cx + 10 * s, cy + 11 * s, 3.6 * s, 3.6 * s, ink)
}

function drawNoNightRule(paint, box, oval, cx, cy, muted = false) {
  box(cx - 56, cy - 17, 112, 34, 9, muted ? '#ded7c3' : paper, muted ? '#6e685c' : ink, 2.2)
  drawMoon(paint, cx - 32, cy, 8, muted ? '#c9b682' : gold)
  drawTrain(paint, box, oval, cx + 10, cy, 0.72, muted ? '#899694' : '#5a7882')
  // Bold red prohibition ring + slash over the moon-train icon
  oval(cx - 32, cy, 12, 12, null, muted ? '#b57360' : red, 2.6)
  paint(`M${cx - 40} ${cy - 8}L${cx - 24} ${cy + 8}`, null, muted ? '#b57360' : red, 2.6)
}

function drawCheck(paint, cx, cy, s, col) {
  paint(`M${cx - 7 * s} ${cy + 1 * s}L${cx - 2 * s} ${cy + 6 * s}L${cx + 8 * s} ${cy - 6 * s}`, null, col, 3)
}

function drawCross(paint, cx, cy, s, col) {
  paint(`M${cx - 6 * s} ${cy - 6 * s}L${cx + 6 * s} ${cy + 6 * s}M${cx + 6 * s} ${cy - 6 * s}L${cx - 6 * s} ${cy + 6 * s}`, null, col, 3)
}

export function draw(ctx, p) {
  const { paint, box, oval, grad, at } = brushes(ctx)

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 314, 0, grad(0, 0, 0, 314, '#ddeae2', '#f2efe0'))
  box(0, 314, 640, 86, 0, '#eadcc3')
  paint('M0 314H640', null, '#d4c3a4', 2)

  // Phase curves (all complete by p = 0.76)
  const pileU = ease(0.06, 0.44, p)
  const nightOutU = ease(0.38, 0.56, p)
  const resetU = ease(0.50, 0.64, p)
  const dayOutU = ease(0.60, 0.75, p)

  // ========================================================
  // LEFT PANEL: Long Bloated Thread (Well Below Ceiling!)
  // ========================================================
  const lX = 44, lY = 30, lW = 248, lH = 216
  box(lX + 5, lY + 6, lW, lH, 14, '#8c765822')
  box(lX, lY, lW, lH, 14, paper, ink, 2.6)

  // Capacity ceiling dashed line near top (clearly plenty of empty headroom above the pile!)
  const ceilY = lY + 26
  ctx.save()
  ctx.setLineDash([7, 5])
  paint(`M${lX + 14} ${ceilY}H${lX + lW - 14}`, null, '#7a9e96', 2.2)
  ctx.restore()
  // Empty headroom indicator bracket on top-left inside frame
  paint(`M${lX + 20} ${ceilY + 4}V${ceilY + 34}`, null, '#9cb7af', 2)

  // Original "No Night Train" rule pinned near the bottom of the thread (ages to solid muted tones as clutter piles over it)
  const ruleY = lY + lH - 30
  drawNoNightRule(paint, box, oval, lX + lW / 2, ruleY, pileU > 0.45)

  // Clutter bubbles & crossed-out old drafts piling up over the rule (max height stops well below ceilY!)
  const clutter = [
    { x: lX + 68, y: lY + 172, w: 94, h: 24, a: -0.06, c: '#cfc7b2' },
    { x: lX + 178, y: lY + 168, w: 98, h: 24, a: 0.08, c: '#c4bca6' },
    { x: lX + 116, y: lY + 146, w: 112, h: 24, a: 0.05, c: '#d4ccb8' },
    { x: lX + 184, y: lY + 132, w: 86, h: 22, a: -0.10, c: '#bfb8a4' },
    { x: lX + 74, y: lY + 124, w: 96, h: 22, a: 0.09, c: '#c9c1ac' },
    { x: lX + 134, y: lY + 104, w: 108, h: 24, a: -0.05, c: '#d1c9b5' },
    { x: lX + 94, y: lY + 86, w: 92, h: 22, a: 0.07, c: '#c2baa4' },
  ]
  clutter.forEach((c, i) => {
    const u = ease(0.06 + i * 0.05, 0.18 + i * 0.05, p)
    if (u <= 0.01) return
    ctx.save()
    ctx.globalAlpha = u
    at(c.x, c.y - (1 - u) * 18, () => {
      box(-c.w / 2, -c.h / 2, c.w, c.h, 7, c.c, ink, 1.8)
      paint(`M${-c.w / 2 + 10} 0H${c.w / 2 - 14}`, null, '#736c5e', 2)
      // Red strikethrough on abandoned drafts
      if (i % 2 === 1) {
        paint(`M${-c.w / 2 + 8} -5L${c.w / 2 - 10} 5`, null, '#b35c44', 1.8)
      }
    }, c.a)
    ctx.restore()
  })

  // Arrow from Left Thread to Night-Train Output Ticket
  const lMid = lX + lW / 2
  paint(`M${lMid} ${lY + lH}V276M${lMid - 6} 269L${lMid} 277L${lMid + 6} 269`, null, nightOutU > 0.3 ? red : '#8f846f', 2.6)

  // Left Output Ticket: Wrong Night Train (dark indigo sky + moon + train + red X)
  const tickY = 286
  box(lMid - 92, tickY + 5, 184, 78, 12, '#8c765824')
  box(lMid - 92, tickY, 184, 78, 12, nightOutU > 0.2 ? '#243c47' : paper, ink, 2.6)
  if (nightOutU > 0.01) {
    ctx.save()
    ctx.globalAlpha = nightOutU
    drawMoon(paint, lMid - 54, tickY + 26, 11, gold)
    oval(lMid - 28, tickY + 18, 2.2, 2.2, paper)
    oval(lMid - 14, tickY + 24, 1.8, 1.8, paper)
    drawTrain(paint, box, oval, lMid + 2, tickY + 46, 0.95, '#7c9aa3')
    // Red X warning badge
    oval(lMid + 64, tickY + 26, 15, 15, '#f6ded6', red, 2.4)
    drawCross(paint, lMid + 64, tickY + 26, 0.9, red)
    ctx.restore()
  }

  // ========================================================
  // TRANSFER ARROW: Distill rule & restart a fresh thread
  // ========================================================
  if (resetU > 0.01) {
    ctx.save()
    ctx.globalAlpha = resetU
    paint('M298 206C322 206 322 146 346 146', null, teal, 3.2)
    paint('M338 139L348 146L338 153', null, teal, 3.2)
    ctx.restore()
  }

  // ========================================================
  // RIGHT PANEL: Fresh Clean Thread -> Daytime Train Ticket
  // ========================================================
  const rX = 354, rY = 74, rW = 242, rH = 172
  box(rX + 5, rY + 6, rW, rH, 14, '#8c765822')
  box(rX, rY, rW, rH, 14, '#f5fbf8', teal, 2.6)

  // Clean spark at top-right of new thread
  paint(`M${rX + rW - 22} ${rY + 14}V${rY + 30}M${rX + rW - 30} ${rY + 22}H${rX + rW - 14}`, null, gold, 2.6)

  // Crisp distilled "No Night Train" rule placed cleanly inside the fresh thread
  if (resetU > 0.01) {
    ctx.save()
    ctx.globalAlpha = resetU
    const shiftX = (1 - resetU) * -28
    drawNoNightRule(paint, box, oval, rX + rW / 2 + shiftX, rY + 74)
    // Clean single destination bar below rule
    box(rX + 54 + shiftX, rY + 114, 134, 24, 7, '#e2f1ec', ink, 2)
    oval(rX + 70 + shiftX, rY + 126, 5, 5, teal, ink, 1.5)
    paint(`M${rX + 82 + shiftX} ${rY + 126}H${rX + 170 + shiftX}`, null, ink, 2.4)
    ctx.restore()
  }

  // Arrow down to Daytime Train Ticket
  const rMid = rX + rW / 2
  paint(`M${rMid} ${rY + rH}V276M${rMid - 6} 269L${rMid} 277L${rMid + 6} 269`, null, dayOutU > 0.3 ? teal : '#8f846f', 2.6)

  // Right Output Ticket: Bright Sunny Daytime Train + Teal Check
  box(rMid - 92, tickY + 5, 184, 78, 12, '#8c765824')
  box(rMid - 92, tickY, 184, 78, 12, dayOutU > 0.2 ? '#fdf6df' : paper, ink, 2.6)
  if (dayOutU > 0.01) {
    ctx.save()
    ctx.globalAlpha = dayOutU
    drawSun(paint, oval, rMid - 54, tickY + 28, 9, gold)
    drawTrain(paint, box, oval, rMid + 2, tickY + 46, 0.95, teal)
    // Teal Check badge
    oval(rMid + 64, tickY + 26, 15, 15, '#dff2ec', teal, 2.4)
    drawCheck(paint, rMid + 64, tickY + 26, 0.9, teal)
    ctx.restore()
  }
}
