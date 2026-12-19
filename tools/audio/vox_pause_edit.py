import hashlib
import json
import pathlib
import subprocess
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / '.vitest/pause/original-local-v1'

def decode(path):
    return np.frombuffer(subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le',
         '-ac', '1', '-ar', '22050', '-'],
        capture_output=True, check=True).stdout, dtype='<f4').copy()

def process(src, output_root=OUT):
    src = pathlib.Path(src)
    eid = src.stem
    original_hash = hashlib.sha256(src.read_bytes()).hexdigest()
    meta = json.loads(src.with_suffix('.json').read_text(encoding='utf8'))
    assert original_hash == meta['sha256']
    x = decode(src)
    y = x.copy()
    rate = 22050
    window = round(.005 * rate)
    edits = []
    skipped = []
    mask = np.zeros(len(x), dtype=bool)
    for cue in meta['cues'][:-1]:
        center = round(cue['end'] * rate)
        left = max(0, center - round(.65 * rate))
        right = min(len(x), center + round(.65 * rate))
        groups = []
        start = None
        for j in range(left, right - window, window):
            rms = float(np.sqrt(np.mean(x[j:j + window] ** 2)))
            if rms < 10 ** (-38 / 20):
                if start is None:
                    start = j
            elif start is not None:
                groups.append((start, j))
                start = None
        if start is not None:
            groups.append((start, right - window))
        candidates = [(a, b) for a, b in groups if b - a > .15 * rate]
        if not candidates:
            skipped.append(dict(cueId=cue['id'], sourceTime=cue['end'],
                                reason='No quiet sentence gap long enough to preserve both speech edges'))
            continue
        a, b = min(candidates, key=lambda pair: abs(sum(pair) / 2 - center))
        # Leave both edges untouched to protect sentence tails and onsets.
        a += round(.07 * rate)
        b -= round(.07 * rate)
        fade = min(round(.008 * rate), (b - a) // 4)
        env = np.zeros(b - a, dtype=np.float32)
        env[:fade] = np.linspace(1, 0, fade)
        env[-fade:] = np.linspace(0, 1, fade)
        y[a:b] *= env
        mask[a:b] = True
        edits.append(dict(sourceStart=a / rate, sourceEnd=b / rate,
                          insertSample=(a + b) // 2,
                          addedSamples=round(.12 * rate), cueId=cue['id']))
    assert np.array_equal(x[~mask], y[~mask])
    pieces = []
    last = 0
    for edit in edits:
        pos = edit['insertSample']
        pieces.extend([y[last:pos], np.zeros(edit['addedSamples'], dtype='<f4')])
        last = pos
    pieces.append(y[last:])
    result = np.concatenate(pieces).astype('<f4')
    out = pathlib.Path(output_root) / eid
    out.mkdir(parents=True, exist_ok=True)
    # Lossless reference allows exact validation of all untouched speech samples.
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate),
                    '-ac', '1', '-i', '-', '-c:a', 'pcm_f32le', str(out / (eid + '.wav'))],
                   input=result.tobytes(), check=True)
    mp3 = out / (eid + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out / (eid + '.wav')),
                    '-c:a', 'libmp3lame', '-b:a', '128k', str(mp3)], check=True)
    shift = 0
    for i, cue in enumerate(meta['cues']):
        cue['start'] = 0 if i == 0 else meta['cues'][i-1]['end']
        shift += sum(e['addedSamples'] / rate for e in edits if e['cueId'] == cue['id'])
        cue['end'] += shift
    meta['duration'] = len(result) / rate
    meta['cues'][-1]['end'] = meta['duration']
    meta['revision'] = 'original-local-v1'
    meta['sha256'] = hashlib.sha256(mp3.read_bytes()).hexdigest()
    meta['localEdit'] = dict(source=str(src), sourceSha256=original_hash,
        edits=edits, skippedBoundaries=skipped, globalFilters=[], addedSounds=False,
        speechSamplesOutsideEditsUnchanged=True,
        listening='unverified',
        note='Only quiet sentence-gap interiors silenced. Ha removal not confirmed by listening.')
    assert np.array_equal(decode(out / (eid + '.wav')), result)
    final = decode(mp3)
    # Some LAME/FFmpeg combinations retain up to a few dozen tail padding samples.
    assert abs(len(final) - len(result)) <= round(.002 * rate) and np.isfinite(final).all()
    meta['localEdit']['encodingTailPaddingSamples'] = len(final) - len(result)
    meta['duration'] = len(final) / rate
    meta['cues'][-1]['end'] = meta['duration']
    (out / (eid + '.json')).write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding='utf8')
    (out / 'article.txt').write_text('\n'.join(meta['lines']), encoding='utf8')
    assert hashlib.sha256(src.read_bytes()).hexdigest() == original_hash
    print(json.dumps(dict(episode=eid, duration=meta['duration'], addedSeconds=shift,
        localizedIntervals=len(edits), unchangedOutsideEdits=True, mp3=str(mp3)), ensure_ascii=False))

if __name__ == '__main__':
    for eid, rev in [('CR-003', '1fdfda22ad882af9'), ('CR-014', '84668d64fdfda386')]:
        process(ROOT / '.vitest/vox' / eid / rev / (eid + '.mp3'))
