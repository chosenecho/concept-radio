import { ink, gold, cream, tau, ease, clamp, tools } from './_shared.mjs'

export const alt = '自行车脚踏转一圈，后轮的橙色反光片先绕两圈，换大后链轮后只绕一圈。'
export const beats = [[0, 0], [1, .125], [2, .25], [3, .4], [4, .55], [5, .67], [6, .82], [7, .92]]

const front = 66
const pitch = tau * front / 24
const links = 58
const D = 265
const red = '#d14c2b'
const green = '#358e7e'
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)]

// Trace clockwise from the point where the upper chain meets the crank.
// The lower jockey wheel takes up the slack left by the smaller sprocket.
function belt(rear, swing) {
  const wheels = [[D, 0, front], [...polar(108, tau / 4 + swing), front / 4], [0, 0, rear]]
  const tangents = wheels.map(([x, y, r], i) => {
    const [u, v, s] = wheels[(i + 1) % 3]
    const distance = Math.hypot(u - x, v - y)
    const angle = Math.atan2(v - y, u - x) + Math.asin((r - s) / distance) - tau / 4
    return { angle, length: Math.sqrt(distance ** 2 - (r - s) ** 2) }
  })
  let total = 0
  const pieces = wheels.map(([x, y, r], i) => {
    const start = tangents[(i + 2) % 3].angle
    const { angle, length } = tangents[i]
    const arc = r * ((angle - start + tau) % tau)
    const offset = total
    total += arc + length
    return { x, y, r, offset, start, arc, angle }
  })
  return { total, pieces }
}

function chain(rear) {
  let low = 0, high = tau / 6
  for (let i = 0; i < 16; i++) {
    const mid = (low + high) / 2
    if (belt(rear, mid).total < pitch * links) low = mid
    else high = mid
  }
  return belt(rear, high).pieces
}

// Ease in and out, keeping a long stretch of even cadence.
function turn(t) {
  const k = clamp(t)
  return (k < .14 ? k * k / .28 : k > .86 ? .86 - (1 - k) ** 2 / .28 : k - .07) / .86
}

