"""Small deterministic counterexamples. No Android connection or test recordings required."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.dont_write_bytecode = True
from audit import RATE, ROOT, annotate, compare, decoded, digest, np, playback, stream, system_samples
from audit_output import PACKET
from signal_check import score


class Signal(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        rng = np.random.default_rng(824)
        cls.refs = [(key, rng.normal(0, .08, RATE*12).astype("f4")) for key in ("a", "b")]
        cls.pcm = (np.concatenate([x for _, x in cls.refs]) * 1600).astype("<i2")

    def test_small_jitter_and_packet_diagnostic(self):
        raw = self.pcm
        # Lose 11 ms at 4s, 130 ms at 7s. Record wall time corresponding to the latter.
        pcm = np.r_[raw[:4*RATE], raw[4*RATE+264:7*RATE], raw[7*RATE+3120:]]
        tracks, anchors = compare(self.refs, pcm)
        ends = np.arange(240, len(pcm)+240, 240)
        ts = ends/RATE + (ends >= 7*RATE-264)*.130
        order = [dict(cues=[dict(id=k, start=0, end=12)]) for k, _ in self.refs]
        annotate(order, tracks, anchors, ts, ends, [dict(fromMs=0, toMs=24000)])
        step, = [j for j in tracks[0]["delayChanges"] if abs(j["changeMs"]) > 100]
        self.assertEqual(step["cueIds"], ["a"])
        self.assertAlmostEqual(step["netPacketDeltaMs"], 130)
        self.assertAlmostEqual(step["changeMs"], -130)

    def test_similar_vowel_does_not_hide_displacement(self):
        rng = np.random.default_rng(21)
        ref = rng.normal(0, .07, RATE // 10).astype("f4")
        distractor = ref + rng.normal(0, .046, len(ref))
        pcm = np.zeros(RATE, dtype="<i2")
        expected, actual = RATE // 2, RATE // 4
        pcm[expected:expected + len(ref)] = distractor * 4096
        pcm[actual:actual + len(ref)] = ref * 4096
        self.assertEqual(score(ref, pcm, expected, False)[0], actual)
        pcm[actual:actual + len(ref)] = (ref + rng.normal(0, .035, len(ref))) * 4096
        self.assertEqual(score(ref, pcm, expected, False)[0], expected)

    def test_loud_window(self):
        pcm = self.pcm.copy()
        pcm[RATE:2*RATE] *= 3
        with self.assertRaisesRegex(ValueError, "inconsistent output level"):
            compare(self.refs, pcm)

    def test_missing_segment(self):
        for samples in (RATE//4, RATE, 6*RATE):
            with self.subTest(samples=samples), self.assertRaises(ValueError):
                compare(self.refs, np.r_[self.pcm[:3*RATE], self.pcm[3*RATE+samples:]])

    def test_continue_diagnostics_without_changing_failure(self):
        failures = []
        pcm = np.r_[self.pcm[:5*RATE], self.pcm[5*RATE+12000:]]
        tracks, anchors = compare(self.refs, pcm, failures)
        ends = np.arange(240, len(pcm)+1, 240)
        order = [dict(cues=[dict(id=k, start=0, end=12)]) for k, _ in self.refs]
        annotate(order, tracks, anchors, ends/RATE, ends, [], failures)
        report = json.loads(json.dumps(dict(tracks=tracks, failures=failures), allow_nan=False))
        self.assertTrue(any(">3 unmatched" in f for f in report["failures"]))
        self.assertTrue(any("delay jump" in f for f in report["failures"]))
        self.assertEqual(report["tracks"][0]["delayChanges"][0]["changeMs"], -500)
        self.assertEqual(report["tracks"][1]["matched"], 120)

    def test_silence(self):
        for loc in (0, 4*RATE, len(self.pcm)-RATE):
            muted = self.pcm.copy()
            muted[loc:loc+RATE] = 0
            with self.subTest(loc=loc), self.assertRaises(ValueError):
                compare(self.refs, muted)

    def test_wrong_order_or_version(self):
        for broken in (np.roll(self.pcm, RATE*12), self.pcm[::-1], np.tile(self.pcm[:12*RATE], 2)):
            with self.assertRaises(ValueError):
                compare(self.refs, broken)

    def test_truncated(self):
        with self.assertRaises(ValueError):
            compare(self.refs, self.pcm[:-RATE])

    def test_cue_with_no_verified_speech(self):
        x = self.refs[0][1].copy()
        x[2*RATE:5*RATE] = 0
        tracks, anchors = compare([("a", x)], (x*1600).astype("<i2"))
        ends = np.arange(240, len(x)+1, 240)
        with self.assertRaisesRegex(ValueError, "cue coverage"):
            annotate([dict(cues=[dict(id="empty", start=2, end=5)])], tracks, anchors, ends/RATE, ends, [])


class Evidence(unittest.TestCase):
    def setUp(self):
        self.run = dict(pid=101, uid=202, start=4000, end=1240000, sleep=[(9000, 1240000)])
        self.rows = [dict(at=t, until=t+100, device=t, end=t+90, power="Asleep", airplane="1",
                          wifi="0", foreignMedia=False, uid=202, policy=["mHardeningOverride=0"],
                          players=["u/pid:202/101 state:started usage=USAGE_MEDIA mutedState:none "],
                          service=["isForeground=true types=0x00000002"],
                          tracks=["1 yes 101/ 202 100 1 A 0x000 0 0 24000 3 1 1 -33 0 0 0 -33 "
                                  "false 001ABC 100 100 A 0 0 false false"])
                     for t in range(0, 1250000, 4000)]

    def test_sleep_coverage(self):
        report = system_samples(dict(samples=self.rows), self.run)
        self.assertGreater(report["intervals"][0]["observedSec"], 1200)
        self.assertEqual(report["maxGapMs"], 4000)

    def test_missing_samples(self):
        with self.assertRaises(ValueError):
            system_samples(dict(samples=self.rows[:20]+self.rows[30:]), self.run)

    def test_bad_system_state(self):
        for update in (dict(power="Awake"), dict(foreignMedia=True), dict(service=[]),
                       dict(airplane="0"), dict(uid=303), dict(players=["mutedState:opControlAudio"])):
            rows = self.rows.copy()
            rows[100] = {**rows[100], **update}
            with self.subTest(update=update), self.assertRaises(ValueError):
                system_samples(dict(samples=rows), self.run)

    def test_unfinished_or_fake_report(self):
        with self.assertRaises(ValueError):
            playback(dict(exit=0))
        with self.assertRaises(ValueError):
            playback(dict(exit=0, capture={}, playback="../altered-report.json"))

    def test_relocated_or_tampered_artifacts(self):
        scratch = ROOT / ".vitest/p0-audio"
        scratch.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=scratch) as folder:
            path = Path(folder)
            pcm, index, trace = (path / f for f in ("emulator.pcm", "packets.bin", "report.json"))
            pcm.write_bytes(bytes(960))
            np.array([(10000, 240), (20000, 240)], dtype=PACKET).tofile(index)
            trace.write_text('{"passed": true}', encoding="utf-8")
            meta = dict(start=0, end=.03, rate=RATE, format="mono-s16le", samples=480, packets=2,
                        pcmSha256=digest(pcm), indexSha256=digest(index))
            monitor = dict(exit=0, capture=meta, playback="relocated", sha256=digest(trace))
            self.assertTrue(playback(monitor, trace)["passed"])
            self.assertEqual(len(stream(path / "output.json", monitor)[0]), 480)
            trace.write_text('{"passed": false}', encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "report mismatch"):
                playback(monitor, trace)
            with self.assertRaisesRegex(ValueError, "Wrong reference MP3"):
                decoded(trace, monitor["sha256"])
            pcm.write_bytes(b"x"*960)
            with self.assertRaisesRegex(ValueError, "metadata mismatch"):
                stream(path / "output.json", monitor)
            meta["pcmSha256"] = digest(pcm)
            np.array([(20000, 240), (10000, 240)], dtype=PACKET).tofile(index)
            meta["indexSha256"] = digest(index)
            with self.assertRaisesRegex(ValueError, "output timestamps"):
                stream(path / "output.json", monitor)


if __name__ == "__main__":
    unittest.main(verbosity=2)
