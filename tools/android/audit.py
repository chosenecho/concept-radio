"""Check the signed APK payload against the Web index and approved reading order."""
import hashlib
import json
import math
import subprocess
import sys
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile

REFERENCE = Path(__file__).resolve().parents[1] / 'android-catalog/reference.mjs'


def unique(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError('Duplicate JSON property')
    return result


def parse(data):
    return json.loads(data, object_pairs_hook=unique)


def encode(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode()


def sha(stream):
    digest = hashlib.sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b''):
        digest.update(block)
    return digest.hexdigest()


def verify(apk, site, mode=None):
    apk, site = Path(apk), Path(site).resolve()
    chapters = parse((site / 'm1b-chapters/index.json').read_bytes())['chapters']
    with ZipFile(apk) as bundle:
        names = [info.orig_filename for info in bundle.infolist()]
        if names != bundle.namelist() or any(chr(92) in name or name.startswith('/') or
                                            '..' in name.split('/') for name in names):
            raise ValueError('Non-portable APK paths')
        if len(names) != len(set(names)) or 'classes.dex' not in names:
            raise ValueError('Duplicate files or no dex')
        queue = parse(bundle.read('assets/queue.json'))
        if set(queue) != {'version', 'tracks'}:
            raise ValueError('Unexpected queue fields')
        mode = mode or queue['version'].split('-', 1)[0]
        items = queue['tracks']
        if (mode not in ('six', 'series', 'long') or not isinstance(items, list) or not items or
                len(items) != len(chapters) or (mode == 'six' and len(items) != 6) or
                (mode == 'long' and len(items) != 33)):
            raise ValueError('Incorrect mode or track count')
        paths = [f'track-{i:02d}.mp3' for i in range(len(items))]
        if {'assets/' + p for p in paths} != {f for f in names if f.lower().endswith('.mp3')}:
            raise ValueError('Unexpected or missing recording')
        # Revalidate the inputs independently of the staged assets. In particular,
        # a six-track series is not necessarily a "six" build.
        titles = parse(subprocess.check_output(['node', str(REFERENCE), mode, str(site)]))
        order = None if mode == 'long' else parse((site.parent / 'chapter-order.json').read_bytes())
        playback = []
        for i, (item, original) in enumerate(zip(items, chapters)):
            elapsed = 1000 * (order[i]['duration'] if mode == 'series' else original['end'] - original['start'])
            ms = math.floor(elapsed)
            ms += int(elapsed - ms >= .5)  # Match positive Math.round, including exact ties.
            base = dict(key=original['key'], termId=original['termId'], title=titles[i],
                        revision=original['revision'], path=paths[i], sha256=original['sha256'],
                        durationMs=ms)
            playback.append(base)
            expected = base.copy()
            if order is not None:
                expected.update({k: order[i][k] for k in ('cues', 'sources', 'deconstruct')})
            # Canonical JSON catches extra/missing fields and bool/int substitution.
            if json.dumps(item, sort_keys=True, allow_nan=False) != json.dumps(expected, sort_keys=True, allow_nan=False):
                raise ValueError('Queue metadata mismatch at ' + str(i))
            entry = bundle.getinfo('assets/' + paths[i])
            if entry.compress_type != ZIP_STORED:
                raise ValueError('MediaPlayer requires an uncompressed asset')
            audio = (site / original['url'].lstrip('/')).resolve()
            if not audio.is_relative_to(site):
                raise ValueError('Audio outside Web site')
            with bundle.open(entry) as packed, audio.open('rb') as web:
                if sha(packed) != original['sha256'] or sha(web) != original['sha256']:
                    raise ValueError('Source recording mismatch at ' + str(i))
        version = mode + '-' + hashlib.sha256(encode(playback)).hexdigest()[:16]
        if queue['version'] != version:
            raise ValueError('Queue version mismatch')
    with apk.open('rb') as stream:
        print(version, len(items), 'verified tracks. APK SHA256', sha(stream))


if __name__ == '__main__':
    verify(*sys.argv[1:])
