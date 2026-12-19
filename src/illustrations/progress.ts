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
  let start = 0,
    from = 0;
  for (const [index, progress] of beats) {
    const end = cues[index]?.start;
    if (end === undefined) continue;
    if (seconds < end && end > start) {
      return (
        from +
        ((progress - from) * Math.max(0, seconds - start)) / (end - start)
      );
    }
    start = end;
    from = progress;
  }
  return (
    from + (1 - from) * Math.min(1, (seconds - start) / (duration - start))
  );
}
