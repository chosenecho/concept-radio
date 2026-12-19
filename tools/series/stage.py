"""Verify a private MP3 and its cue sheet, then pin the exact files for internal packaging.

This utility cannot grant editorial approval. The batch approval file must separately
name the reviewed recording, timing sheet and metadata digests.
"""
import argparse
import json
from pathlib import Path
import shutil
import tempfile

from local_xpu import ROOT, draft, render
import master


def verify(batch, candidate):
    candidate = Path(candidate).resolve(strict=True)
    if not candidate.is_relative_to((ROOT / '.vitest').resolve()) or candidate.suffix != '.mp3':
        raise ValueError('Expected MP3 from an isolated production directory')
    key = candidate.stem
    reviewed = draft(batch, key)
    data = json.loads(candidate.with_suffix('.json').read_bytes())
    for field in ('episodeId', 'termId', 'title', 'scriptSha256'):
        if reviewed[field] != data[field]:
            raise ValueError('Mismatched ' + field)
    if data['audioUrl'] != candidate.name or len(reviewed['cues']) != len(data['cues']):
        raise ValueError('Unexpected file or cue count')
    for cue, actual in zip(reviewed['cues'], data['cues']):
        if any(cue[k] != actual[k] for k in ('text', 'paragraph', 'id')):
            raise ValueError('Mismatched ' + cue['id'])
        cue.update(start=actual['start'], end=actual['end'])
    sha = render.digest(candidate.read_bytes())
    if data['sha256'] != sha:
        raise ValueError('Different audio')
    reviewed.update(duration=data['duration'], sha256=sha, revision='short-'+sha[:12], audioUrl=candidate.name)
    master.verify_audio(reviewed, candidate)
    return reviewed


def stage(batch, candidate):
    folder = ROOT / '.vitest' / batch
    key = candidate.stem
    if not candidate.resolve().is_relative_to((ROOT / '.vitest').resolve()):
        raise ValueError('Private input required')
    with tempfile.TemporaryDirectory(dir=ROOT / '.vitest') as d:
        copy = Path(d) / candidate.name
        for path in (candidate, candidate.with_suffix('.json')):
            shutil.copyfile(path, Path(d) / path.name)
        track = verify(batch, copy)
        master.save(copy.with_suffix('.json'), track)
        folder.mkdir(exist_ok=True)
        if not folder.resolve().is_relative_to((ROOT / '.vitest').resolve()):
            raise ValueError('Unexpected output')
        for path in (copy, copy.with_suffix('.json')):
            target = folder / path.name
            if target.is_symlink() or (target.exists() and target.read_bytes() != path.read_bytes()):
                raise FileExistsError('Different master already staged: ' + str(target))
        for path in (copy, copy.with_suffix('.json')):
            target = folder / path.name
            if not target.exists():
                with target.open('xb') as output:
                    output.write(path.read_bytes())
    print(key, track['sha256'], 'staged for separate review')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('batch')
    parser.add_argument('candidates', type=Path, nargs='+')
    parser.add_argument('--stage', action='store_true', help='Pin a verified candidate locally')
    args = parser.parse_args()
    for path in args.candidates:
        (stage if args.stage else verify)(args.batch, path)
