export interface Scene {
  alt: string;
  drawStill?: (ctx: CanvasRenderingContext2D) => void;
  beats: readonly (readonly [number, number])[];
  draw: (ctx: CanvasRenderingContext2D, progress: number) => void;
}

// The same illustration can follow different recordings of a script. Never
// use a wall-clock loop for a process such as melting ice or filling a bath.
export function progressAt(
  { beats }: Scene,
  { cues, duration }: { cues: readonly { start: number }[]; duration: number },
  seconds: number,
) {
  if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(seconds))
    return 0;
  const time = Math.max(0, seconds);
  if (time >= duration) return 1;
  let start = 0,
    from = 0;
  for (const [index, progress] of beats) {
    const end = cues[index]?.start;
    if (
      !Number.isFinite(end) ||
      end < start ||
      end > duration ||
      !Number.isFinite(progress) ||
      progress < 0 ||
      progress > 1
    )
      continue;
    if (time < end)
      return from + ((progress - from) * (time - start)) / (end - start);
    start = end;
    from = progress;
  }
  return from + (1 - from) * ((time - start) / (duration - start));
}
