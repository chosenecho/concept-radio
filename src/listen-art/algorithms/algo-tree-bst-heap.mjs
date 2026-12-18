import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左右两棵对照二叉树：左棵搜索树让小球顺左枝、大球顺右枝依次滑落排成左小右大的有序分支；右棵最大堆把新来的最大金球一路向上冒泡泡交换，最终稳稳顶到树冠顶端。'
export const beats = [[0, 0], [2, .24], [4, .54], [6, .78]]

function lerp(a, b, t) {
  return a + (b - a) * t
}

function drawBall(b, x, y, r, fill, stroke = ink, w = 2.6) {
  b.oval(x, y, r, r, fill, stroke, w)
  if (r >= 9) {
    b.oval(x - r * 0.28, y - r * 0.28, r * 0.24, r * 0.24, '#ffffff77')
  }
}

function drawCrown(b, cx, cy, scale = 1) {
  const s = scale
  const d = `M${cx - 12 * s} ${cy}L${cx - 10 * s} ${cy - 11 * s}L${cx - 4 * s} ${cy - 5 * s}L${cx} ${cy - 14 * s}L${cx + 4 * s} ${cy - 5 * s}L${cx + 10 * s} ${cy - 11 * s}L${cx + 12 * s} ${cy}Z`
  b.paint(d, gold, ink, 2)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm paper backdrop + wooden tabletop
  box(0, 0, 640, 330, 0, grad(0, 0, 0, 330, '#ddeae2', '#f2efe0'))
  box(0, 330, 640, 70, 0, '#eadcc3')
  paint('M0 330H640', null, '#d4c3a4', 2)

  // Two framed panels
  const py = 24, pw = 284, ph = 294
  const lx = 24, rx = 332
  box(lx + 4, py + 5, pw, ph, 14, '#8c765822')
  box(lx, py, pw, ph, 14, paper, ink, 2.6)
  box(rx + 4, py + 5, pw, ph, 14, '#8c765822')
  box(rx, py, pw, ph, 14, paper, ink, 2.6)

  const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]

  // =========================================================================
  // LEFT PANEL: BST (Smaller slides LEFT, Larger slides RIGHT)
  // =========================================================================
  const lcx = lx + pw / 2 // 166
  const bstPos = [
    [lcx, 86],        // 0: root
    [lcx - 62, 162],  // 1: L
    [lcx + 62, 162],  // 2: R
    [lcx - 96, 244],  // 3: LL (tiny arrives here)
    [lcx - 28, 244],  // 4: LR
    [lcx + 28, 244],  // 5: RL
    [lcx + 96, 244],  // 6: RR (huge arrives here)
  ]

  // Tree branches
  edges.forEach(([u, v]) => {
    paint(`M${bstPos[u][0]} ${bstPos[u][1]}L${bstPos[v][0]} ${bstPos[v][1]}`, null, '#b9aa8d', 3.4)
  })

  // Highlighted slide paths for small ball (left) and large ball (right)
  const smallStep1 = ease(0.06, 0.20, p)
  const smallStep2 = ease(0.20, 0.34, p)
  const bigStep1 = ease(0.36, 0.52, p)
  const bigStep2 = ease(0.52, 0.68, p)

  if (smallStep1 > 0.01) {
    ctx.save()
    ctx.globalAlpha = 0.78
    paint(
      `M${bstPos[0][0]} ${bstPos[0][1]}L${lerp(bstPos[0][0], bstPos[1][0], smallStep1)} ${lerp(bstPos[0][1], bstPos[1][1], smallStep1)}`,
      null, gold, 4.4
    )
    if (smallStep2 > 0.01) {
      paint(
        `M${bstPos[1][0]} ${bstPos[1][1]}L${lerp(bstPos[1][0], bstPos[3][0], smallStep2)} ${lerp(bstPos[1][1], bstPos[3][1], smallStep2)}`,
        null, gold, 4.4
      )
    }
    ctx.restore()
  }

  if (bigStep1 > 0.01) {
    ctx.save()
    ctx.globalAlpha = 0.8
    paint(
      `M${bstPos[0][0]} ${bstPos[0][1]}L${lerp(bstPos[0][0], bstPos[2][0], bigStep1)} ${lerp(bstPos[0][1], bstPos[2][1], bigStep1)}`,
      null, red, 4.4
    )
    if (bigStep2 > 0.01) {
      paint(
        `M${bstPos[2][0]} ${bstPos[2][1]}L${lerp(bstPos[2][0], bstPos[6][0], bigStep2)} ${lerp(bstPos[2][1], bstPos[6][1], bigStep2)}`,
        null, red, 4.4
      )
    }
    ctx.restore()
  }

  // Empty target sockets at LL and RR before arrival
  oval(bstPos[3][0], bstPos[3][1], 11, 11, '#f4ecd8', '#c5b79c', 2)
  oval(bstPos[6][0], bstPos[6][1], 22, 22, '#f4ecd8', '#c5b79c', 2)

  // Static existing BST balls (size encodes value strictly left < root < right)
  drawBall(b, bstPos[0][0], bstPos[0][1], 16, teal)
  drawBall(b, bstPos[1][0], bstPos[1][1], 12, '#4fa398')
  drawBall(b, bstPos[2][0], bstPos[2][1], 19, '#286e65')
  drawBall(b, bstPos[4][0], bstPos[4][1], 14, '#4fa398')
  drawBall(b, bstPos[5][0], bstPos[5][1], 17, '#32877c')

  // Animated small ball sliding LEFT -> LL
  let sx = bstPos[0][0], sy = 44
  if (p >= 0.04) {
    if (smallStep2 <= 0) {
      sx = lerp(bstPos[0][0], bstPos[1][0], smallStep1)
      sy = lerp(bstPos[0][1] - 26, bstPos[1][1], smallStep1)
    } else {
      sx = lerp(bstPos[1][0], bstPos[3][0], smallStep2)
      sy = lerp(bstPos[1][1], bstPos[3][1], smallStep2)
    }
    drawBall(b, sx, sy, 9.5, gold)
  }

  // Animated large ball sliding RIGHT -> RR
  if (p >= 0.34) {
    let bx, by
    if (bigStep2 <= 0) {
      bx = lerp(bstPos[0][0], bstPos[2][0], bigStep1)
      by = lerp(bstPos[0][1] - 28, bstPos[2][1], bigStep1)
    } else {
      bx = lerp(bstPos[2][0], bstPos[6][0], bigStep2)
      by = lerp(bstPos[2][1], bstPos[6][1], bigStep2)
    }
    drawBall(b, bx, by, 22, red)
  }

  // Bottom order bar inside left panel (small -> large left-to-right)
  paint(`M${lx + 36} 294H${lx + pw - 36}M${lx + pw - 44} 288L${lx + pw - 34} 294L${lx + pw - 44} 300`, null, teal, 2.6)

  // =========================================================================
  // RIGHT PANEL: MAX HEAP (New huge golden ball bubbles UP to root!)
  // =========================================================================
  const rcx = rx + pw / 2 // 474
  const heapPos = [
    [rcx, 86],        // 0: root
    [rcx - 62, 162],  // 1: L
    [rcx + 62, 162],  // 2: R
    [rcx - 88, 244],  // 3: LL
    [rcx - 28, 244],  // 4: LR (new max gold ball enters here!)
    [rcx + 28, 244],  // 5: RL
    [rcx + 88, 244],  // 6: RR
  ]

  // Tree branches
  edges.forEach(([u, v]) => {
    paint(`M${heapPos[u][0]} ${heapPos[u][1]}L${heapPos[v][0]} ${heapPos[v][1]}`, null, '#b9aa8d', 3.4)
  })

  // Sift-up timeline (settles cleanly by p = 0.72, solid at p = 0.78)
  const enterU = ease(0.08, 0.20, p)
  const swap1 = ease(0.24, 0.44, p) // LR(4) <-> L(1)
  const swap2 = ease(0.48, 0.68, p) // L(1) <-> Root(0)
  const crownU = ease(0.66, 0.76, p)

  // Dashed upward bubble-trail arcs so final state shows the climb clearly
  if (swap1 > 0.05) {
    ctx.save()
    ctx.globalAlpha = 0.65
    ctx.setLineDash([5, 5])
    paint(`M${heapPos[4][0]} ${heapPos[4][1]}Q${heapPos[4][0] - 42} ${(heapPos[4][1] + heapPos[1][1]) / 2} ${heapPos[1][0]} ${heapPos[1][1]}`, null, gold, 3)
    if (swap2 > 0.05) {
      paint(`M${heapPos[1][0]} ${heapPos[1][1]}Q${heapPos[1][0] - 18} ${(heapPos[1][1] + heapPos[0][1]) / 2} ${heapPos[0][0]} ${heapPos[0][1]}`, null, gold, 3)
    }
    ctx.restore()
  }

  // Static unchanged heap nodes
  drawBall(b, heapPos[2][0], heapPos[2][1], 15, '#4fa398')
  drawBall(b, heapPos[3][0], heapPos[3][1], 11, '#78bbb2')
  drawBall(b, heapPos[5][0], heapPos[5][1], 12, '#78bbb2')
  drawBall(b, heapPos[6][0], heapPos[6][1], 10, '#78bbb2')

  // Node A (originally at L(1), r=14): slides DOWN to LR(4) during swap1
  const ax = lerp(heapPos[1][0], heapPos[4][0], swap1) + Math.sin(swap1 * Math.PI) * 18
  const ay = lerp(heapPos[1][1], heapPos[4][1], swap1)
  drawBall(b, ax, ay, 14, '#4fa398')

  // Node B (originally at Root(0), r=18): slides DOWN to L(1) during swap2
  const bx2 = lerp(heapPos[0][0], heapPos[1][0], swap2) + Math.sin(swap2 * Math.PI) * 20
  const by2 = lerp(heapPos[0][1], heapPos[1][1], swap2)
  drawBall(b, bx2, by2, 18, teal)

  // Hero HUGE GOLDEN BALL: enters at LR(4) -> bubbles to L(1) -> bubbles to Root(0)
  if (enterU > 0.01) {
    let gx, gy
    if (swap2 > 0) {
      gx = lerp(heapPos[1][0], heapPos[0][0], swap2) - Math.sin(swap2 * Math.PI) * 20
      gy = lerp(heapPos[1][1], heapPos[0][1], swap2)
    } else if (swap1 > 0) {
      gx = lerp(heapPos[4][0], heapPos[1][0], swap1) - Math.sin(swap1 * Math.PI) * 18
      gy = lerp(heapPos[4][1], heapPos[1][1], swap1)
    } else {
      gx = heapPos[4][0]
      gy = lerp(heapPos[4][1] + 24, heapPos[4][1], enterU)
    }

    // Golden halo & bubble rings
    if (crownU > 0.01) {
      ctx.save()
      ctx.globalAlpha = crownU * 0.35
      oval(gx, gy, 32, 32, gold)
      ctx.restore()
    }
    drawBall(b, gx, gy, 22 * Math.min(1, enterU * 1.3), gold)

    // Crown snaps onto the winning max ball at root
    if (crownU > 0.01) {
      ctx.save()
      ctx.globalAlpha = crownU
      drawCrown(b, gx, gy - 22 - (1 - crownU) * 10, 0.95)
      ctx.restore()
    }
  }

  // Upward priority cue in right margin, well clear of all nodes and panel border
  const arrowX = rx + pw - 20 // 596
  paint(`M${arrowX} 204V132M${arrowX - 6} 142L${arrowX} 130L${arrowX + 6} 142`, null, gold, 3)

  // Tabletop summary emblems (left: sorted sizes, right: max-on-top)
  const ty = 365
  // Left emblem: 3 increasing dots
  oval(lcx - 32, ty, 6, 6, gold, ink, 2)
  oval(lcx, ty, 9.5, 9.5, teal, ink, 2)
  oval(lcx + 34, ty, 13, 13, red, ink, 2)
  // Right emblem: small base dots + big golden top dot
  oval(rcx - 20, ty + 6, 6.5, 6.5, teal, ink, 2)
  oval(rcx + 20, ty + 6, 6.5, 6.5, teal, ink, 2)
  oval(rcx, ty - 7, 11, 11, gold, ink, 2.2)
}
