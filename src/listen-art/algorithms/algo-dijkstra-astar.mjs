import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两张同款带障碍网格地图对照：左图 Dijkstra 从起点向四周盲目均匀铺满探索格才摸到终点星；右图 A* 借助朝向终点星的罗盘引力直奔目标，只探索一条窄带便更快抵达。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

const COLS = 9
const ROWS = 9
const START = [1, 6]
const GOAL = [7, 1]
const WALLS = new Set(['4,2', '4,3', '4,4', '4,5', '3,5'])

function key(c, r) {
  return `${c},${r}`
}

function solveGrid(heuristicWeight) {
  const dirs = [[1, 0], [0, -1], [-1, 0], [0, 1]]
  const gScore = new Map([[key(START[0], START[1]), 0]])
  const cameFrom = new Map()
  const closed = new Set()
  const order = []
  const open = [{ c: START[0], r: START[1], g: 0, f: 0 }]

  while (open.length > 0) {
    open.sort((a, b) => (a.f - b.f) || (a.g - b.g) || (a.r - b.r) || (a.c - b.c))
    const cur = open.shift()
    const ck = key(cur.c, cur.r)
    if (closed.has(ck)) continue
    closed.add(ck)
    order.push([cur.c, cur.r])
    if (cur.c === GOAL[0] && cur.r === GOAL[1]) break

    for (const [dc, dr] of dirs) {
      const nc = cur.c + dc
      const nr = cur.r + dr
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue
      const nk = key(nc, nr)
      if (WALLS.has(nk) || closed.has(nk)) continue
      const ng = cur.g + 1
      if (!gScore.has(nk) || ng < gScore.get(nk)) {
        gScore.set(nk, ng)
        cameFrom.set(nk, [cur.c, cur.r])
        const h = Math.abs(GOAL[0] - nc) + Math.abs(GOAL[1] - nr)
        open.push({ c: nc, r: nr, g: ng, f: ng + heuristicWeight * h })
      }
    }
  }

  const path = []
  let curr = GOAL
  while (curr) {
    path.push(curr)
    if (curr[0] === START[0] && curr[1] === START[1]) break
    curr = cameFrom.get(key(curr[0], curr[1]))
  }
  path.reverse()
  return { order, path }
}

const DIJKSTRA = solveGrid(0)
const ASTAR = solveGrid(1.15)

function drawStar(b, cx, cy, rOut, rIn, fill, stroke, w = 2) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? rOut : rIn
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)
  }
  d += 'Z'
  b.paint(d, fill, stroke, w)
}

