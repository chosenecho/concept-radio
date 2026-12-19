import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';

// Serve only the three experiment resources and the read-only index. Enforce
// the rate here so detaching the inspector cannot reset network throttling.
export async function labSite(raw, index, evidence, sha) {
  const files = new Map([
    ['/', ['text/html; charset=utf-8', raw('site/index.html')]],
    ['/progressive.mjs', ['text/javascript; charset=utf-8', raw('site/progressive.mjs')]],
    ['/m1b-chapters/index.json', ['application/json', raw('site/m1b-chapters/index.json')]],
    [index.url, ['audio/mpeg', raw('site' + index.url)]],
  ]);
  const experiment = evidence.experiment = { requests: [], mbps: 5, delayMs: 80,
    scriptSha: sha(files.get('/progressive.mjs')[1]) };
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://127.0.0.1').pathname;
    const record = { path, at: Date.now(), sent: 0 };
    experiment.requests.push(record);
    if (req.method !== 'GET' || !files.has(path)) {
      res.writeHead(404).end();
      return;
    }
    const [type, data] = files.get(path);
    const headers = { 'Content-Type': type, 'Content-Length': data.length,
      'Cache-Control': 'no-store', Connection: 'close' };
    if (path !== index.url) {
      res.writeHead(200, headers).end(data);
      record.sent = data.length;
      return;
    }
    try {
      await wait(experiment.delayMs);
      res.writeHead(200, headers);
      for (let i = 0; i < data.length; i += 32768) {
        const part = data.subarray(i, i + 32768);
        const earliest = record.at + experiment.delayMs + (i + part.length) / (experiment.mbps * 125);
        await wait(Math.max(1, Math.ceil(earliest - Date.now())));
        if (res.destroyed) break;
        if (!res.write(part)) await once(res, 'drain', { signal: AbortSignal.timeout(5000) });
        record.sent += part.length;
      }
      if (!res.destroyed) res.end();
      record.end = Date.now();
    } catch (error) {
      record.error = String(error);
      res.destroy();
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    port: server.address().port,
    stop() {
      if (!server.listening) return;
      server.close();
      server.closeAllConnections();
      experiment.closedAt = Date.now();
    },
  };
}

export async function labTrial({ runInPage, snapshot, evidence, checkOffline, network, save,
  measure, waitMs, duration, index, inspectEvents, smoke }) {
  const exp = evidence.experiment;
  evidence.before = await runInPage(snapshot);
  exp.before = await runInPage(() => window.sample);
  evidence.connected = network();
  assert(evidence.connected.siteTunnel && exp.before.trusted);
  assert(evidence.before.time < 3 && !evidence.before.paused && !exp.before.complete);
  assert(exp.before.blocks > 0 && exp.before.verified < index.bytes);
  save();
  evidence.asleepMs = await measure(waitMs, true);
  evidence.wake = await runInPage(snapshot);
  await wait(3000);
  evidence.settled = await runInPage(snapshot);
  exp.settled = await runInPage(() => window.sample);
  evidence.offlineEnd = checkOffline();
  save();
  const transfers = exp.requests.filter(r => r.path === index.url);
  assert.equal(transfers.length, 1);
  const response = transfers[0];
  assert(response.sent === index.bytes && !response.error &&
    response.end - response.at >= index.bytes / (exp.mbps * 125) && response.end <= exp.closedAt);
  const s = exp.settled;
  assert(s.complete && !s.failure && !s.playError && s.verified === index.bytes && s.downloadMs > 25000);
  const play = s.events.find(e => e.type === 'playing');
  assert(play && play.ms < 5000 && play.blocks < s.blocks);
  assert(Math.abs(evidence.settled.duration - duration) < .25);
  assert(!evidence.settled.paused && !evidence.settled.ended && evidence.settled.time > evidence.wake.time + 2);
  evidence.firstInterval = inspectEvents(evidence.settled);
  assert(evidence.asleepMs >= waitMs - 250);
  console.log('Lab first interval', evidence.firstInterval, 'playingMs', play.ms, 'pushed', s.pushed);
  if (!smoke) {
    assert(s.pushed > 9043968 && evidence.power.at(-1).at - exp.closedAt >= 1200000);
    const tail = Math.ceil((duration - evidence.settled.time + 4) * 1000);
    evidence.tailMs = await measure(tail);
    await wait(2400);
    evidence.end = await runInPage(snapshot);
    exp.end = await runInPage(() => window.sample);
    save();
    const e = evidence.end;
    inspectEvents(e);
    assert(e.ended && e.paused && Math.abs(e.time - duration) < .25);
    assert.equal(exp.end.pushed, index.bytes);
    assert.equal(e.events.filter(t => t.type === 'playing').length, 1);
    assert.equal(e.events.filter(t => t.type === 'ended' && t.hidden).length, 1);
    assert(!e.events.some(t => t.at > e.events.find(r => r.type === 'playing').at &&
      (['waiting', 'stalled'].includes(t.type) || (t.type === 'pause' && t.time < duration - .25))));
    assert(exp.end.tail[0][0] > 1000 && Math.abs(exp.end.finalDuration - duration) < .25);
  }
  return true;
}
