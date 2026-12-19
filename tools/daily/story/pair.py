"""Pair an existing private A mix with an AI-reviewed story B. Never writes a site."""
import argparse
import json
from pathlib import Path
import re

from story_batch import ROOT, STAGE, SOURCE, read_story
from audio_audit import check, compare, decode, digest, master

RATE = master.RATE


def load(path):
    return json.loads(path.read_bytes())


def check_mix(source, story, expected):
    catalog = load(source / 'input/catalog.json')
    check(catalog['scope'] == 'internal', 'Expected a private catalog')
    entries = catalog['episodes']
    check([ep['episodeId'] for ep in entries] == story['originals'], 'Wrong A order')
    check([ep['termId'] for ep in entries] == story['termIds'], 'Concepts differ')
    track = source / 'listen.mp3'
    check(digest(track) == expected, 'Unexpected A recording')
    mix = decode(track, RATE)
    parts = []
    pos = 0
    for i, ep in enumerate(entries):
        check(ep['approval'] == 'approved' and ep['quality'] == 'checked', 'A not reviewed')
        check(re.fullmatch(r'/episodes/[\w.-]+\.mp3', ep['audioUrl']), 'Invalid URL')
        original = source / 'site/episodes' / Path(ep['audioUrl']).name
        check(digest(original) == ep['sha256'], 'Unexpected A source')
        x = decode(original, RATE)
        check(abs(len(x) / RATE - ep['duration']) < .001, 'Wrong A length')
        if i:
            pos += round(.8 * RATE)
        result = compare(x, mix[pos:pos + len(x)], ep['cues'], RATE)
        check(not result['review'], 'Review flagged A windows')
        parts.append(dict(id=ep['episodeId'], title=ep['title'], sha256=ep['sha256'],
                          start=round(pos / RATE, 3), **result))
        pos += len(x)
    check(pos == len(mix), 'Unexpected A tail')
    return dict(sha256=expected, duration=round(len(mix)/RATE, 3), parts=parts)


def check_story(folder, story, record):
    key = story['episodeId']
    track = folder / (key + '.mp3')
    metadata = folder / (key + '.json')
    check(digest(metadata) == record['metadataSha256'], 'B cue metadata changed')
    episode = load(metadata)
    check(episode['sha256'] == record['sha256'], 'B review required')
    for field, value in story.items():
        actual = episode[field]
        if field == 'cues':
            actual = [{k: c[k] for k in ('id', 'paragraph', 'text')} for c in actual]
        check(actual == value, 'B mismatch: ' + field)
    check(100 <= episode['duration'] <= 130, 'Story duration out of range')
    master.verify_audio(episode, track)
    i, peak = master.levels(track)
    episode.update(status='internal-ai-reviewed', audioUrl='B.mp3', scope='internal',
                   lufs=i, truePeakDb=peak, job=folder.name)
    return episode


def pair(name, mix):
    if not re.fullmatch('daily-[a-zA-Z0-9_-]+', mix):
        raise ValueError('Expected the name of a private A mix')
    record = load(SOURCE / 'listening.json')[name]
    check(re.fullmatch(r'\d{8}-\d{6}-[a-f0-9]{6}', record['job']), 'Invalid job')
    story = read_story('daily', name)
    source = ROOT / '.vitest/radio-internal' / mix / name
    folder = STAGE / 'results' / record['job']
    original = check_mix(source, story, record['mixSha256'])
    revised = check_story(folder, story, record)
    out = STAGE / name
    out.mkdir(exist_ok=True)
    for label, track, meta in [('A', source / 'listen.mp3', original),
                               ('B', folder / (name + '.mp3'), revised)]:
        dest = out / (label + '.mp3')
        if not dest.exists():
            with dest.open('xb') as f:
                f.write(track.read_bytes())
        check(digest(dest) == meta['sha256'], 'Unexpected existing copy ' + str(dest))
        master.save(out / (label + '.json'), meta)
        print(name, label, meta['duration'], meta['sha256'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mix', help='Directory name from tools/daily/audition.mjs')
    parser.add_argument('story', choices=['bookstore', 'bakery'])
    args = parser.parse_args()
    pair(args.story, args.mix)
