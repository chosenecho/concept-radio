import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Compare the displayed heading with the independent inventory of legacy recordings.
if (!process.env.M1B_INVENTORY) throw Error('Set M1B_INVENTORY to the legacy listening-inventory.csv for this pilot');
const inventory = readFileSync(process.env.M1B_INVENTORY, 'utf8');
const titles = new Map(Array.from(inventory.matchAll(/^"([^"]+)","[^"]*","((?:[^"]|"")*)",/gm),
  m => [m[1], m[2].replaceAll('""', '"')]));

export async function chapters({ page, url, report, save, quick, manifest }) {
  const response = await page.request.get(url + 'm1b-chapters/index.json');
  assert(response.ok());
  const index = await response.json();
  assert.deepEqual(index.chapters.map(c => [c.termId, c.sha256]), manifest.tracks.map(t => [t.id, t.sha256]));
  await page.waitForFunction(() => window.m0Audio?.currentTime > 0.1, null, { timeout: 15000 });
  const src = await page.evaluate(() => window.m0Audio.currentSrc);
  report.combined = { src, sha256: index.sha256, bytes: index.bytes, url: index.url };
  if (report.mode.startsWith('blob')) assert(src.startsWith('blob:' + url), src);
  else assert.equal(src, new URL(index.url, url).href);
  assert(report.responses.some(r => r.url === new URL(index.url, url).href && [200, 206].includes(r.status)));
  report.chapters = [];
  for (const [i, c] of index.chapters.entries()) {
    const title = titles.get(c.termId);
    assert(title, c.termId);
    const sample = await page.waitForFunction(({ c, i, title, src, quick }) => {
      const a = window.m0Audio;
      const time = a.currentTime;
      const offset = time - c.start;
      const slider = document.querySelector('#track-scrubber');
      const heading = document.querySelector('.listen-heading h1')?.innerText;
      const s = JSON.parse(localStorage.getItem('concept-radio-session-v3'));
      if (a.currentSrc !== src || a.error || time >= c.end || offset > 6) throw Error('Missed chapter ' + c.termId +
        JSON.stringify({ time, heading, slider: slider?.value, duration: slider?.max, session: s }));
      if (a.paused || a.seeking || a.playbackRate !== 1 || offset < 0.35 || !slider || heading !== title ||
          s.currentTermId !== c.termId || s.cursorIndex !== i || !Number.isFinite(s.currentTimeSec)) return false;
      if ((!quick && s.currentTimeSec <= 0) || Math.abs(slider.valueAsNumber - offset) > 0.6 ||
          Math.abs(Number(slider.max) - (c.end - c.start)) > 0.2 ||
          Math.abs(s.currentTimeSec - offset) > 2.5) return false;
      return { time, offset, heading, slider: slider.valueAsNumber, duration: Number(slider.max),
        id: s.currentTermId, cursor: s.cursorIndex, saved: s.currentTimeSec, at: Date.now() };
    }, { c, i, title, src, quick }, { polling: 150, timeout: quick || !i ? 10000 : (manifest.tracks[i - 1].seconds + 20) * 1000 });
    const row = await sample.jsonValue();
    report.chapters.push(row);
    console.log(i + 1, row.id, row.heading, row.time);
    await save();
    if (quick) await page.evaluate(end => { window.m0Audio.currentTime = end - 0.65; }, c.end);
  }
  await page.waitForFunction(() => window.m0Report().events.some(e => e.type === 'ended'), null,
    { timeout: quick ? 6000 : (manifest.tracks.at(-1).seconds + 20) * 1000 });
  await save();
  const events = report.trace.events;
  const ended = events.filter(e => e.type === 'ended');
  assert.equal(ended.length, 1);
  assert(Math.abs(ended[0].time - index.chapters.at(-1).end) < 0.25);
  assert.equal(events.filter(e => e.type === 'play').length, 1);
  assert(events.filter(e => ['playing', 'ended', 'loadedmetadata'].includes(e.type)).every(e => e.src === src));
  if (!quick) assert.equal(events.filter(e => e.type === 'playing').length, 1);
}
