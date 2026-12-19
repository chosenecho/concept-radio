"""Offline regressions. Run with python -m unittest discover -s tools/audio -p test_alignment.py."""
import io
import json
import sys
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

if __package__:
    from . import align_audio_qwen as align
    from . import extract_audio_timings as estimate
else:
    import align_audio_qwen as align
    import extract_audio_timings as estimate


def token(text, start, end):
    return SimpleNamespace(text=text, start_time=start, end_time=end)


SAMPLE = {
    "id": "econ-comparative-advantage", "discipline": "economics",
    "audioUrl": "/audio/economics/econ-comparative-advantage.mp3",
    "titleMode": "embedded", "spokenTitle": "比较优势与分工",
    "spoken": ["律师。", "分工。"], "sentences": [["律师。"], ["分工。"]],
}


class AlignmentTests(unittest.TestCase):
    def test_title_is_separate_from_first_sentence(self):
        prefix, text = align.alignment_text(SAMPLE)
        self.assertEqual(text, "比较优势与分工。律师。 分工。")
        items = [token(prefix, 0.04, 1.3), token("律师", 1.7, 2.2), token("分工", 2.5, 3)]
        title, spans = align.map_items_to_sentences(items, SAMPLE["sentences"], prefix, 3)
        self.assertEqual(title, [0.04, 1.3])
        self.assertEqual(spans, [[[1.7, 2.2]], [[2.5, 3]]])

    def test_title_depends_on_recording(self):
        self.assertEqual(align.alignment_text(dict(SAMPLE, titleMode="none")), ("", "律师。 分工。"))
        with self.assertRaises(ValueError):
            align.alignment_text(dict(SAMPLE, titleMode="unknown"))

    def test_incomplete_or_wrong_text_never_gets_placeholder_times(self):
        for text in ("", "律师", "律师分工啊", "律诗分工", "分工律师"):
            with self.subTest(text=text), self.assertRaises(ValueError):
                align.map_items_to_sentences([token(text, 0, 1)] if text else [], SAMPLE["sentences"], "", 2)

    def test_bad_times_require_review(self):
        for start, end in ((-1, 1), (0.5, 1.3), (1, 1), (2, 1), (1, 4), (1, float("nan"))):
            with self.subTest(start=start, end=end), self.assertRaises(ValueError):
                align.map_items_to_sentences(
                    [token("律师", 0, 1), token("分工", start, end)], SAMPLE["sentences"], "", 3,
                )

    def test_stage_estimate_accounts_for_embedded_title(self):
        plain = estimate.estimate_starts(dict(SAMPLE, titleMode="none"), 10, [])
        self.assertEqual(plain, [0, 5])
        self.assertGreater(estimate.estimate_starts(SAMPLE, 10, [])[1], plain[1])

    def test_changed_audio_cannot_be_paired_with_stale_spans(self):
        model = Mock()
        model.align.return_value = [[token("比较优势与分工律师分工", 0, 2)]]
        with (
            patch.dict(sys.modules, {"librosa": Mock(load=Mock(return_value=([0] * 30, 10)))}),
            patch.object(Path, "read_bytes", side_effect=[b"old", b"new"]),
            self.assertRaisesRegex(ValueError, "audio changed"),
        ):
            align.candidate(SAMPLE, Path("track.mp3"), model)

    def test_cli_does_not_write_production_files(self):
        for module in (align, estimate):
            with (
                self.subTest(module=module.__name__),
                patch.object(module, "load_catalog", return_value=[SAMPLE]),
                patch.object(Path, "is_file", return_value=True),
                patch.object(Path, "write_text", side_effect=AssertionError("unexpected write")),
                patch.object(Path, "read_bytes", return_value=b"recording"),
                patch.object(estimate, "detect_silences_and_duration", return_value=(10, [])),
                patch.object(align, "load_aligner", return_value=Mock(
                    align=Mock(return_value=[[token("比较优势与分工律师分工", 0, 2)]]))),
                patch.dict(sys.modules, {"librosa": Mock(load=Mock(return_value=([0] * 30, 10)))}),
                patch.object(sys, "argv", ["review"]),
                redirect_stdout(io.StringIO()) as stdout,
            ):
                module.main()
                output = json.loads(stdout.getvalue())
                self.assertEqual(output["tracks"][0]["id"], SAMPLE["id"])
                if module is estimate:
                    self.assertEqual(output["kind"], "stage-estimate")
                    self.assertNotIn("sentenceTimings", output["tracks"][0])
                else:
                    self.assertEqual(output["kind"], "sentence-review")
                    self.assertIn("sentenceTimings", output["tracks"][0])


if __name__ == "__main__":
    unittest.main()
