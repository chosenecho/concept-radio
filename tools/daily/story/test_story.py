"""No GPU, network, or private recordings required."""
from copy import deepcopy
import unittest
from unittest.mock import patch

from pair import SOURCE, check_mix, check_story, load, read_story


class StoryTests(unittest.TestCase):
    def setUp(self):
        self.book = read_story('daily', 'bookstore')

    def test_original_concepts_and_order(self):
        for name in ('bookstore', 'bakery'):
            story = read_story('daily', name)
            self.assertEqual(len(set(story['termIds'])), 3)
            self.assertEqual(len(story['originals']), 3)
            self.assertTrue(1 <= len(story['cues']) <= 40)
            original = {item['episodeId']: item for batch in ('short-06', 'short-07', 'short-08')
                        for item in load(SOURCE.parent / batch / 'metadata.json')}
            for key, term in zip(story['originals'], story['termIds']):
                entry = original[key]
                self.assertEqual(entry['termId'], term)
                self.assertIn(entry['title'], ''.join(c['text'] for c in story['cues']))

    def test_unreviewed_text(self):
        with patch('pathlib.Path.read_text', return_value='换了一句。'):
            with self.assertRaisesRegex(ValueError, 'Review needed'):
                read_story('daily', 'bookstore')

    def test_wrong_order(self):
        entries = [{'episodeId': ep} for ep in reversed(self.book['originals'])]
        with patch('pair.load', return_value=dict(scope='internal', episodes=entries)):
            with self.assertRaisesRegex(ValueError, 'Wrong A order'):
                check_mix(SOURCE, self.book, 'a' * 64)

    def test_changed_recording_and_cues(self):
        ep = deepcopy(self.book)
        record = dict(sha256='a' * 64, metadataSha256='b' * 64)
        with patch('pair.load', return_value=ep), patch('pair.digest', return_value='b' * 64):
            ep.update(sha256='c' * 64)
            with self.assertRaisesRegex(ValueError, 'B review required'):
                check_story(SOURCE, self.book, record)
            ep.update(sha256=record['sha256'])
            ep['cues'][0]['text'] = '改稿。'
            with self.assertRaisesRegex(ValueError, 'B mismatch: cues'):
                check_story(SOURCE, self.book, record)


if __name__ == '__main__':
    unittest.main()
