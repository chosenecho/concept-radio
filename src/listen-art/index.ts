import type { Scene } from './scene';

const modules = import.meta.glob<Scene>(['./*/*.mjs', '!./*/_*.mjs', '!./next/*.mjs']);
const illustrations = new Map(Object.entries(modules).map(([path, load]) =>
  [path.slice(path.lastIndexOf('/') + 1, -4), load]));

export function illustrationFor(id: string) {
  return illustrations.get(id);
}
