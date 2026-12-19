"""Real FFmpeg encoding, timing validation and import on synthetic inputs."""

import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from tools.validate_media import decode_mp3, validate_cover, validate_timing


class MediaTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.folder = self.root / "content/concepts/CR-0001-X"
        self.folder.mkdir(parents=True)
        shutil.copytree(
            Path(__file__).resolve().parents[1] / "tools", self.root / "tools"
        )
        self.batch = self.root / "batch"
        (self.batch / "raw").mkdir(parents=True)
        self.script = hashlib.sha256(b"A\nB").hexdigest()
        (self.folder / "script.txt").write_bytes(b"A\r\nB")
        (self.folder / "concept.json").write_text(
            json.dumps(
                {"id": "CR-0001", "title": "X", "review": {"script": self.script}}
            )
        )

    def cli(self, name, *args, success=True):
        result = subprocess.run(
            [
                sys.executable,
                "-B",
                "-X",
                "utf8",
                "tools/" + name + ".py",
                "--batch",
                "batch",
                "--concept",
                "CR-0001",
                *args,
            ],
            cwd=self.root,
            capture_output=True,
        )
        self.assertEqual(
            result.returncode == 0,
            success,
            result.stderr.decode("utf8", errors="replace"),
        )

    def create_raw(self):
        for i, voice in enumerate(["Ryan", "Serena"]):
            wav = self.batch / "raw" / f"CR-0001-{voice}.wav"
            subprocess.run(
                [
                    "ffmpeg",
                    "-v",
                    "error",
                    "-f",
                    "lavfi",
                    "-i",
                    f"sine=frequency={440 + i}:duration=2.6",
                    str(wav),
                ],
                check=True,
            )
            wav.with_suffix(".json").write_text(
                json.dumps(
                    dict(
                        model="fixture",
                        voice=voice,
                        tempoFactor=1,
                        wavSha256=hashlib.sha256(wav.read_bytes()).hexdigest(),
                        scriptSha256=self.script,
                    )
                )
            )

    def test_real_encoding_import_and_recheck(self):
        self.create_raw()
        self.cli("prepare_audio")
        self.cli("prepare_audio", success=False)
        cache = self.batch / "player-alignment"
        cache.mkdir()
        for src in (self.batch / "tempo-1.3x").glob("*.mp3"):
            m = json.loads(src.with_suffix(".json").read_bytes())
            duration = decode_mp3(src)
            self.assertAlmostEqual(duration, 2, delta=0.05)
            with self.assertRaises(ValueError):
                validate_timing(src, {"ends": [[1, 10]]})
            (cache / (src.stem + ".json")).write_text(
                json.dumps(
                    dict(
                        voice=m["voice"],
                        sha256=m["mp3Sha256"],
                        scriptSha256=self.script,
                        lengths=[1, 1],
                        ends=[[1, duration]],
                        timingQuality="manually-reviewed",
                    )
                )
            )
        self.cli("import_qwen")
        self.cli("import_qwen", "--check")
        self.assertEqual(len(list((self.folder / "audio").iterdir())), 4)
        (self.folder / "audio/male.mp3").write_bytes(b"broken")
        self.cli("import_qwen", "--check", success=False)

    def test_reject_stale_script(self):
        (self.folder / "script.txt").write_bytes(b"X")
        self.cli("prepare_audio", success=False)
        self.assertFalse((self.batch / "tempo-1.3x").exists())

    def test_reject_invalid_cover(self):
        path = self.root / "cover.png"
        path.write_bytes(bytes.fromhex("89504e470d0a1a0a"))
        with self.assertRaises(ValueError):
            validate_cover(path)
        path.unlink()
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-f",
                "lavfi",
                "-i",
                "color=black:s=64x64",
                "-frames:v",
                "1",
                str(path),
            ],
            check=True,
        )
        with self.assertRaises(ValueError):
            validate_cover(path)