export function draw(ctx, p) {
  const { oval, box, stroke, fill, line, at } = tools(ctx)
  const first = 2 * turn(p / .25) + turn((p - .25) / .15) + turn((p - .4) / .15)
  const shifting = turn((p - .55) / .12)
  const last = turn((p - .67) / .15) + turn((p - .82) / .18)
  const pedal = tau * (first + shifting + last)
  const change = ease((shifting - .2) / .6)
  const rear = front / (2 - change)
  // Integrate 2 - smoothstep through the shift to keep the reflector continuous.
  const k = clamp((shifting - .2) / .6)
  const loss = .6 * (k ** 3 - .5 * k ** 4) + Math.max(0, shifting - .8)
  const wheel = tau * (first * 2 + shifting * 2 - loss + last)
  const parts = chain(rear)
  const advance = (pedal - parts[0].start) * front

  const sky = ctx.createLinearGradient(0, 0, 0, 400)
  sky.addColorStop(0, '#ffebbf')
  sky.addColorStop(.7, '#fff8df')
  box(sky, 0, 0, 640, 400)
  oval('#ffda81', 421, 58, 39)
  for (const [x, y] of [[67, 57], [440, 76]]) {
    oval(cream, x, y, 28, 17)
    oval(cream, x + 29, y + 2, 16, 11)
    box(cream, x - 55, y, 117, 10, 5)
  }
  fill('#dde3bd', new Path2D('M0 252 Q138 154 284 217 Q397 252 528 158 Q591 111 640 121 V400 H0Z'))
  fill('#b6d1ad', new Path2D('M0 236 Q120 206 298 269 Q467 316 640 175 V400 H0Z'))
  fill('#80b299', new Path2D('M0 343 Q435 258 640 238 V400 H0Z'))
  // Side-on view in a frame moving with the bicycle.
  at(172, 187, -.084, () => {
    box('#efd49a', -220, 158, 800, 156)
    box('#fff2ce', -220, 158, 800, 9)
    for (let i = 0; i < 7; i++) {
      const x = ((i * 115 - 158 * wheel) % 805 + 805) % 805 - 240
      box('#d6b579', x, 183 + (i % 2) * 23, 46, 5, 2)
    }
    function ring(color, r, w) {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, tau)
      stroke(color, w)
    }
    at(0, 0, wheel, () => {
      for (let i = 0; i < 8; i++) {
        const a = i * tau / 16
        line('#467b766e', 3, polar(-134, a), polar(134, a))
      }
      ring(ink, 146, 24)
      ring('#42665c', 152, 5)
      ring('#f4c27b', 137, 6)
      ring(ink, 130, 7)
      at(0, 0, -.72, () => {
        box(ink, -30, -150, 60, 33, 10)
        box('#ee622c', -26, -147, 52, 26, 8)
        box('#ffdb71', -20, -143, 40, 9, 4)
      })
    })
    function tube(a, b, w) {
      line('#983e28', w + 4, a, b)
      line(red, w, a, b)
      line('#ee7546', w * .23, [a[0], a[1] - w * .25], [b[0], b[1] - w * .25])
    }
    tube([0, 0], [248, -260], 15)
    tube([0, 0], [D, 0], 19)
    tube([D, 0], [183, -260], 25)
    tube([D, 0], [565, -233], 36)
    at(416, -117, -.66, () => {
      for (const x of [-13, 3]) box(cream, x, -18, 8, 36)
    })
    const idler = parts[1]
    line(ink, 18, [0, 0], [idler.x, idler.y])
    line('#5e8075', 7, [0, 0], [idler.x, idler.y])

    for (const [i, { x, y, r, start, offset }] of parts.entries()) {
      const teeth = Math.round(r * tau / pitch)
      const a = start + (advance - offset) / r
      at(x, y, a, () => {
        // Every tooth sits between successive rollers.
        ctx.beginPath()
        for (let j = 0; j < teeth; j++) {
          for (const [s, h] of [[0, -4], [.28, -3], [.41, 5], [.59, 5], [.72, -3]]) {
            ctx.lineTo(...polar(r + h, (j + s) * tau / teeth))
          }
        }
        fill(ink)
        if (i !== 1) {
          oval(green, 0, 0, r - 8)
          for (let j = 0; j < 6; j++) {
            at(0, 0, j * tau / 6 + (i === 2 ? wheel - a : 0), () => {
              oval(ink, r * .6, 0, r * .21, r * .18)
            })
          }
          oval(ink, 0, 0, 15)
        }
        oval(cream, 0, 0, i === 1 ? 6 : 10)
        oval(ink, 0, 0, 4)
      })
    }
    const rollers = []
    for (let j = 0; j < links; j++) {
      const d = (advance + pitch * j) % (pitch * links)
      const { x, y, r, start, offset, angle, arc } = parts.findLast(piece => d >= piece.offset)
      const u = d - offset
      const [dx, dy] = polar(r, u < arc ? start + u / r : angle)
      const [tx, ty] = polar(Math.max(0, u - arc), angle + tau / 4)
      rollers.push([x + dx + tx, y + dy + ty])
    }
    line(ink, 12, ...rollers, rollers[0])
    for (const [x, y] of rollers) oval('#ffe8ab', x, y, 3.4)

    const [px, py] = polar(121, pedal + .12)
    line(ink, 32, [D, 0], [D + px, py])
    line('#57766e', 17, [D, 0], [D + px, py])
    oval(ink, D, 0, 19)
    oval('#ffe5ae', D, 0, 10)
    oval(ink, D, 0, 5)
    at(D + px, py, .084, () => {
      box(ink, -41, -17, 82, 34, 8)
      box(gold, -36, -12, 72, 24, 5)
      box(cream, -29, -8, 58, 6, 3)
      for (let x = -24; x <= 24; x += 12) box('#b05c24', x - 3, 4, 6, 8, 2)
    })
  })
}
