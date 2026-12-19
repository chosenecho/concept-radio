"""Build up to 40 reviewed sentences in a serial private M3 voice A job."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / 'content/next'
STAGE = ROOT / '.vitest/art-next'
KEYS = ('volume', 'choir', 'detour', 'dumplings')
sys.path.insert(0, str(ROOT / 'tools/series'))


def read_story(group, name):
    if group != 'next' or name not in KEYS:
        raise ValueError('Unknown story')
    data = json.loads((SOURCE / 'metadata.json').read_bytes())[name]
    text = (SOURCE / (name + '.txt')).read_text(encoding='utf8').strip()
    parts = text.split('\n\n')
    cues = [dict(id=f'{name}-v1-{i}-{j}', paragraph=i, text=line)
            for i, para in enumerate(parts) for j, line in enumerate(para.splitlines())]
    if not cues or any(not c['text'].endswith(('。', '？')) or len(c['text']) > 150 for c in cues):
        raise ValueError('Check sentence boundaries')
    joined = ''.join(c['text'] for c in cues)
    digest = sha256(joined.encode()).hexdigest()
    row = f'| {name} | {len(parts)} | {len(cues)} | {len(joined)} | {digest} |'
    if row not in (SOURCE / 'review.md').read_text(encoding='utf8').splitlines():
        raise ValueError('Review needed for ' + row)
    return dict(episodeId=name, cues=cues, scriptSha256=digest, **data)


def main():
    import gpu_batch as batch

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stories', nargs='+', choices=KEYS)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--run', action='store_true', help='Submit to pc-gpu after checking host')
    mode.add_argument('--fetch', metavar='JOB')
    mode.add_argument('--master', metavar='JOB')
    args = parser.parse_args()
    with patch.object(batch, 'draft', read_story):
        episodes, plan = batch.make_plan(['next/' + key for key in args.stories])
    gpu = batch.gpu
    gpu.stage = STAGE
    print(gpu.stamp(plan), len(plan['cues']), 'cues', flush=True)
    STAGE.mkdir(parents=True, exist_ok=True)
    job = gpu.submit(plan) if args.run else args.fetch or args.master
    if job:
        if not re.fullmatch(r'\d{8}-\d{6}-[a-f0-9]{6}', job):
            raise ValueError('Invalid job id')
        if not args.master:
            gpu.pc('fetch', job)
        batch.finish(episodes, plan, STAGE / 'results' / job)


if __name__ == '__main__':
    main()

