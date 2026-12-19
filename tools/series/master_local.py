"""Master a private XPU draft. Always write new candidates, never replace accepted tracks."""
import argparse
import json
from pathlib import Path
import tempfile
from unittest.mock import patch

from local_xpu import BASE, draft, identity, render
import master


def produce(batch, name, seeds):
    episode = draft(batch, name)
    clips = {}
    jobs = {}
    if not all(1 <= i <= len(episode['cues']) for i in seeds):
        raise ValueError('Unexpected sentence number')
    for i, cue in enumerate(episode['cues'], 1):
        spec, wav, meta = identity(cue, seeds.get(i, 122))
        if not render.valid(spec, wav, meta):
            raise ValueError('Missing or damaged ' + cue['id'])
        clips[cue['id']] = json.loads(meta.read_bytes())
        jobs[cue['id']] = spec, None, wav, meta
    folder = Path(tempfile.mkdtemp(prefix=name+'-', dir=BASE))
    with (patch.object(master, 'AUDITION', folder), patch.object(master, 'STAGE', folder),
          patch.object(master, 'job', lambda key, cue: jobs[cue['id']]),
          patch.object(master, 'read_episode', lambda _: episode)):
        master.master('A', name, label=name)
    episode.update(revision='draft-xpu-'+episode['sha256'][:12], audioUrl=name+'.mp3', status='pending-listen')
    master.save(folder / (name+'.json'), episode)
    master.save(folder / 'clips.json', clips)
    print(folder, 'total clip inference', round(sum(c['seconds'] for c in clips.values()), 2), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('batch')
    parser.add_argument('names', nargs='+')
    parser.add_argument('--seed-for', action='append', default=[], metavar='N=SEED',
                        help='Use an alternative take for sentence N (one-based)')
    args = parser.parse_args()
    if args.seed_for and len(args.names) != 1:
        parser.error('Choose one episode to use alternative takes')
    for key in args.names:
        produce(args.batch, key, dict(tuple(map(int, pair.split('='))) for pair in args.seed_for))
