export const tau = Math.PI * 2

export function ease(p, start, end) {
  const t = Math.min(1, Math.max(0, (p - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

export function kit(ctx) {
  ctx.lineCap = ctx.lineJoin = 'round'
  function draw(shape, color, stroke, width = 3) {
    if (color) {
      ctx.fillStyle = color
      ctx.fill(shape)
    }
    if (stroke) {
      ctx.lineWidth = width
      ctx.strokeStyle = stroke
      ctx.stroke(shape)
    }
  }
  function box(x, y, w, h, r, ...style) {
    const shape = new Path2D()
    shape.roundRect(x, y, w, h, r)
    draw(shape, ...style)
  }
  function oval(x, y, w, h, ...style) {
    const shape = new Path2D()
    shape.ellipse(x, y, w, h, 0, 0, tau)
    draw(shape, ...style)
  }
  function path(d, ...style) {
    draw(new Path2D(d), ...style)
  }
  function line(d, color, w) {
    path(d, null, color, w)
  }
  function grad(x, y, u, v, ...colors) {
    const g = ctx.createLinearGradient(x, y, u, v)
    colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
    return g
  }
  return { box, oval, path, line, grad }
}
