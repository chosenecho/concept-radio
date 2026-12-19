"""Build or check one private, offline P0 recovery set. No device access."""
import argparse
from base64 import b64decode
from hashlib import sha256, sha512
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tempfile
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

SCRIPT = Path(__file__).resolve()
ROOT = SCRIPT.parent.parent.parent
WEB = ROOT / '.vitest/radio-internal/run-UakW3Y'
PREVIOUS = ROOT / '.vitest/radio-internal/run-mseSTM'
APK = ROOT / '.vitest/native-lead/series-b5af8bfd68/ConceptRadio-series.apk'
MASTER = 'radio-short-08.zip'
PARTS = {'source.zip', 'public-audio.zip', 'npm-win-x64.zip', MASTER, 'recover.py'}
TOPICS = ('bookstore', 'bakery')
STORY_FILES = {f'{topic}/{version}.{ext}' for topic in TOPICS for version in 'AB' for ext in ('mp3', 'json')}
# Pin the independently reviewed references. The old Web build supplies only
# the audition export, after comparing its inputs to the protected build.
EXPECTED = {
    'site': '10e704ddf4f2727a80b202341d51e03bfba92b266d7d987224ac01a897f27554',
    'catalog': 'ed2c23215f583a291f0fb27acf2150ee10c37973cec29c2fc0f4348ecedf7df5',
    'order': '1a0d6603cc61e932c99a420a2ff0a0e41f2479e792b09ccd9af79c2dffece71e',
    'listen': 'e9ca7d3badfba1faf9cc6dfa6ef19e3e3135d8178da1f6b4aad708b9326bd2f1',
    'apk': 'b70a983320e7de5b5428101da90cee51b1b0f2cd60a1eec8f280bc9936dba820',
    'payload': '37d684fe8f58b7453b21bb75a52c0041205dbf629361c9681964218d98b42f98',
    MASTER: '4aff3f30f96b1dd6db5602eb40c26bc830938ae7cd8a713d34b86ff95b7f3300',
}


def require(ok, why):
    if not ok:
        raise ValueError(why)


def regular(path, directory=False):
    for component in [*reversed(path.parents), path]:
        info = component.lstat()
        require(not stat.S_ISLNK(info.st_mode) and not getattr(info, 'st_file_attributes', 0)
                & stat.FILE_ATTRIBUTE_REPARSE_POINT, 'Link or junction: ' + str(component))
    require(stat.S_ISDIR(info.st_mode) if directory else stat.S_ISREG(info.st_mode) and info.st_nlink == 1,
            'Unexpected file type: ' + str(path))
    return path


def digest(path):
    return sha256(regular(path).read_bytes()).hexdigest()


def save(path, data):
    path.parent.mkdir(exist_ok=True, parents=True)
    with path.open('xb') as stream:
        stream.write(data)


def pretty(obj):
    return json.dumps(obj, indent=2, sort_keys=True, ensure_ascii=False).encode() + b'\n'


def safe(name):
    for part in name.split('/'):
        require(re.fullmatch(r'[\w.-]+', part) and not part.endswith('.') and
                not re.fullmatch(r'(?i:con|prn|aux|nul|com\d|lpt\d)', part.split('.')[0]),
                'Unsafe path ' + name)
    return name


def write_zip(path, entries):
    with ZipFile(path, 'x') as output:
        for name in sorted(entries):
            info = ZipInfo(safe(name))
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o600) << 16
            output.writestr(info, entries[name], compress_type=ZIP_DEFLATED if path.name == 'source.zip' else 0)


def read_zip(path):
    with ZipFile(path) as bundle:
        records = bundle.infolist()
        require(len(records) <= 2000 and sum(i.file_size for i in records) <= 256 * 2**20, 'Oversize ZIP')
        names = set()
        for i in records:
            require(safe(i.orig_filename) == i.filename and i.filename.casefold() not in names and
                    stat.S_ISREG(i.external_attr >> 16) and not i.extra and not i.comment,
                    'Ambiguous ZIP member ' + i.filename)
            names.add(i.filename.casefold())
        return {i.filename: bundle.read(i) for i in records}


