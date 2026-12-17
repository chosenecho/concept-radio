import { cream, gold, ease, clamp, tools } from './_shared.mjs'

export const alt = '抽出几页纸，回形针两圈弹回原位。夹过厚纸后，两圈间留了一条缝，再夹薄纸就滑脱了。'
export const beats = [[0, 0], [1, .12], [2, .245], [3, .36], [4, .45], [5, .6], [6, .8]]

export function draw(ctx, p) {
  const { oval, fill, stroke, line, at, box } = tools(ctx)
  const step = (a, b) => ease((p - a) / (b - a))
  const sun = ctx.createLinearGradient(0, 0, 80, 400)
  sun.addColorStop(0, '#a4d4bb')
  sun.addColorStop(1, '#65aa96')
  box(sun, 0, 0, 640, 400)
  fill('#fff1ac42', new Path2D('M-80 400L315 0H580L185 400Z M226 400L621 0H670L275 400Z'))

  // The pencil stays on the desk when the paper slides in and out.
  at(172, 71, .34, () => {
    fill('#2050462b', new Path2D('M-230 -7H-38L6 9L-38 26H-230Z'))
    fill('#ffd394', new Path2D('M-230 -17H-44L0 0L-44 17H-230Z'))
    fill('#dfa469', new Path2D('M-45 17L0 0L-54 7Z'))
    fill('#294842', new Path2D('M-16 -6L0 0L-16 6Q-21 0 -16 -6Z'))
    box('#e4862f', -230, -17, 188, 34, 5)
    box('#ffcf4b', -230, -17, 188, 10, 5)
    box(gold, -230, -7, 185, 14, 6)
  })

  // A lower viewing angle exposes the space between the loops.
  const low = .56 * step(.006, .058) + .44 * step(.36, .426)
  const depth = .68 - .46 * low
  const thick = p >= .59 && p < .8
  const thin = p >= .8
  const sheets = thin ? 1 : thick ? 12 : 4
  const height = sheets * 9
  const slide = step(.015, .125) - step(.14, .211)
    + step(.247, .354) - step(.527, .588)
    + step(.59, .67) - step(.686, .768)
    + step(.831, .917)
  const slip = clamp((p - .921) / .071)
  // Slow at the lip of each loop so the opening can be seen even in preview.
  const aroundTip = slide - .515
  const left = 706 - slide * 533 + 356 * aroundTip * Math.exp(-54 * aroundTip ** 2)
    + 205 * ease(slip)
  const offset = -235 * slip * slip
  const rest = 74 * step(.65, .69)
  const contact = ease((463 - left) / 53)
  const opening = Math.max(rest, height * contact)
  const base = 215 + 33 * low
  const point = (x, z, h = 0) => [x + z * .21, base + z * depth - .165 * (x - 300) - h]

  function page() {
    if (left > 687) return
    function face(color, ...points) {
      ctx.beginPath()
      for (const pt of points) ctx.lineTo(...pt)
      ctx.closePath()
      fill(color)
    }
    const corner = (x, z, h) => point(left + x, z, h)
    const near = 83, far = -248
    face('#21433824', corner(0, far, -12), corner(680, far, -12), corner(680, near, -21), corner(0, near, -21))
    for (let i = 0; i < sheets; i++) {
      const a = i * 9, b = a + 9
      const x = i === sheets - 1 ? 0 : 2 + (i * 5) % 6
      face('#ddaf6f', corner(x, far, a), corner(x, near, a), corner(x, near, b), corner(x, far, b))
      face('#f9d993', corner(x, near, a), corner(680, near, a), corner(680, near, b), corner(x, near, b))
      line('#b8884a', 2, corner(x, far, a), corner(x, near, a), corner(680, near, a))
    }
    face(cream, corner(0, far, height), corner(680, far, height), corner(680, near, height), corner(0, near, height))
    for (let z = -195; z < near; z += 60) {
      line('#bfdada', 2.6, corner(11, z, height), corner(680, z, height))
    }
    line('#f2b29a', 3, corner(55, far, height), corner(55, near, height))
  }

  // Trace one wire. The outside loop remains below the stack and the
  // shorter inside loop goes over it. The bend stays outside the paper edge.
  function path(outer) {
    const wire = new Path2D()
    if (outer) {
      wire.moveTo(...point(137, -112))
      wire.lineTo(...point(381, -112))
      wire.bezierCurveTo(...point(532, -112), ...point(532, 112), ...point(381, 112))
      wire.lineTo(...point(141, 112))
    } else {
      wire.moveTo(...point(141, 112))
      wire.bezierCurveTo(...point(24, 112), ...point(24, -59, opening), ...point(141, -59, opening))
      wire.lineTo(...point(363, -59, opening))
      wire.bezierCurveTo(...point(443, -59, opening), ...point(443, 59, opening), ...point(363, 59, opening))
      wire.lineTo(...point(139, 59, opening))
    }
    return wire
  }
  function enamel(outer) {
    const wire = path(outer)
    at(offset, -.165 * offset, 0, () => {
      at(4, 11, 0, () => stroke('#1543362d', 23, wire))
      stroke('#7e3026', 24, wire)
      at(0, -2, 0, () => stroke('#d4492c', 18, wire))
      at(0, -5, 0, () => stroke('#ff8a56', 6, wire))
      const z = outer ? 112 : 59
      const h = outer ? 0 : opening
      line('#ffd8a2', 4, point(279, z, h + 6), point(335, z, h + 6))
      line('#ffd8a2', 4, point(348, z, h + 6), point(357, z, h + 6))
      const [x, y] = outer ? point(137, -112) : point(139, 59, opening)
      oval('#92332a', x - 3, y, 7, 9)
      oval('#ffc484', x - 4, y - 3, 3, 4)
    })
  }
  enamel(true)
  page()
  enamel(false)

  const snap = step(.178, .187) - step(.195, .216)
  if (snap > 0) {
    const [x, y] = point(339, 112)
    for (const j of [-1, 0, 1]) {
      line(cream, 6, [x + 21 * j, y + 23], [x + (21 + 12 * snap) * j, y + 23 + 17 * snap])
    }
  }

  // Two brief inward squeezes, then an empty gap after the thick stack.
  if (p > .43 && p < .54) {
    const q = ((p - .43) / .055) % 1
    const [x, y] = point(338, 85)
    ctx.save()
    ctx.globalAlpha *= Math.sin(q * Math.PI) ** .5
    for (const side of [-1, 1]) {
      at(x, y - height / 2 + side * (108 - 43 * ease(q)), -.16, () => {
        const edge = [[-15, side * 4], [0, -side * 11], [15, side * 4]]
        line(cream, 15, ...edge)
        line('#ae3a26', 8, ...edge)
      })
    }
    ctx.restore()
  }
}
