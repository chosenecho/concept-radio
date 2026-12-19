// Disposable Android emulator only. Attach to our test WebView for the tap and
// observations, then detach CDP. The main trial also removes the HTTP tunnel.
// The Chrome comparison opens a fresh loopback origin on the same disposable AVD.
// Never clear browser data or close a tab that wasn't created for this test.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, randomInt } from 'node:crypto';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const [run, probe, requestedPort, option, extra] = process.argv.slice(2);
assert([undefined, '--smoke', '--http-single', '--http-merged', '--http-blob', '--lab', '--lab-smoke',
  '--chrome', '--chrome-smoke', '--chrome-single', '--chrome-merged', '--chrome-blob',
  '--guard-single', '--guard-merged', '--guard-blob'].includes(option));
const chrome = !!option?.startsWith('--chrome');
const guard = option?.match(/^--guard-(single|merged|blob)$/)?.[1] ?? null;
const control = option?.match(/^--(?:chrome|http)-(single|merged|blob)$/)?.[1] ?? null;
const transport = guard ?? control;
const lab = option === '--lab' || option === '--lab-smoke';
const smoke = option?.endsWith('smoke') ?? false;
if (chrome) assert.equal(probe, '-');
if (lab) {
  assert(/^\.vitest\/m3-lead\/lab-[\w-]+$/.test(run));
  assert.equal(requestedPort, '0');
} else assert(/^\d+$/.test(requestedPort) && Number(requestedPort) >= 1024 && Number(requestedPort) < 65536);
assert(!extra || (extra === '--twin' && !chrome && (control || smoke || guard)));
const serial = chrome || extra === '--twin' ? 'emulator-5578' : 'emulator-5586';
const pkg = chrome ? 'com.android.chrome' : 'org.conceptradio.webprobe';
const devicePort = chrome ? randomInt(43000, 46000) : 42736;
const origin = 'http://127.0.0.1:' + devicePort;
const remote = 'tcp:' + devicePort;
const entry = origin + '/?transport=blob';
const url = transport === 'single' ? origin + '/' : transport === 'merged' ? origin + '/?transport=merged' : entry;
const waitMs = lab ? (smoke ? 110000 : 1250000) : control ? 90000 : (smoke || guard) ? 45000 : 1210000;
const sha = data => createHash('sha256').update(data).digest('hex');
const raw = path => readFileSync(join(run, path));
const catalog = JSON.parse(raw('input/catalog.json'));
const index = JSON.parse(raw('site/m1b-chapters/index.json'));
const html = sha(raw('site/index.html'));
const duration = index.chapters.at(-1).end;
assert.equal(catalog.scope, 'internal');
assert(duration > 1230);
assert.equal(index.sha256, sha(raw('site' + index.url)));
assert.deepEqual(index.chapters.map(c => c.sha256), catalog.episodes.map(e => e.sha256));
const apkSha = chrome ? undefined : sha(readFileSync(probe));
const adb = (...args) => execFileSync(process.env.LOCALAPPDATA + '/Android/Sdk/platform-tools/adb.exe',
  ['-s', serial, ...args], { windowsHide: true, timeout: 25000, encoding: 'utf8' }).trim();
const shell = (...args) => adb('shell', ...args);
const evidence = { serial, started: Date.now(), version: catalog.version, probe: apkSha, indexSha: html,
  mergedSha: index.sha256, waitMs, smoke, control, guard, power: [], passed: false };
