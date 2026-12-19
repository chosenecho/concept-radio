type Cue = { start: number; end: number };
type Recording = { voice: string; lines: Cue[] };
type Entry = { voices: Recording[]; scriptSha256: string };
export type Bookmark = { cue: number; fraction: number; version: string };
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function recording(entry: Entry, voice: string) {
  return entry.voices.find((v) => v.voice === voice) ?? entry.voices[0];
}

export function cueAt(lines: Cue[], seconds: number) {
  return Math.max(
    0,
    lines.findLastIndex((line) => line.start <= seconds),
  );
}

export function bookmark(
  entry: Entry,
  voice: string,
  seconds: number,
): Bookmark {
  const { lines } = recording(entry, voice);
  // Range inputs use a 10 ms step. Decoding an MP3 may land a few samples
  // short of the final cue even when the user chose the very end.
  if (seconds >= lines[lines.length - 1].end - 0.02) seconds = 0;
  const cue = cueAt(lines, seconds);
  const { start, end } = lines[cue];
  return {
    cue,
    fraction: clamp((seconds - start) / (end - start)),
    version: entry.scriptSha256,
  };
}

export function validBookmark(
  entry: Entry,
  point: Bookmark | undefined,
): point is Bookmark {
  const length = entry.voices[0].lines.length;
  return (
    !!point &&
    point.version === entry.scriptSha256 &&
    Number.isInteger(point.cue) &&
    point.cue >= 0 &&
    point.cue < length &&
    Number.isFinite(point.fraction) &&
    point.fraction >= 0 &&
    point.fraction <= 1 &&
    !(point.fraction === 1 && point.cue === length - 1)
  );
}

export function secondsAt(entry: Entry, voice: string, point?: Bookmark) {
  if (!validBookmark(entry, point)) return 0;
  const line = recording(entry, voice).lines[point.cue];
  return line
    ? line.start + (line.end - line.start) * clamp(point.fraction)
    : 0;
}
