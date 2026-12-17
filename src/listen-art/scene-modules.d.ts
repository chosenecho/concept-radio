declare module '*.mjs' {
  import type { Scene } from './scene';
  export const alt: Scene['alt'];
  export const beats: Scene['beats'];
  export const draw: Scene['draw'];
}
