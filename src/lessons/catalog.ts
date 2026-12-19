import { extensions as LESSON_EXTENSIONS } from '../data/content';
import type { LessonExtension } from './types';

export { LESSON_EXTENSIONS };

const _extensionByTermId = new Map<string, LessonExtension>();
for (let i = 0; i < LESSON_EXTENSIONS.length; i++) {
  const ext = LESSON_EXTENSIONS[i];
  _extensionByTermId.set(ext.termId, ext);
}

export const LESSON_EXTENSION_MAP: ReadonlyMap<string, LessonExtension> = _extensionByTermId;
