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
  }
});
