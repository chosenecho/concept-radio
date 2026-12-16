import { brushes, ease, mix } from './_shared.mjs'

export const alt = '刚脱离水龙头的水滴收回小尾巴。镜头放大，水滴内部的分子四周都有邻居，表面朝外的一侧却空着。水滴落下时收成一颗圆珠。'
export const beats = [[0, 0], [1, .153], [2, .25], [3, .33], [4, .435], [5, .545], [6, .666], [7, .78], [8, .875]]

const { PI, sin, cos, sqrt } = Math

function kitchen(ctx, travel) {
  const { paint, grad, oval, gleam } = brushes(ctx)
  paint('M0 0H640V400H0Z', grad(0, 0, 0, 430, '#ffdfa3', '#fff1c8', '#e9d3a5'))
  ctx.save()
  ctx.translate(0, -travel)
  for (let y = -65; y < 410 + travel; y += 164) {
    for (let x = -90; x < 640; x += 164) {
      const tile = new Path2D()
      tile.roundRect(x, y, 158, 158, 10)
      paint(tile, grad(x, y, x + 135, y + 185, '#99c7ac', '#cfdfb0'))
      paint('M' + (x + 6) + ' ' + (y + 85) + 'v-67q0 -12 12 -12h78', null, '#fffbd18a', 5)
    }
  }
  paint('M0 0H177L640 310V520Z M275 0H341L640 202V258Z', '#fff4bf85')
  paint('M0 230L640 688V954L0 498Z', '#fff5c757')
  // A curved brass spout with a shadowed opening.
  const ink = '#394c42'
  paint('M-12 -55H247Q370 -55 370 50H270Q270 27 247 27H-12Z',
    grad(0, -38, 0, 32, '#b86d30', '#f8c460', '#fff1a7', '#f0b254', '#aa5d2a'), ink, 5)
  paint('M225 -34Q293 -34 293 47H371Q375 -27 312 -47Z',
    grad(274, 0, 371, 0, '#cb7c33', '#fff4aa', '#f1af44', '#a45926'))
  paint('M223 7Q285 6 284 43M303 -28Q330 -6 326 34', null, '#fff6bb', 7)
  paint('M369 44Q370 14 355 -6', null, ink, 5)
  oval(320, 69, 65, 16, '#c4873e', ink, 4)
  paint('M256 66V30Q256 18 270 18H371Q384 18 384 30V66Q322 82 256 66Z',
    grad(256, 0, 384, 0, '#ae6225', '#ffc561', '#fff5b8', '#f8c867', '#e69532', '#a75527'), ink, 4)
  paint('M258 38Q320 47 382 38', null, '#975b25', 4)
  paint('M258 33Q320 42 382 33', null, '#fff8c2', 3)
  oval(320, 72, 53, 10, '#414a42')
  paint('M279 73Q319 91 361 73Q349 95 319 94Q290 94 279 73', '#83d9da', '#276378', 3)
  paint('M301 84L313 88', null, '#ffffff', 4)
  gleam(359, 32, 9)
  ctx.restore()
}

// Map horizontal discs of a unit sphere to the same volume of water.
// Stretching the tip narrows each slice by 1/sqrt(dz/du). Subtracting
// the mean displacement keeps the centre of mass on the falling path.
function profile(r, tail, stretch) {
  const path = new Path2D()
  const n = 9
  const mean = 6 / ((n + 2) * (n + 3))
  for (let i = 0; i <= 160; i++) {
    const a = i * PI / 80
    const u = cos(a)
    const h = (1 + u) / 2
    const dz = stretch + tail * n / 2 * h ** (n - 1)
    const x = r * sin(a) / sqrt(dz)
    const y = -r * (u * stretch + tail * (h ** n - mean))
    if (i === 0) path.moveTo(x, y)
    else path.lineTo(x, y)
  }
  path.closePath()
  return path
}

