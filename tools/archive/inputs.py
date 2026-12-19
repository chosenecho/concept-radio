"""Validate a complete short-NN series, independently of the working inputs."""
import hashlib
import json
import math
import re
from urllib.parse import urlsplit

EARLY = {
    2: ['survivorship-bias', 'opportunity-cost'],
    3: ['diminishing-marginal-utility', 'anchoring-effect'],
    4: ['sunk-cost', 'loss-aversion'],
}
ORDER_FIELDS = ('episodeId termId termIds title enTerm revision audioUrl duration sha256 '
                'scriptSha256 diagramParts deconstruct sources cues approval quality titleMode').split()
SHEET_FIELDS = 'episodeId termId title revision audioUrl duration sha256 scriptSha256 cues'.split()
RUN = 'run/'
CATALOG = RUN + 'input/catalog.json'
INDEX = RUN + 'site/m1b-chapters/index.json'
ORDER = RUN + 'chapter-order.json'


def check(ok, message):
    if not ok:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def unique(pairs):
    result = dict(pairs)
    check(len(pairs) == len(result), 'duplicate JSON key')
    return result


def parse(data):
    return json.loads(data.decode('utf-8-sig'), object_pairs_hook=unique,
                      parse_constant=lambda _: check(False, 'non-finite number'))


def compact(value):
    # The production JSON.stringify digests use integer spellings for 0.0,
    # 1.0 etc. Cue seconds are non-negative, millisecond-scale numbers.
    def numbers(obj):
        if type(obj) is float and obj.is_integer():
            return int(obj)
        if isinstance(obj, dict):
            return {k: numbers(v) for k, v in obj.items()}
        if isinstance(obj, list):
            return [numbers(v) for v in obj]
        return obj
    return json.dumps(numbers(value), separators=(',', ':'), ensure_ascii=False, allow_nan=False).encode()


def fields(obj, required, optional=''):
    names = set(required.split())
    check(isinstance(obj, dict) and names <= obj.keys() <= names.union(optional.split()), 'unexpected fields')


def public_text(text):
    # Keep reviewed public references and relative paths. Never collect machine
    # paths, private access details or environment dumps in otherwise allowed files.
    check(text.strip() and '\x00' not in text, 'empty or binary text')
    check(not re.search(r'(?i)(?:[a-z]:[\\/](?!/)|\\\\|file:/{2}|https?://[^/\s]*@|'
                        r'-----BEGIN [^-]*PRIVATE KEY|(?:password|secret|api[_-]?key|token|authorization)'
                        r'["\s]*[:=]|\bBearer\s+\S+|\bsk-[a-z0-9_-]{20,}|\bAKIA[A-Z0-9]{16}\b|'
                        r'[\w.+-]+@[\w-]+\.[a-z]{2,})', text), 'sensitive text')
    stripped = re.sub(r'https?://[^\s)\]]+', '', text)
    check(not re.search(r'(?i)(?<![\w./])/(?:home|users|mnt|opt|root|tmp|var|etc|private|workspaces?)/',
                        stripped), 'machine path')


