export const ink = '#203f3b', teal = '#32877c', gold = '#efae39'
export const red = '#c04b2b', paper = '#fff9e8', skin = '#ffb880'

export function ease(t, start = 0, end = 1) {
  const s = Math.min(1, Math.max(0, (t - start) / (end - start)))
  return s * s * (3 - 2 * s)
}

export function brushes(ctx) {
  ctx.lineCap = ctx.lineJoin = 'round'
  function fill(color, shape) {
    ctx.fillStyle = color
    ctx.fill(typeof shape === 'string' ? new Path2D(shape) : shape)
  }
  function line(color, width, shape) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke(typeof shape === 'string' ? new Path2D(shape) : shape)
  }
  function oval(color, x, y, rx, ry = rx, angle = 0) {
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }
  function box(color, x, y, w, h, r = 0) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fillStyle = color
    ctx.fill()
  }
  function at(x, y, angle, draw) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    draw()
    ctx.restore()
  }
  function gradient(x, y, u, v, ...colors) {
    const g = ctx.createLinearGradient(x, y, u, v)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function sparkle(x, y, size, color = paper) {
    at(x, y, 0, () => {
      ctx.scale(size, size)
      fill(color, 'M0 -1.32Q.12 -.12 1 0Q.12 .12 0 1.32Q-.12 .12 -1 0Q-.12 -.12 0 -1.32')
    })
  }
  return { fill, line, oval, box, at, gradient, sparkle }
}
