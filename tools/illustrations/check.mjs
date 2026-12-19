// Verify the exact built site and the same chapter order used for the APK.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { launch } from '../series/browser.mjs'

const [run, port, out, limit] = process.argv.slice(2)
const origin = 'http://127.0.0.1:' + Number(port)
const chapters = JSON.parse(await readFile(join(run, 'chapter-order.json'), 'utf8'))
assert.equal(await (await fetch(origin)).text(), await readFile(join(run, 'site/index.html'), 'utf8'))
const browser = await launch()
const errors = []
const results = []
const digest = data => createHash('sha256').update(data).digest('hex')
await mkdir(out, { recursive: true })
try {
  const page = await browser.newPage({ isMobile: true, hasTouch: true, viewport: {width: 390, height: 844} })
  page.setDefaultTimeout(5000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push([r.status(), r.url()]) })
  const button = name => page.getByRole('button', { name, exact: true })
  const art = page.locator('.listen-art canvas')
  const pixels = async () => digest(await art.evaluate(c => c.toDataURL()))
  const seek = async value => {
    await page.locator('#track-scrubber').fill(String(Math.round(value * 10) / 10))
    await page.waitForTimeout(95)
  }
  await page.goto(origin)
  for (const [index, chapter] of chapters.slice(0, Number(limit) || chapters.length).entries()) {
    const { episodeId, title, duration, cues } = chapter
    if (index) await button('下一篇').tap()
    await page.getByRole('heading', { name: title, level: 1, exact: true }).waitFor()
    await art.waitFor()
    await button('展开全文').waitFor()
    if (await button('暂停').isVisible()) await button('暂停').tap()
    await button('开始播放').waitFor()
    const alt = await art.getAttribute('aria-label')
    assert(alt && !results.some(r => r.alt === alt), episodeId)
    if (!index) {
      await button('开始播放').tap()
      await page.waitForFunction(() => document.querySelector('#track-scrubber')?.valueAsNumber > .45)
      await button('暂停').tap()
      await page.waitForTimeout(180)
      const paused = await pixels()
      await page.waitForTimeout(460)
      assert.equal(await pixels(), paused, 'Paused canvas moved')
      await button('展开全文').tap()
      assert.equal(await art.count(), 0)
      await button('收起全文').tap()
      await art.waitFor()
    }
    const frames = new Set()
    for (const ratio of [.01, .38, .72, .98]) {
      await seek(duration * ratio)
      frames.add(await pixels())
    }
    assert(frames.size >= 2, 'No visual change ' + episodeId)
    const longest = cues.reduce((a, b) => a.text.length >= b.text.length ? a : b)
    await seek((longest.start + longest.end) / 2)
    assert.equal(await page.locator('.listen-caption-current').textContent(), longest.text, episodeId)
    const sizes = []
    for (const [width, height] of [[320,568], [390,844], [430,932]]) {
      await page.setViewportSize({width, height})
      const layout = await page.evaluate(() => {
        const rect = sel => document.querySelector(sel).getBoundingClientRect()
        const a = rect('.listen-art canvas'), line = rect('.listen-caption-current')
        const dock = rect('.listen-dock'), play = rect('.listen-play-btn')
        return { w: a.width, h: a.height, y: a.top, bottom: a.bottom, caption: line.top,
          lineEnd: line.bottom, dock: dock.top, play: play.bottom, overflow: document.documentElement.scrollWidth - innerWidth }
      })
      const info = JSON.stringify({episodeId, width, layout})
      assert(layout.w >= 140 && layout.w <= 360.1 && layout.h <= Math.min(225, height * .32) + .1, info)
      assert(layout.y >= 0 && layout.bottom <= layout.caption + 1 && layout.lineEnd <= layout.dock + 1, info)
      assert(layout.overflow < 1 && layout.play <= height, info)
      sizes.push(layout)
      if (width === 320 || !index) await page.screenshot({path: join(out, episodeId + '-' + width + '.png')})
    }
    results.push({episodeId, alt, sizes, uniqueFrames: frames.size})
    console.log(index + 1, episodeId, frames.size, Math.round(sizes[0].w))
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seek(1)
  const still = await pixels()
  await seek(25)
  assert.equal(await pixels(), still, 'Reduced motion should keep the still image')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await writeFile(join(out, 'results.json'), JSON.stringify({ results, errors }, null, 2))
}
