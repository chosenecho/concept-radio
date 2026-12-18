import { brushes, ease, ink, teal, red, gold, paper } from '../design/_shared.mjs'

export const alt = '左侧悬崖高台上是深夜亮灯加班的办公楼群像（客观事实），右侧悬崖高台上是要求个人行动的目标灯（应该），中间隔着深渊。上方红色箭头试图从事实直接跳向应该，却在鸿沟正中撞断亮红叉；随后一块刻有天平的金色价值前提桥板降落架通悬崖，青色通路稳稳过桥并点亮右侧对勾。'
export const beats = [[0, 0], [2, 0.28], [4, 0.58], [6, 0.78]]

function drawOvertimeOffice(ctx, b, x, y) {
  const { paint, box, oval } = b
  // Office building shell sitting firmly on left cliff
  box(x, y, 166, 134, 8, '#364d4a', ink, 2.8)
  // Roof ledge
  box(x - 6, y - 8, 178, 12, 4, '#4b6864', ink, 2.4)

  // 4 lit late-night cubicles (2x2) showing "most people are working overtime"
  const cells = [
    [x + 14, y + 16], [x + 90, y + 16],
    [x + 14, y + 74], [x + 90, y + 74]
  ]
  for (const [cx, cy] of cells) {
    // Warm lit window
    box(cx, cy, 62, 44, 4, '#fff2bf', ink, 2)
    // Desk & glowing monitor
    box(cx + 8, cy + 32, 46, 8, 2, '#b99364', ink, 1.6)
    box(cx + 12, cy + 16, 18, 14, 2, '#8ed2c7', ink, 1.6)
    // Overtime worker silhouette hunched toward screen
    oval(cx + 44, cy + 16, 7, 7, ink)
    paint(`M${cx + 35} ${cy + 32}Q${cx + 44} ${cy + 21} ${cx + 53} ${cy + 32}Z`, ink)
  }

  // Crescent moon above building indicating late night
  ctx.save()
  oval(x + 150, y - 34, 15, 15, gold, ink, 2.2)
  oval(x + 156, y - 38, 13, 13, '#e2ece2')
  ctx.restore()
}

function drawBalanceScale(ctx, b, cx, cy) {
  const { paint, oval } = b
  // Minimalist value-premise balance scale engraved on the golden bridge
  paint(`M${cx} ${cy - 12}V${cy + 12}M${cx - 10} ${cy + 12}H${cx + 10}`, null, ink, 2.4)
  paint(`M${cx - 24} ${cy - 6}H${cx + 24}`, null, ink, 2.4)
  // Left & right pans
  paint(`M${cx - 24} ${cy - 6}L${cx - 31} ${cy + 5}H${cx - 17}Z`, '#fff6d6', ink, 1.8)
  paint(`M${cx + 24} ${cy - 6}L${cx + 17} ${cy + 5}H${cx + 31}Z`, '#fff6d6', ink, 1.8)
  oval(cx, cy - 6, 3.2, 3.2, ink)
}