CORE = """
.gitignore .oxlintrc.json index.html package.json package-lock.json tsconfig.json
tsconfig.app.json tsconfig.node.json vite.config.ts
public/_headers public/favicon.svg public/icons.svg
public/listen.svg public/manifest.json public/audio/manifest.json public/audio/manifest-v2.json
docs/editorial/daily-listening.md docs/pilot/README.md
tools/catalog/export-catalog.mjs tools/catalog/catalog.mjs tools/chapters/build.mjs
tests/integration/listen.mjs tools/archive/archive.py tools/archive/inputs.py
tools/android-catalog/reference.mjs tools/short-series/build.mjs tools/short-series/check.mjs
tools/android/assets.mjs tools/android/audit.py
tools/series/series.mjs tools/series/restore.mjs tools/series/preview.mjs
tools/series/verify.py tools/series/evidence_controls.py tools/series/audio_audit.py
tests/device/mixer.py tests/device/audit_output.py tests/native/run.py
tools/series/gpu_batch.py tools/series/local_xpu.py tools/gpu/produce_gpu.py
tools/mastering/render.py tools/mastering/master.py tools/synthesis/produce.py tools/synthesis/worker.py
tools/observation/rubric.json src/data/recording-titles.json
content/daily/bookstore.txt content/daily/bakery.txt content/daily/metadata.json
content/daily/review.md content/daily/listening.json
""".split()
FOLDERS = {
    'src': {'.tsx', '.ts', '.css', '.mjs'}, 'android/pilot': {'.java', '.ps1', '.xml'},
    'docs/pilot/p0': {'.md'},
    **{d: {'.py', '.mjs', '.js', '.ps1', '.ts', '.html', '.java', '.xml'}
       for d in ['tools/daily',
                 'tools/recovery',
                 'tests/acceptance',
                 'tests/audio',
                 'tools/series',
                 'tests/device',
                 'tests/media-controls',
                 'tools/observation',
                 'tools/android',
                 'tests/native']},
}


def source_files(masters):
    names = set(CORE)
    names.update(k for k in masters if k.startswith('content/short-'))
    for folder, extensions in FOLDERS.items():
        for p in (ROOT / folder).rglob('*'):
            if p.suffix in extensions and p.is_file():
                names.add(p.relative_to(ROOT).as_posix())
    for filename in ('pronunciation.json', 'edits.json', 'approval.json'):
        if (ROOT / 'content/daily' / filename).exists():
            names.add('content/daily/' + filename)
    files = {}
    for name in sorted(names):
        data = regular(ROOT / safe(name)).read_bytes()
        text = data.decode('utf-8-sig')
        require('\x00' not in text and not re.search(
            r'(?i)(?:[a-z]:[\\/](?!/)users|/[u]sers/[^/\s]+/|data:audio/[^,]+;base64,[a-z0-9/+]{40,}|'
            r'-----BEGIN [A-Z ]*PRIVATE KEY-----|https?://[^/\s]*@|\bBearer\s+[\w.-]{10,}|'
            r'(?:password|secret|api[_-]?key|access[_-]?token)["\s]*[:=]\s*["\x27]?[\w-]{8,}|'
            r'\bsk-[a-z0-9_-]{20,}|[\w.+-]+@[\w-]+\.[a-z]{2,})', text), 'Sensitive input: ' + name)
        require(name not in masters or data == masters[name], 'Reviewed text changed: ' + name)
        files[name] = data
    return files


def legacy_names(source):
    urls = json.loads(source['public/audio/manifest-v2.json'])['files']
    require(len(set(urls)) == len(urls) == 85 and
            all(re.fullmatch(r'/audio/[\w-]+/[\w-]+\.mp3', u) for u in urls), 'Unexpected site audio')
    return {'public' + u for u in urls}


