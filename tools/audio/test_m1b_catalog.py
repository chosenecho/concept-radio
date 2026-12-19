"""Offline package checks with real decoded clips. No write to the main site."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
if __package__:
    from .fixture_project import fixture_project
else:
    from fixture_project import fixture_project

CLI = 'tools/catalog/catalog.mjs'


@unittest.skipUnless(shutil.which('ffmpeg'), 'FFmpeg required for package tests')
class CatalogTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = fixture_project(cls)

    def test_isolated_site_with_nonempty_catalog(self):
        # The test tree has no original content, only the generated term rows and tone.
        (self.root / '.vitest').mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=self.root / '.vitest') as tmp:
            package = Path(tmp) / 'package'
            self.command(CLI, 'fixture', package)
            output = Path(tmp) / 'site'
            result = subprocess.run(
                ['node', str(ROOT / 'node_modules/vite/bin/vite.js'), 'build', '--outDir', str(output)],
                cwd=self.root, env={**os.environ, 'M1B_CATALOG': str(package)},
                capture_output=True, encoding='utf8')
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertTrue((output / 'index.html').is_file())
            self.assertFalse((output / 'catalog.json').exists())
            data = json.loads((package / 'catalog.json').read_text(encoding='utf8'))
            expected = {entry['audioUrl'].lstrip('/') for entry in data['episodes']}
            self.assertEqual(expected, {f.relative_to(output).as_posix() for f in (output / 'episodes').glob('*.mp3')})
            for url in expected:
                self.assertEqual((output / url).read_bytes(), (package / url).read_bytes())

    def test_release_build_blocks_private_audio_before_replacing_output(self):
        # Exercise the build half only. Never invoke the deployment command.
        scripts = json.loads((ROOT / 'package.json').read_text(encoding='utf8'))['scripts']
        self.assertEqual(scripts['deploy'], 'npm run build -- --mode public-release && wrangler deploy')
        (self.root / '.vitest').mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=self.root / '.vitest') as tmp:
            package = Path(tmp) / 'package'
            self.command(CLI, 'fixture', package)
            output = Path(tmp) / 'site'
            output.mkdir()
            sentinel = output / 'keep.txt'
            sentinel.write_text('keep', encoding='utf8')
            for source in ('', str(package)):
                with self.subTest(source=source):
                    result = subprocess.run(
                        ['node', str(ROOT / 'node_modules/vite/bin/vite.js'), 'build', '--mode', 'public-release',
                         '--outDir', str(output)], env={**os.environ, 'M1B_CATALOG': source},
                        cwd=self.root, capture_output=True, encoding='utf8')
                    self.assertNotEqual(result.returncode, 0)
                    self.assertIn('Public release requires an explicit public M1B_CATALOG', result.stderr)
                    self.assertEqual(list(output.iterdir()), [sentinel])

    def command(self, *args, error=None):
        result = subprocess.run(['node', *args], cwd=self.root, capture_output=True, encoding='utf8')
        if error:
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(error, result.stderr)
        else:
            self.assertEqual(result.returncode, 0, result.stderr)
            return json.loads(result.stdout)

    def test_internal_and_isolated_fixture(self):
        self.assertEqual(self.command(CLI, 'check')['seconds'], 100)
        (self.root / '.vitest').mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=self.root / '.vitest') as tmp:
            directory = Path(tmp) / 'package'
            result = self.command(CLI, 'fixture', directory)
            self.assertEqual(len(result['steps']), 3)
            manifest = directory / 'catalog.json'
            data = json.loads(manifest.read_text(encoding='utf8'))
            first = data['episodes'][0]
            first['privateNote'] = 'not for clients'
            first['sources'][0]['reviewer'] = 'private signer'
            manifest.write_text(json.dumps(data), encoding='utf8')
            compiled = self.command(CLI, 'compile', directory)
            self.assertNotIn('not for clients', str(compiled))
            self.assertNotIn('private signer', str(compiled))
            self.assertNotIn('production', str(compiled))
            self.assertEqual(compiled['version'], result['version'])
            first['production']['voice'] = 'new source'
            manifest.write_text(json.dumps(data), encoding='utf8')
            changed = self.command(CLI, 'check', directory)
            self.assertNotEqual(changed['version'], result['version'])
            self.assertNotEqual(changed['steps'][0]['revision'], result['steps'][0]['revision'])
            self.assertEqual(changed['steps'][1], result['steps'][1])

            first['duration'] += .5
            first['cues'][-1]['end'] = first['duration']
            manifest.write_text(json.dumps(data), encoding='utf8')
            self.command(CLI, 'check', directory, error='Decoded duration mismatch')
            first['cues'][0]['text'] += '不在成品里的文字'
            manifest.write_text(json.dumps(data), encoding='utf8')
            self.command(CLI, 'check', directory, error='Script SHA-256 mismatch')
            first['cues'][0]['text'] = first['cues'][0]['text'].removesuffix('不在成品里的文字')
            manifest.write_text(json.dumps(data), encoding='utf8')
            track = directory / first['audioUrl'].lstrip('/')
            track.write_bytes(b'corrupt')
            self.command(CLI, 'check', directory, error='Audio SHA-256 mismatch')
            track.unlink()
            self.command(CLI, 'check', directory, error='ENOENT')


if __name__ == '__main__':
    unittest.main()
