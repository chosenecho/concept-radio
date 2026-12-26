import { it, expect } from 'vitest';
import { items, groups } from 'virtual:radio';
it('loads both voices and one illustration per unique published ID', () => {
  const ids = new Set(groups.flatMap((g) => g.entries));
  expect(new Set(Object.keys(items))).toEqual(ids);
  for (const id of ids) {
    const item = items[id];
    expect(item.voices.map((v) => v.voice)).toEqual(['Ryan', 'Serena']);
    expect(item.cover).toBeTruthy();
    for (const v of item.voices) {
      expect(v.url).toBeTruthy();
      expect(v.lines.at(-1)?.end).toBe(v.duration);
    }
    expect(item.alt.trim()).toBeTruthy();
  }
});
