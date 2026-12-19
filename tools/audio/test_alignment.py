"""Offline regressions. Run with python -m unittest discover -s tools/audio -p test_alignment.py."""

import unittest
from types import SimpleNamespace

if __package__:
    from . import align_audio_qwen as align
else:
    import align_audio_qwen as align


def token(text, start, end):
    return SimpleNamespace(text=text, start_time=start, end_time=end)


SAMPLE = {
    "id": "econ-comparative-advantage",
    "discipline": "economics",
    "audioUrl": "/audio/economics/econ-comparative-advantage.mp3",
    "titleMode": "embedded",
    "spokenTitle": "比较优势与分工",
    "spoken": ["律师。", "分工。"],
    "sentences": [["律师。"], ["分工。"]],
}


class AlignmentTests(unittest.TestCase):
    def test_title_is_separate_from_first_sentence(self):
        prefix, text = align.alignment_text(SAMPLE)
        self.assertEqual(text, "比较优势与分工。律师。 分工。")
        items = [
            token(prefix, 0.04, 1.3),
            token("律师", 1.7, 2.2),
            token("分工", 2.5, 3),
        ]
        title, spans = align.map_items_to_sentences(
            items, SAMPLE["sentences"], prefix, 3
        )
        self.assertEqual(title, [0.04, 1.3])
        self.assertEqual(spans, [[[1.7, 2.2]], [[2.5, 3]]])

    def test_title_depends_on_recording(self):
        self.assertEqual(
            align.alignment_text(dict(SAMPLE, titleMode="none")), ("", "律师。 分工。")
        )
        with self.assertRaises(ValueError):
            align.alignment_text(dict(SAMPLE, titleMode="unknown"))

    def test_incomplete_or_wrong_text_never_gets_placeholder_times(self):
        for text in ("", "律师", "律师分工啊", "律诗分工", "分工律师"):
            with self.subTest(text=text), self.assertRaises(ValueError):
                align.map_items_to_sentences(
                    [token(text, 0, 1)] if text else [], SAMPLE["sentences"], "", 2
                )

    def test_bad_times_require_review(self):
        for start, end in (
            (-1, 1),
            (0.5, 1.3),
            (1, 1),
            (2, 1),
            (1, 4),
            (1, float("nan")),
        ):
            with self.subTest(start=start, end=end), self.assertRaises(ValueError):
                align.map_items_to_sentences(
                    [token("律师", 0, 1), token("分工", start, end)],
                    SAMPLE["sentences"],
                    "",
                    3,
                )
