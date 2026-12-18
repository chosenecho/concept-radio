import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧气泡把喝水打卡想法发给AI，很快生成清爽的桌面应用原型；随着新增功能越堆越多，掀开背后结构可见内部连线早已缠成一团，改动一处铃铛按钮，红色故障脉冲沿乱线传开，把原本正常的喝水杯与安全锁一并拖垮。'
export const beats = [[0, 0], [2, .25], [4, .48], [6, .78]]

function drawDrop(paint, cx, cy, s, fill) {
  const d = `M${cx} ${cy - 12 * s}C${cx + 8 * s} ${cy - 2 * s} ${cx + 9 * s} ${cy + 5 * s} ${cx} ${cy + 10 * s}C${cx - 9 * s} ${cy + 5 * s} ${cx - 8 * s} ${cy - 2 * s} ${cx} ${cy - 12 * s}Z`
  paint(d, fill, ink, 2)
}

function drawBell(paint, oval, cx, cy, s, fill) {
  const d = `M${cx - 9 * s} ${cy + 6 * s}C${cx - 9 * s} ${cy - 6 * s} ${cx - 6 * s} ${cy - 10 * s} ${cx} ${cy - 10 * s}C${cx + 6 * s} ${cy - 10 * s} ${cx + 9 * s} ${cy - 6 * s} ${cx + 9 * s} ${cy + 6 * s}L${cx + 12 * s} ${cy + 9 * s}H${cx - 12 * s}Z`
  paint(d, fill, ink, 1.9)
  oval(cx, cy + 10 * s, 3.2 * s, 3.2 * s, ink)
}

function drawShield(paint, cx, cy, s, fill) {
  const d = `M${cx} ${cy - 11 * s}L${cx + 10 * s} ${cy - 6 * s}V${cy + 2 * s}C${cx + 10 * s} ${cy + 8 * s} ${cx + 4 * s} ${cy + 12 * s} ${cx} ${cy + 14 * s}C${cx - 4 * s} ${cy + 12 * s} ${cx - 10 * s} ${cy + 8 * s} ${cx - 10 * s} ${cy + 2 * s}V${cy - 6 * s}Z`
  paint(d, fill, ink, 1.9)
}

function drawCheck(paint, cx, cy, s, col) {
  paint(`M${cx - 6 * s} ${cy + 1 * s}L${cx - 1.5 * s} ${cy + 5.5 * s}L${cx + 7 * s} ${cy - 5 * s}`, null, col, 2.8)
}

function drawCross(paint, cx, cy, s, col) {
  paint(`M${cx - 5.5 * s} ${cy - 5.5 * s}L${cx + 5.5 * s} ${cy + 5.5 * s}M${cx + 5.5 * s} ${cy - 5.5 * s}L${cx - 5.5 * s} ${cy + 5.5 * s}`, null, col, 2.8)
}

