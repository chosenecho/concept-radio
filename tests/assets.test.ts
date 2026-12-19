import { it, expect } from 'vitest';
import { items, groups, scenes } from 'virtual:radio';
it('loads both voices and one illustration per unique published ID', async () => {
  const ids = new Set(groups.flatMap((g) => g.entries));
  expect(new Set(Object.keys(items))).toEqual(ids);
  expect(new Set(Object.keys(scenes))).toEqual(ids);
  for (const id of ids) {
    const item = items[id];
    expect(item.voices.map((v) => v.voice)).toEqual(['Ryan', 'Serena']);
    expect(item.cover).toBeTruthy();
    for (const v of item.voices) {
      expect(v.url).toBeTruthy();
      expect(v.lines.at(-1)?.end).toBe(v.duration);
    }
    const scene = await scenes[id]();
    expect(scene.alt).toBeTruthy();
    expect(scene.draw).toBeTypeOf('function');
    expect(Array.isArray(scene.beats)).toBe(true);
    let previous = -1,
      progress = 0;
    for (const [cue, value] of scene.beats) {
      expect(
        Number.isInteger(cue) &&
          cue > previous &&
          cue < item.voices[0].lines.length,
      ).toBe(true);
      expect(value >= progress && value <= 1).toBe(true);
      previous = cue;
      progress = value;
    }
  }
});
