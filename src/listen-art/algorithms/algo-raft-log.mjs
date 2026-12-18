import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '顶部戴金色皇冠的主节点将一块新的金色日志同步复制发送给下方三个从节点；前两个从节点率先回传青色对勾确认，达到三分之二多数派门槛后，主节点与底部全部节点的日志块同步变实提交。'
export const beats = [[0, 0], [2, .28], [4, .54], [6, .78]]

function drawCrown(b, cx, bottomY) {
  const { paint } = b
  paint(
    `M${cx - 22} ${bottomY}L${cx - 26} ${bottomY - 18}L${cx - 10} ${bottomY - 8}L${cx} ${bottomY - 22}L${cx + 10} ${bottomY - 8}L${cx + 26} ${bottomY - 18}L${cx + 22} ${bottomY}Z`,
    gold,
    ink,
    2.4
  )
}

function drawCheckBadge(b, x, y, r, fill = teal) {
  const { oval, paint } = b
  oval(x, y, r, r, fill, ink, 2)
  paint(
    `M${(x - r * 0.42).toFixed(1)} ${(y + r * 0.04).toFixed(1)}L${(x - r * 0.08).toFixed(1)} ${(y + r * 0.36).toFixed(1)}L${(x + r * 0.46).toFixed(1)} ${(y - r * 0.34).toFixed(1)}`,
    null,
    paper,
    2.4
  )
}

