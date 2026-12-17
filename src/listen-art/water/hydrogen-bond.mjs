import { brushes, ease, mix } from './_shared.mjs'

export const alt = '冰块浮在水面。放大看，水分子之间的氢键在液态时不断换邻居，结冰时围出了空隙。'
export const beats = [[0, 0], [1, .13], [2, .28], [3, .38], [4, .58], [5, .74], [6, .86]]

const rad = Math.PI / 180
const { sin, cos } = Math

// The visible waterline crosses the front face just below the top of the ice.
function floatingIce(ctx, p) {
  const { paint, grad, oval, gleam } = brushes(ctx)
  const bob = sin(8 * Math.PI * p)
  paint('M0 0H640V400H0Z', grad(0, 0, 636, 150, '#fed784', '#fff2c4', '#f7c789'))
  paint('M0 0H93L380 197H229Z M147 0H206L468 177H410Z', '#fffae087')
  // A slice of lemon behind the rim catches the light.
  ctx.save()
  ctx.translate(525, 128)
  ctx.rotate(.14)
  oval(0, 0, 101, 101, '#ffb634', '#ad651f', 3)
  oval(0, 0, 93, 93, '#fff9d4')
  for (let i = 0; i < 9; i++) {
    paint('M8 -1 Q10 -4 70 -26 Q84 -31 84 -17 Q88 1 84 17 Q83 29 72 26 L8 4Z',
      grad(0, 0, 84, 0, '#ffc64f', '#ff9e28', '#ffd258'))
    paint('M36 -8L70 -18 M48 3L78 7', null, '#ffed9a', 4)
    ctx.rotate(2 * Math.PI / 9)
  }
  ctx.restore()

  const ink = '#235451'
  paint('M35 81 C36 10 604 10 605 81 L583 410H57Z',
    grad(35, 38, 602, 39, '#fffef6df', '#fffcea4a', '#fffef55e', '#eafffa8f'), ink, 5)
  oval(320, 81, 285, 53, '#f0fff233', ink, 3)
  oval(320, 81, 278, 47, null, '#fffef3', 6)
  paint('M49 147H591L574 407H66Z', grad(0, 148, 0, 400, '#48c8c4', '#218c9d', '#15617c'))
  paint('M49 147H591L574 407H66Z', grad(50, 0, 589, 0, '#113f5a88', '#b5ffeb31', '#cafff231', '#173f5b77'))
  oval(320, 147, 271, 46, grad(0, 101, 0, 194, '#6dd3c5', '#c6fff0'), '#368e89')
  for (const w of [202 + 9 * bob, 230 + 6 * bob]) oval(317, 150, w, w * .133, null, '#effffbc7', 3)

  ctx.save()
  ctx.translate(317, 151 + 4 * bob)
  ctx.rotate(-.038 + .016 * bob)
  const cube = new Path2D('M-150 -33Q-153 -48 -131 -50L-4 -83Q6 -86 21 -81L142 -42Q156 -38 153 -18L137 142Q136 158 120 163L-13 206Q-22 209 -38 201L-131 161Q-149 155 -148 137Z')
  ctx.save()
  ctx.clip(cube)
  paint(cube, grad(0, -34, 0, 212, '#f8ffff', '#aff0f6', '#58bcd6'))
  paint('M-18 8L157 -39V165L-25 217Z', grad(78, 0, 137, 188, '#8addf3', '#328fb9'))
  paint('M-158 -47L-18 8L159 -41V-90H-155Z', grad(0, -85, 0, 5, '#cbf5ff', '#fffffc'))
  paint('M-147 -45L-17 8L158 -41M-18 8L-24 206', null, '#f8ffff', 8)
  paint('M-140 -26L-116 -16L-126 124L-39 185L-138 148Z M-12 17L43 2L-14 113Z M-15 191L92 120L134 40L128 145Z', '#e0ffff74')
  paint('M-147 74L-72 -9L-34 7L-147 135Z M-110 157L-35 48L-34 79L-94 168Z M11 128L102 -19L141 -27L70 72Z', '#ffffff48')
  paint('M-112 -42L-3 -72L46 -56L-23 -58Z M-58 -13L-14 -21L46 -12L-14 -1Z', '#90ddeb77')
  for (const [x, y, r] of [[-59, 110, 10], [-78, 136, 5], [-54, 90, 3], [62, 48, 6], [76, 38, 3]]) {
    oval(x, y, r, r, '#93e5f7', '#e4ffff', 2)
  }
  ctx.restore()
  paint(cube, null, '#448490', 4)
  paint('M-143 -46L-16 5L145 -37', null, '#fff', 6)
  gleam(-88, -60, 14 + 3 * bob)
  ctx.restore()
  paint('M101 155Q157 140 206 163Q325 209 455 158Q496 143 529 149', null, '#21899088', 7)
  paint('M101 152Q157 137 206 160Q325 206 455 155Q496 140 529 146', null, '#f1fff7', 5)
  paint('M35 81C35 151 605 151 605 81', null, '#ffffffae', 5)
  paint('M49 98L69 390H94L64 108Z M82 116L97 278L101 120Z M591 102L567 119L557 386L568 387Z', '#ffffef94')
  for (const [x, y, r] of [[125, 291, 8], [146, 277, 4], [488, 357, 6], [517, 326, 10], [510, 302, 4]]) {
    oval(x, y, r, r, '#50b9c285', '#b2f6ef', 2)
  }
  gleam(566, 320, 8)
}

