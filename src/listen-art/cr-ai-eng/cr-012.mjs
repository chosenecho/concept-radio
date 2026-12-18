import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧普通问答只输出一次便在报错表格处直接停住；右侧智能体循环在步数上限内运转：先向表格工具写入公式，收到红色格式报错反馈后回到规划节点修正，第二轮重新运行通过校验并带着青色对勾稳稳停在达标终点。'
export const beats = [[0, 0], [1, .24], [3, .52], [5, .78]]

function drawCheck(paint, cx, cy, s, col) {
  paint(`M${cx - 7 * s} ${cy + 1 * s}L${cx - 2 * s} ${cy + 6 * s}L${cx + 8 * s} ${cy - 6 * s}`, null, col, 3)
}

function drawCross(paint, cx, cy, s, col) {
  paint(`M${cx - 5.5 * s} ${cy - 5.5 * s}L${cx + 5.5 * s} ${cy + 5.5 * s}M${cx + 5.5 * s} ${cy - 5.5 * s}L${cx - 5.5 * s} ${cy + 5.5 * s}`, null, col, 2.8)
}

function drawSheet(paint, box, x, y, w, h, state) {
  // state: 'idle' | 'err' | 'ok'
  box(x, y, w, h, 8, paper, ink, 2.4)
  // Header bar
  box(x + 6, y + 6, w - 12, 14, 4, state === 'ok' ? teal : (state === 'err' ? '#e3a594' : '#d8d0bc'), ink, 1.6)
  // 2x3 grid cells
  const cw = (w - 18) / 2
  const ch = (h - 32) / 2
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const cx = x + 6 + c * (cw + 6)
      const cy = y + 25 + r * (ch + 4)
      const isTarget = r === 1 && c === 1
      let fill = '#f4efe1'
      if (isTarget && state === 'err') fill = '#f6d2c8'
      if (isTarget && state === 'ok') fill = '#d3eee5'
      box(cx, cy, cw, ch, 4, fill, isTarget && state === 'err' ? red : ink, 1.6)
    }
  }
}

