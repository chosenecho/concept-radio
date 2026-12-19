import hashlib
import json
from pathlib import Path
import numpy as np
from vox_pause_edit import decode

import argparse
parser = argparse.ArgumentParser()
parser.add_argument('batch', type=Path, help='Batch directory containing frozen-plan.json')
BASE = parser.parse_args().batch.resolve()
plan = json.loads((BASE / 'frozen-plan.json').read_text(encoding='utf8'))
report = dict(total=len(plan), checked=[], skippedBoundaries=[], listening='Only CR-003 and CR-014 user-approved. No full-batch listening acceptance.')
for key, job in plan.items():
    p = BASE / key / key
    m = json.loads(p.with_suffix('.json').read_text(encoding='utf8'))
    assert hashlib.sha256(p.with_suffix('.mp3').read_bytes()).hexdigest() == m['sha256']
    assert m['scriptSha256'] == job['scriptSha256']
    assert hashlib.sha256(''.join(c['text'] for c in m['cues']).encode()).hexdigest() == job['scriptSha256']
    local = m['localEdit']
    source = Path(local['source'])
    assert hashlib.sha256(source.read_bytes()).hexdigest() == local['sourceSha256']
    x = decode(source)
    y = decode(p.with_suffix('.wav'))
    z = decode(p.with_suffix('.mp3'))
    assert abs(len(z) / 22050 - m['duration']) < .002
    assert abs(len(z) - len(y)) <= round(.002 * 22050)
    offset = 0
    last = 0
    for e in local['edits']:
        pos = e['insertSample']
        assert np.all(y[pos+offset:pos+offset+e['addedSamples']] == 0)
        offset += e['addedSamples']
        last = pos
    pieces = []
    offset = 0
    last = 0
    for e in local['edits']:
        pos = e['insertSample']
        pieces.append(y[last+offset:pos+offset])
        offset += e['addedSamples']
        last = pos
    pieces.append(y[last+offset:])
    reconstructed = np.concatenate(pieces)
    mask = np.zeros(len(x), dtype=bool)
    for e in local['edits']:
        mask[round(e['sourceStart']*22050):round(e['sourceEnd']*22050)] = True
    assert len(reconstructed) == len(x)
    assert np.array_equal(reconstructed[~mask], x[~mask])
    cues = m['cues']
    assert cues[0]['start'] == 0 and cues[-1]['end'] == m['duration']
    assert all(c['start'] < c['end'] for c in cues)
    assert all(a['end'] == b['start'] for a,b in zip(cues,cues[1:]))
    assert not local['globalFilters'] and not local['addedSounds']
    assert np.isfinite(z).all()
    report['checked'].append(dict(id=key, sha256=m['sha256'], duration=m['duration']))
    report['skippedBoundaries'].extend(dict(episodeId=key, **e) for e in local.get('skippedBoundaries', []))
report['result'] = 'TECH_OK'
report['totalDurationSeconds'] = sum(e['duration'] for e in report['checked'])
(BASE / 'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(result=report['result'],checked=len(report['checked']),
    skippedBoundaries=len(report['skippedBoundaries']),
    affectedEpisodes=len({e['episodeId'] for e in report['skippedBoundaries']}),
    duration=report['totalDurationSeconds']),ensure_ascii=False))
