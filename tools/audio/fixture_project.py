"""Isolated, disposable catalog for CLI integration tests. No network or speech model."""
import hashlib
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

PROJECT = Path(__file__).resolve().parents[2]


def fixture_project(case):
    base = PROJECT / '.vitest'
    base.mkdir(exist_ok=True)
    tmp = TemporaryDirectory(dir=base, prefix='catalog-test-')
    case.addClassCleanup(tmp.cleanup)
    root = Path(tmp.name)
    for folder in ('src', 'tools/catalog', 'tools/audio'):
        shutil.copytree(PROJECT / folder, root / folder, ignore=shutil.ignore_patterns('__pycache__'))
    for name in ('package.json', 'vite.config.ts', 'index.html', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json'):
        shutil.copy2(PROJECT / name, root / name)

    def write(name, data):
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(data if isinstance(data, str) else json.dumps(data), encoding='utf8')

    write('src/data/content.ts', """
export const disciplines = [{id:'physics', name:'样本学科', category:'数理与自然'}];
export const extensions = [];
export const series = [];
""")
    write('src/data/terms.ts', """
import { defineTerms } from './builder';
export const allTerms = defineTerms('physics', ['sample-a','sample-b','sample-c'].map(id =>
  [id, 1, '样本'+id, id, '测试', ['第一段。','第二段。','第三段。'], ['阅读'], [], '', '', '', []]));
export const readingFiles = {};
""")
    tone = PROJECT / 'tests/web/fixtures/tone.mp3'
    url = '/audio/physics/sample-a.mp3'
    write('public/audio/manifest.json', {'files': [url]})
    write('public/audio/manifest-v2.json', {'version': 2, 'files': [url]})
    write('src/data/recording-titles.json', {'sample-a': 'embedded'})
    (root / 'public/audio/physics').mkdir()
    shutil.copyfile(tone, root / ('public' + url))

    digest = hashlib.sha256(tone.read_bytes()).hexdigest()
    track = f'/episodes/sample-cut.{digest[:16]}.mp3'
    (root / 'public/episodes').mkdir()
    shutil.copyfile(tone, root / ('public' + track))
    bounds = [0, 6, 12, 21, 34, 60, 100]
    cues = [dict(id=f'cue-{i}', paragraph=i//2, text=f'样本{i}。', start=a, end=b)
            for i, (a, b) in enumerate(zip(bounds, bounds[1:]))]
    text = ''.join(c['text'] for c in cues)
    row = dict(episodeId='sample-cut', termId='sample-a', termIds=['sample-a'], title='音频样本',
               revision='sample-v1', duration=100, sha256=digest, audioUrl=track, cues=cues,
               scriptSha256=hashlib.sha256(text.encode()).hexdigest(), deconstruct=[],
               sources=[dict(title='样本', url='https://example.org/')], titleMode='none',
               approval='approved', quality='checked')
    series = dict(id='sample', title='测试', subtitle='样本', summary='内部测试',
                  steps=[dict(episodeId='sample-cut', revision='sample-v1', bridgeReason='首篇')])
    catalog = dict(schema=1, scope='internal', version='sample', series=series, alternates=[], episodes=[row])
    write('src/episodes/builtin.ts', 'export const input = ' + json.dumps(catalog) + ';')
    return root
