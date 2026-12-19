// node tools/illustrations/sheet.mjs choices
import { mkdir, readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { launch } from '../series/browser.mjs'

const group = process.argv[2]
if (!/^[a-z0-9-]+$/.test(group ?? '')) throw Error('Expected a scene directory')
const dir = join('src/listen-art', group)
const out = join('.vitest', 'art-' + group)
await mkdir(out, { recursive: true })
const names = (await readdir(dir)).filter(s => s.endsWith('.mjs') && !s.startsWith('_'))
if (!names.length) throw Error('No illustrations in ' + dir)
const browser = await launch()
try {
  const page = await browser.newPage({ viewport: { width: 1300, height: 420 } })
  await page.route('**/*', async route => {
    const path = new URL(route.request().url()).pathname
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#fff">' })
    if (/^\/prototypes\/listen-art\/(gym|ice|swing)\.mjs$/.test(path)) {
      return route.fulfill({ contentType: 'text/javascript', body: await readFile(path.slice(1)) })
    }
    if (!/^\/[\w-]+\.mjs$/.test(path)) return route.abort()
    return route.fulfill({ contentType: 'text/javascript', body: await readFile(join(dir, path.slice(1))) })
  })
  await page.goto('http://localhost/')
  for (const name of names) {
    await page.evaluate(async file => {
      const { draw } = await import('/' + file)
      document.body.replaceChildren()
      const seen = new Set()
      for (const p of [0, .12, .24, .36, .48, .6, .72, .84, .94, 1]) {
        const el = document.createElement('canvas')
        el.width = 640
        el.height = 400
        el.style.cssText = 'width:256px;height:160px;margin:2px;vertical-align:top'
        document.body.append(el)
        const ctx = el.getContext('2d')
        ctx.fillStyle = '#f9f3e6'
        ctx.fillRect(0, 0, 640, 400)
        ctx.save()
        draw(ctx, p)
        ctx.restore()
        seen.add(el.toDataURL())
      }
      if (seen.size < 3) throw Error(file + ' has fewer than 3 distinct frames')
    }, name)
    const path = join(out, name.replace(/\.mjs$/, '.png'))
    await page.screenshot({ path, clip: { x: 0, y: 0, width: 1300, height: 328 } })
    console.log(path)
  }
} finally {
  await browser.close()
}