function drawGridPanel(ctx, b, px, py, pw, ph, solved, stepCount, pathAlpha, isAStar) {
  const { paint, box, oval } = b
  box(px + 4, py + 5, pw, ph, 14, '#8c765822')
  box(px, py, pw, ph, 14, paper, ink, 2.6)

  const cell = 28
  const gx = px + (pw - COLS * cell) / 2
  const gy = py + (ph - ROWS * cell) / 2
  const cxOf = (c) => gx + c * cell + cell / 2
  const cyOf = (r) => gy + r * cell + cell / 2

  // Base subtle grid tiles
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tx = gx + c * cell
      const ty = gy + r * cell
      if (WALLS.has(key(c, r))) {
        box(tx + 1.5, ty + 1.5, cell - 3, cell - 3, 5, '#4c5f5b', ink, 2)
        paint(`M${tx + 6} ${ty + 7}H${tx + cell - 6}`, null, '#748a85', 2)
      } else {
        box(tx + 1, ty + 1, cell - 2, cell - 2, 4, '#f7f1dd', '#e3d8be', 1.2)
      }
    }
  }

  // Explored cells
  const visibleCount = Math.min(solved.order.length, Math.floor(stepCount))
  for (let i = 0; i < visibleCount; i++) {
    const [c, r] = solved.order[i]
    const tx = gx + c * cell
    const ty = gy + r * cell
    const isFrontier = i >= visibleCount - 3 && visibleCount < solved.order.length
    const fill = isAStar
      ? (isFrontier ? '#f5c75c88' : '#32877c42')
      : (isFrontier ? '#c04b2b55' : '#32877c38')
    const stroke = isAStar ? '#32877c88' : '#32877c66'
    box(tx + 2, ty + 2, cell - 4, cell - 4, 5, fill, stroke, 1.3)
  }

  // A* magnetic compass guide beam pointing straight at Goal Star
  if (isAStar) {
    const head = visibleCount > 0 ? solved.order[visibleCount - 1] : START
    const hx = cxOf(head[0]), hy = cyOf(head[1])
    const tx = cxOf(GOAL[0]), ty = cyOf(GOAL[1])
    ctx.save()
    ctx.setLineDash([5, 4])
    paint(`M${hx} ${hy}L${tx} ${ty}`, null, '#efae39cc', 2.4)
    ctx.restore()
  }

  // Shortest path ribbon once goal is reached
  if (pathAlpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = pathAlpha
    let d = ''
    solved.path.forEach(([c, r], i) => {
      d += (i === 0 ? 'M' : 'L') + cxOf(c).toFixed(1) + ' ' + cyOf(r).toFixed(1)
    })
    paint(d, null, ink, 7.6)
    paint(d, null, isAStar ? gold : red, 4.4)
    ctx.restore()
  }

  // Start beacon (teal)
  const sx = cxOf(START[0]), sy = cyOf(START[1])
  oval(sx, sy, 9.5, 9.5, teal, ink, 2.4)
  oval(sx, sy, 3.5, 3.5, paper)

  // Goal star (gold)
  const ex = cxOf(GOAL[0]), ey = cyOf(GOAL[1])
  if (pathAlpha > 0.2) {
    ctx.save()
    ctx.globalAlpha = pathAlpha * 0.35
    oval(ex, ey, 16, 16, gold)
    ctx.restore()
  }
  drawStar(b, ex, ey, 11.5, 5, gold, ink, 2)

  // Small compass emblem tucked into top-left corner of A* panel
  if (isAStar) {
    const cmx = px + 26, cmy = py + 26
    oval(cmx, cmy, 13, 13, paper, ink, 2)
    // Needle aimed toward upper-right (direction of goal star)
    paint(`M${cmx - 4} ${cmy + 4}L${cmx + 7} ${cmy - 7}L${cmx + 1} ${cmy + 1}Z`, red, ink, 1.4)
    paint(`M${cmx + 4} ${cmy - 4}L${cmx - 7} ${cmy + 7}L${cmx - 1} ${cmy - 1}Z`, teal, ink, 1.4)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, grad } = b

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 330, 0, grad(0, 0, 0, 330, '#ddeae2', '#f2efe0'))
  box(0, 330, 640, 70, 0, '#eadcc3')
  paint('M0 330H640', null, '#d4c3a4', 2)

  // Synchronized expansion clock (same cell-per-second speed so A* wins dramatically faster!)
  const maxSteps = DIJKSTRA.order.length
  const clockSteps = ease(0.06, 0.72, p) * maxSteps

  const dSteps = Math.min(DIJKSTRA.order.length, clockSteps)
  const aSteps = Math.min(ASTAR.order.length, clockSteps)

  const dDoneP = 0.06 + (DIJKSTRA.order.length / maxSteps) * 0.66
  const aDoneP = 0.06 + (ASTAR.order.length / maxSteps) * 0.66
  const dPathA = ease(dDoneP - 0.02, Math.min(0.76, dDoneP + 0.06), p)
  const aPathA = ease(aDoneP - 0.02, aDoneP + 0.08, p)

  const py = 24, pw = 284, ph = 294
  const lx = 24, rx = 332

  drawGridPanel(ctx, b, lx, py, pw, ph, DIJKSTRA, dSteps, dPathA, false)
  drawGridPanel(ctx, b, rx, py, pw, ph, ASTAR, aSteps, aPathA, true)

  // Bottom equal-scale explored-cost meter bars on tabletop (directly compares wasted work!)
  const barY = 356, barH = 16, barW = 244
  const lbX = lx + (pw - barW) / 2
  const rbX = rx + (pw - barW) / 2

  box(lbX, barY, barW, barH, 8, '#d8cab0', ink, 2)
  const dFillW = Math.max(8, (dSteps / maxSteps) * (barW - 4))
  box(lbX + 2, barY + 2, dFillW, barH - 4, 6, grad(lbX, barY, lbX + barW, barY, teal, red))

  box(rbX, barY, barW, barH, 8, '#d8cab0', ink, 2)
  const aFillW = Math.max(8, (aSteps / maxSteps) * (barW - 4))
  box(rbX + 2, barY + 2, aFillW, barH - 4, 6, grad(rbX, barY, rbX + barW, barY, teal, gold))
}