def npm_paths(source, installed):
    locked = json.loads(source['package-lock.json'])['packages']
    paths = set()
    for name in installed:
        entry = locked[name]
        require(name.startswith('node_modules/') and entry['integrity'].startswith('sha512-'), 'Unpinned npm input')
        key = b64decode(entry['integrity'][7:], validate=True).hex()
        paths.add('sha512/' + key[:2] + '/' + key[2:4] + '/' + key[4:])
    require(all(not k or k in installed or v.get('optional') for k, v in locked.items()), 'Incomplete npm set')
    return paths


def fingerprint(index):
    return sha256(json.dumps(index, sort_keys=True).encode()).hexdigest()


def web(run):
    site = run / 'site'
    files = {f.relative_to(site).as_posix(): digest(f) for f in site.rglob('*') if f.is_file()}
    require(fingerprint(files) == EXPECTED['site'], 'Protected Web site mismatch')
    require(digest(run / 'chapter-order.json') == EXPECTED['order'] and
            digest(run / 'input/catalog.json') == EXPECTED['catalog'], 'Wrong 36-track selection')
    return files


def payload(path):
    with ZipFile(path) as apk:
        items = {k: sha256(apk.read(k)).hexdigest() for k in apk.namelist() if k != 'META-INF/ANDROIDD.RSA'}
        require(len(items) + 1 == len(apk.namelist()) and 'META-INF/ANDROIDD.RSA' in apk.namelist() and
                fingerprint(items) == EXPECTED['payload'], 'Different APK contents')
        return items


def check_story(files, hashes, source):
    require(files.keys() == STORY_FILES, 'Unexpected comparison media')
    records = json.loads(source['content/daily/listening.json'])
    topics = json.loads(source['content/daily/metadata.json'])
    expected = {}
    for topic in TOPICS:
        record = records[topic]
        for label, field in [('A', 'mixSha256'), ('B', 'sha256')]:
            name = topic + '/' + label
            sheet = json.loads(files[name + '.json'])
            expected[name] = sha256(files[name + '.mp3']).hexdigest()
            require(sheet['sha256'] == record[field] == expected[name], 'Changed track: ' + name)
            if label == 'A':
                require([p['id'] for p in sheet['parts']] == topics[topic]['originals'], 'Wrong mix order')
            else:
                copy = source[f'content/daily/{topic}.txt'].decode('utf-8-sig').splitlines()
                require(sheet['episodeId'] == topic and sheet['job'] == record['job'] and
                        sheet['status'] == 'internal-ai-reviewed' and sheet['scope'] == 'internal' and
                        [c['text'] for c in sheet['cues']] == [line.strip() for line in copy if line.strip()],
                        'Wrong reviewed story: ' + topic)
                # Undo only pair.py's presentation fields. Restore the exact
                # pending-listen sheet pinned by the separate review record.
                original = {k: v for k, v in sheet.items() if k not in ('job', 'scope', 'lufs', 'truePeakDb')}
                original.update(status='pending-listen', audioUrl=topic + '.mp3')
                raw = (json.dumps(original, ensure_ascii=False, indent=2) + '\n').encode()
                require(sha256(raw).hexdigest() == record['metadataSha256'], 'Changed cue sheet: ' + topic)
    require(len(set(expected.values())) == 4 and re.fullmatch('[a-f0-9]{64}', hashes['html']) and
            hashes == {**expected, 'html': hashes['html']}, 'Wrong HTML media hashes')


