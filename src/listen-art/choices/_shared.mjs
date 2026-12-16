export const ink = '#203f3b', cream = '#fff9e8', teal = '#32877c'
export const gold = '#efae39', red = '#c04b2b', skin = '#ffbc87'
export const mix = (a, b, t) => a + (b - a) * t
export function ease(p, a, b) {
  const t = Math.max(0, Math.min(1, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function brushes(ctx) {
  ctx.lineCap = ctx.lineJoin = 'round'
  function at(x, y, angle, draw, scale = 1) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(scale, scale)
    draw()
    ctx.restore()
  }
  function fill(color, path) {
    ctx.fillStyle = color
    ctx.fill(new Path2D(path))
  }
  function line(color, width, path) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke(new Path2D(path))
  }
  function oval(color, x, y, w, h = w, tilt = 0) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(x, y, w, h, tilt, 0, Math.PI * 2)
    ctx.fill()
  }
  function box(color, x, y, w, h, r = 0) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }
  function grad(x, y, u, v, ...colors) {
    const g = ctx.createLinearGradient(x, y, u, v)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  return { at, fill, line, oval, box, grad }
}
