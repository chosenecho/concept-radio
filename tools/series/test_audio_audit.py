"""Small negative controls for the decoded signal comparison."""
import unittest

import numpy as np

from audio_audit import compare


class PcmChecks(unittest.TestCase):
    def setUp(self):
        self.rate = 24000
        self.x = np.random.default_rng(1304).integers(-10000, 10000, self.rate * 2, dtype=np.int16)
        self.cues = [{"id": "a", "start": 0, "end": 1}, {"id": "b", "start": 1, "end": 2}]

    def compare(self, y):
        return compare(self.x, y, self.cues, self.rate)

    def test_valid_scaled_pcm(self):
        result = self.compare((self.x * .95).astype(np.int16))
        self.assertEqual((result["windows"], result["cues"], result["review"]), (4, 2, []))

    def test_no_time_warp_or_shift(self):
        with self.assertRaises(ValueError):
            self.compare(np.roll(self.x, 1))

    def test_truncated_or_reordered(self):
        for y in (self.x[:-1], np.roll(self.x, self.rate)):
            with self.assertRaises(ValueError):
                self.compare(y)

    def test_dropped_voice_in_low_level_interval(self):
        self.x[0:960] //= 5
        y = self.x.copy()
        y[0:960] = 0
        with self.assertRaisesRegex(ValueError, "Short energy mismatch"):
            self.compare(y)

    def test_extra_noise_in_pause(self):
        y = self.x.copy()
        self.x[960:1920] = 0
        y[960:1920] //= 5
        with self.assertRaisesRegex(ValueError, "Short energy mismatch"):
            self.compare(y)

    def test_attenuated_or_silent(self):
        for y in (self.x // 2, np.zeros_like(self.x)):
            with self.assertRaises(ValueError):
                self.compare(y)


if __name__ == "__main__":
    unittest.main()
