"""Offline short-series archive. No network, implicit file discovery or in-place restore."""
import argparse
import hashlib
from pathlib import Path
import re
import stat
import subprocess
import sys
import tempfile
from zipfile import ZIP_STORED, ZipFile, ZipInfo, BadZipFile

from inputs import RUN, check, compact, sha, validate

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / '.vitest/m3-archive'
LIMIT = 512 * 1024 * 1024
MANIFEST = 'manifest.json'


def member(name):
    check(0 < len(name) < 240, 'invalid member length')
    for part in name.split('/'):
        check(re.fullmatch(r'[a-zA-Z0-9_.-]+', part) and not part.endswith('.') and
              not re.fullmatch(r'(?i:con|prn|aux|nul|com[0-9]|lpt[0-9])', part.split('.')[0]),
              'unsafe member path')
    return name


def local(path, directory=False):
    """Check every component before opening it, including Windows junctions."""
    path = Path(path).absolute()
    parts = path.relative_to(ROOT).parts
    member('/'.join(parts))
    current = ROOT
    for part in parts:
        current /= part
        info = current.lstat()
        check(not stat.S_ISLNK(info.st_mode) and
              not getattr(info, 'st_file_attributes', 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT,
              'links and junctions are forbidden')
        if current != path or directory:
            check(stat.S_ISDIR(info.st_mode), 'expected directory')
        else:
            check(stat.S_ISREG(info.st_mode) and info.st_nlink == 1, 'expected private regular file')
    return current


def scratch(prefix):
    local(BASE.parent, True)
    if not BASE.exists():
        BASE.mkdir(mode=0o700)
    local(BASE, True)
    directory = Path(tempfile.mkdtemp(prefix=prefix, dir=BASE))
    result = subprocess.run(['git', 'check-ignore', '-q', '--', directory.relative_to(ROOT).as_posix() + '/'],
                            cwd=ROOT)
    check(result.returncode == 0, 'output directory is not ignored by Git')
    return local(directory, True)


def file_sha(path):
    digest = hashlib.sha256()
    with local(path).open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def snapshot(run):
    run = local(run, True)
    check(run.parent == ROOT / '.vitest/radio-internal' and re.fullmatch('run-[a-zA-Z0-9_-]+', run.name),
          'expected .vitest/radio-internal/run-...')

    def read(name, optional):
        path = run / name[len(RUN):] if name.startswith(RUN) else ROOT / name
        try:
            return local(path).read_bytes()
        except FileNotFoundError:
            if not optional:
                raise
            return None

    files, tracks, index, version = validate(read)
    for master, path in tracks:
        for directory in ('input', 'site'):
            check(file_sha(run / directory / path) == sha(files[master]), 'stale recording: ' + path)
    combined = local(run / 'site' / index['url'].lstrip('/'))
    check(combined.stat().st_size == index['bytes'] and file_sha(combined) == index['sha256'],
          'combined Web input mismatch')
    return files, tracks, version


def manifest(files, tracks, version):
    return compact(dict(schema=1, scope='internal', version=version, tracks=len(tracks),
                        files={k: sha(files[k]) for k in sorted(files)}))


def pack(run):
    files, tracks, version = snapshot(run)
    files[MANIFEST] = manifest(files, tracks, version)
    check(sum(map(len, files.values())) < LIMIT - 1024 * 1024, 'archive too large')
    path = scratch('pack-') / ('radio-' + version + '.zip')
    with ZipFile(path, 'x', compression=ZIP_STORED) as bundle:
        for name in sorted(files):
            info = ZipInfo(member(name))  # fixed timestamps; omit host metadata
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o600) << 16
            bundle.writestr(info, files[name])
    digest = file_sha(path)
    verify(path, digest)
    with path.with_suffix('.zip.sha256').open('x', encoding='ascii', newline='\n') as sidecar:
        sidecar.write(digest + '  ' + path.name + '\n')
    print(version, len(tracks), 'tracks, ZIP SHA256', digest)
    print(path.relative_to(ROOT).as_posix())
    return path


def verify(path, expected=None):
    path = local(path)
    check(path.is_relative_to(BASE) and path.suffix == '.zip' and path.stat().st_size <= LIMIT,
          'place ZIP under .vitest/m3-archive')
    if expected is None:
        parts = local(path.with_suffix('.zip.sha256')).read_text(encoding='ascii').split()
        check(len(parts) == 2 and parts[1] == path.name, 'wrong checksum file')
        expected = parts[0]
    check(re.fullmatch('[a-f0-9]{64}', expected) and file_sha(path) == expected, 'ZIP digest mismatch')
    with ZipFile(path) as bundle:
        names = set()
        total = 0
        check(not bundle.comment and len(bundle.infolist()) <= 5000, 'unexpected ZIP structure')
        for info in bundle.infolist():
            name = member(info.orig_filename)
            check(name == info.filename and name.lower() not in names, 'duplicate or ambiguous path')
            names.add(name.lower())
            check(info.compress_type == ZIP_STORED and info.file_size == info.compress_size and
                  info.flag_bits == 0 and not info.extra and not info.comment and
                  stat.S_ISREG(info.external_attr >> 16), 'unexpected ZIP entry')
            total += info.file_size
            check(total <= LIMIT and info.file_size <= 64 * 1024 * 1024, 'entry too large')

        def read(name, optional):
            if optional and name.lower() not in names:
                return None
            return bundle.read(name)

        files, tracks, _, version = validate(read)
        check(set(bundle.namelist()) == set(files) | {MANIFEST}, 'unlisted file')
        check(bundle.read(MANIFEST) == manifest(files, tracks, version), 'manifest mismatch')
    return files, tracks, version


def restore(path, expected=None):
    files, tracks, version = verify(path, expected)
    target = scratch('restore-')
    # Never join a name supplied by ZipInfo. Only write the derived, verified list.
    for master, name in tracks:
        files['run/input/' + name] = files[master]
    for name, data in files.items():
        destination = target / member(name)
        destination.parent.mkdir(parents=True, exist_ok=True)
        local(destination.parent, True)
        with destination.open('xb') as output:
            output.write(data)
        check(file_sha(destination) == sha(data), 'restore mismatch')
    print(version, len(tracks), 'restored tracks')
    print(target.relative_to(ROOT).as_posix())
    return target


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    sub.add_parser('pack').add_argument('run')
    for command in ('verify', 'restore'):
        p = sub.add_parser(command)
        p.add_argument('zip')
        p.add_argument('--sha256')
    args = parser.parse_args()
    if args.command == 'pack':
        pack(args.run)
    elif args.command == 'restore':
        restore(args.zip, args.sha256)
    else:
        files, tracks, version = verify(args.zip, args.sha256)
        print(version, len(tracks), 'verified tracks,', len(files), 'verified files')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, BadZipFile, IndexError) as exc:
        sys.exit('Rejected: ' + str(exc))