def pack(cache, story):
    sys.path.insert(0, str(ROOT / 'tools/archive'))
    import archive
    masters, tracks, version = archive.snapshot(WEB)
    require(len(tracks) == 36 and version == 'short-08', 'Unexpected production set')
    site = web(WEB)
    require(digest(PREVIOUS / 'input/catalog.json') == EXPECTED['catalog'] and
            digest(PREVIOUS / 'chapter-order.json') == EXPECTED['order'] and
            digest(PREVIOUS / 'listen.mp3') == EXPECTED['listen'], 'Wrong audition reference')
    require(digest(APK) == EXPECTED['apk'], 'Wrong APK reference')
    source = source_files(masters)
    installed = sorted(json.loads(regular(ROOT / 'node_modules/.package-lock.json').read_bytes())['packages'])
    legacy = {k: regular(ROOT / k).read_bytes() for k in legacy_names(source)}
    require(all(sha256(v).hexdigest() == site[k[7:]] for k, v in legacy.items()), 'Changed legacy audio')
    base = ROOT / '.vitest/p0-recovery'
    subprocess.run(['git', 'check-ignore', '-q', '--', '.vitest/p0-recovery/'], cwd=ROOT, check=True)
    regular(base.parent, True)
    base.mkdir(exist_ok=True)
    out = Path(tempfile.mkdtemp(prefix='set-', dir=regular(base, True)))
    print('Packing', out, flush=True)
    write_zip(out / 'source.zip', source)
    write_zip(out / 'public-audio.zip', legacy)
    write_zip(out / 'npm-win-x64.zip', {k: regular(cache / '_cacache/content-v2' / k).read_bytes()
                                        for k in npm_paths(source, installed)})
    save(out / MASTER, regular(ROOT / 'local-tts/audition-archive/m3-private' / MASTER).read_bytes())
    save(out / 'recover.py', source['tools/recovery/recover.py'])
    parts = PARTS.copy()
    hashes = None
    if story:
        story = story.absolute()
        require(story.parent == ROOT / '.vitest/p0-lead' and re.fullmatch('listen-[a-zA-Z0-9_-]+', story.name),
                'Pass a private .vitest/p0-lead/listen-* directory')
        hashes = json.loads(regular(story / 'hashes.json').read_bytes())
        require(digest(story / 'index.html') == hashes['html'], 'Wrong comparison HTML')
        files = {k: regular(ROOT / '.vitest/p0-story' / k).read_bytes() for k in STORY_FILES}
        check_story(files, hashes, source)
        write_zip(out / 'story.zip', files)
        parts.add('story.zip')
    manifest = dict(format='p0-internal-1', sha256={name: digest(out / name) for name in parts},
                    sources={k: sha256(v).hexdigest() for k, v in source.items()}, installed=installed,
                    site=site, apkPayload=payload(APK), expected=EXPECTED, storyHashes=hashes)
    save(out / 'manifest.json', pretty(manifest))
    key = digest(out / 'manifest.json')
    verify(out, key, True)
    save(out / 'manifest.sha256', (key + '  manifest.json\n').encode())
    print(key)
    print(out.relative_to(ROOT).as_posix())


