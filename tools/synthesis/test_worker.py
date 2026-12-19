"""No worker connections or inference in these tests."""
import json
import tempfile
import unittest
import wave
from pathlib import Path

import produce
import worker


class DraftTests(unittest.TestCase):
    def test_each_plan_has_its_own_cache(self):
        plans = [produce.plan_for(key)[1] for key in produce.KEYS]
        self.assertEqual(len({worker.stamp(p) for p in plans}), 4)
        self.assertEqual(sum(len(p['cues']) for p in plans), 31)
        for plan in plans:
            old = worker.stamp(plan)
            for key in ('worker', 'prompt', 'settings', 'files', 'cues'):
                self.assertNotEqual(old, worker.stamp(dict(plan, **{key: None})))
        with self.assertRaises(ValueError):
            produce.plan_for('../outside')

    def test_cache_integrity(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / '00.wav'
            spec = {'plan': 'test', 'index': 0}
            self.assertFalse(worker.valid(path, spec))
            with wave.open(str(path), 'wb') as w:
                w.setparams((1, 2, 22050, 0, 'NONE', 'not compressed'))
                w.writeframes(bytes(22050))
            info = path.with_suffix('.json')
            info.write_text(json.dumps(dict(spec=spec, sha256=worker.digest(path))))
            self.assertTrue(worker.valid(path, spec))
            self.assertFalse(worker.valid(path, dict(spec, index=1)))
            path.write_bytes(path.read_bytes()[:-2])
            self.assertFalse(worker.valid(path, spec))
            info.write_text(json.dumps(dict(spec=spec, sha256=worker.digest(path))))
            self.assertFalse(worker.valid(path, spec))
            info.write_bytes(b'{')
            self.assertFalse(worker.valid(path, spec))


if __name__ == '__main__':
    unittest.main()