function neighbours(ctx, p) {
  const { paint, grad, oval } = brushes(ctx)
  const interior = ease(p, .273, .34) * (1 - ease(p, .429, .462))
  const surface = ease(p, .436, .479) * (1 - ease(p, .537, .561))
  const lift = ease(p, .55, .612)
  const spread = ease(p, .55, .6)
  // The two focal molecules share neighbours. There is no layer above the rim.
  const points = [
    [0, -333 - 169 * lift], [66 * spread, -504 + 6 * spread], [-94 + 27 * spread, -493 - 4 * spread],
    [94 + 39 * spread, -495 + 10 * spread], [-48 - 22 * spread, -420], [49 + 18 * spread, -418],
    [-101, -341], [102, -338], [-54 + 27 * lift, -248 - 67 * lift], [57 + 4 * lift, -247 - 13 * lift],
    [-146, -407], [148, -406], [-186, -463], [184 + 15 * spread, -467 + 9 * spread], [-203, -316],
    [202, -326], [-156, -244], [151, -250], [-261, -426], [262, -430],
    [-250, -373], [248, -378], [3, -168], [-104, -163], [101, -173],
  ].map(([x, y], i) => [x + 4 * sin(i + p * 48), y + 4 * cos(i * 2 + p * 45)])
  function contacts(i, ids, amount) {
    if (!amount) return
    const [x, y] = points[i]
    ctx.save()
    ctx.globalAlpha *= amount
    for (const j of ids) {
      const [u, v] = points[j]
      paint('M' + x + ' ' + y + 'L' + u + ' ' + v, null, '#fff7c4', 7)
    }
    ctx.restore()
  }
  contacts(0, [4, 5, 6, 7, 8, 9], interior)
  contacts(1, [2, 3, 4, 5], surface)
  points.forEach(([x, y], i) => {
    const active = i === 0 ? interior + ease(p, .547, .568) : i === 1 ? surface : 0
    const adjacent = i >= 4 && i <= 9 ? interior : 0
    const highlight = Math.max(active, adjacent, i >= 2 && i <= 5 ? surface : 0)
    ctx.save()
    ctx.globalAlpha *= .56 + .44 * highlight
    const r = 24 + 6 * active
    oval(x, y, r, r, grad(x, y - r, x, y + r, '#fcfff6', '#98f4f0', '#43afca'), '#165875', 3)
    if (active) {
      ctx.save()
      ctx.globalAlpha *= active
      oval(x, y, r, r, grad(x, y - r, x, y + r, '#fff9bf', '#ffbf40', '#ed6d21'), '#824431', 4)
      ctx.restore()
    }
    oval(x - 8, y - 10, 7, 5, '#ffffff')
    ctx.restore()
  })
}

export function draw(ctx, p) {
  const { paint, grad, oval, gleam } = brushes(ctx)
  const zoom = ease(p, .199, .293) * (1 - ease(p, .62, .69))
  const detail = ease(p, .256, .299) * (1 - ease(p, .619, .646))
  const tail = .9 * (1 - ease(p, .018, .132))
  const ring = Math.max(0, p - .12)
  const relax = Math.max(0, p - .699)
  const stretch = 1 - .11 * sin(63 * ring) * Math.exp(-21 * ring)
    + .32 * ease(p, .645, .687) * cos(36 * relax) * Math.exp(-15 * relax)
  const follow = ease(p, .15, .292)
  const travel = 196 * follow + 480 * (p ** 3)
  const fall = Math.min(1, p / .175)
  const r = mix(74 + follow * 33, 540, zoom)
  const y = mix(243 + 51 * fall * fall - 112 * follow + 91 * p ** 6, 595, zoom)
  kitchen(ctx, travel)
  ctx.save()
  ctx.translate(320, y)
  const drop = profile(r, tail, stretch)
  ctx.save()
  ctx.clip(drop)
  paint(drop, grad(0, -r * 1.15, 0, r, '#defbff', '#6edfe6', '#2aa6ca', '#126fa7', '#86f6e4'))
  const glow = ctx.createRadialGradient(0, 0, .24 * r, 0, 0, r)
  glow.addColorStop(0, '#e1fff600')
  glow.addColorStop(.82, '#d2fff522')
  glow.addColorStop(1, '#d8fff99b')
  paint(drop, glow)
  if (detail > 0) {
    ctx.save()
    ctx.globalAlpha *= detail
    ctx.scale(r / (540 * sqrt(stretch)), r * stretch / 540)
    neighbours(ctx, p)
    ctx.restore()
  }
  ctx.scale(r / (100 * sqrt(stretch)), r * stretch / 100)
  ctx.globalAlpha *= 1 - zoom
  paint('M-79 27Q-30 95 85 20Q55 90 -5 86Q-67 83 -79 27Z', '#8af1e6a6')
  paint('M-46 73Q22 94 70 44Q39 90 -11 85Z', '#e5fff1')
  paint('M-76 -23Q-67 -56 -42 -67Q-29 -72 -33 -57Q-53 -45 -62 -20Q-77 -7 -76 -23Z', '#ffffff')
  oval(-74, -2, 6, 7, '#f4fffe')
  paint('M67 -55Q90 -29 87 0', null, '#d7fff4', 6)
  if (tail > 0) {
    paint('M-13 ' + (-81 - 67 * tail) + 'Q-17 -89 -33 -75', null, '#ffffffe6', 5)
  }
  ctx.restore()
  paint(drop, null, '#205f72', 4.5)
  if (p > .814) {
    gleam(74, 52, 12 * ease(p, .814, .88) * (1 - ease(p, .9, 1)))
  }
  ctx.restore()
}