def verify(folder, key, current=False):
    raw = regular(folder / 'manifest.json').read_bytes()
    require(sha256(raw).hexdigest() == key, 'Wrong manifest SHA-256')
    m = json.loads(raw)
    parts = PARTS | ({'story.zip'} if m['storyHashes'] else set())
    require(m['format'] == 'p0-internal-1' and m['expected'] == EXPECTED and
            m['sha256'].keys() == parts and m['sha256'][MASTER] == EXPECTED[MASTER] and
            m['sha256']['recover.py'] == digest(SCRIPT), 'Wrong release or launcher')
    # Verify the exact bytes we parse, so a later replacement cannot change
    # what is extracted after the digest was checked.
    def authenticated(name):
        from io import BytesIO
        data = regular(folder / name).read_bytes()
        require(sha256(data).hexdigest() == m['sha256'][name], 'Corrupt part: ' + name)
        return BytesIO(data)
    authenticated('recover.py')
    authenticated(MASTER)
    source = read_zip(authenticated('source.zip'))
    require({k: sha256(v).hexdigest() for k, v in source.items()} == m['sources'] and
            source['tools/recovery/recover.py'] == SCRIPT.read_bytes(), 'Source mismatch')
    public = read_zip(authenticated('public-audio.zip'))
    require(public.keys() == legacy_names(source) and fingerprint(m['site']) == EXPECTED['site'] and
            fingerprint(m['apkPayload']) == EXPECTED['payload'] and
            all(sha256(v).hexdigest() == m['site'][k[7:]] for k, v in public.items()), 'Wrong baseline')
    npm = read_zip(authenticated('npm-win-x64.zip'))
    require(npm.keys() == npm_paths(source, m['installed']) and
            all(sha512(v).hexdigest() == k[7:].replace('/', '') for k, v in npm.items()), 'npm cache mismatch')
    if current:
        require(source == source_files(read_zip(folder / MASTER)), 'Current project differs from source ZIP')
        require(all(regular(ROOT / k).read_bytes() == v for k, v in public.items()), 'Changed local audio')
    story = {}
    if m['storyHashes']:
        story = read_zip(authenticated('story.zip'))
        check_story(story, m['storyHashes'], source)
        if current:
            require(all(regular(ROOT / '.vitest/p0-story' / k).read_bytes() == v for k, v in story.items()),
                    'Changed local comparison')
        print('Checked 4 private comparison tracks and their cue sheets')
    print(f'Checked {len(source)} source files, {len(public)} legacy MP3s, {len(npm)} npm tarballs, 36 masters', flush=True)
    return source, public, npm, story, m


