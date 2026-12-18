import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '海面上一艘由六块深棕老木板拼成的帆船稳步前行；六块老木板依次被换下并整齐码放到右侧码头，同时换上六块亮金新木板。最终左船帆形、结构与青色航迹从未中断却已全换新材，右侧码头则攒齐了全部六块旧板，下方用青色连续时间线与双箭头呈现“延续不变”与“物质全换”的分歧。'
export const beats = [[0, 0], [2, 0.28], [4, 0.58], [6, 0.78]]

const OLD_WOOD = '#8e5d3b'
const NEW_WOOD = gold

function drawPlank(ctx, b, x, y, w, h, fill, cracked = false) {
  const { paint, box, oval } = b
  box(x, y, w, h, 4, fill, ink, 2.2)
  // Two wooden plank rivets
  oval(x + 7, y + h / 2, 2, 2, ink)
  oval(x + w - 7, y + h / 2, 2, 2, ink)
  if (cracked) {
    paint(`M${x + w * 0.45} ${y + 2}L${x + w * 0.55} ${y + h * 0.52}L${x + w * 0.44} ${y + h - 2}`, null, '#422616', 2)
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Sky backdrop, calm sea band, and warm editorial comparison table at bottom
  box(0, 0, 640, 246, 0, grad(0, 0, 0, 246, '#ddeae2', '#f2efe0'))
  box(0, 246, 640, 80, 0, grad(0, 246, 0, 326, '#c7dfd7', '#a9ccc2'))
  box(0, 326, 640, 74, 0, '#eadcc3')
  paint('M0 246H640', null, '#8eb5aa', 2)
  paint('M0 326H640', null, '#d4c3a4', 2)

  // --- LEFT: SHIP OF THESEUS (structure, mast, sails & wake remain unbroken throughout!) ---
  const shipCx = 204
  const hullX0 = 104
  const hullY0 = 200
  const pw = 66, ph = 24

  // Mast & crisp billowing sails (constant anchor showing continuous function & form)
  paint(`M${shipCx} 64V200`, null, ink, 4.4)
  // Main triangular sail
  paint(`M${shipCx + 3} 74Q${shipCx + 76} 122 ${shipCx + 82} 186H${shipCx + 3}Z`, paper, ink, 2.6)
  // Front jib sail
  paint(`M${shipCx - 3} 86Q${shipCx - 58} 132 ${shipCx - 70} 186H${shipCx - 3}Z`, '#f5edd6', ink, 2.6)
  // Small red pennant fluttering at masthead
  paint(`M${shipCx} 64L${shipCx + 24} 70L${shipCx} 76Z`, red, ink, 2)

  // Ship bow & stern framing timbers (fixed structural skeleton)
  paint(`M${hullX0} ${hullY0}L${hullX0 - 24} ${hullY0}L${hullX0} ${hullY0 + ph * 2}Z`, '#5c4b3c', ink, 2.4)
  paint(`M${hullX0 + pw * 3} ${hullY0}L${hullX0 + pw * 3 + 24} ${hullY0}L${hullX0 + pw * 3} ${hullY0 + ph * 2}Z`, '#5c4b3c', ink, 2.4)

  // --- RIGHT: DOCK PLATFORM RECEIVING ALL 6 REMOVED OLD PLANKS ---
  const dockX = 424, dockY = 200
  // Wooden pier posts resting in sea
  box(dockX - 8, dockY + 50, 12, 76, 2, '#9e8462', ink, 2.2)
  box(dockX + 162, dockY + 50, 12, 76, 2, '#9e8462', ink, 2.2)
  // Pier deck
  box(dockX - 14, dockY + 46, 194, 14, 4, '#d9c29c', ink, 2.4)
  // Dashed target outline on dock showing the exact 6-plank ship-hull silhouette waiting for old planks
  ctx.save()
  ctx.setLineDash([5, 5])
  box(dockX + 2, dockY - 4, 162, 48, 5, '#e8e2d255', '#8c7a64', 2)
  ctx.restore()

  // 6 planks arranged in 2 rows x 3 cols: replaced sequentially between p=0.06 and p=0.60
  // By p=0.60, ALL 6 planks on the ship are 100% NEW_WOOD and ALL 6 old planks sit solidly on the right dock!
  const planks = [
    { r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 },
    { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 1, c: 2 }
  ]

  for (let i = 0; i < planks.length; i++) {
    const { r, c } = planks[i]
    const sx = hullX0 + c * pw
    const sy = hullY0 + r * ph
    const dx = dockX + 5 + c * 52
    const dy = dockY + r * 22

    const tStart = 0.06 + i * 0.088
    const tMid = tStart + 0.044
    const tEnd = tStart + 0.086

    const outU = ease(tStart, tEnd, p)
    const inU = ease(tMid, tEnd, p)

    if (outU <= 0.001) {
      // Original old plank still in ship hull
      drawPlank(ctx, b, sx, sy, pw, ph, OLD_WOOD, false)
    } else if (outU < 0.999) {
      // Empty recessed slot while swapping
      box(sx + 2, sy + 2, pw - 4, ph - 4, 3, '#3c4c48')
      // New gold plank descending smoothly from above into the hull slot
      if (inU > 0.01) {
        const dropY = sy - (1 - inU) * 44
        drawPlank(ctx, b, sx, dropY, pw, ph, NEW_WOOD, false)
      }
      // Old brown plank arcing cleanly to its matching slot on the right dock
      const curX = sx + (dx - sx) * outU
      const curY = sy + (dy - sy) * outU - Math.sin(outU * Math.PI) * 58
      const curW = pw + (50 - pw) * outU
      const curH = ph + (20 - ph) * outU
      drawPlank(ctx, b, curX, curY, curW, curH, OLD_WOOD, true)
    } else {
      // Swap complete: solid NEW_WOOD on ship, solid OLD_WOOD stacked on right dock
      drawPlank(ctx, b, sx, sy, pw, ph, NEW_WOOD, false)
      drawPlank(ctx, b, dx, dy, 50, 20, OLD_WOOD, true)
    }
  }

  // Continuous unbroken teal wake ripples under the ship (visual proof of unbroken continuity!)
  paint('M64 258Q94 251 124 258T184 258T244 258T304 258T352 258', null, teal, 3.6)
  paint('M84 274Q114 268 144 274T204 274T264 274T324 274', null, '#4d9c92', 2.4)

  // --- PHASE 2 (0.62..0.76): TWO CLEAR CRITERIA ON BOTTOM FLOOR ---
  const verdictA = ease(0.62, 0.74, p)
  if (verdictA > 0.01) {
    ctx.save()
    ctx.globalAlpha = verdictA

    // Left criterion (Continuity): Unbroken teal timeline with 5 connected nodes under the new-plank ship
    paint('M78 362H330', null, teal, 4.2)
    for (let k = 0; k < 5; k++) {
      oval(94 + k * 55, 362, 8, 8, k === 4 ? gold : teal, ink, 2.2)
    }

    // Center comparison double-headed arrow (Continuity vs Material split)
    paint('M352 362H412', null, red, 3.2)
    paint('M362 355L351 362L362 369M402 355L413 362L402 369', null, red, 3)

    // Right criterion (Material): 6 solid brown old-material tiles stacked beside the dock
    for (let k = 0; k < 6; k++) {
      const tx = 434 + (k % 3) * 52
      const ty = 342 + Math.floor(k / 3) * 22
      box(tx, ty, 44, 16, 3, OLD_WOOD, ink, 2)
    }

    // Subtle highlight brackets tying each criterion to its visual object above
    paint('M204 334V346', null, teal, 2.6)
    paint('M506 334V339', null, red, 2.6)

    ctx.restore()
  }
}