def validate(read):
    """read(name, optional) returns bytes, or None for a missing optional file."""
    selected = {}

    def take(name, optional=False):
        data = read(name, optional)
        if data is None and optional:
            return None
        check(data and name not in selected, 'missing or repeated file: ' + name)
        selected[name] = data
        if name.endswith('.mp3'):
            return data
        if name.endswith('.json'):
            obj = parse(data)
            public_text(compact(obj).decode())
            return obj
        text = data.decode('utf-8-sig')
        public_text(text)
        return text

    cat, order, index = take(CATALOG), take(ORDER), take(INDEX)
    fields(cat, 'schema scope version series episodes alternates')
    fields(cat['series'], 'id title subtitle summary steps')
    fields(index, 'version sha256 bytes url chapters')
    check(cat['schema'] == 1 and cat['scope'] == 'internal' and cat['alternates'] == [] and
          re.fullmatch(r'short-[0-9]{2}', cat['version']) and cat['series']['id'] == cat['version'],
          'unexpected internal catalog')
    check(index['version'] == 1 and type(index['bytes']) is int and index['bytes'] > 0 and
          re.fullmatch('[a-f0-9]{64}', index['sha256']) and
          index['url'] == '/m1b-chapters/' + index['sha256'][:16] + '.mp3', 'bad Web index')
    steps = cat['series']['steps']
    check(steps and len(steps) == len(cat['episodes']) == len(order) == len(index['chapters']),
          'incomplete selection')
    tracks, seen, audio = [], set(), set()
    for number in range(2, int(cat['version'][-2:]) + 1):
        batch = f'short-{number:02d}'
        folder = 'content/' + batch + '/'
        approval = take(folder + 'approval.json')
        fields(approval, 'scope episodes')
        take(folder + 'review.md')
        take(folder + 'README.md', True)
        if number in EARLY:
            rows = [dict(episodeId=k) for k in EARLY[number]]
        else:
            rows = take(folder + 'metadata.json')
        ids = [r['episodeId'] for r in rows]
        check(ids and approval['scope'] == 'internal' and set(approval['episodes']) == set(ids),
              'approval set: ' + batch)
        edits = take(folder + 'edits.json', True)
        if edits is not None:
            check(isinstance(edits, dict) and edits.keys() <= set(ids), 'unknown edits')
        readings = take(folder + 'pronunciation.json', True)
        if readings is not None:
            check(isinstance(readings, dict) and readings.keys() <= set(ids), 'unknown pronunciations')
        for row in rows:
            i = len(tracks)
            key = row['episodeId']
            check(i < len(steps) and re.fullmatch('[a-z0-9][a-z0-9-]{0,99}', key) and key not in seen,
                  'invalid or repeated episode')
            seen.add(key)
            ep, step, chapter = cat['episodes'][i], steps[i], index['chapters'][i]
            fields(ep, ' '.join(ORDER_FIELDS) + ' production')
            fields(ep['production'], 'voice parameters')
            fields(step, 'episodeId revision bridgeReason')
            fields(chapter, 'key termId revision url sha256 start end')
            review = approval['episodes'][key]
            fields(review, 'approval quality sha256 scriptSha256 voice parameters sources',
                   'sheetSha256 metadataSha256 origin listening')
            if 'listening' in review:
                fields(review['listening'], 'reviewer scope note')
                check(review['listening']['scope'] == 'internal', 'invalid listening scope')
            if 'origin' in review:
                check(re.fullmatch(r'(?:(?:worker|batch)/\d{8}-\d{6}-[a-f0-9]{6}|xpu/[a-z0-9-]+-[a-z0-9_]{8})',
                                   review['origin']), 'invalid production ID')
            version = row.get('scriptVersion', 1)
            check(type(version) is int and 1 <= version <= 999, 'invalid script version')
            stem = key if version == 1 else f'{key}-v{version}'
            text = take(folder + stem + '.txt').strip().replace('\r\n', '\n')
            master = f'.vitest/{batch}/{key}'
            sheet = take(master + '.json')
            data = take(master + '.mp3')
            digest = sha(data)
            check(digest not in audio and digest == ep['sha256'] == review['sha256'], 'audio mismatch: ' + key)
            audio.add(digest)
            check(ep['episodeId'] == step['episodeId'] == key and
                  ep['revision'] == step['revision'] == 'short-' + digest[:12] and
                  ep['audioUrl'] == f'/episodes/{key}.{digest[:16]}.mp3' and ep['termIds'] == [ep['termId']] and
                  ep['approval'] == review['approval'] == 'approved' and
                  ep['quality'] == review['quality'] == 'checked' and ep['titleMode'] == 'none' and
                  ep['production'] == {k: review[k] for k in ('voice', 'parameters')} and
                  ep['sources'] and ep['sources'] == review['sources'], 'unapproved version: ' + key)
            for link in ep['sources']:
                fields(link, 'title url')
                url = urlsplit(link['url'])
                check(url.scheme == 'https' and url.hostname and url.username is None, 'invalid source')
            expected = {k: ep[k] for k in SHEET_FIELDS}
            expected['audioUrl'] = key + '.mp3'
            if key == 'survivorship-bias':
                expected['termId'] = None
            check(sheet == expected, 'original cue sheet differs: ' + key)
            if number >= 5:
                fields(row, 'episodeId termId title enTerm deconstruct sources bridgeReason', 'scriptVersion')
                check(review['metadataSha256'] == sha(compact(row)) and
                      review['sheetSha256'] == sha(compact(sheet)) and
                      all(row[k] == ep[k] for k in ('termId', 'title', 'enTerm', 'deconstruct', 'sources')) and
                      row['bridgeReason'] == step['bridgeReason'], 'editorial mismatch: ' + key)
            groups = text.split('\n\n')
            cue_version = 2 if number == 2 else version
            lines = [(f'{key}-v{cue_version}-{p}-{j}', p, line)
                     for p, group in enumerate(groups) for j, line in enumerate(group.split('\n'))]
            if edits and key in edits:
                changes = edits[key]
                check(isinstance(changes, dict) and changes.keys() <= {cid for cid, _, _ in lines},
                      'edit for a different script')
                for change in changes.values():
                    fields(change, 'wavSha256 trimMs reason')
                    check(re.fullmatch('[a-f0-9]{64}', change['wavSha256']) and
                          type(change['trimMs']) is int and 0 < change['trimMs'] <= 400, 'invalid edit')
            if readings and key in readings:
                changes = readings[key]
                cue_text = {cid: t for cid, _, t in lines}
                check(isinstance(changes, dict) and changes.keys() <= cue_text.keys(),
                      'pronunciation for a different script')
                for cid, item in changes.items():
                    fields(item, 'sentence word spoken reason', 'count')
                    count = item.get('count', 1)
                    check(cue_text[cid] == item['sentence'] and type(count) is int and count > 0 and
                          item['word'] and len(item['word']) == len(item['spoken']) and
                          cue_text[cid].count(item['word']) == count and item['reason'].strip(),
                          'invalid pronunciation')
            check(len(groups) == len(ep['diagramParts']) and len(lines) == len(ep['cues']) and
                  sha(''.join(t for _, _, t in lines).encode()) == review['scriptSha256'] == ep['scriptSha256'],
                  'script mismatch: ' + key)
            last = 0
            for cue, (cid, paragraph, line) in zip(ep['cues'], lines):
                fields(cue, 'id paragraph text start end')
                check(line.strip() and (cue['id'], cue['paragraph'], cue['text']) == (cid, paragraph, line)
                      and cue['start'] == last and math.isfinite(cue['end']) and cue['end'] > last,
                      'cue mismatch: ' + key)
                last = cue['end']
            check(last == ep['duration'], 'duration mismatch: ' + key)
            # Mirror the reviewed short-series projection in m1b-catalog/catalog.mjs.
            compiled = {k: ep[k] for k in ORDER_FIELDS}
            payload = [compiled, review['voice'], review['parameters']]
            compiled['revision'] += '-' + sha(compact(payload))[:16]
            check(order[i] == compiled, 'compiled chapter mismatch: ' + key)
            check(chapter['key'] == key and chapter['url'] == ep['audioUrl'] and
                  all(chapter[k] == compiled[k] for k in ('termId', 'revision', 'sha256')) and
                  chapter['start'] == (index['chapters'][i-1]['end'] if i else 0) and
                  chapter['end'] > chapter['start'] and
                  abs(chapter['end'] - chapter['start'] - last) <= .0011, 'index mismatch: ' + key)
            tracks.append((master + '.mp3', ep['audioUrl'].lstrip('/')))
    check(len(tracks) == len(steps), 'unlisted episodes')
    return selected, tracks, index, cat['version']
