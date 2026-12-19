"""Local checks only. All mutated data lives in memory or in the ignored scratch root."""
import json
import os
from pathlib import Path
import stat
import subprocess
import tempfile
import unittest
from unittest.mock import patch
import warnings
from zipfile import ZipFile, ZipInfo

import archive
from inputs import CATALOG, INDEX, ORDER, compact, parse, validate

RUN = archive.ROOT / '.vitest/radio-internal/run-s3zKNs'


class Recovery(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        archive.BASE.mkdir(exist_ok=True)
        sandbox = tempfile.TemporaryDirectory(dir=archive.local(archive.BASE, True), prefix='test-')
        cls.addClassCleanup(sandbox.cleanup)
        isolated_base = patch.object(archive, 'BASE', Path(sandbox.name))
        isolated_base.start()
        cls.addClassCleanup(isolated_base.stop)
        cls.work = archive.scratch('negative-')
        cls.zip = archive.pack(RUN)
        cls.files, cls.tracks, cls.version = archive.verify(cls.zip)

    def test_isolated_restore_and_recompile(self):
        # Prohibit consultation of the production folders during restore.
        def isolated(path, directory=False):
            path = Path(path)
            if path != archive.BASE.parent and not path.is_relative_to(archive.BASE):
                raise AssertionError('read outside archive root')
            return original(path, directory)
        original = archive.local
        with patch.object(archive, 'local', isolated):
            target = archive.restore(self.zip)
        self.assertEqual(len(self.tracks), 10)
        self.assertIn('content/short-05/confirmation-bias-v2.txt', self.files)
        self.assertNotIn('content/short-05/confirmation-bias.txt', self.files)
        self.assertEqual(sum(k.endswith('.mp3') for k in self.files), 10)
        self.assertTrue(all(not k.endswith(('.wav', '.apk', '.p12', '.log', '.py')) for k in self.files))
        for name, data in self.files.items():
            self.assertEqual((target / name).read_bytes(), data)
        compiled = json.loads(subprocess.check_output([
            'node', 'tools/catalog/catalog.mjs', 'compile', target / 'run/input'],
            cwd=archive.ROOT))
        by_key = {(x['episodeId'], x['revision']): x for x in compiled['episodes']}
        self.assertEqual([by_key[(s['episodeId'], s['revision'])] for s in compiled['series']['steps']],
                         parse(self.files[ORDER]))
        self.assertEqual(archive.file_sha(self.zip), archive.file_sha(archive.pack(RUN)))

    def test_different_recording_script_or_approval(self):
        for name, replacement, message in [
            (self.tracks[0][0], self.files[self.tracks[1][0]], 'audio mismatch'),
            ('content/short-05/confirmation-bias-v2.txt',
             (archive.ROOT / 'content/short-05/confirmation-bias.txt').read_bytes(), 'script mismatch'),
            ('content/short-02/review.md', b'private note C:/Users/test/private', 'sensitive text'),
            ('content/short-05/review.md', b'api_key=not-a-real-key', 'sensitive text'),
            ('content/short-05/review.md', b'/home/user/file', 'machine path'),
        ]:
            with self.subTest(name=name), self.assertRaisesRegex(ValueError, message):
                validate(lambda k, opt: replacement if k == name else self.files.get(k))
        for name, keys, replacement, message in [
            (INDEX, ('chapters', 2, 'revision'), 'old', 'index mismatch'),
            (ORDER, (0, 'revision'), 'old', 'compiled chapter mismatch'),
            (CATALOG, ('episodes', 0, 'quality'), 'unchecked', 'unapproved'),
            ('content/short-05/approval.json', ('episodes','externality','sheetSha256'), '0'*64, 'editorial'),
            ('content/short-05/metadata.json', (0,'title'), 'changed', 'editorial'),
            ('.vitest/short-03/anchoring-effect.json', ('cues',0,'end'), 0, 'original cue sheet'),
        ]:
            changed = parse(self.files[name])
            obj = changed
            for key in keys[:-1]:
                obj = obj[key]
            obj[keys[-1]] = replacement
            with self.subTest(name=name), self.assertRaisesRegex(ValueError, message):
                validate(lambda k, opt: compact(changed) if k == name else self.files.get(k))

    def test_zip_and_paths(self):
        with self.assertRaisesRegex(ValueError, 'digest mismatch'):
            archive.verify(self.zip, '0'*64)
        for n, (name, kind, expected) in enumerate([
            ('../escape', stat.S_IFREG, 'unsafe member'),
            ('/absolute', stat.S_IFREG, 'unsafe member'),
            ('C:/escape', stat.S_IFREG, 'unsafe member'),
            ('bad\\name', stat.S_IFREG, 'unsafe member'),
            ('CON.txt', stat.S_IFREG, 'unsafe member'),
            ('manifest.json', stat.S_IFREG, 'duplicate'),
            ('Manifest.json', stat.S_IFREG, 'duplicate'),
            ('link', stat.S_IFLNK, 'unexpected ZIP entry'),
            ('unlisted.txt', stat.S_IFREG, 'unlisted file'),
        ]):
            candidate = self.work / 'attack.zip'
            candidate.write_bytes(self.zip.read_bytes())
            with ZipFile(candidate, 'a') as z, warnings.catch_warnings():
                warnings.simplefilter('ignore', UserWarning)
                info = ZipInfo(name)
                info.filename = name  # ZipInfo otherwise normalizes backslashes on Windows.
                info.create_system = 3
                info.external_attr = (kind | 0o600) << 16
                z.writestr(info, b'outside')
            with self.subTest(case=n), self.assertRaisesRegex(ValueError, expected):
                archive.restore(candidate, archive.file_sha(candidate))
        self.assertFalse((self.work / 'escape').exists())
        candidate.unlink()

    def test_manifest_binds_review_and_required_files(self):
        for skip in (True, False):
            candidate = self.work / 'broken.zip'
            with ZipFile(self.zip) as source, ZipFile(candidate, 'w') as bundle:
                for info in source.infolist():
                    if info.filename == 'content/short-05/review.md':
                        if not skip:
                            bundle.writestr(info, b'replaced')
                    else:
                        bundle.writestr(info, source.read(info))
            with self.assertRaises((ValueError, KeyError)):
                archive.verify(candidate, archive.file_sha(candidate))
        candidate.unlink()

    def test_reparse_and_hardlink(self):
        source = self.work / 'private.txt'
        source.write_bytes(b'fixture')
        alias = self.work / 'alias.txt'
        os.link(source, alias)
        with self.assertRaisesRegex(ValueError, 'regular file'):
            archive.local(alias)
        alias.unlink()
        if os.name == 'nt':
            # Windows junctions often work without the symbolic link privilege.
            folder = self.work / 'hidden'
            folder.mkdir()
            alias = self.work / 'junction'
            subprocess.run(['powershell.exe', '-NoProfile', '-NonInteractive', '-Command',
                            'New-Item -ItemType Junction -Path junction -Target (Get-Item hidden).FullName | Out-Null'],
                           check=True, cwd=self.work)
            with self.assertRaisesRegex(ValueError, 'junctions'):
                archive.local(alias, True)
            alias.rmdir()
        else:
            alias.symlink_to(source)
            with self.assertRaisesRegex(ValueError, 'links'):
                archive.local(alias)
            alias.unlink()


if __name__ == '__main__':
    unittest.main(verbosity=2)