export function draw(ctx, p) {
  const { paint, box, oval, grad } = brushes(ctx)

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 314, 0, grad(0, 0, 0, 314, '#ddeae2', '#f2efe0'))
  box(0, 314, 640, 86, 0, '#eadcc3')
  paint('M0 314H640', null, '#d4c3a4', 2)

  // Phase curves (all complete by p = 0.76 so p = 0.78 is 100% solid)
  const protoU = ease(0.05, 0.24, p)
  const addFeatU = ease(0.26, 0.48, p)
  const tangleU = ease(0.32, 0.56, p)
  const tweakU = ease(0.56, 0.66, p)
  const cascadeU = ease(0.62, 0.75, p)

  // --- LEFT: User speech bubbles + AI spark prism ---
  // Bubble 1 (always present): Water drop idea
  box(30, 86, 84, 52, 14, paper, ink, 2.4)
  paint('M114 106L128 112L114 118Z', paper, ink, 2.2)
  drawDrop(paint, 58, 112, 1.0, teal)
  drawCheck(paint, 88, 112, 0.95, teal)

  // Bubble 2 (bell reminder) & Bubble 3 (shield/security) slide in as features grow
  if (addFeatU > 0.01) {
    const shift2 = (1 - addFeatU) * 18
    ctx.save()
    ctx.globalAlpha = addFeatU
    box(30, 154 + shift2, 84, 46, 13, paper, ink, 2.2)
    paint(`M114 ${172 + shift2}L126 ${177 + shift2}L114 ${182 + shift2}Z`, paper, ink, 2)
    drawBell(paint, oval, 72, 176 + shift2, 0.95, gold)

    box(30, 214 + shift2, 84, 46, 13, paper, ink, 2.2)
    paint(`M114 ${232 + shift2}L126 ${237 + shift2}L114 ${242 + shift2}Z`, paper, ink, 2)
    drawShield(paint, 72, 236 + shift2, 0.92, '#7baea6')
    ctx.restore()
  }

  // AI Prism Node between bubbles and app
  const prismX = 160, prismY = 174
  paint(`M${prismX} ${prismY - 26}L${prismX + 24} ${prismY}L${prismX} ${prismY + 26}L${prismX - 24} ${prismY}Z`, gold, ink, 2.6)
  oval(prismX, prismY, 7, 7, paper, ink, 2)
  // Flow arrows from prism to app
  paint(`M188 ${prismY}H220M213 ${prismY - 6}L221 ${prismY}L213 ${prismY + 6}`, null, ink, 2.6)

  // --- CENTER: Shiny Front-End Water-Tracking App Card ---
  const appX = 232, appY = 58, appW = 166, appH = 264
  // Tabletop shadow
  box(appX + 6, appY + 8, appW, appH, 18, '#8c765828')
  box(appX, appY, appW, appH, 18, paper, ink, 2.8)
  // Top status bar on app
  box(appX + 14, appY + 14, appW - 28, 16, 8, '#d5e5df', ink, 1.8)
  oval(appX + 24, appY + 22, 3.2, 3.2, teal)
  oval(appX + 35, appY + 22, 3.2, 3.2, gold)

  // Module 1: Water cup widget (healthy early, cracks & drains when cascadeU hits)
  const cupBroken = cascadeU > 0.55
  const cupCardY = appY + 42
  box(appX + 14, cupCardY, appW - 28, 76, 11, cupBroken ? '#f6ded6' : '#e6f2ee', cupBroken ? red : ink, 2.2)

  // Water glass inside widget
  const gx = appX + 34, gy = cupCardY + 12, gw = 40, gh = 52
  const waterLevel = protoU * (1 - cascadeU * 0.72)
  const fillH = Math.max(4, (gh - 8) * waterLevel)
  box(gx + 3, gy + gh - 3 - fillH, gw - 6, fillH, 4, cupBroken ? '#d98a73' : teal)
  paint(`M${gx} ${gy}L${gx + 4} ${gy + gh}H${gx + gw - 4}L${gx + gw} ${gy}Z`, null, ink, 2.4)
  if (cupBroken) {
    // Crack zigzag on glass
    paint(`M${gx + 16} ${gy + 12}L${gx + 24} ${gy + 26}L${gx + 14} ${gy + 38}L${gx + 22} ${gy + 48}`, null, red, 2.4)
  }

  // 3 check-in dots beside glass (compact & shifted clear of top-right status badge)
  for (let i = 0; i < 3; i++) {
    const dy = cupCardY + 28 + i * 17
    const lit = protoU > 0.25 + i * 0.25
    oval(appX + 94, dy, 5.5, 5.5, cupBroken ? '#f0c5b8' : (lit ? teal : '#d9d2be'), ink, 1.8)
    paint(`M${appX + 104} ${dy}H${appX + 122}`, null, cupBroken ? red : ink, 2.2)
  }

  // Status badge on Module 1 (clear margin from both card border and list lines)
  if (protoU > 0.6) {
    if (cupBroken) {
      drawCross(paint, appX + 138, cupCardY + 15, 0.85, red)
    } else {
      drawCheck(paint, appX + 138, cupCardY + 15, 0.85, teal)
    }
  }

  // Module 2 (Bell reminder) & Module 3 (Shield lock) appear inside app as features accumulate
  const bellY = appY + 130
  const shieldY = appY + 194
  if (addFeatU > 0.01) {
    ctx.save()
    ctx.globalAlpha = addFeatU
    // Bell module (the one being tweaked!)
    const bellActive = tweakU > 0.2
    box(appX + 14, bellY, appW - 28, 52, 11, bellActive ? '#fbe9be' : '#f4efdd', bellActive ? gold : ink, 2.2)
    drawBell(paint, oval, appX + 44, bellY + 26, 0.95, gold)
    // Toggle pill inside bell module
    box(appX + 76, bellY + 17, 50, 18, 9, bellActive ? red : teal, ink, 2)
    const knobX = appX + 86 + tweakU * 30
    oval(knobX, bellY + 26, 7, 7, paper, ink, 2)

    // Shield module (breaks when cascadeU hits!)
    const shieldBroken = cascadeU > 0.72
    box(appX + 14, shieldY, appW - 28, 54, 11, shieldBroken ? '#f6ded6' : '#e6f2ee', shieldBroken ? red : ink, 2.2)
    drawShield(paint, appX + 44, shieldY + 26, 0.95, shieldBroken ? red : '#6ba59c')
    paint(`M${appX + 74} ${shieldY + 22}H${appX + 114}M${appX + 74} ${shieldY + 33}H${appX + 104}`, null, ink, 2.2)
    if (shieldBroken) {
      drawCross(paint, appX + 136, shieldY + 27, 1.0, red)
    } else {
      drawCheck(paint, appX + 136, shieldY + 27, 0.95, teal)
    }
    ctx.restore()
  }

  // Pointer cursor/finger tapping the bell toggle during tweak
  if (tweakU > 0.01) {
    const px = appX + 108 + (1 - tweakU) * 14
    const py = bellY + 34 + (1 - tweakU) * 14
    paint(`M${px} ${py}L${px + 14} ${py + 8}L${px + 7} ${py + 10}L${px + 10} ${py + 18}L${px + 6} ${py + 19}L${px + 3} ${py + 11}L${px - 1} ${py + 15}Z`, paper, ink, 2)
  }

  // --- RIGHT: Exposed Internal Wiring Cutaway ("内部结构") ---
  const bayX = 434, bayY = 58, bayW = 176, bayH = 264
  box(bayX + 6, bayY + 8, bayW, bayH, 16, '#8c765824')
  // Dark recessed internal chassis
  box(bayX, bayY, bayW, bayH, 16, '#274642', ink, 2.8)
  box(bayX + 10, bayY + 10, bayW - 20, bayH - 20, 10, '#1f3a37', '#3f635e', 1.6)

  // Three physical port pins bridging App (right edge x=398) to Internal Chassis (left edge x=434)
  const portYs = [cupCardY + 38, bellY + 26, shieldY + 27]
  const portCols = [
    cupBroken ? red : teal,
    tweakU > 0.2 ? red : gold,
    cascadeU > 0.72 ? red : '#6ba59c',
  ]
  portYs.forEach((py, i) => {
    if (i > 0 && addFeatU < 0.05) return
    paint(`M${appX + appW} ${py}H${bayX}`, null, portCols[i], 3.4)
    oval(bayX + 14, py, 6, 6, portCols[i], paper, 1.8)
  })

  // Neat single straight wire for v1 prototype (before features pile up)
  paint(`M${bayX + 20} ${portYs[0]}H${bayX + 146}`, null, teal, 3)
  oval(bayX + 150, portYs[0], 6, 6, teal, paper, 1.8)

  // Tangled spaghetti wiring grows as features are stacked without inspecting structure
  if (tangleU > 0.01) {
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(bayX + 12, bayY + 12, bayW - 24, bayH - 24, 9)
    ctx.clip()

    const wireCol1 = cascadeU > 0.3 ? red : '#c7b897'
    const wireCol2 = cascadeU > 0.5 ? red : '#88a9a1'
    const wireCol3 = cascadeU > 0.65 ? red : gold

    ctx.globalAlpha = tangleU
    // Chaotic cross-coupled loops tying Bell (port 1) directly into Water Cup (port 0) and Shield (port 2)
    paint(`M${bayX + 20} ${portYs[1]}C${bayX + 95} ${portYs[1] - 42} ${bayX + 48} ${portYs[0] + 46} ${bayX + 132} ${portYs[0] - 8}C${bayX + 162} ${portYs[0] + 38} ${bayX + 54} ${portYs[1] + 54} ${bayX + 150} ${portYs[2]}`, null, wireCol1, 3.2)
    paint(`M${bayX + 20} ${portYs[2]}C${bayX + 82} ${portYs[2] - 78} ${bayX + 148} ${portYs[0] + 24} ${bayX + 72} ${portYs[0] + 12}C${bayX + 34} ${portYs[0] + 74} ${bayX + 144} ${portYs[1] - 28} ${bayX + 150} ${portYs[1]}`, null, wireCol2, 2.8)
    paint(`M${bayX + 20} ${portYs[0]}C${bayX + 116} ${portYs[0] + 68} ${bayX + 46} ${portYs[2] - 26} ${bayX + 138} ${portYs[2] - 18}`, null, wireCol3, 2.6)
    paint(`M${bayX + 42} ${portYs[1] - 22}C${bayX + 112} ${portYs[2] + 12} ${bayX + 152} ${portYs[0] + 8} ${bayX + 66} ${portYs[1] + 26}`, null, '#d4c3a4', 2.2)

    // Right-side terminal nodes
    oval(bayX + 150, portYs[1], 6, 6, cascadeU > 0.3 ? red : gold, paper, 1.8)
    oval(bayX + 150, portYs[2], 6, 6, cascadeU > 0.65 ? red : '#6ba59c', paper, 1.8)

    // Fault spark bursts on the tangled knots when cascade triggers
    if (cascadeU > 0.15) {
      const spA = Math.min(1, (cascadeU - 0.15) / 0.35)
      ctx.globalAlpha = spA
      const sparks = [
        [bayX + 88, portYs[0] + 18],
        [bayX + 104, portYs[1] + 6],
        [bayX + 84, portYs[2] - 14],
      ]
      sparks.forEach(([sx, sy]) => {
        oval(sx, sy, 12, 12, '#c04b2b55')
        paint(`M${sx - 9} ${sy - 9}L${sx + 9} ${sy + 9}M${sx + 9} ${sy - 9}L${sx - 9} ${sy + 9}M${sx} ${sy - 11}V${sy + 11}`, null, gold, 2.2)
        oval(sx, sy, 4.5, 4.5, red, paper, 1.6)
      })
    }
    ctx.restore()
  }

  // Bottom tabletop indicator dots: 1 tweak -> 2 broken
  const barY = 352
  oval(315, barY, 10, 10, cascadeU > 0.5 ? red : teal, ink, 2.2)
  paint(`M330 ${barY}H496`, null, cascadeU > 0.5 ? red : '#b9aa8b', 3)
  oval(522, barY, 10, 10, cascadeU > 0.5 ? red : '#cbb896', ink, 2.2)
}