const adapter = lab ? await import('../../../tools/series/lab/device.mjs') : null;
const local = lab ? await adapter.labSite(raw, index, evidence, sha) : null;
const port = local?.port ?? requestedPort;
const host = 'http://127.0.0.1:' + port;
mkdirSync('.vitest/m3-qa', { recursive: true });
const out = mkdtempSync('.vitest/m3-qa/web-');
const file = join(out, 'report.json');
const save = () => writeFileSync(file, JSON.stringify(evidence, null, 2));
console.log(file);
let socket, tunnel, forward, id = 0, installed = false, sleeping = false;
let ownPage;
const network = () => ({
  airplane: shell('settings get global airplane_mode_on'),
  wifi: shell('settings get global wifi_on'),
  default: shell('dumpsys connectivity').match(/Active default network:\s*(\S+)/)?.[1],
  siteTunnel: adb('reverse', '--list').split('\n').some(line => line.split(/\s+/).includes(remote)),
});
function checkOffline() {
  const net = network();
  assert.deepEqual(net, { airplane: '1', wifi: '0', default: 'none', siteTunnel: false });
  return net;
}
function connectSite() {
  assert(!network().siteTunnel);
  adb('reverse', '--no-rebind', remote, 'tcp:' + port);
  tunnel = true;
}
function disconnectSite() {
  if (!tunnel) return;
  adb('reverse', '--remove', remote);
  tunnel = false;
}
function awake() {
  shell('input keyevent KEYCODE_WAKEUP');
  shell('wm dismiss-keyguard');
  sleeping = false;
}
function state() {
  return shell('dumpsys power').match(/mWakefulness=(\w+)/)?.[1];
}
function power() {
  const row = { at: Date.now(), state: state() };
  evidence.power.push(row);
  console.log(row.state, Math.round((row.at - evidence.started) / 1000));
  save();
  assert.equal(row.state, 'Asleep');
}
async function poll(read, label, timeout = 45000) {
  const end = Date.now() + timeout;
  do {
    const value = await read();
    if (value) return value;
    await wait(250);
  } while (Date.now() < end);
  throw new Error('Timeout: ' + label);
}
async function attach(expected = url) {
  const target = await poll(async () => {
    const pages = await fetch('http://127.0.0.1:' + forward + '/json/list', { signal: AbortSignal.timeout(2500) })
      .then(r => r.json()).catch(() => []);
    return pages.find(p => p.url.split('#')[0] === expected);
  }, 'probe page');
  if (chrome) {
    assert(/^[\da-fA-F]+$/.test(target.id));
    if (ownPage) assert.equal(target.id, ownPage);
    else {
      ownPage = target.id;
      evidence.androidChrome.pages.push(ownPage);
    }
  }
  const path = new URL(target.webSocketDebuggerUrl).pathname;
  assert(path.startsWith('/devtools/page/'));
  socket = new WebSocket('ws://127.0.0.1:' + forward + path);
  await once(socket, 'open', { signal: AbortSignal.timeout(15000) });
}
async function detach() {
  if (socket?.readyState !== WebSocket.OPEN) return;
  const closed = once(socket, 'close', { signal: AbortSignal.timeout(5000) });
  socket.close();
  await closed;
  socket = null;
}
async function command(method, params) {
  const signal = AbortSignal.timeout(20000);
  const num = ++id;
  socket.send(JSON.stringify({ method, id: num, params }));
  while (true) {
    const [evt] = await once(socket, 'message', { signal });
    const { id: reply, result, error } = JSON.parse(evt.data);
    if (reply !== num) continue;
    assert(!error && !result.exceptionDetails, JSON.stringify(error || result?.exceptionDetails));
    return result;
  }
}
async function evaluate(expression) {
  const { result } = await command('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  return result.value;
}
const runInPage = fn => evaluate('(' + fn.toString() + ')()');
function observe() {
  const events = [];
  const record = type => {
    const a = window.media;
    events.push({ type, at: Date.now(), hidden: document.hidden, src: a?.currentSrc || a?.src,
      time: a?.currentTime, duration: a?.duration, rate: a?.playbackRate, error: a?.error?.code, paused: a?.paused });
  };
  const play = HTMLMediaElement.prototype.play;
  const seen = new WeakSet();
  HTMLMediaElement.prototype.play = function (...args) {
    window.media = this;
    if (!seen.has(this)) {
      seen.add(this);
      for (const type of 'play playing waiting stalled error ended seeking seeked ratechange pause'.split(' ')) {
        this.addEventListener(type, () => record(type));
      }
      let last = 0;
      this.addEventListener('timeupdate', () => {
        if (Date.now() - last > 5000) {
          last = Date.now();
          record('progress');
        }
      });
    }
    return play.apply(this, args);
  };
  addEventListener('click', event => {
    events.push({ type: 'tap', at: Date.now(), trusted: event.isTrusted,
      button: event.target.closest('button')?.getAttribute('aria-label') });
  }, true);
  document.addEventListener('visibilitychange', () => record('visibility'));
  window.observed = events;
}
function snapshot() {
  const a = window.media;
  return {
    at: Date.now(), time: a?.currentTime, duration: a?.duration, paused: a?.paused,
    rate: a?.playbackRate, ended: a?.ended, error: a?.error?.code, src: a?.currentSrc,
    visibility: document.visibilityState, status: document.querySelector('.listen-group-audio')?.textContent,
    title: document.querySelector('h1')?.textContent, finished: document.querySelector('.listen-finished')?.textContent,
    session: JSON.parse(localStorage.getItem('concept-radio-session-v3')),
    history: JSON.parse(localStorage.getItem('concept-radio-history-v2') || '[]'),
    events: window.observed,
  };
}
async function ready() {
  return poll(() => runInPage(() => {
    const b = document.querySelector('button[aria-label="开始播放"]');
    if (!b || b.disabled || !window.observed) return null;
    const { x, y, width, height } = b.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  }), 'play button');
}
function checkActive(s) {
  assert(!s.paused && !s.error && !s.ended && s.rate === 1 && s.src.startsWith('blob:' + origin + '/'));
  assert(Math.abs(s.duration - duration) < .2);
  assert.match(s.status, /整组音频已预载/);
  const i = s.session.cursorIndex;
  const c = index.chapters[i];
  assert.equal(s.session.episodeId, c.key);
  assert.equal(s.session.contentVersion, c.revision);
  assert.equal(s.title, catalog.episodes[i].title);
  return s.time - c.start - s.session.currentTimeSec;
}
function inspectEvents(s) {
  const taps = s.events.filter(e => e.type === 'tap');
  assert(taps.length === 1 && taps[0].trusted && taps[0].button === '开始播放');
  assert.equal(s.events.filter(e => e.type === 'play').length, 1);
  assert(s.events.every(e => !e.error && !['error', 'seeking', 'seeked', 'ratechange'].includes(e.type)));
  assert(s.events.every(e => !e.src || (e.src === s.src && e.rate === 1)));
  const hide = s.events.find(e => e.type === 'visibility' && e.hidden);
  const show = s.events.find(e => e.type === 'visibility' && !e.hidden && e.at > hide?.at);
  assert(hide && show, 'Missing hidden interval');
  const wall = (show.at - hide.at) / 1000;
  const advance = show.time - hide.time;
  assert(Math.abs(wall - advance) < 2 && advance > (smoke ? 40 : 1200), 'Stopped or altered timeline');
  assert(!s.events.some(e => ['pause', 'waiting', 'stalled'].includes(e.type) && e.at >= hide.at && e.at <= show.at));
  return { wall, advance, delta: advance - wall, startAt: hide.time, stopAt: show.time };
}

async function open() {
  if (chrome) {
    assert(!ownPage);
    shell('am start -W -a android.intent.action.VIEW -d', url, '--ez create_new_tab true -p', pkg);
  } else shell('am start -W -n', pkg + '/.WebProbe');
  const pid = await poll(() => shell('pidof', pkg), 'harness pid');
  assert(/^\d+$/.test(pid));
  forward = adb('forward', 'tcp:0', chrome ? 'localabstract:chrome_devtools_remote' :
    'localabstract:webview_devtools_remote_' + pid);
  assert(/^\d+$/.test(forward));
  await attach(chrome ? url : entry);
  await command('Page.enable');
  // CDP may advertise the destination while JavaScript still runs in the
  // initial opaque document. Wait for the app's actual origin before reload.
  const expected = chrome ? url : entry;
  await poll(() => evaluate('location.href.split("#")[0] === ' + JSON.stringify(expected) +
    ' && document.readyState !== "loading"'), 'committed test page');
  await command('Page.addScriptToEvaluateOnNewDocument', { source: '(' + observe.toString() + ')()' });
  // Same app and origin. On a new, empty profile choose the test URL before
  // a full reload. Do not change the listening session or any audio element.
  if (!chrome && url !== entry) await evaluate('history.replaceState(null, "", ' + JSON.stringify(url) + ')');
  await command('Page.reload', { ignoreCache: true });
  return pid;
}
async function close() {
  await detach();
  try {
    if (chrome && ownPage && forward) {
      const base = 'http://127.0.0.1:' + forward + '/json/';
      const list = () => fetch(base + 'list', { signal: AbortSignal.timeout(4000) }).then(r => r.json());
      const page = (await list()).find(p => p.id === ownPage);
      if (page) {
        assert.equal(new URL(page.url).origin, origin);
        const res = await fetch(base + 'close/' + ownPage, { signal: AbortSignal.timeout(4000) });
        assert(res.ok);
        await poll(async () => !(await list()).some(p => p.id === ownPage), 'test tab closed', 6000);
      }
      ownPage = null;
    }
  } finally {
    if (forward) adb('forward', '--remove', 'tcp:' + forward);
    forward = null;
  }
}
async function measure(ms, downloading = false) {
  await detach();
  const keepSite = !!control || (!!guard && guard !== 'blob');
  assert.equal(tunnel, keepSite || downloading);
  shell('input keyevent KEYCODE_SLEEP');
  sleeping = true;
  await poll(() => state() === 'Asleep', 'sleep');
  const start = Date.now();
  const from = evidence.power.length;
  power();
  do {
    await wait(Math.min(30000, Math.max(0, ms - (Date.now() - start))));
    power();
    if (downloading && tunnel && Date.now() - start >= 29000) {
      local.stop();
      disconnectSite();
      evidence.disconnected = checkOffline();
      save();
    }
    if (evidence.power.length - from === 3 || Date.now() - start >= ms) {
      if (keepSite) assert(network().siteTunnel);
      else checkOffline();
    }
  } while (Date.now() - start < ms);
  const elapsed = evidence.power.at(-1).at - evidence.power[from].at;
  awake();
  await attach();
  return elapsed;
}

async function compareOnline() {
  // Leave the exact same local HTTP path available to all three controls.
  // Measure progress at the instant visibility returns, before a stalled
  // WebView can buffer and continue in the foreground.
  await wait(8500);
  evidence.before = await runInPage(snapshot);
  const before = evidence.before;
  assert(before.time < 16 && !before.paused && before.rate === 1 && before.session.cursorIndex === 0);
  if (control === 'blob') {
    assert(before.src.startsWith('blob:' + origin + '/') && /已预载/.test(before.status));
  } else {
    assert.equal(before.src, origin + (control === 'single' ? index.chapters[0].url : index.url));
  }
  evidence.connected = network();
  assert(evidence.connected.siteTunnel);
  evidence.asleepMs = await measure(waitMs);
  evidence.wake = await runInPage(snapshot);
  await wait(3200);
  evidence.settled = await runInPage(snapshot);
  save();
  const events = evidence.settled.events;
  const taps = events.filter(e => e.type === 'tap');
  assert(taps.length === 1 && taps[0].trusted && taps[0].button === '开始播放');
  const [hide, show] = events.filter(e => e.type === 'visibility' && e.src);
  assert(hide?.hidden && show && !show.hidden && evidence.asleepMs > waitMs - 250);
  const position = event => {
    if (control !== 'single') return event.time;
    const chapter = index.chapters.find(c => origin + c.url === event.src);
    assert(chapter, 'Unrecognized audio in sample');
    return chapter.start + event.time;
  };
  const wall = (show.at - hide.at) / 1000;
  const advance = position(show) - position(hide);
  const hidden = events.filter(e => e.at >= hide.at && e.at <= show.at);
  const continuous = Math.abs(advance - wall) < 2 && !hidden.some(e =>
    ['error', 'seeking', 'ratechange'].includes(e.type) || e.rate !== 1);
  evidence.firstInterval = { wall, advance, delta: advance - wall, startAt: position(hide),
    stopAt: position(show), playingOnWake: !show.paused, hiddenEvents: hidden.map(e => e.type) };
  evidence.measured = true;
  console.log(control, continuous ? 'CONTINUOUS' : 'INTERRUPTED', wall, advance, position(show));
  return continuous;
}
try {
  execFileSync('python', ['-B', '-c',
    'import sys; sys.path.insert(0,"tests/native"); import run; run.check_host(sys.argv[1])', serial],
    { windowsHide: true, timeout: 25000 });
  assert.equal(adb('emu', 'avd', 'name').split('\n')[0].trim(), 'Medium_Phone_API_37.0');
  assert.equal(shell('getprop sys.boot_completed'), '1');
  evidence.api = shell('getprop ro.build.version.sdk');
  assert.equal(evidence.api, '37');
  evidence.offlineBefore = checkOffline();
  if (!chrome) assert(!shell('pm list packages', pkg).split('\n').includes('package:' + pkg), 'Probe already installed');
  assert.equal(sha(Buffer.from(await (await fetch(host)).arrayBuffer())), html);
  assert.equal(sha(Buffer.from(await (await fetch(host + '/m1b-chapters/index.json')).arrayBuffer())),
    sha(raw('site/m1b-chapters/index.json')));
  if (chrome) {
    const version = shell('dumpsys package', pkg).match(/versionName=([0-9.]+)/)?.[1];
    assert(version);
    const uid = shell('pm list packages -U', pkg).match(/package:com\.android\.chrome uid:(\d+)/)?.[1];
    assert(uid);
    evidence.androidChrome = { version, uid: Number(uid), pkg, origin, pages: [] };
  } else {
    assert.match(adb('install', '-t', resolve(probe)), /Success/);
    installed = true;
    const installedPath = shell('pm path', pkg).replace(/^package:/, '');
    assert(/^\/data\/app\/[-a-zA-Z0-9=~._/]+\/base\.apk$/.test(installedPath));
    evidence.installed = shell('sha256sum', installedPath).split(' ')[0];
    assert.equal(evidence.installed, apkSha);
  }
  awake();
  connectSite();
  evidence.pid = await open();
  const touch = await ready();
  evidence.browser = await runInPage(() => ({ agent: navigator.userAgent, secure: isSecureContext,
    url: location.href, mediaSession: 'mediaSession' in navigator, width: innerWidth, height: innerHeight }));
  assert(evidence.browser.secure && evidence.browser.url.split('#')[0] === url);
  if (lab) {
    evidence.experiment.supported = await runInPage(() => Boolean(window.sample?.ready &&
      window.MediaSource?.isTypeSupported('audio/mpeg') && window.crypto?.subtle));
    assert(evidence.experiment.supported, 'WebView cannot verify and stream MPEG audio');
  }
  evidence.initial = await runInPage(snapshot);
  assert(!evidence.initial.src && !evidence.initial.session?.completed && !evidence.initial.history.length);
  save();
  await command('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
  await wait(70);
  await command('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await poll(() => runInPage(() => window.media && !window.media.paused && window.media.currentTime > .5), 'playback');
  evidence.passed = guard ? await protectedTrial() : lab ? await adapter.labTrial({ runInPage, snapshot, evidence, checkOffline, network, save,
    measure, waitMs, duration, index, inspectEvents, smoke }) : control ? await compareOnline() : await fullTrial();
} catch (error) {
  evidence.failure = error.stack;
  if (lab && socket?.readyState === WebSocket.OPEN) evidence.experiment.failure =
    await runInPage(() => window.sample).catch(() => null);
  if (socket?.readyState === WebSocket.OPEN) evidence.failureState = await runInPage(snapshot).catch(() => null);
  throw error;
} finally {
  local?.stop();
  evidence.finishedAt = Date.now();
  save();
  if (sleeping) awake();
  try {
    await close();
  } finally {
    disconnectSite();
    if (installed) assert.match(adb('uninstall', pkg), /Success/);
    evidence.cleaned = checkOffline();
    save();
  }
}
console.log(evidence.passed ? 'PASS' : 'INTERRUPTED', file);

async function breakConnection() {
  evidence.identity = await runInPage(async () => {
    const data = await (await fetch(window.media.currentSrc)).arrayBuffer();
    const sha256 = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)),
      x => x.toString(16).padStart(2, '0')).join('');
    return { sha256, bytes: data.byteLength, src: window.media.currentSrc };
  });
  assert.equal(evidence.identity.sha256, index.sha256);
  assert.equal(evidence.identity.bytes, index.bytes);
  disconnectSite();
  evidence.disconnected = checkOffline();
  // Reversing a TCP listener may leave an already-established HTTP connection.
  // Require a fresh, uncached fetch to actually fail, in addition to no default route.
  await wait(6000);
  evidence.canReachServer = await runInPage(async () => {
    try {
      await fetch('/?offline_check=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(3500) });
      return true;
    } catch { return false; }
  });
  assert.equal(evidence.canReachServer, false);
}

async function protectedTrial() {
  assert.match(evidence.browser.agent, /;\s*wv[;)]/i);
  assert.match(evidence.initial.status, /锁屏或切换应用会暂停/);
  if (guard === 'blob') await breakConnection();
  else await wait(6000);
  evidence.before = await runInPage(snapshot);
  const first = evidence.before;
  assert(first.time < 16 && first.time > 3 && !first.paused && first.session.cursorIndex === 0);
  if (guard === 'blob') checkActive(first);
  else assert.equal(first.src, origin + (guard === 'single' ? index.chapters[0].url : index.url));
  assert.match(first.status, /锁屏或切换应用会暂停/);
  evidence.asleepMs = await measure(waitMs);
  evidence.wake = await runInPage(snapshot);
  await wait(2800);
  evidence.settled = await runInPage(snapshot);
  save();
  const s = evidence.settled;
  const [hide, show] = s.events.filter(e => e.type === 'visibility' && e.src);
  assert(hide?.hidden && !show.hidden && show.at - hide.at >= 44500 && evidence.asleepMs >= 44500);
  assert(s.paused && !s.ended && !s.error && s.src === first.src && s.time >= first.time);
  assert(Math.abs(s.time - hide.time) < 1 && Math.abs(s.session.currentTimeSec - s.time) < 1);
  assert.equal(s.session.cursorIndex, 0);
  assert.match(s.status, /离开页面时已暂停/);
  assert(!s.session.completed && s.history.every(row => !row.naturalEnds && !row.naturalCompletions));
  assert.equal(s.events.filter(e => e.type === 'playing').length, 1);
  assert.equal(s.events.filter(e => e.type === 'tap').length, 1);
  assert(!s.events.some(e => ['ended','error','ratechange'].includes(e.type)));
  const touch = await ready();
  await command('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
  await wait(70);
  await command('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await poll(() => runInPage(() => window.media && !window.media.paused), 'manual resume');
  await wait(3500);
  evidence.resumed = await runInPage(snapshot);
  save();
  const resumed = evidence.resumed;
  const clicks = resumed.events.filter(e => e.type === 'tap');
  assert(clicks.length === 2 && clicks.every(e => e.trusted && e.button === '开始播放'));
  assert.equal(resumed.events.filter(e => e.type === 'playing').length, 2);
  assert(resumed.session.cursorIndex === 0 && !resumed.paused && !resumed.ended && !resumed.error);
  assert(resumed.src === first.src && resumed.time > s.time + 2 && resumed.time < s.time + 6);
  console.log('Paused on hide, tap to resume', guard, hide.time, s.time, resumed.time);
  return true;
}

async function fullTrial() {
  await breakConnection();
  await wait(2500);
  evidence.before = await runInPage(snapshot);
  save();
  assert.equal(evidence.canReachServer, false);
  assert(evidence.before.time < 18 && evidence.before.session.cursorIndex === 0);
  checkActive(evidence.before);
  evidence.asleepMs = await measure(waitMs);
  evidence.wake = await runInPage(snapshot);
  await wait(3200);
  evidence.settled = await runInPage(snapshot);
  save();
  evidence.firstInterval = inspectEvents(evidence.settled);
  const lag = evidence.settledLagSec = checkActive(evidence.settled);
  assert(Math.abs(lag) < 3 && evidence.settled.time > evidence.wake.time + 2);
  assert(evidence.asleepMs >= waitMs - 250);
  console.log('Screen-off progress', evidence.firstInterval, 'cursor', evidence.settled.session.cursorIndex, 'lag', lag);
  if (!smoke) {
    const tail = Math.ceil((duration - evidence.settled.time + 4) * 1000);
    evidence.tailMs = await measure(tail);
    await wait(2500);
    evidence.end = await runInPage(snapshot);
    evidence.offlineEnd = checkOffline();
    save();
    const end = evidence.end;
    inspectEvents(end);
    assert(end.ended && end.paused && end.session.completed);
    assert.equal(end.finished, '本组已结束');
    assert.equal(end.session.cursorIndex, index.chapters.length - 1);
    assert.equal(end.events.filter(e => e.type === 'ended').length, 1);
    assert.equal(end.history.length, index.chapters.length);
    for (const c of index.chapters) {
      const h = end.history.find(item => item.episodeId === c.key && item.revision === c.revision);
      assert(h && h.naturalCompletions === 1 && h.naturalEnds === 1 && !h.manualSkips, c.key);
    }
    await close();
    if (!chrome) shell('am force-stop', pkg);
    connectSite();
    evidence.newPid = await open();
    if (chrome) assert.equal(new Set(evidence.androidChrome.pages).size, 2);
    else assert.notEqual(evidence.pid, evidence.newPid);
    await poll(() => runInPage(() => window.observed && !!document.querySelector('.listen-finished')), 'completed view');
    await wait(2200);
    evidence.reopen = await runInPage(snapshot);
    assert(evidence.reopen.session.completed && evidence.reopen.finished === '本组已结束');
    assert(!evidence.reopen.src && !evidence.reopen.events.some(e => e.type === 'play'));
  }
  return true;
}
