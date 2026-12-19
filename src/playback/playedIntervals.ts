import type { AudioElementLike } from './usePlaybackSession';

// TimeRanges alone includes muted playback and can join nearby seeks. Require
// consecutive, plausible clock samples too. Unknown background gaps stay unknown.
export class PlayedIntervals {
  private sample?: { media: number; clock: number; rate: number };

  reset() {
    this.sample = undefined;
  }

  observe(audio: AudioElementLike, now: number, report: (start: number, end: number) => void) {
    const prev = this.sample;
    const media = audio.currentTime;
    const rate = audio.playbackRate;
    if (audio.seeking || audio.muted || audio.volume === 0 || rate <= 0 || !Number.isFinite(media)) {
      this.reset();
      return;
    }
    this.sample = { media, clock: now, rate };
    if (!prev || prev.rate !== rate || prev.media >= media) return;
    const elapsed = (now - prev.clock) / 1000;
    if (elapsed <= 0 || elapsed > 3 || media - prev.media > elapsed * rate + 0.08) return;
    const played = audio.played;
    if (!played) return;
    for (let i = 0; i < played.length; i++) {
      const start = Math.max(prev.media, played.start(i));
      const end = Math.min(media, played.end(i));
      if (end > start) report(start, end);
    }
  }
}