export function draw(ctx, p) {
  const { paint, box, oval, grad } = brushes(ctx)

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 314, 0, grad(0, 0, 0, 314, '#ddeae2', '#f2efe0'))
  box(0, 314, 640, 86, 0, '#eadcc3')
  paint('M0 314H640', null, '#d4c3a4', 2)

  // Divider between One-Shot (Left) and Agent Loop (Right)
  paint('M226 26V376', null, '#c7b89c', 2)

  // Phase curves (all complete by p = 0.76)
  const oneShotU = ease(0.05, 0.24, p)
  const round1Go = ease(0.20, 0.36, p)
  const round1Back = ease(0.36, 0.50, p)
  const round2Go = ease(0.50, 0.66, p)
  const doneU = ease(0.66, 0.75, p)

  // ========================================================
  // LEFT: One-Shot Q&A (Runs once -> Red error -> Dead Stop)
  // ========================================================
  const lx = 114
  // Prompt bubble
  box(lx - 44, 42, 88, 34, 12, paper, ink, 2.3)
  paint(`M${lx - 26} 59H${lx + 26}`, null, ink, 2.6)

  // Single downward arrow
  paint(`M${lx} 76V110M${lx - 6} 103L${lx} 111L${lx + 6} 103`, null, ink, 2.4)

  // AI Node
  box(lx - 32, 114, 64, 34, 10, '#294c48', ink, 2.4)
  oval(lx, 131, 9, 9, gold, paper, 2)

  // Output arrow to sheet
  paint(`M${lx} 148V184M${lx - 6} 177L${lx} 185L${lx + 6} 177`, null, oneShotU > 0.5 ? red : ink, 2.4)

  // Broken spreadsheet card
  drawSheet(paint, box, lx - 52, 190, 104, 74, oneShotU > 0.5 ? 'err' : 'idle')
  if (oneShotU > 0.5) {
    oval(lx + 46, 196, 14, 14, '#f6ded6', red, 2.2)
    drawCross(paint, lx + 46, 196, 0.85, red)
  }

  // Hard dead-end stop bar beneath left sheet
  paint(`M${lx} 264V292`, null, '#a39780', 2.4)
  box(lx - 38, 294, 76, 12, 6, red, ink, 2.2)

  // ========================================================
  // RIGHT: Agent Loop with Tool Feedback & Step Budget Gauge
  // ========================================================
  // Step budget gauge at top-right (3 bounded pips: 2 used, 1 spare = stopped safely inside limit!)
  const gx = 482, gy = 34
  box(gx, gy, 122, 30, 15, paper, ink, 2.2)
  const stepsUsed = round2Go > 0.2 ? 2 : (round1Go > 0.2 ? 1 : 0)
  for (let i = 0; i < 3; i++) {
    const px = gx + 24 + i * 28
    const py = gy + 15
    const fill = i < stepsUsed ? (i === 0 && round2Go < 0.2 ? red : teal) : '#e5dec8'
    oval(px, py, 8, 8, fill, ink, 1.9)
  }
  // Stop-gate wall cap on right end of budget gauge
  paint(`M${gx + 106} ${gy + 6}V${gy + 24}`, null, red, 3.2)

  // Loop center geometry: Plan (top-left of loop), Tool Sheet (right), Feedback Lens (bottom)
  const planX = 330, planY = 120
  const toolX = 520, toolY = 176
  const fbX = 376, fbY = 264

  // Loop track arcs (clockwise: Plan -> Tool -> Feedback -> Plan)
  // Top arc: Plan -> Tool
  paint(`M${planX + 42} ${planY - 6}Q460 88 ${toolX} ${toolY - 46}`, null, round2Go > 0.1 ? teal : ink, 3.2)
  paint(`M${toolX - 9} ${toolY - 56}L${toolX + 2} ${toolY - 45}L${toolX - 11} ${toolY - 40}`, null, round2Go > 0.1 ? teal : ink, 2.8)

  // Bottom-right arc: Tool -> Feedback
  paint(`M${toolX} ${toolY + 46}Q500 264 ${fbX + 38} ${fbY}`, null, round1Back > 0.05 && doneU < 0.3 ? red : (doneU > 0.3 ? teal : '#8f846f'), 3.2)
  paint(`M${fbX + 47} ${fbY - 7}L${fbX + 37} ${fbY}L${fbX + 47} ${fbY + 7}`, null, round1Back > 0.05 && doneU < 0.3 ? red : (doneU > 0.3 ? teal : '#8f846f'), 2.8)

  // Left return arc: Feedback -> Plan (the self-correction return path!)
  const retCol = round1Back > 0.15 ? gold : '#8f846f'
  paint(`M${fbX - 38} ${fbY - 6}Q272 246 ${planX - 16} ${planY + 28}`, null, retCol, 3.2)
  paint(`M${planX - 24} ${planY + 37}L${planX - 16} ${planY + 26}L${planX - 7} ${planY + 36}`, null, retCol, 2.8)

  // Station 1: AI Planner Node
  box(planX - 42, planY - 24, 84, 48, 12, '#294c48', ink, 2.6)
  oval(planX, planY, 13, 13, round1Back > 0.7 && doneU < 0.3 ? gold : teal, paper, 2.2)
  // Little gear teeth around planner core
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + round1Back * Math.PI * 0.5
    const x1 = planX + Math.cos(a) * 14
    const y1 = planY + Math.sin(a) * 14
    const x2 = planX + Math.cos(a) * 19
    const y2 = planY + Math.sin(a) * 19
    paint(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, null, paper, 2.4)
  }

  // Station 2: Spreadsheet Tool Card
  const sheetState = doneU > 0.25 ? 'ok' : (round1Go > 0.75 ? 'err' : 'idle')
  box(toolX - 58, toolY - 40, 116, 80, 10, '#8c765822')
  drawSheet(paint, box, toolX - 60, toolY - 42, 116, 80, sheetState)

  // Station 3: Feedback Inspector Node
  box(fbX - 36, fbY - 22, 72, 44, 22, paper, ink, 2.4)
  if (doneU > 0.25) {
    oval(fbX, fbY, 13, 13, '#dff2ec', teal, 2.2)
    drawCheck(paint, fbX, fbY, 0.85, teal)
  } else if (round1Back > 0.05) {
    oval(fbX, fbY, 13, 13, '#f6ded6', red, 2.2)
    drawCross(paint, fbX, fbY, 0.8, red)
  } else {
    oval(fbX, fbY, 11, 11, '#e5dec8', ink, 1.8)
  }

  // Moving Agent Token traveling around the loop
  let tokX = planX, tokY = planY, tokCol = gold
  if (round1Go > 0 && round1Go < 1) {
    const t = round1Go
    tokX = (1 - t) * (1 - t) * (planX + 42) + 2 * (1 - t) * t * 460 + t * t * toolX
    tokY = (1 - t) * (1 - t) * (planY - 6) + 2 * (1 - t) * t * 88 + t * t * (toolY - 46)
    tokCol = gold
  } else if (round1Back > 0 && round1Back < 1) {
    if (round1Back < 0.5) {
      const t = round1Back * 2
      tokX = (1 - t) * (1 - t) * toolX + 2 * (1 - t) * t * 500 + t * t * (fbX + 38)
      tokY = (1 - t) * (1 - t) * (toolY + 46) + 2 * (1 - t) * t * 264 + t * t * fbY
      tokCol = red
    } else {
      const t = (round1Back - 0.5) * 2
      tokX = (1 - t) * (1 - t) * (fbX - 38) + 2 * (1 - t) * t * 272 + t * t * (planX - 16)
      tokY = (1 - t) * (1 - t) * (fbY - 6) + 2 * (1 - t) * t * 246 + t * t * (planY + 28)
      tokCol = red
    }
  } else if (round2Go > 0 && round2Go < 1) {
    const t = round2Go
    tokX = (1 - t) * (1 - t) * (planX + 42) + 2 * (1 - t) * t * 460 + t * t * toolX
    tokY = (1 - t) * (1 - t) * (planY - 6) + 2 * (1 - t) * t * 88 + t * t * (toolY - 46)
    tokCol = teal
  }
  if ((round1Go > 0.02 && round1Go < 0.98) || (round1Back > 0.02 && round1Back < 0.98) || (round2Go > 0.02 && round2Go < 0.98)) {
    oval(tokX, tokY, 10, 10, tokCol, ink, 2.2)
    oval(tokX, tokY, 3.8, 3.8, paper)
  }

  // Exit Gate & Verified Output Badge on tabletop (solid at p = 0.78!)
  if (doneU > 0.01) {
    ctx.save()
    ctx.globalAlpha = doneU
    paint('M520 222V326M514 319L520 327L526 319', null, teal, 3.2)
    box(462, 330, 116, 44, 12, '#dff2ec', teal, 2.6)
    drawCheck(paint, 500, 352, 1.05, teal)
    paint('M520 346H560M520 358H550', null, ink, 2.6)
    ctx.restore()
  }
}
