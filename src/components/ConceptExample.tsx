import { useState } from 'react';
import type { TermEntry } from '../types';
import { conceptScenes } from './conceptScenes';
import { SilentScene } from './SilentScene';
import { SampleCanvas } from './SampleCanvas';

export function ConceptExample({ term, compact }: { term: TermEntry; compact?: boolean }) {
  const pilot: Record<string, import('./SampleCanvas').SampleId> = { 'cr-130': 'compression', 'cr-200': 'delay', 'cr-203': 'weak' };

  const scenes = conceptScenes(term.id);
  const [index, setIndex] = useState(0);
  if (!scenes.length) return null;
  return (
    <div className="concept-example">
      {!compact && scenes.length > 1 && <div role="group" aria-label="切换示例">
        {scenes.map((id, i) => <button type="button" key={id} aria-pressed={index === i}
          onClick={() => setIndex(i)}>示例 {i + 1}</button>)}
      </div>}
      {!compact && index === 0 && pilot[term.id] ? <SampleCanvas key={term.id} id={pilot[term.id]} /> : <SilentScene key={scenes[index]} id={scenes[index]} />}
    </div>
  );
}

