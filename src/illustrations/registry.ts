import type { Scene } from './progress';

const scenes = import.meta.glob<Scene>('./scenes/cr-*.mjs');
export function illustrationFor(id: string) {
  return scenes['./scenes/' + id + '.mjs'];
}