// A single ring is a projection of the open network, not a unit cell.
const liquid = [[-56, -53], [56, -53], [152, 10], [61, 71], [-47, 61], [-151, 12]]
function molecules(ctx, p) {
  const { paint, grad, oval } = brushes(ctx)
  const wide = ease(p, .365, .46)
  const turn = ease(p, .46, .54) * (1 - ease(p, .585, .665))
  const frozen = ease(p, .595, .74)
  const closeUp = 1 - ease(p, .36, .412)
  const gap = 14 * (1 - ease(p, .14, .27))
  paint('M0 0H640V400H0Z', grad(0, 0, 128, 411, '#bbefde', '#56c6c6', '#248d9f', '#165972'))
  paint('M94 0H238L92 400H0Z M289 0H346L131 400H98Z M550 0H640L478 400H306Z',
    grad(0, 0, 0, 400, '#effffb6b', '#eefffd00'))
  for (const [x, y, r] of [[48, 50, 32], [593, 317, 18], [522, 388, 46], [90, 375, 20], [524, 33, 12]]) {
    oval(x, y, r, r, '#f3ffff26')
  }
  ctx.save()
  ctx.translate(320, mix(332, 200, wide))
  const scale = mix(2.5, 1, wide)
  ctx.scale(scale, scale)
  const atoms = liquid.map(([u, v], i) => {
    const a = (i * 60 - 120) * rad
    const wobble = wide * (1 - frozen)
    const x = mix(u + 5 * sin(52 * p + i * 4) * wobble, 138 * cos(a), frozen) + (i ? gap : -gap)
    const y = mix(v + 4 * cos(71 * p + i) * wobble, 138 * sin(a), frozen)
    const rotation = i === 0 ? turn * 85 : i === 4 ? -43 * wobble : 0
    const direction = rad * (60 * i + rotation + wobble * 8 * cos(43 * p + 3 * i))
    return { x, y, h: [direction, direction - 104.5 * rad].map(t => [x + 45 * cos(t), y + 45 * sin(t)]) }
  })
  function connect(i, j, opacity) {
    if (!opacity) return
    const [x, y] = atoms[i].h[0]
    const b = atoms[j]
    ctx.save()
    ctx.globalAlpha *= opacity
    const distance = Math.hypot(b.x - x, b.y - y)
    const dots = distance > 83 ? 4 : 3
    for (let k = 0; k < dots; k++) {
      const t = (19 + (distance - 50) * k / (dots - 1)) / distance
      oval(mix(x, b.x, t), mix(y, b.y, t), 3.8, 3.8, '#144762')
    }
    ctx.restore()
  }
  connect(0, 1, ease(p, .205, .273) * (1 - ease(p, .451, .477)) + ease(p, .65, .69))
  connect(0, 4, ease(p, .515, .541) * (1 - ease(p, .58, .607)))
  for (let i = 1; i < 6; i++) {
    const enter = .615 + (i % 3) * .025
    connect(i, (i + 1) % 6, ease(p, enter, enter + .055))
  }
  function sphere(x, y, oxygen) {
    const r = oxygen ? 25 : 14
    const g = ctx.createRadialGradient(x - .4 * r, y - .48 * r, 1, x, y, r)
    g.addColorStop(0, oxygen ? '#ffaf72' : '#ffffff')
    g.addColorStop(.59, oxygen ? '#f36542' : '#fff9e9')
    g.addColorStop(1, oxygen ? '#b72e29' : '#adcfda')
    oval(x, y, r, r, g, oxygen ? '#88332b' : '#214b5d', 1.8)
    oval(x - r * .43, y - r * .61, r * .2, r * .09, '#ffffffcc')
    if (closeUp) {
      ctx.save()
      ctx.globalAlpha *= closeUp
      ctx.font = oxygen ? 'bold 23px sans-serif' : 'bold 15px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillStyle = oxygen ? '#fff' : '#234856'
      ctx.fillText(oxygen ? 'O' : 'H', x, y + (oxygen ? 8 : 5))
      ctx.restore()
    }
  }
  atoms.forEach(({ x, y, h }, i) => {
    ctx.save()
    if (i > 1) {
      const size = ease(p, .397, .46)
      ctx.translate(x, y)
      ctx.scale(size, size)
      ctx.translate(-x, -y)
    }
    for (const [u, v] of h) {
      const path = 'M' + x + ' ' + y + 'L' + u + ' ' + v
      paint(path, null, '#244b5a', 12)
      paint(path, null, '#b6d4d5', 8)
    }
    sphere(x, y, true)
    for (const [u, v] of h) sphere(u, v, false)
    ctx.restore()
  })
  ctx.restore()
}

export function draw(ctx, p) {
  const detail = ease(p, .084, .134) * (1 - ease(p, .846, .909))
  if (detail < 1) floatingIce(ctx, p)
  if (detail > 0) {
    ctx.save()
    const lens = new Path2D()
    lens.arc(320, 200, 390 * detail, 0, Math.PI * 2)
    ctx.clip(lens)
    molecules(ctx, p)
    ctx.lineWidth = 10
    ctx.strokeStyle = '#fffef4'
    ctx.stroke(lens)
    ctx.restore()
  }
}
