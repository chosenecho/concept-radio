"""Import verified VoxCPM2 pairs into the local term player without re-encoding."""
from pathlib import Path
import hashlib
import json
import shutil

ROOT = Path(__file__).resolve().parents[2]
BATCHES = ('approved-batch-v1', 'approved-batch-opposite-v1')


def read(path):
    return json.loads(path.read_text(encoding='utf8'))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def collect():
    terms = (ROOT / 'src/data/terms.ts').read_text(encoding='utf8')
    rows = json.JSONDecoder().raw_decode(terms.split('TermEntry[] = ', 1)[1])[0]
    scripts = {e['termId']: e for e in read(ROOT / 'content/scripts/index.json')['episodes']}
    assert len(rows) == len(scripts) == len({t['id'] for t in rows})
    tracks = {t['id']: [] for t in rows}
    files = {}
    for batch in BATCHES:
        folder = ROOT / '.vitest/pause' / batch
        plan = read(folder / 'frozen-plan.json')
        report = read(folder / 'verification.json')
        checked = {r['id']: r['sha256'] for r in report['checked']}
        assert report['result'] == 'TECH_OK' and len(checked) == len(rows)
        for term in rows:
            key = term['id']
            script = scripts[key]
            eid = script['id']
            source = folder / eid / (eid + '.mp3')
            meta = read(source.with_suffix('.json'))
            for field in ('episodeId', 'voice', 'model', 'reference', 'worker', 'scriptSha256', 'lines'):
                assert meta[field] == plan[eid][field], (eid, field)
            sha = digest(source.read_bytes())
            assert sha == meta['sha256'] == checked[eid]
            assert meta['scriptSha256'] == script['scriptSha256'] == digest(script['text'].encode())
            assert ''.join(s['spoken'] for s in term['stages']) == script['text']
            cues = meta['cues']
            assert [c['text'] for c in cues] == meta['lines']
            assert ''.join(meta['lines']) == script['text']
            # Keep each original cue intact, including sentences with semicolons.
            groups, i, last = [], 0, 0
            for stage in term['stages']:
                rest = stage['spoken']
                group = []
                while rest:
                    cue = cues[i]
                    assert cue['text'] and rest.startswith(cue['text']), eid
                    assert last == cue['start'] < cue['end']
                    last = cue['end']
                    group.append(last)
                    rest = rest[len(cue['text']):]
                    i += 1
                groups.append(group)
            assert i == len(cues) and last == meta['duration']
            url = term['audioUrl'] if not tracks[key] else term['audioUrl'].replace('.mp3', '.' + meta['voice'] + '.mp3')
            assert url.startswith('/audio/') and '..' not in url and url not in files
            files[url] = (source, sha)
            tracks[key].append(dict(voice=meta['voice'], audioUrl=url, sha256=sha, ends=groups,
                                    lengths=[len(line) for line in meta['lines']]))
    for pair in tracks.values():
        assert {t['voice'] for t in pair} == {'lingkai', 'lingxiaorou'}
        assert pair[0]['lengths'] == pair[1]['lengths']
    return tracks, files


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O to enable validation')
    tracks, files = collect()
    for url, (source, sha) in files.items():
        dest = ROOT / 'public' / url[1:]
        if dest.exists() and digest(dest.read_bytes()) != sha:
            raise FileExistsError(dest)
    for url, (source, sha) in files.items():
        dest = ROOT / 'public' / url[1:]
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.exists():
            shutil.copyfile(source, dest)
        assert digest(dest.read_bytes()) == sha
    manifest = dict(version=2, brand='概念电台', files=list(files), recordedTermIds=list(tracks))
    for path, data in [('src/data/vox.json', tracks), ('public/audio/manifest-v2.json', manifest)]:
        (ROOT / path).write_text(json.dumps(data, ensure_ascii=False, indent=2) + chr(10), encoding='utf8')

    print(len(tracks), 'terms', len(files), 'verified recordings')