def restore(folder, key):
    source, public, npm, story, m = verify(folder, key)
    # The set is immutable. Use a fresh sibling, even when run without a checkout.
    work = Path(tempfile.mkdtemp(prefix='restore-', dir=folder.parent))
    print('Recovery directory', work, flush=True)
    app = work / 'app'
    for entries in (source, public):
        for name, data in entries.items():
            save(app / name, data)
    cache = work / 'cache'
    for name, data in npm.items():
        save(cache / '_cacache/content-v2' / name, data)
    media = app / '.vitest/m3-archive' / MASTER
    save(media, regular(folder / MASTER).read_bytes())
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith(
        ('M1B_', 'VITE_', 'NODE_', 'NPM_', 'GIT_', 'JAVA_TOOL_OPTIONS', '_JAVA_OPTIONS'))}
    env.update(PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1', NPM_CONFIG_CACHE=str(cache),
               NPM_CONFIG_USERCONFIG=str(work / 'empty.npmrc'))

    def run(*cmd):
        print('Running', *cmd[:3], flush=True)
        process = subprocess.run(cmd, cwd=app, env=env, capture_output=True)
        if process.returncode:
            print((process.stdout + process.stderr).decode('utf8', errors='replace')[-6000:], file=sys.stderr)
            process.check_returncode()

    run(sys.executable, '-B', 'tools/archive/archive.py', 'verify', media, '--sha256', EXPECTED[MASTER])
    for name, data in read_zip(media).items():
        if name.startswith('.vitest/short-'):
            save(app / name, data)
        elif name.startswith('content/'):
            require(source.get(name) == data, 'Wrong editorial source: ' + name)
    npm_cli = Path(shutil.which('node')).parent / 'node_modules/npm/bin/npm-cli.js'
    run('node', npm_cli, 'ci', '--offline', '--ignore-scripts', '--no-fund', '--no-audit',
        '--logs-max=0', '--update-notifier=false')
    installed = json.loads((app / 'node_modules/.package-lock.json').read_bytes())['packages']
    require(sorted(installed) == m['installed'], 'Changed installed dependency set')
    run('node', 'tools/short-series/build.mjs', '--with-short-08')
    radio = app / '.vitest/radio-internal'
    rebuilt, = radio.glob('run-*')
    require(web(rebuilt) == m['site'], 'Rebuilt site mismatch')
    run('node', 'tests/integration/listen.mjs', rebuilt)
    require(digest(rebuilt / 'listen.mp3') == EXPECTED['listen'], 'Audition mismatch')
    run('node', 'tools/daily/audition.mjs', rebuilt.name)
    daily, = radio.glob('daily-*')
    mixes = {name: digest(daily / name / 'listen.mp3') for name in ('bakery', 'bookstore')}
    records = json.loads(source['content/daily/listening.json'])
    require(all(h == records[k]['mixSha256'] for k, h in mixes.items()), 'Daily audition mismatch')
    comparison = None
    if story:
        for name, data in story.items():
            save(app / '.vitest/p0-story' / name, data)
        run('node', 'tests/acceptance/listen.mjs')
        page, = (app / '.vitest/p0-lead').glob('listen-*')
        require(json.loads((page / 'hashes.json').read_bytes()) == m['storyHashes'] and
                digest(page / 'index.html') == m['storyHashes']['html'], 'Different comparison HTML')
        comparison = page.relative_to(work).as_posix()

    # A public build must reject the private catalog before clearing its output.
    sentinel = app / 'release-probe/keep.txt'
    save(sentinel, b'untouched')
    probe = subprocess.run(['node', 'node_modules/vite/bin/vite.js', 'build', '--mode', 'public-release',
                            '--outDir', sentinel.parent, '--emptyOutDir'], cwd=app, capture_output=True,
                           env={**env, 'M1B_CATALOG': str(rebuilt / 'input')})
    require(probe.returncode and b'Public release requires an explicit public M1B_CATALOG' in probe.stderr
            and list(sentinel.parent.iterdir()) == [sentinel] and sentinel.read_bytes() == b'untouched',
            'Failed private release check')
    run('pwsh', '-NoProfile', '-NonInteractive', '-File', 'android/pilot/build.ps1',
        '-Mode', 'series', '-Site', rebuilt / 'site')
    apk, = (app / '.vitest/native-lead').glob('series-*/ConceptRadio-series.apk')
    require(payload(apk) == m['apkPayload'], 'Rebuilt APK payload mismatch')
    order = json.loads((rebuilt / 'chapter-order.json').read_bytes())
    report = dict(passed=True, manifest=key, sources=len(source), deps=len(installed), legacyAudio=len(public),
                  tracks=len(order), cues=sum(len(t['cues']) for t in order),
                  seconds=round(sum(t['duration'] for t in order), 3), siteFiles=len(m['site']),
                  run=rebuilt.relative_to(work).as_posix(), daily=daily.relative_to(work).as_posix(),
                  story=comparison, storyHashes=m['storyHashes'],
                  mixSha256=mixes, publicBuildBlocked=True, apk=apk.relative_to(work).as_posix(),
                  apkSha256=digest(apk), identicalApkEntries=len(m['apkPayload']), expected=EXPECTED)
    save(work / 'report.json', pretty(report))
    print(pretty(report).decode())
    print(work / 'report.json')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    p = commands.add_parser('pack')
    p.add_argument('--cache', type=Path, default=Path(os.getenv('LOCALAPPDATA', '.')) / 'npm-cache')
    p.add_argument('--story', type=Path, help='Include the private comparison for .vitest/p0-lead/listen-*')
    for cmd in ('verify', 'restore'):
        p = commands.add_parser(cmd)
        p.add_argument('folder', type=Path)
        p.add_argument('sha256', help='Trusted SHA-256 of manifest.json')
        if cmd == 'verify':
            p.add_argument('--current', action='store_true', help='Also compare current checkout inputs')
    args = parser.parse_args()
    if args.action == 'pack':
        pack(args.cache.absolute(), args.story)
    elif args.action == 'verify':
        verify(args.folder.absolute(), args.sha256, args.current)
    else:
        restore(args.folder.absolute(), args.sha256)


if __name__ == '__main__':
    main()
