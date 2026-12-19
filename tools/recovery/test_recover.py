"""Offline negative controls. Only synthetic inputs in fresh private directories."""
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import recover as r


class Controls(unittest.TestCase):
    def setUp(self):
        base = r.ROOT / '.vitest/p0-recovery'
        base.mkdir(exist_ok=True, parents=True)
        self.work = Path(tempfile.mkdtemp(dir=r.regular(base, True), prefix='control-'))

    def test_bad_manifest_aborts_before_restore(self):
        folder = self.work / 'set'
        r.save(folder / 'manifest.json', b'{}')
        with self.assertRaisesRegex(ValueError, 'manifest SHA'):
            r.restore(folder, 'a' * 64)
        self.assertEqual(list(self.work.iterdir()), [folder])

    def test_rejects_bad_paths_and_case_collisions(self):
        for path in ['../x', 'A/./x', 'A//x', 'A\\x', '/abs', 'A/nul.txt', 'a.:b']:
            with self.assertRaises(ValueError):
                r.safe(path)
        path = self.work / 'a.zip'
        r.write_zip(path, {'a.txt': b'a', 'A.txt': b'b'})
        with self.assertRaisesRegex(ValueError, 'Ambiguous'):
            r.read_zip(path)

    def test_fresh_writes(self):
        p = self.work / 'a'
        r.save(p, b'first')
        with self.assertRaises(FileExistsError):
            r.save(p, b'next')
        self.assertEqual(p.read_bytes(), b'first')

    def test_exclusion(self):
        with patch.object(r, 'ROOT', self.work), patch.object(r, 'CORE', []):
            for name in ('content/daily/answers.txt', 'src/test.p12', 'src/raw.json', 'src/ref.wav',
                         'src/trace.log', 'src/.env', 'tests/web/benchmark.test.ts'):
                r.save(self.work / name, b'unrelated')
            self.assertEqual(r.source_files({}), {})
            r.save(self.work / 'src/a.ts', b'api_' + b'key = "fake-test-input"')
            with self.assertRaisesRegex(ValueError, 'Sensitive'):
                r.source_files({})

    def test_comparison(self):
        files, source, records, topics, hashes = {}, {}, {}, {}, {'html': 'b' * 64}
        for t in r.TOPICS:
            source[f'content/daily/{t}.txt'] = b'text'
            topics[t] = {'originals': ['first']}
            records[t] = {'job': 'fixture'}
            for version, field in [('A', 'mixSha256'), ('B', 'sha256')]:
                name = t + '/' + version
                files[name + '.mp3'] = name.encode()
                hashes[name] = records[t][field] = r.sha256(name.encode()).hexdigest()
                data = dict(sha256=hashes[name], parts=[dict(id='first')], episodeId=t, job='fixture',
                            scope='internal', status='internal-ai-reviewed', cues=[dict(text='text')])
                files[name + '.json'] = json.dumps(data).encode()
                if version == 'B':
                    data.pop('job')
                    data.pop('scope')
                    data.update(status='pending-listen', audioUrl=t + '.mp3')
                    records[t]['metadataSha256'] = r.sha256((json.dumps(data, indent=2) + '\n').encode()).hexdigest()
        source['content/daily/listening.json'] = json.dumps(records).encode()
        source['content/daily/metadata.json'] = json.dumps(topics).encode()
        r.check_story(files, hashes, source)
        with self.assertRaisesRegex(ValueError, 'Unexpected'):
            r.check_story({**files, 'notes.txt': b'notes'}, hashes, source)
        with self.assertRaisesRegex(ValueError, 'Changed track'):
            r.check_story({**files, 'bakery/A.mp3': b'changed'}, hashes, source)
        with self.assertRaisesRegex(ValueError, 'Wrong reviewed'):
            r.check_story(files, hashes, {**source, 'content/daily/bookstore.txt': b'changed'})
        edited = json.loads(files['bakery/B.json'])
        edited['cues'][0]['end'] = 1
        with self.assertRaisesRegex(ValueError, 'Changed cue sheet'):
            r.check_story({**files, 'bakery/B.json': json.dumps(edited).encode()}, hashes, source)


if __name__ == '__main__':
    unittest.main()
