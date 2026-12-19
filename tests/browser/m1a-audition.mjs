// Private listening aid. Keep comparison voices out of the application bundle.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const dir = resolve(import.meta.dirname, '../../.vitest/m1a-voice');
const load = name => readFileSync(resolve(dir, name));
const clips = ['A', 'B', 'C', 'D'].map(id => {
  const bytes = load(id + '.mp3');
  const hash = createHash('sha256').update(bytes).digest('hex');
  const track = { src: 'data:audio/mpeg;base64,' + bytes.toString('base64'), hash };
  if (id === 'C' || id === 'D') return track;
  const record = JSON.parse(load(id + '.json'));
  assert.equal(hash, record.sha256);
  return { ...track, cues: record.cues.map(c => ({ start: c.start, id: c.id, text: c.text })) };
});
assert.deepEqual(clips[0].cues.map(c => [c.id, c.text]), clips[1].cues.map(c => [c.id, c.text]));
assert.equal(new Set(clips.map(c => c.hash)).size, 4);

const html = `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>机会成本 · 内部试听</title>
<style>
:root{color-scheme:light;--red:#a6371c;--line:#dcd4c5;--ink:#233431;--muted:#645f56;background:#fbf7ee;color:var(--ink);font:16px/1.65 system-ui,sans-serif}
@media(prefers-color-scheme:dark){:root{color-scheme:dark;--red:#ffa487;--line:#414d47;--ink:#faf6ee;--muted:#c7c0b6;background:#162220}}
*{box-sizing:border-box}body{max-width:34rem;margin:auto;padding:clamp(20px,6vw,38px)}header{letter-spacing:.08em;border-bottom:1px solid var(--line);padding-bottom:16px;display:flex;justify-content:space-between}
small,p{font-size:14px;color:var(--muted)}h1{font:500 2.5rem/1.45 "Songti SC","SimSun",serif;letter-spacing:.08em;margin:2rem 0}
nav,section{display:flex;gap:12px}button{font:inherit;background:none;color:inherit;border:0;cursor:pointer;min-height:46px}
nav button{padding:0 0 6px;margin-right:1rem;border-bottom:2px solid transparent;color:var(--muted)}
nav [aria-pressed=true]{border-color:var(--red);color:var(--red)}section{margin:2rem 0 1rem}section button{flex:1;border:1px solid var(--line);border-radius:14px;min-height:72px;font:500 1.6rem Georgia,serif}
section [aria-pressed=true]{border-color:var(--red);color:var(--red);box-shadow:inset 0 0 0 1px var(--red)}
audio{display:block;width:100%;margin:1.2rem 0}footer{margin-top:2.5rem;border-top:1px solid var(--line);padding-top:1rem}#status{min-height:1.6em;color:var(--red);font-size:14px}
</style>
<header><strong>概念电台</strong><small>内部试听</small></header>
<main><h1>机会成本</h1>
<nav aria-label="对照方式"><button aria-pressed="true">同稿异声</button><button aria-pressed="false">同声异稿</button></nav>
<section aria-label="选择样带"><button aria-pressed="true">A</button><button aria-pressed="false">B</button></section>
<audio controls preload="metadata"></audio>
<div id="status" role="status"></div>
<p id="help">先听完整的一版。播放中切换声音，会从另一版的同一句开头接上。</p>
</main><footer><small>声音与文本仅供本地比较。请用正常速度试听，记录需要倒回去听的位置。此页不收集任何信息。</small></footer>
<script>
const clips = ${JSON.stringify(clips.map(c => ({ src: c.src, starts: c.cues?.map(x => x.start) })))};
const tabs = [...document.querySelectorAll('nav button')];
const buttons = [...document.querySelectorAll('section button')];
const player = document.querySelector('audio');
const statusLine = document.querySelector('#status');
let index = 0;
function update() {
  const line = clips[index].starts?.findLastIndex(s => s <= player.currentTime);
  statusLine.textContent = '样带 ' + 'ABCD'[index] + (line >= 0 ? '　·　第 ' + (line + 1) + ' 句' : '');
}
function select(i, switchMode) {
  const playing = !player.paused && !switchMode;
  const cue = clips[index].starts?.findLastIndex(t => t <= player.currentTime);
  const target = !switchMode && !player.ended ? clips[i].starts?.[cue] ?? 0 : 0;
  player.pause();
  index = i;
  for (let j=0;j<2;j++) {
    tabs[j].setAttribute('aria-pressed', String(j === Math.floor(i/2)));
    buttons[j].setAttribute('aria-pressed', String(j === i%2));
    buttons[j].textContent = 'ABCD'[i-i%2+j];
  }
  document.querySelector('#help').textContent = i < 2
    ? '先听完整的一版。播放中切换声音，会从另一版的同一句开头接上。'
    : '两段开场使用同一副声音。切换时从头播放，比较哪一段更容易听进去。';
  player.src = clips[i].src;
  player.currentTime = target;
  if (playing) player.play().catch(err => {
    if (err.name !== 'AbortError') statusLine.textContent = '请点播放继续';
  });
  update();
}
tabs.forEach((tab, j) => tab.onclick = () => { if (Math.floor(index/2) !== j) select(j*2,true); });
buttons.forEach((btn,j) => btn.onclick = () => { if (index%2 !== j) select(index-index%2+j,false); });
player.ontimeupdate = update;
select(0,true);
</script></html>`;
const out = resolve(dir, 'listen.html');
writeFileSync(out, html);
console.log(out);
