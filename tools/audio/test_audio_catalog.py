"""Offline M0 contract tests. No model imports, credentials, or published writes."""
import argparse
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

if __package__:
    from . import audio_catalog as catalog
    from .fixture_project import fixture_project
else:
    import audio_catalog as catalog
    from fixture_project import fixture_project


def preflight(script, *flags):
    env = {**os.environ, "MINIMAX_API_KEY": "", "PYTHONUTF8": "1"}
    result = subprocess.run([sys.executable, "tools/audio/" + script, "--dry-run", "--json", *flags],
                            cwd=catalog.ROOT, capture_output=True, text=True, encoding="utf-8", env=env)
    if result.returncode:
        raise AssertionError(result.stderr)
    return json.loads(result.stdout)


class CatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        root = fixture_project(cls)
        for attr, value in [('ROOT', root), ('STAGING', root / 'staging')]:
            override = patch.object(catalog, attr, value)
            override.start()
            cls.addClassCleanup(override.stop)
        cls.rows = catalog.load_catalog()

    def test_runtime_and_audit_agree(self):
        expected = {f'sample-{name}': 'physics' for name in 'abc'}
        self.assertEqual(expected, {r['id']: r['discipline'] for r in self.rows})
        self.assertEqual([], catalog.check_manifests(self.rows))
        self.assertEqual({'sample-a': 'embedded'}, {r['id']: r['titleMode'] for r in self.rows if r['recorded']})
        for row in self.rows:
            self.assertEqual(len(row["spoken"]), len(row["sentences"]))
            self.assertTrue(all(row["sentences"]))
            self.assertTrue(row["spokenTitle"])

    def test_cli_inputs_and_limit(self):
        cloud = preflight("generate_audio.py", "--price-per-10k", "7", "--limit", "1", "--force")
        local = preflight("generate_audio_local.py", "--prompt", "missing-test.wav", "--limit", "1", "--force")
        for report in (cloud, local):
            self.assertEqual([r["id"] for r in self.rows], report["ids"])
            self.assertEqual(len(self.rows) - 1, len(report["skipped"]["limited"]))
            self.assertEqual(1, len(report["jobs"]))
            job = report["jobs"][0]
            self.assertEqual(sum(map(len, job["spec"]["texts"])), report["characters"])
            self.assertEqual(catalog.revision(job["spec"]), job["revision"])
        self.assertEqual(7 * cloud["characters"] / 10000, cloud["estimatedCost"])
        self.assertTrue(any("MINIMAX_API_KEY" in error for error in cloud["blockers"]))
        self.assertTrue(any("missing-test.wav" in error for error in local["blockers"]))
        self.assertEqual([self.rows[0]["spokenTitle"] + "。", " <#0.45#> ".join(self.rows[0]["spoken"])],
                         cloud["jobs"][0]["spec"]["texts"])
        self.assertEqual(["".join(self.rows[0]["spoken"])], local["jobs"][0]["spec"]["texts"])

    def test_selection_and_versions(self):
        args = argparse.Namespace(limit=0, force=False, discipline="", exclude="")
        with tempfile.TemporaryDirectory() as tmp, patch.object(catalog, "STAGING", Path(tmp)):
            def spec(row):
                return dict(texts=row["spoken"], voice="A", speed=1)

            summary = catalog.plan(self.rows, args, spec)
            self.assertEqual(1, len(summary["skipped"]["legacyUnverified"]))
            self.assertEqual(2, len(summary["jobs"]))
            job = summary["jobs"][0]
            for field, value in (("texts", ["改稿"]), ("voice", "B"), ("speed", 1.2)):
                self.assertNotEqual(job["revision"], catalog.revision({**job["spec"], field: value}))
            catalog.render(job, lambda _, path: path.write_bytes(b"fixture"))
            self.assertEqual([job["id"]], catalog.plan(self.rows, args, spec)["skipped"]["cached"])
            (catalog.staged(job) / "audio.mp3").write_bytes(b"broken")
            self.assertFalse(catalog.reusable(job))
            args.discipline = "absent"
            with self.assertRaisesRegex(SystemExit, "未知学科"):
                catalog.plan(self.rows, args, spec)
            with self.assertRaisesRegex(SystemExit, "输入为空"):
                catalog.plan([], args, spec)

    def test_standalone_title_and_manifest_drift_block_generation(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(catalog, "ROOT", Path(tmp)):
            audio = Path(tmp) / "public" / "audio"
            audio.mkdir(parents=True)
            (audio / "a.title.mp3").touch()
            (audio / "manifest.json").write_text('{"files":[]}')
            (audio / "manifest-v2.json").write_text('{"files":["/audio/a.title.mp3"]}')
            problems = catalog.check_manifests([{"audioUrl": "/audio/a.mp3"}])
            self.assertTrue(any("manifest.json" in s for s in problems))
            self.assertTrue(any("独立题头" in s for s in problems))


if __name__ == "__main__":
    unittest.main()