function drawLogStrip(ctx, b, x, y, slotW, slotH, gap, hasNew, committed, commitGlow) {
  const { box, oval } = b
  for (let i = 0; i < 4; i++) {
    const sx = x + i * (slotW + gap)
    if (i < 3) {
      // Previously committed solid teal log blocks
      box(sx, y, slotW, slotH, 6, teal, ink, 2)
      oval(sx + slotW / 2, y + slotH / 2, 3.2, 3.2, '#a7e0d8')
    } else {
      // 4th slot: new entry -> dashed gold (uncommitted) -> solid teal (committed!)
      if (!hasNew) {
        ctx.save()
        ctx.setLineDash([4, 3])
        box(sx, y, slotW, slotH, 6, '#f3ecda', '#b8ab92', 2)
        ctx.setLineDash([])
        ctx.restore()
      } else if (!committed) {
        ctx.save()
        ctx.setLineDash([5, 3])
        box(sx, y, slotW, slotH, 6, '#fdf1d2', gold, 2.6)
        ctx.setLineDash([])
        ctx.restore()
        oval(sx + slotW / 2, y + slotH / 2, 5, 5, gold, ink, 1.4)
      } else {
        if (commitGlow > 0.05) {
          box(sx - 3, y - 3, slotW + 6, slotH + 6, 8, '#32877c33')
        }
        box(sx, y, slotW, slotH, 6, teal, ink, 2.4)
        // Golden star-dot marks newly committed consensus entry
        oval(sx + slotW / 2, y + slotH / 2, 5.5, 5.5, gold, ink, 1.5)
      }
    }
  }
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { box, oval, grad, paint } = b

  // Warm editorial backdrop & desk
  box(0, 0, 640, 336, 0, grad(0, 0, 0, 336, '#ddeae2', '#f2efe0'))
  box(0, 336, 640, 64, 0, '#eadcc3')
  paint('M0 336H640', null, '#d4c3a4', 2)

  // Timeline:
  // 0.06..0.32: Leader broadcasts gold log block to all 3 followers simultaneously
  // 0.34..0.54: Followers 0 & 1 send teal checkmarks back up (2/3 majority!)
  // 0.56..0.74: Commit! All nodes' 4th log block turns solid teal simultaneously
  const sendU = ease(0.08, 0.32, p)
  const sendSlowU = ease(0.12, 0.42, p)
  const ack1U = ease(0.34, 0.50, p)
  const ack2U = ease(0.38, 0.54, p)
  const commitU = ease(0.56, 0.72, p)
  const committed = commitU > 0.35

  const leaderCx = 320, leaderY = 38, leaderW = 248, leaderH = 82
  const followerCenters = [118, 320, 522]
  const followerY = 228, followerW = 172, followerH = 88

  // ================= CHANNELS BETWEEN LEADER & 3 FOLLOWERS =================
  followerCenters.forEach((fx, idx) => {
    const lx = leaderCx + (idx - 1) * 56
    const ly = leaderY + leaderH
    const fy = followerY
    const activeAck = (idx === 0 && ack1U > 0.2) || (idx === 1 && ack2U > 0.2)
    paint(
      `M${lx} ${ly}L${fx} ${fy}`,
      null,
      committed ? teal : (activeAck ? '#4f968b' : '#b7aa92'),
      committed ? 2.8 : 2.2
    )

    // Outbound gold log packet flying down from Leader -> Follower
    const su = idx === 2 ? sendSlowU : sendU
    if (su > 0.02 && su < 0.96) {
      const px = lx + (fx - lx) * su
      const py = ly + (fy - ly) * su
      box(px - 13, py - 10, 26, 20, 5, gold, ink, 2)
    }

    // Inbound teal checkmark confirmation flying up from Follower 0 & 1 -> Leader
    const au = idx === 0 ? ack1U : idx === 1 ? ack2U : 0
    if (au > 0.02) {
      const t = Math.min(1, au)
      const ax = fx + (lx - fx) * (0.2 + 0.55 * t)
      const ay = fy + (ly - fy) * (0.2 + 0.55 * t)
      drawCheckBadge(b, ax, ay, 12.5)
    }
  })

  // ================= TOP LEADER NODE WITH GOLDEN CROWN =================
  drawCrown(b, leaderCx, leaderY - 2)
  box(leaderCx - leaderW / 2, leaderY, leaderW, leaderH, 16, paper, committed ? teal : gold, 3)
  // Leader top status bar
  box(leaderCx - 38, leaderY + 12, 76, 7, 3.5, gold)
  // Leader 4-slot log strip
  drawLogStrip(ctx, b, leaderCx - 98, leaderY + 32, 42, 34, 10, true, committed, commitU)

  // ================= BOTTOM 3 FOLLOWER NODES =================
  followerCenters.forEach((fx, idx) => {
    const cardX = fx - followerW / 2
    const hasNew = idx === 2 ? sendSlowU > 0.88 : sendU > 0.88
    const acked = (idx === 0 && ack1U > 0.4) || (idx === 1 && ack2U > 0.4)
    const borderCol = committed ? teal : (acked ? '#4f968b' : '#cbbca0')

    // Subtle ground shadow
    oval(fx, followerY + followerH + 8, 76, 7, '#8c765826')
    box(cardX, followerY, followerW, followerH, 14, paper, borderCol, committed ? 2.8 : 2.4)
    // Follower indicator pill
    box(fx - 26, followerY + 12, 52, 6, 3, acked || committed ? teal : '#c9bca3')
    // Follower 4-slot log strip
    drawLogStrip(ctx, b, cardX + 13, followerY + 34, 32, 34, 6, hasNew, committed, commitU)

    // Small check badge on top-right corner of confirming followers (2/3)
    if (acked) {
      drawCheckBadge(b, cardX + followerW - 14, followerY + 14, 9.5)
    } else if (idx === 2 && !committed && sendSlowU > 0.4) {
      // Subtle lagging gold dot on the 3rd follower before global commit
      oval(cardX + followerW - 14, followerY + 14, 6, 6, gold, ink, 1.5)
    }
  })

  // ================= DESK: QUORUM MAJORITY METER (2 / 3 -> COMMIT) =================
  box(176, 350, 288, 36, 18, paper, ink, 2.2)

  // 3 quorum vote circles
  const voteX = [226, 274, 322]
  const votes = [ack1U > 0.65, ack2U > 0.65, committed]
  voteX.forEach((vx, i) => {
    const lit = votes[i]
    oval(vx, 368, 11, 11, lit ? teal : '#ebe1ca', ink, 2)
    if (lit) oval(vx, 368, 4, 4, paper)
  })

  // Vertical dashed majority threshold line right after the 2nd vote (2/3)
  ctx.save()
  ctx.setLineDash([3, 3])
  paint('M298 354V382', null, red, 2.2)
  ctx.setLineDash([])
  ctx.restore()

  // Majority arrow -> Committed solid block badge
  paint('M348 368H392', null, committed ? teal : '#b7aa92', 2.6)
  paint('M385 363L393 368L385 373', null, committed ? teal : '#b7aa92', 2.4)
  if (committed) {
    drawCheckBadge(b, 424, 368, 12.5)
  } else {
    box(412, 357, 24, 22, 6, '#f3ecda', '#b8ab92', 2)
  }
}
