"""Offline content checks. ZIP fixtures here are not installable APKs."""
import copy
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[2]
TOOLS = ROOT / 'tools/android'
WORK = ROOT / '.vitest/m3-catalog'
SIX = ROOT / os.environ.get('PILOT_SIX_SITE', '.vitest/radio-internal/run-x8Rg50/site')
LONG = ROOT / os.environ.get('PILOT_LONG_SITE', '.vitest/m1b-long/site')


def read(path):
    return json.loads(path.read_bytes())


def invoke(args, reason=None):
    result = subprocess.run(args, cwd=ROOT, capture_output=True)
    message = result.stderr.decode(errors='replace')
    if reason:
        if not result.returncode or reason not in message:
            raise AssertionError(f'Expected rejection for {reason}, got {result.returncode} {message[:600]}')
    elif result.returncode:
        raise AssertionError(message[:1500])


class Catalog(unittest.TestCase):
    def setUp(self):
        WORK.mkdir(parents=True, exist_ok=True)
        scratch = tempfile.TemporaryDirectory(dir=WORK)
        self.addCleanup(scratch.cleanup)
        self.run_dir = Path(scratch.name)

    def assets(self, mode, site, reason=None):
        folder = Path(tempfile.mkdtemp(dir=self.run_dir))
        invoke(['node', TOOLS / 'assets.mjs', mode, site, folder], reason)
        return folder

    def audit(self, site, folder, queue, reason=None, audio=None):
        package = self.run_dir / 'probe.zip'
        with ZipFile(package, 'w') as z:
            z.writestr('classes.dex', b'fixture')
            z.writestr('assets/queue.json', json.dumps(queue))
            for file in folder.glob('*.mp3'):
                path = 'assets/' + file.name
                if file.name == 'track-00.mp3' and audio == 'replace':
                    z.writestr(path, b'replaced')
                elif file.name == 'track-00.mp3' and audio == 'compress':
                    z.write(file, path, compress_type=ZIP_DEFLATED)
                else:
                    z.write(file, path)
        invoke([sys.executable, '-B', TOOLS / 'audit.py', package, site], reason)

    def subset(self, size, review=False):
        run = Path(tempfile.mkdtemp(dir=self.run_dir))
        site = run / 'site'
        (site / 'episodes').mkdir(parents=True)
        (site / 'm1b-chapters').mkdir()
        rows = read(SIX.parent / 'chapter-order.json')[:size]
        index = read(SIX / 'm1b-chapters/index.json')
        index['chapters'] = index['chapters'][:size]
        for row in rows:
            name = row['audioUrl'].lstrip('/')
            shutil.copyfile(SIX / name, site / name)
        if review:
            shutil.copytree(SIX.parent / 'input', run / 'input')
        (run / 'chapter-order.json').write_text(json.dumps(rows))
        (site / 'm1b-chapters/index.json').write_text(json.dumps(index))
        return site

    def test_six_progress_and_shared_concept(self):
        folder = self.assets('six', SIX)
        queue = read(folder / 'queue.json')
        self.assertEqual(queue['version'], 'six-c1889ee8983bb18f')
        self.assertEqual([x['key'] for x in queue['tracks'][-2:]], ['sunk-cost', 'loss-aversion'])
        self.assertEqual(len({x['termId'] for x in queue['tracks'][-2:]}), 1)
        self.audit(SIX, folder, queue)

    def test_long_without_reading(self):
        folder = self.assets('long', LONG)
        queue = read(folder / 'queue.json')
        self.assertEqual(queue['version'], 'long-a86f98c21672bdc8')
        self.assertEqual(len(queue['tracks']), 33)
        self.assertTrue(all(not {'sources', 'deconstruct', 'cues'}.intersection(t) for t in queue['tracks']))
        self.audit(LONG, folder, queue)

    def test_series_is_not_count_dispatched(self):
        for count in (1, 2, 4, 6):
            with self.subTest(count=count):
                site = self.subset(count)
                if count == 1:
                    # Difference by less than a millisecond across sample rates.
                    path = site / 'm1b-chapters/index.json'
                    index = read(path)
                    index['chapters'][0]['end'] += .0004
                    path.write_text(json.dumps(index))
                folder = self.assets('series', site)
                queue = read(folder / 'queue.json')
                self.assertEqual(len(queue['tracks']), count)
                self.assertEqual(queue['tracks'][0]['durationMs'], 39006)
                self.audit(site, folder, queue)

    def test_staged_media_and_source_rejection(self):
        site = self.subset(1)
        path = site.parent / 'chapter-order.json'
        original = read(path)
        for field, value, why in [
            ('approval', 'draft', 'Invalid episode metadata'),
            ('sources', [{'title':'test', 'url':'http://example.org/'}], 'Invalid source'),
            ('scriptSha256', 'a'*64, 'Script mismatch'),
            ('cues', [dict(original[0]['cues'][0], start=1)], 'Invalid episode cue'),
        ]:
            with self.subTest(field=field):
                path.write_text(json.dumps([{**original[0], field:value}]))
                self.assets('series', site, why)
        path.write_text(json.dumps(original))
        (site / original[0]['audioUrl'].lstrip('/')).write_bytes(b'wrong')
        self.assets('series', site, 'Source recording mismatch')
        site = self.subset(6, review=True)
        path = site.parent / 'chapter-order.json'
        order = read(path)
        order[1]['sources'][0]['url'] = 'https://example.org/changed'
        path.write_text(json.dumps(order))
        self.assets('six', site, 'Review package mismatch')

    def test_order_and_index_rejection(self):
        site = self.subset(2)
        path = site / 'm1b-chapters/index.json'
        index = read(path)
        self.assets('six', site, 'Wrong chapter count')
        for field, value, reason in [
            ('key', index['chapters'][0]['key'], 'Repeated key'),
            ('start', 0, 'Chapter gap'),
            ('end', 10000, 'Chapter duration mismatch'),
            ('revision', 'different-cut', 'different-cut'),
        ]:
            with self.subTest(field=field):
                altered = copy.deepcopy(index)
                altered['chapters'][1][field] = value
                path.write_text(json.dumps(altered))
                self.assets('series', site, reason)
        path.write_text(json.dumps(dict(index, chapters=[])))
        self.assets('series', site, 'Empty Web index')

    def test_apk_tampering(self):
        site = self.subset(2)
        folder = self.assets('series', site)
        original = read(folder / 'queue.json')
        for field, value in [('cues', []), ('sources', []), ('deconstruct', ['wrong']),
                             ('unexpected', 'private'),
                             ('title','wrong'), ('durationMs',1), ('revision','wrong')]:
            with self.subTest(field=field):
                queue = copy.deepcopy(original)
                queue['tracks'][0][field] = value
                self.audit(site, folder, queue, 'Queue metadata mismatch')
        self.audit(site, folder, dict(original, version='series-0000'), 'Queue version mismatch')
        self.audit(site, folder, original, 'Source recording mismatch', 'replace')
        self.audit(site, folder, original, 'uncompressed asset', 'compress')


if __name__ == '__main__':
    unittest.main(verbosity=2)
