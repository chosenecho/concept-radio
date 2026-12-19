import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Verify each change of source independently of the end-to-end clock estimate.
// Input is the observer's raw trace, not the previously calculated chapter count.
export function analyze(report) {
  const { events, manifest } = report.trace;
  const errors = [];
  const check = (condition, message) => { if (!condition) errors.push(message); };
  const chapters = report.index.chapters;
  const tracks = manifest.tracks.map(t => 'http://10.0.2.2:4178' + t.url);
  check(new Set(tracks).size === chapters.length && manifest.tracks.every((t, i) =>
    t.id === chapters[i]?.termId && t.url === chapters[i].url && t.sha256 === chapters[i].sha256),
  'Playlist and chapter index disagree');
  const visibility = events.filter(e => e.type === 'visibilitychange');
  const [hidden, visible] = visibility;
  if (visibility.length !== 2 || hidden.visibility !== 'hidden' || visible.visibility !== 'visible') {
    return { errors: [...errors, 'Expected exactly one hidden interval'] };
  }
  const window = events.slice(events.indexOf(hidden) + 1, events.indexOf(visible));
  const wake = tracks.indexOf(visible.src);
  const minimum = report.mode === 'single-probe' ? 2 : 5;
  check(hidden.src === tracks[0] && wake >= minimum, 'Need at least ' + minimum + ' changes from the first URL');
  check(!hidden.paused && !visible.paused, 'Media paused at a visibility boundary');
  check(events.filter(e => e.type === 'button').length === 1, 'Expected one user action');
  check(!events.some(e => ['seeking', 'seeked', 'error', 'ratechange', 'pagehide'].includes(e.type) ||
    e.error || (e.rate != null && e.rate !== 1)), 'Seek, error, rate or page change');
  check(events.filter(e => e.type === 'play')[0]?.time < 0.5, 'First track did not start at zero');
  check(window.every(e => e.visibility === 'hidden'), 'Unexpected visibility in background');
  const ordered = window.filter(e => ['ended', 'play', 'playing'].includes(e.type));
  const ended = window.filter(e => e.type === 'ended');
  const plays = window.filter(e => e.type === 'play');
  // A second playing event may follow rebuffering. It is not a new transition.
  check(ended.length === wake && plays.length === wake, 'Unexpected ended or play count');
  const changes = [];
  for (let i = 0; i < wake; i++) {
    const from = ended[i];
    const start = plays[i];
    const playing = ordered[ordered.indexOf(start) + 1];
    if (!from || !start || from.src !== tracks[i] || start.src !== tracks[i + 1] ||
        ordered[ordered.indexOf(start) - 1] !== from || playing?.type !== 'playing' ||
        playing.src !== start.src || playing.paused || from.at > start.at || start.at > playing.at ||
        !(Math.abs(from.time - from.duration) < .25) || !(start.time < .5)) {
      errors.push('Incomplete or out-of-order transition at ' + (i + 1));
      continue;
    }
    changes.push({ from: chapters[i].termId, to: chapters[i + 1].termId,
      endedAt: from.at, playAt: start.at, playingAt: playing.at, gapMs: playing.at - from.at });
  }
  const gaps = changes.map(t => t.gapMs).sort((a, b) => a - b);
  const middle = Math.floor(gaps.length / 2);
  const hiddenSeconds = (visible.at - hidden.at) / 1000;
  const advanced = chapters[wake]?.start + visible.time - hidden.time;
  const lag = hiddenSeconds - advanced;
  const totalMs = gaps.reduce((a, b) => a + b, 0);
  return { changes, count: changes.length, hiddenSeconds, advanced, lag,
    totalMs, medianMs: gaps.length ? (gaps[middle] + gaps[Math.floor((gaps.length - 1) / 2)]) / 2 : null,
    maxMs: gaps.at(-1) ?? null, residualSeconds: lag - totalMs / 1000,
    waiting: window.filter(e => e.type === 'waiting').length,
    stalled: window.filter(e => e.type === 'stalled').length, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  if (!['single-long', 'single-probe'].includes(report.mode)) throw Error('Expected single-long or single-probe');
  const result = analyze(report);
  console.log(JSON.stringify(result, null, 2));
  if (result.errors.length || !report.passed) process.exitCode = 1;
}
