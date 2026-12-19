import type { Scene } from './scene';

const modules = import.meta.glob<Scene>(['./*/*.mjs', '!./*/_*.mjs', '!./next/*.mjs']);
const illustrations = new Map(Object.entries(modules)
  // Local reviewed CR scenes override same-named atlas and early drafts.
  .sort(([a], [b]) => Number(a.startsWith('./cr-')) - Number(b.startsWith('./cr-')))
  .map(([path, load]) =>
  [path.slice(path.lastIndexOf('/') + 1, -4), load]));

export function illustrationFor(id: string) {
  return illustrations.get(id);
}
