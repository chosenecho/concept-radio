import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';

const mode = process.argv[2];
assert(['single', 'single-probe', 'single-long', 'blob', 'blob-long', 'six-blob', 'six-single'].includes(mode),
  'Expected single, single-probe, single-long, blob, blob-long, six-blob or six-single');
const long = mode.endsWith('-long');
const probe = mode === 'single-probe';
const six = mode.startsWith('six-');
const blob = mode === 'six-blob' || mode.startsWith('blob');
const serial = 'emulator-5586';
const pkg = 'demo.m0.listen';
const entry = 'http://10.0.2.2:4178';
const origin = six ? 'http://10.0.2.2:4198' : entry;
const adb = (...args) => execFileSync(process.env.LOCALAPPDATA + '/Android/Sdk/platform-tools/adb.exe',
  ['-s', serial, ...args], { encoding: 'utf8', timeout: 30000 }).trim();
const shell = (...args) => adb('shell', ...args);
const report = { mode, serial, started: new Date(), power: [], passed: false };
mkdirSync('.vitest/m1b-avd', { recursive: true });
const file = '.vitest/m1b-avd/' + mode + '-' + Date.now() + '.json';
const save = () => writeFileSync(file, JSON.stringify(report, null, 2));
console.log(file);
let port, socket, id = 0;
async function poll(read, label) {
  const start = Date.now();
  do {
    const value = await read();
    if (value) return value;
    await wait(200);
  } while (Date.now() - start < (['WebView', 'play'].includes(label) ? 180000 : 60000));
  throw new Error('Timeout: ' + label);
}
async function attach(expected = origin) {
  const target = await poll(async () => {
    const pages = await fetch('http://127.0.0.1:' + port + '/json/list')
      .then(r => r.json()).catch(() => []);
    return pages.find(p => p.url.startsWith(expected + '/'));
  }, 'WebView');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await once(socket, 'open', { signal: AbortSignal.timeout(120000) });
}
async function detach() {
  const done = once(socket, 'close', { signal: AbortSignal.timeout(5000) });
  socket.close();
  await done;
}
async function command(method, params) {
  socket.send(JSON.stringify({ method, id: ++id, params }));
  const signal = AbortSignal.timeout(120000);
  while (true) {
    const [event] = await once(socket, 'message', { signal });
    const msg = JSON.parse(event.data);
    if (msg.id !== id) continue;
    const error = msg.error || msg.result.exceptionDetails;
    if (error) throw new Error(JSON.stringify(error));
    return msg.result;
  }
}
async function evaluate(expression) {
  const response = await command('Runtime.evaluate', { expression, returnByValue: true, userGesture: true, awaitPromise: true });
  return response.result.value;
}
function observeSix() {
  const events = [];
  const record = type => {
    const a = window.m0Audio;
    events.push({ type, at: Date.now(), visibility: document.visibilityState, src: a?.currentSrc || a?.src,
      time: a?.currentTime, rate: a?.playbackRate, paused: a?.paused, error: a?.error?.code,
      duration: a?.duration });
  };
  window.Audio = new Proxy(Audio, {
    construct(target, args) {
      const a = window.m0Audio = Reflect.construct(target, args);
      for (const name of 'play playing pause waiting stalled error ended seeking seeked ratechange'.split(' ')) {
        a.addEventListener(name, () => record(name));
      }
      let last = 0;
      a.addEventListener('timeupdate', () => {
        if (Date.now() - last > 3000) {
          last = Date.now();
          record('progress');
        }
      });
      return a;
    },
  });
  document.addEventListener('visibilitychange', () => record('visibilitychange'));
  window.m0Report = () => ({ events, userAgent: navigator.userAgent, url: location.href,
    mediaSession: !!navigator.mediaSession, title: document.querySelector('.listen-heading h1')?.textContent });
}
function power() {
  const state = shell('dumpsys power').match(/mWakefulness=(\w+)/)?.[1];
  report.power.push({ at: Date.now(), state });
  save();
  return state;
}
const sample = () => evaluate(`({
  at: Date.now(), src: m0Audio.currentSrc, time: m0Audio.currentTime,
  duration: m0Audio.duration, rate: m0Audio.playbackRate, paused: m0Audio.paused,
  visibility: document.visibilityState,
  session: JSON.parse(localStorage.getItem('concept-radio-session-v3'))
})`);
try {
  assert.equal(shell('getprop sys.boot_completed'), '1', 'AVD not booted');
  report.api = shell('getprop ro.build.version.sdk');
  const index = await (await fetch(origin.replace('10.0.2.2', '127.0.0.1') + '/m1b-chapters/index.json')).json();
  report.index = index;
  const [first, second] = index.chapters;
  shell('input keyevent KEYCODE_WAKEUP');
  shell('wm dismiss-keyguard');
  // Use a fresh, disposable AVD for single-long. Do not clear an existing installation.
  if (mode === 'single-long') {
    assert.equal(adb('emu', 'avd', 'name').split('\n')[0].trim(), 'Medium_Phone_API_37.0');
  } else assert.equal(shell('pm clear', pkg), 'Success');
  shell('am start -n', pkg + '/.Player');
  const pid = await poll(() => shell('pidof', pkg, '|| true'), 'host PID');
  assert.match(pid, /^\d+$/);
  port = adb('forward', 'tcp:0', 'localabstract:webview_devtools_remote_' + pid);
  report.stage = 'attach';
  save();
  await attach(entry);
  report.stage = 'ready';
  save();
  const ready = () => poll(() => evaluate(`!!document.querySelector('button[aria-label="开始播放"]')`), 'play');
  await ready();
  if (six) {
    assert.equal(index.chapters.length, 6);
    await command('Page.enable', {});
    await command('Page.addScriptToEvaluateOnNewDocument', { source: '(' + observeSix.toString() + ')()' });
    const url = origin + (blob ? '/?transport=blob' : '/');
    const navigation = await command('Page.navigate', { url });
    assert(!navigation.errorText, navigation.errorText);
    await poll(() => evaluate('location.href === ' + JSON.stringify(url) + ' && document.readyState === "complete"')
      .catch(() => false), mode + ' navigation');
    if (!await evaluate('!!window.m0Report')) await evaluate('(' + observeSix.toString() + ')()');
    await ready();
    report.entryScript = await evaluate('document.querySelector("script[type=module]").src');
  }
  if (mode === 'single-long') {
    assert.equal(await evaluate('m0Report().events.some(e => e.type === "play")'), false, 'Stale test data');
    assert.equal(await evaluate('location.search'), '');
  }
  report.stage = 'starting';
  save();
  if (blob && !six) {
    // The test Activity routes cross-document navigation to an external browser.
    // requestedTransport reads location.search on play.
    await evaluate("history.replaceState(null, '', '/?transport=blob')");
    assert.equal(await evaluate('location.search'), '?transport=blob');
  }
  await evaluate(`document.querySelector('button[aria-label="开始播放"]').click()`);
  const playing = min => poll(() => evaluate(`window.m0Audio && !m0Audio.paused && !m0Audio.seeking &&
    m0Audio.readyState >= 3 && m0Audio.currentTime >= ${min}`), 'playing');
  await playing(0.2);
  report.initial = await sample();
  save();
  assert.equal(report.initial.visibility, 'visible');
  assert.equal(report.initial.rate, 1);
  assert(blob ? report.initial.src.startsWith('blob:') : report.initial.src === origin + first.url);
  assert(Math.abs(report.initial.duration - (blob ? index.chapters.at(-1).end : first.end)) < 0.25);
  if (!long && !probe && !six) {
    await evaluate('m0Audio.currentTime=' + (first.end - 5));
    await playing(first.end - 5.1);
  }
  report.before = await sample();
  report.stage = 'sleep';
  assert(report.before.time < first.end);
  await detach();
  shell('input keyevent KEYCODE_SLEEP');
  try {
    await poll(() => power() === 'Asleep', 'Asleep');
    report.sleepStart = Date.now();
    const end = report.sleepStart + (long ? 1210000 : probe ? 110000 : six ? 205000 : 15000);
    do {
      await wait(Math.min(60000, end - Date.now()));
      assert.equal(power(), 'Asleep');
    } while (Date.now() < end);
    report.sleepEnd = Date.now();
  } finally {
    shell('input keyevent KEYCODE_WAKEUP');
    shell('wm dismiss-keyguard');
  }
  report.stage = 'wake';
  save();
  await attach();
  report.after = await sample();
  await wait(3100);
  report.settled = await sample();
  report.trace = await evaluate('m0Report()');
  report.stage = 'analyze';
  await evaluate('m0Audio.pause()');
  if (six && blob) {
    // Read the actual Blob after observation, without involving a second network request.
    const encoded = await evaluate(`fetch(m0Audio.currentSrc).then(r => r.blob()).then(b => new Promise((ok, fail) => {
      const reader = new FileReader(); reader.onload = () => ok(reader.result.split(',')[1]);
      reader.onerror = fail; reader.readAsDataURL(b);
    }))`);
    const bytes = Buffer.from(encoded, 'base64');
    report.actualBlob = { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  }
  const { events } = report.trace;
  report.hidden = events.find(e => e.type === 'visibilitychange' && e.visibility === 'hidden' && e.at >= report.before.at);
  report.visible = events.find(e => e.type === 'visibilitychange' && e.visibility === 'visible' && e.at > report.hidden?.at);
  const { hidden, visible, settled } = report;
  assert(hidden && visible, 'Missing visibility transitions');
  const map = e => {
    const chapter = index.chapters.find(c => blob ? c.start <= e.time && e.time < c.end : origin + c.url === e.src);
    assert(chapter && (!blob || e.src === report.initial.src), 'Unexpected media');
    return { id: chapter.termId, episodeId: chapter.key, offset: e.time - (blob ? chapter.start : 0),
      absolute: e.time + (blob ? 0 : chapter.start) };
  };
  report.onWake = map(visible);
  report.finalChapter = map(settled);
  report.hiddenSeconds = (visible.at - hidden.at) / 1000;
  report.advanced = report.onWake.absolute - map(hidden).absolute;
  report.sessionDelta = settled.session.currentTimeSec - report.finalChapter.offset;
  report.lag = report.hiddenSeconds - report.advanced;
  if (mode === 'single-long' || probe) {
    const { analyze } = await import('./single-long.mjs');
    report.transitions = analyze(report);
    assert.deepEqual(report.transitions.errors, [], 'Single URL transition evidence is incomplete');
  }
  console.log({ wake: report.onWake, hidden: report.hiddenSeconds, advanced: report.advanced, sessionDelta: report.sessionDelta });
  assert(!report.trace.storageError && !events.some(e => e.error));
  assert.equal(settled.session.currentTermId, report.finalChapter.id);
  assert(Number.isFinite(settled.session.currentTimeSec));
  assert(Math.abs(report.sessionDelta) <= 3);
  assert(!settled.paused && settled.rate === 1);
  if (six) {
    const last = index.chapters[5];
    if (blob) {
      assert.deepEqual(report.actualBlob, { bytes: index.bytes, sha256: index.sha256 });
      assert.equal(events.filter(e => e.type === 'play').length, 1);
      assert(!events.some(e => e.type === 'pause' || e.type === 'ended'));
    } else {
      const order = events.filter(e => ['ended', 'play', 'playing'].includes(e.type));
      const expected = index.chapters.flatMap((c, i) =>
        (i === 5 ? ['play', 'playing'] : ['play', 'playing', 'ended']).map(type => [type, origin + c.url]));
      assert.deepEqual(order.map(e => [e.type, e.src]), expected);
      assert(order.slice(2).every(e => e.visibility === 'hidden'));
      assert(order.filter(e => e.type === 'ended').every(e => Math.abs(e.time - e.duration) < .25));
    }
    assert(events.find(e => e.type === 'play').time < .5);
    assert(!events.some(e => ['seeking', 'seeked', 'error'].includes(e.type) || e.rate !== 1));
    assert.equal(events.filter(e => e.type === 'visibilitychange').length, 2);
    assert.equal(map(hidden).episodeId, first.key);
    assert.equal(report.onWake.episodeId, last.key);
    assert.equal(report.finalChapter.episodeId, last.key);
    assert.equal(settled.session.episodeId, last.key);
    assert.equal(settled.session.contentVersion, last.revision);
    assert.equal(settled.session.cursorIndex, 5);
    assert.deepEqual(settled.session.queueTermIds, index.chapters.map(c => c.key));
    assert(Math.min(report.advanced, report.hiddenSeconds) >= 200);
  } else if (long || probe) {
    assert(!events.some(e => e.type === 'seeking'));
    assert.equal(events.filter(e => e.type === 'visibilitychange' && e.at >= report.before.at).length, 2);
    assert(index.chapters.findIndex(c => c.termId === report.onWake.id) >= (probe ? 2 : 5));
    assert(Math.min(report.advanced, report.hiddenSeconds) >= (probe ? 100 : 1200));
  } else {
    assert.equal(report.onWake.id, second.termId);
    assert(report.hiddenSeconds >= 14 && report.onWake.offset > 5);
  }
  assert(Math.abs(report.advanced - report.hiddenSeconds) <= 2, 'Background progress lag');
  report.passed = true;
} catch (error) {
  report.failure = error.stack;
  if (socket?.readyState === WebSocket.OPEN) report.trace ??= await evaluate('m0Report()').catch(() => null);
  throw error;
} finally {
  report.finished = new Date();
  save();
  socket?.close();
  if (port) adb('forward', '--remove', 'tcp:' + port);
}
