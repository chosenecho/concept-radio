"""Offline checks for the next four scripts and the private export gate."""
from copy import deepcopy
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from export_next import checked_episode, export
from produce_next import KEYS, ROOT, read_story


class NextTests(unittest.TestCase):
    def test_story_sources(self):
        ids = set()
        terms = set()
        data = ' '.join((ROOT / 'src/data' / filename).read_text(encoding='utf8')
                        for filename in ('backend.ts', 'sociology.ts', 'algorithms.ts'))
        for key in KEYS:
            episode = read_story('next', key)
            self.assertEqual(episode['episodeId'], key)
            self.assertTrue(episode['title'])
            for term in episode['termIds']:
                self.assertIn(term, data)
                terms.add(term)
            for cue in episode['cues']:
                self.assertNotIn(cue['id'], ids)
                ids.add(cue['id'])
        self.assertEqual(len(ids), 52)
        self.assertEqual(len(terms), 5)

    def test_changed_script_or_group(self):
        with patch('pathlib.Path.read_text', return_value='请重新审稿。'):
            with self.assertRaisesRegex(ValueError, 'Review needed'):
                read_story('next', 'volume')
        for group, key in [('daily', 'volume'), ('next', '../volume')]:
            with self.assertRaisesRegex(ValueError, 'Unknown story'):
                read_story(group, key)

    def test_reject_changed_cue_metadata_or_source(self):
        record = dict(job='20261215-000000-000000', sha256='a' * 64,
                      metadataSha256='b' * 64, review='校听记录')
        with patch('export_next.digest', return_value='wrong'):
            with self.assertRaisesRegex(ValueError, 'Recheck cue metadata'):
                checked_episode('volume', record)
        original = read_story('next', 'volume')
        ep = deepcopy(original)
        ep.update(sha256=record['sha256'], duration=35)
        record.update(scriptSha256=ep['scriptSha256'], duration=35, sentences=len(ep['cues']))
        ep['cues'][2]['text'] = '擅改正文。'
        with (patch('export_next.digest', return_value=record['metadataSha256']),
              patch('export_next.read_story', return_value=original),
              patch('pathlib.Path.read_bytes', return_value=json.dumps(ep).encode())):
            with self.assertRaisesRegex(ValueError, 'Reviewed source changed'):
                checked_episode('volume', record)

    def test_refuse_to_overwrite(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            existing = root / 'volume.mp3'
            existing.write_bytes(b'old')
            (root / 'listening.json').write_text('{"volume": {}}')
            with (patch('export_next.STAGE', root), patch('export_next.SOURCE', root),
                  patch('export_next.checked_episode', return_value=({'sha256': '0' * 64}, existing))):
                with self.assertRaisesRegex(ValueError, 'Refusing to replace'):
                    export('volume')
            self.assertEqual(existing.read_bytes(), b'old')


if __name__ == '__main__':
    unittest.main()
