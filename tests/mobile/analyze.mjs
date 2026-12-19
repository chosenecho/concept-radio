import { readFileSync } from 'node:fs';

const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const { manifest, events, storageError } = report.trace ?? report;
const path = event => event.src && new URL(event.src).pathname;
const stats = values => {
  if (!values.length) return { count: 0 };
  const sorted = values.toSorted((a, b) => a - b);
  const i = Math.floor(sorted.length / 2);
  return { count: sorted.length, median: (sorted[i] + sorted[(sorted.length - 1) >> 1]) / 2, max: sorted.at(-1) };
};

const transitions = [];
const taps = [];
const anomalies = [];
const played = [];
let tap, end, lastSample;
for (const e of events) {
  if (e.type === 'button' || e.type === 'pageshow') {
    tap = e.label === '开始播放' ? e : null;
    end = null;
  }
  if (e.type === 'playing') {
    if (tap) taps.push(e.at - tap.at);
    if (end) {
      const index = manifest.tracks.findIndex(t => t.url === path(end));
      const expected = index >= 0 && manifest.tracks[index + 1]?.url === path(e);
      transitions.push({ from: path(end), to: path(e), expected, ms: e.at - end.at,
        fromVisibility: end.visibility, toVisibility: e.visibility });
    }
    tap = end = null;
  }
  if (e.type === 'ended') {
    played.push(path(e));
    end = e;
  }
  if (['error', 'stalled', 'offline'].includes(e.type)) anomalies.push(e);
  if (lastSample && !lastSample.paused && e.at - lastSample.at > 10000) {
    anomalies.push({ type: 'observation-gap', at: lastSample.at, ms: e.at - lastSample.at, src: path(lastSample) });
  }
  lastSample = e;
}

console.log(JSON.stringify({
  mode: report.mode ?? 'manual', passedAutomation: report.passed, build: manifest.build, playlist: manifest.playlist,
  storageError, events: events.length, refresh: report.refresh, ended: played.length,
  endedInOrder: JSON.stringify(played) === JSON.stringify(manifest.tracks.map(t => t.url)),
  seeking: events.filter(e => e.type === 'seeking').length,
  tapToPlayingMs: stats(taps), endedToPlayingMs: stats(transitions.filter(t => t.expected).map(t => t.ms)),
  visibilityChanges: events.filter(e => e.type === 'visibilitychange').map(e => [e.at, e.visibility]),
  transitions, anomalies,
}, null, 2));
