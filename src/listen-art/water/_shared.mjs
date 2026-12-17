export const mix = (a, b, t) => a + (b - a) * t
export function ease(p, start, end) {
  const t = Math.min(1, Math.max(0, (p - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

export function brushes(ctx) {
  ctx.lineJoin = ctx.lineCap = 'round'
  function paint(shape, fill, stroke, width = 3) {
    const path = typeof shape === 'string' ? new Path2D(shape) : shape
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill(path)
    }
    if (stroke) {
      ctx.lineWidth = width
      ctx.strokeStyle = stroke
      ctx.stroke(path)
    }
  }
  function oval(x, y, rx, ry, ...style) {
    const path = new Path2D()
    path.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    paint(path, ...style)
  }
  function grad(x, y, u, v, ...colors) {
    const g = ctx.createLinearGradient(x, y, u, v)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function gleam(x, y, r) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(r, r)
    paint('M0 -1.55 Q.08 -.1 1 0 Q.08 .1 0 1.55 Q-.08 .1 -1 0 Q-.08 -.1 0 -1.55', '#fffef4')
    ctx.restore()
  }
  return { paint, oval, grad, gleam }
}
