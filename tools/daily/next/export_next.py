"""Check AI-reviewed private recordings and copy them into the local listening folder."""
import argparse
import json
import re

from produce_next import KEYS, SOURCE, STAGE, read_story
from audio_audit import check, digest, master


def checked_episode(key, record):
    job = record['job']
    check(re.fullmatch(r'\d{8}-\d{6}-[a-f0-9]{6}', job), 'Unexpected job id')
    folder = STAGE / 'results' / job
    metadata = folder / (key + '.json')
    track = folder / (key + '.mp3')
    check(digest(metadata) == record['metadataSha256'], 'Recheck cue metadata for ' + key)
    ep = json.loads(metadata.read_bytes())
    check(ep['sha256'] == record['sha256'] and record['review'].strip(), 'Recording needs review')
    check(ep['duration'] == record['duration'] and len(ep['cues']) == record['sentences']
          and ep['scriptSha256'] == record['scriptSha256'], 'Listening record is out of date')
    for field, expected in read_story('next', key).items():
        actual = ep[field]
        if field == 'cues':
            actual = [{k: c[k] for k in ('id', 'paragraph', 'text')} for c in actual]
        check(actual == expected, 'Reviewed source changed for ' + field)
    master.verify_audio(ep, track)
    loudness, peak = master.levels(track)
    ep.update(status='internal-ai-reviewed', scope='internal', audioUrl=track.name,
              lufs=loudness, truePeakDb=peak, job=job)
    return ep, track


def export(key):
    record = json.loads((SOURCE / 'listening.json').read_bytes())[key]
    ep, track = checked_episode(key, record)
    path = STAGE / track.name
    if not path.exists():
        with path.open('xb') as dest:
            dest.write(track.read_bytes())
    check(digest(path) == ep['sha256'], 'Refusing to replace a different recording ' + key)
    master.save(path.with_suffix('.json'), ep)
    print(key, ep['duration'], ep['sha256'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stories', nargs='+', choices=KEYS)
    for story in parser.parse_args().stories:
        export(story)