export function draw(ctx, p) {
  const b = brushes(ctx)
  const { paint, box, oval, grad } = b

  // Warm editorial sky backdrop
  box(0, 0, 640, 400, 0, grad(0, 0, 0, 340, '#ddeae2', '#f2efe0'))

  // Deep chasm background between the two cliffs
  box(226, 232, 188, 168, 0, grad(0, 232, 0, 400, '#cfd8cf', '#9ea9a1'))

  // --- LEFT CLIFF (IS / FACT) & RIGHT CLIFF (OUGHT / SHOULD) ---
  // Left cliff mass
  paint('M0 232H228L238 250L226 310L240 400H0Z', '#eadcc3', ink, 2.8)
  paint('M0 232H228', null, '#c9b38e', 5)
  // Right cliff mass
  paint('M412 232H640V400H400L414 310L402 250Z', '#eadcc3', ink, 2.8)
  paint('M412 232H640', null, '#c9b38e', 5)

  // Left cliff scene: Late-night overtime office (Fact)
  drawOvertimeOffice(ctx, b, 38, 98)

  // Right cliff scene: Individual "Ought / Target" lamp post & action beacon
  const litU = ease(0.66, 0.76, p)
  const rx = 518, ry = 166
  // Pedestal on right cliff
  box(rx - 44, 214, 88, 18, 5, '#d5c4a3', ink, 2.4)
  // Lamp / beacon body
  box(rx - 30, 126, 60, 88, 10, paper, ink, 2.8)
  // Inner beacon circle (grey when unreached, bright teal/gold when reached across value bridge)
  oval(rx, ry, 22, 22, litU > 0.2 ? '#fff0ad' : '#dce3df', ink, 2.4)
  if (litU > 0.02) {
    ctx.save()
    ctx.globalAlpha = litU
    oval(rx, ry, 14, 14, teal, ink, 2)
    // Radiant beacon rays
    paint(`M${rx} 102V114M${rx - 38} 118L${rx - 28} 126M${rx + 38} 118L${rx + 28} 126`, null, gold, 3.2)
    ctx.restore()
  } else {
    // Dim unlit inner ring
    oval(rx, ry, 10, 10, '#bcc7c2')
  }

  // --- PHASE 1 (0.08..0.38): FACT ALONE TRIES TO JUMP THE GAP -> BLOCKED & BROKEN! ---
  const jumpU = ease(0.08, 0.26, p)
  const failA = ease(0.22, 0.30, p)

  if (jumpU > 0.01) {
    const endX = 212 + jumpU * 96
    // Red attempted direct-leap arrow from Fact roof toward Ought cliff
    paint(`M212 132Q262 104 ${endX} ${132 - Math.sin(jumpU * Math.PI) * 16}`, null, red, 3.6)
    if (jumpU < 0.85) {
      const tipY = 132 - Math.sin(jumpU * Math.PI) * 16
      paint(`M${endX - 10} ${tipY - 7}L${endX + 2} ${tipY}L${endX - 10} ${tipY + 7}`, null, red, 3.2)
    }
  }

  // Permanent barrier & red X in mid-air above chasm (shows Fact alone cannot bridge to Ought)
  if (failA > 0.01) {
    ctx.save()
    ctx.globalAlpha = failA
    // Vertical dashed impossibility barrier
    ctx.save()
    ctx.setLineDash([6, 5])
    paint('M320 96V184', null, red, 2.6)
    ctx.restore()
    // Broken downward tip of the failed red arrow
    paint('M308 132L314 150', null, red, 3.2)
    paint('M307 144L314 151L320 143', null, red, 2.6)
    // Crisp Red X badge
    oval(320, 130, 17, 17, '#fdf2ee', red, 2.8)
    paint('M312 122L328 138M328 122L312 138', null, red, 3.2)
    ctx.restore()
  }

  // --- PHASE 2 (0.42..0.64): VALUE PREMISE BRIDGE (GOLD SLAB WITH SCALE) LOWERS INTO PLACE ---
  const bridgeDrop = ease(0.42, 0.62, p)
  if (bridgeDrop > 0.01) {
    const bridgeY = 152 + bridgeDrop * 66 // lands cleanly at y = 218 spanning cliff edge y = 232
    ctx.save()
    ctx.globalAlpha = ease(0.42, 0.48, p)
    // Golden value-premise bridge slab locking into both cliff ledges
    box(212, bridgeY, 216, 30, 7, grad(212, bridgeY, 212, bridgeY + 30, '#f7c85c', '#e59f28'), ink, 2.8)
    // End rivets anchoring bridge to both cliffs
    oval(224, bridgeY + 15, 3.5, 3.5, ink)
    oval(416, bridgeY + 15, 3.5, 3.5, ink)
    // Balance scale emblem centered on the bridge (represents explicit value premise)
    drawBalanceScale(ctx, b, 320, bridgeY + 15)
    ctx.restore()
  }

  // --- PHASE 3 (0.62..0.76): VALID TEAL PATH CROSSES THE VALUE BRIDGE TO OUGHT ---
  const crossU = ease(0.62, 0.75, p)
  if (crossU > 0.01) {
    const pathEndX = 204 + crossU * 260
    paint(`M204 202H${pathEndX}`, null, teal, 4.4)
    paint(`M${pathEndX - 11} 193L${pathEndX + 1} 202L${pathEndX - 11} 211`, null, teal, 4)
  }

  // Bottom badges on both cliffs summarizing the stable state at p=0.78
  // Left cliff: solid fact circle
  oval(121, 316, 16, 16, '#fff2bf', ink, 2.6)
  oval(121, 316, 6, 6, ink)

  // Right cliff: teal checkmark once valid path lands
  if (litU > 0.01) {
    ctx.save()
    ctx.globalAlpha = litU
    oval(518, 316, 17, 17, '#eaf7f4', teal, 2.8)
    paint('M509 316L516 323L529 308', null, teal, 3.4)
    ctx.restore()
  }
}
