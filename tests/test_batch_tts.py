"""Stub Qwen and soundfile only. Run real FFmpeg and the existing cached importer."""

from contextlib import redirect_stderr, redirect_stdout
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch
import wave

from tools import batch_tts as tts


def write_wave(path, sample, rate):
    with wave.open(path, "wb") as out:
        out.setparams((1, 2, rate, 0, "NONE", ""))
        out.writeframes(bytes([sample[0], 0, 0, 0]) * (rate * 13 // 10))


def snapshot(folder):
    return {
        p.relative_to(folder): tts.audio.digest(p)
        for p in folder.rglob("*")
        if p.is_file()
    }


class BatchTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.model = self.root / tts.MODEL
        self.model.mkdir()
        self.keys = ["CR-0001", "CR-0002"]
        self.folders = {}
        for key in self.keys:
            folder = self.root / "content/concepts" / (key + "-测试")
            folder.mkdir(parents=True)
            self.folders[key] = folder
            self.approve(key, key + "\n正文。")
        self.base = ["--concept", *self.keys, "--batch", "t1"]
        self.manifest = self.root / "plan.json"
        self.calls = []
        self.groups = []
        self.fail_on = None
        self.load = Mock(
            return_value=SimpleNamespace(generate_custom_voice=self.generate)
        )
        self.enterContext(patch.object(tts.audio, "ROOT", self.root))
        self.enterContext(patch.dict(os.environ))
        self.enterContext(
            patch.dict(
                sys.modules,
                {
                    "torch": SimpleNamespace(float32="float32", bfloat16="bfloat16"),
                    "qwen_tts": SimpleNamespace(
                        Qwen3TTSModel=SimpleNamespace(from_pretrained=self.load)
                    ),
                    "soundfile": SimpleNamespace(write=write_wave),
                },
            )
        )

    def approve(self, key, text):
        folder = self.folders[key]
        (folder / "script.txt").write_bytes(
            (text.replace("\n", "\r\n") + "\r\n").encode("utf-8-sig")
        )
        sha = hashlib.sha256(text.encode()).hexdigest()
        tts.audio.save(folder / "concept.json", dict(id=key, review=dict(script=sha)))

    def generate(self, text, language, speaker, instruct):
        if isinstance(text, list):
            self.assertEqual(language, ["Chinese"] * len(text))
            self.assertEqual(
                instruct, ["用平实、自然的普通话讲解，停顿清晰。"] * len(text)
            )
            self.assertIsInstance(speaker, list)
            self.assertEqual(len(speaker), len(text))
            group = list(zip(text, speaker))
        else:
            self.assertEqual(language, "Chinese")
            self.assertTrue(instruct)
            group = [(text, speaker)]
        self.groups.append(group)
        waves = []
        for item in group:
            self.calls.append(item)
            if len(self.calls) == self.fail_on:
                raise RuntimeError("模拟中断")
            waves.append([len(self.calls)])
        return waves, 24000

    def cli(self, *args, error=None):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            if error is None:
                tts.main(list(args))
            else:
                with self.assertRaises(SystemExit) as exc:
                    tts.main(list(args))
                self.assertNotEqual(exc.exception.code, 0)
                self.assertIn(error, err.getvalue())
        return out.getvalue()

    def test_dry_run_is_read_only_and_manifest_pins_approved_text(self):
        before = snapshot(self.root)
        data = self.cli(*self.base, "--dry-run")
        self.assertEqual(snapshot(self.root), before)
        self.assertEqual([row["id"] for row in json.loads(data)], self.keys)
        self.manifest.write_text(data, encoding="utf8")
        self.approve(self.keys[1], "新版本。")
        args = [
            "--manifest",
            str(self.manifest),
            "--batch",
            "t1",
            "--model",
            str(self.model),
        ]
        self.cli(*args, error="清单与当前审稿摘要不匹配")
        (self.folders[self.keys[1]] / "script.txt").write_text(
            "未审。", encoding="utf8"
        )
        self.cli(*self.base, "--model", str(self.model), error="须先确认")
        self.assertFalse((self.root / ".local").exists())
        self.load.assert_not_called()

    def test_invalid_input_never_writes(self):
        self.cli(*self.base, "--repair", "Ryan", error="同时指定")
        self.cli(*self.base, "--repair", "Ryan", "--from-batch", "t1", error="另开批次")
        self.cli("--concept", "CR-0001", "--batch", "../other", error="批次名")
        self.cli("--concept", "CR-0001", "CR-0001", "--batch", "t1", error="重复编号")
        self.cli(*self.base, error="--model")
        for size in ("0", "9", "1.5"):
            self.cli(
                *self.base, "--dry-run", "--batch-size", size, error="--batch-size"
            )
        self.assertFalse((self.root / ".local").exists())

    def test_one_load_for_two_scripts_then_cached_skip_and_tampering(self):
        self.manifest.write_text(self.cli(*self.base, "--dry-run"), encoding="utf8")
        args = ["--manifest", str(self.manifest), "--batch", "t1"]
        self.cli(*args, "--model", str(self.model), "--device", "cuda:0")
        self.load.assert_called_once_with(
            str(self.model.resolve()), device_map="cuda:0", dtype="bfloat16"
        )
        self.assertEqual(
            self.calls,
            [(key + "\n正文。", v) for key in self.keys for v in tts.audio.SPEAKERS],
        )
        self.assertEqual([len(g) for g in self.groups], [1, 1, 1, 1])
        before = snapshot(self.root)
        self.assertIn("skip", self.cli(*args))
        self.assertEqual(snapshot(self.root), before)
        self.load.assert_called_once()
        mp3 = tts.batch_dir(self.keys[1], "t1") / tts.ENCODED / "CR-0002-Ryan.mp3"
        mp3.write_bytes(b"damaged")
        self.cli(*args, "--dry-run", error="文件摘要")
        self.assertEqual(mp3.read_bytes(), b"damaged")

    def test_four_inputs_bound_to_correct_take_and_ready_before_next_encode(self):
        expected = [(key, v) for key in self.keys for v in tts.audio.SPEAKERS]
        encode = tts.encode

        def observe_encode(batch, spec):
            if spec["id"] == self.keys[1]:
                self.assertIn("READY CR-0001 ", sys.stdout.getvalue())
                self.assertNotIn("READY CR-0002 ", sys.stdout.getvalue())
            encode(batch, spec)

        with patch.object(tts, "encode", side_effect=observe_encode):
            log = self.cli(*self.base, "--model", str(self.model), "--batch-size", "4")
        self.load.assert_called_once()
        self.assertEqual(self.groups, [[(key + "\n正文。", v) for key, v in expected]])
        self.assertEqual(log.count("READY "), 2)
        for index, (key, voice) in enumerate(expected, 1):
            wav = tts.batch_dir(key, "t1") / "raw" / f"{key}-{voice}.wav"
            with wave.open(str(wav)) as source:
                self.assertEqual(source.readframes(1)[0], index)
            meta = tts.read_json(wav.with_suffix(".json"))
            self.assertEqual(meta["voice"], voice)
            self.assertEqual(meta["wavSha256"], tts.audio.digest(wav))
            self.assertEqual(meta["scriptSha256"], tts.audio.approved(key)[2])
        self.cli(*self.base, "--batch-size", "1")
        self.assertEqual(len(self.groups), 1)

    def test_bad_multi_output_does_not_publish_any_voice(self):
        args = [*self.base, "--model", str(self.model), "--batch-size", "4"]
        for waves, rate, reason in (
            ([[1], [2], [3]], 24000, "输出数量不符"),
            ([[1], [2], [3], [4], [5]], 24000, "输出数量不符"),
            ([[1], [2], [3], []], 24000, "模型输出为空"),
            ([[1], [2], [3], [4]], 0, "采样率无效"),
        ):
            with self.subTest(waves=waves, rate=rate):
                self.load.return_value.generate_custom_voice = Mock(
                    return_value=(waves, rate)
                )
                self.assertNotIn("READY ", self.cli(*args, error=reason))
                self.assertFalse((self.root / ".local").exists())

    def test_mixed_resume_batches_only_missing_voices_and_keeps_pairs(self):
        self.fail_on = 2
        args = [*self.base, "--model", str(self.model)]
        self.cli(*args, error="模拟中断")
        first = tts.batch_dir(self.keys[0], "t1") / "raw" / "CR-0001-Ryan.wav"
        original = tts.audio.digest(first)
        log = self.cli(*args, "--batch-size", "3")
        self.assertEqual(
            self.groups[-1],
            [
                ("CR-0001\n正文。", "Serena"),
                ("CR-0002\n正文。", "Ryan"),
                ("CR-0002\n正文。", "Serena"),
            ],
        )
        self.assertEqual(tts.audio.digest(first), original)
        self.assertEqual(log.count("READY "), 2)
        self.cli(
            "--concept",
            *self.keys,
            "--batch",
            "t2",
            "--model",
            str(self.model),
            "--batch-size",
            "3",
        )
        self.assertEqual([len(g) for g in self.groups[-2:]], [2, 2])

    def test_file_created_during_group_inference_is_not_overwritten(self):
        first = tts.batch_dir(self.keys[0], "t1") / "raw" / "CR-0001-Ryan.wav"

        def concurrent_write(**kwargs):
            first.parent.mkdir(parents=True)
            first.write_bytes(b"existing")
            return self.generate(**kwargs)

        self.load.return_value.generate_custom_voice = concurrent_write
        log = self.cli(
            *self.base,
            "--model",
            str(self.model),
            "--batch-size",
            "4",
            error="制音失败",
        )
        self.assertNotIn("READY ", log)
        self.assertEqual(first.read_bytes(), b"existing")
        self.assertFalse(tts.batch_dir(self.keys[1], "t1").exists())

    def test_group_repair_batches_only_the_selected_voice(self):
        args = [
            "--concept",
            *self.keys,
            "--model",
            str(self.model),
            "--batch-size",
            "8",
        ]
        self.cli(*args, "--batch", "t1")
        snapshots = {key: snapshot(tts.batch_dir(key, "t1")) for key in self.keys}
        repair = [*args, "--batch", "t2", "--from-batch", "t1", "--repair", "Serena"]
        log = self.cli(*repair)
        self.assertEqual(log.count("READY "), 2)
        self.assertEqual(
            self.groups[-1], [(key + "\n正文。", "Serena") for key in self.keys]
        )
        for key, original in snapshots.items():
            self.assertEqual(snapshot(tts.batch_dir(key, "t1")), original)
            for path, digest in original.items():
                if "Ryan" in path.name:
                    self.assertEqual(
                        tts.audio.digest(tts.batch_dir(key, "t2") / path), digest
                    )
        self.assertNotIn("READY ", self.cli(*repair))
        self.assertEqual(len(self.groups), 2)

    def test_resume_first_voice_and_interrupted_pair_move(self):
        key = self.keys[0]
        args = ["--concept", key, "--batch", "t1", "--model", str(self.model)]
        self.fail_on = 2
        self.cli(*args, error="模拟中断")
        batch = tts.batch_dir(key, "t1")
        wav = batch / "raw" / f"{key}-Ryan.wav"
        digest = tts.audio.digest(wav)
        pending = batch / ".pending-Ryan"
        pending.mkdir()
        meta = wav.with_suffix(".json")
        meta.rename(pending / meta.name)
        self.assertFalse((batch / tts.ENCODED).exists())
        plan = json.loads(self.cli(*args, "--dry-run"))
        self.assertEqual(plan[0]["actions"], dict(Ryan="resume", Serena="render"))
        self.cli(*args)
        self.assertEqual([v for _, v in self.calls], ["Ryan", "Serena", "Serena"])
        self.assertEqual(tts.audio.digest(wav), digest)
        self.assertTrue(meta.is_file())
        self.assertFalse(pending.exists())

    def test_approval_changed_after_planning_stops_before_next_script(self):
        def edit_during_render(**kwargs):
            self.approve(self.keys[1], "换版。")
            return self.generate(**kwargs)

        self.load.return_value.generate_custom_voice = edit_during_render
        self.cli(*self.base, "--model", str(self.model), error="CR-0002 制音失败")
        self.assertEqual(len(self.calls), 2)
        self.assertTrue((tts.batch_dir(self.keys[0], "t1") / tts.ENCODED).is_dir())
        self.assertFalse(tts.batch_dir(self.keys[1], "t1").exists())

    def test_encoding_failure_resume_without_model_and_reject_double_tempo(self):
        key = self.keys[0]
        args = ["--concept", key, "--batch", "t1"]
        with patch.object(tts.audio, "prepare", side_effect=RuntimeError("编码中断")):
            self.cli(*args, "--model", str(self.model), error="编码中断")
        raw = tts.batch_dir(key, "t1") / "raw" / f"{key}-Serena.json"
        original = tts.read_json(raw)
        tts.audio.save(raw, dict(original, tempoFactor=1.3))
        self.cli(*args, error="倍速")
        tts.audio.save(raw, original)
        self.cli(*args)
        self.load.assert_called_once()
        self.assertEqual(len(self.calls), 2)

    def test_repair_preserves_source_and_imports_both_tracks(self):
        key = self.keys[0]
        args = ["--concept", key, "--model", str(self.model)]
        self.cli(*args, "--batch", "t1")
        source, target = (tts.batch_dir(key, name) for name in ("t1", "t2"))
        original = snapshot(source)
        repair = [*args, "--batch", "t2", "--from-batch", "t1", "--repair", "Ryan"]
        self.cli(*repair)
        self.assertEqual([v for _, v in self.calls], ["Ryan", "Serena", "Ryan"])
        self.assertEqual(snapshot(source), original)
        self.assertFalse((self.folders[key] / "audio").exists())
        for path, digest in original.items():
            if "Serena" in path.name:
                self.assertEqual(tts.audio.digest(target / path), digest)
        self.assertNotEqual(
            tts.audio.digest(target / "raw/CR-0001-Ryan.wav"),
            original[Path("raw/CR-0001-Ryan.wav")],
        )
        self.cli(*repair)
        self.assertEqual(len(self.calls), 3)
        self.cli(*args, "--batch", "t2", error="与任务不符")
        cache = target / "player-alignment"
        cache.mkdir()
        for voice in tts.audio.SPEAKERS:
            mp3 = target / tts.ENCODED / f"{key}-{voice}.mp3"
            duration = tts.decode_mp3(mp3)
            self.assertAlmostEqual(duration, 2, delta=0.06)
            meta = tts.read_json(mp3.with_suffix(".json"))
            tts.audio.save(
                cache / (mp3.stem + ".json"),
                dict(
                    voice=voice,
                    sha256=meta["mp3Sha256"],
                    scriptSha256=meta["scriptSha256"],
                    lengths=[len(key), 3],
                    ends=[[1, duration]],
                ),
            )
        tools = Path(__file__).resolve().parents[1] / "tools"
        (self.root / "tools").mkdir()
        for name in (
            "import_qwen",
            "prepare_audio",
            "validate_media",
            "align_audio_qwen",
        ):
            shutil.copyfile(
                tools / (name + ".py"), self.root / "tools" / (name + ".py")
            )
        for extra in ([], ["--check"]):
            subprocess.run(
                [
                    sys.executable,
                    "-B",
                    "-X",
                    "utf8",
                    "tools/import_qwen.py",
                    "--concept",
                    key,
                    "--batch",
                    str(target),
                    *extra,
                ],
                cwd=self.root,
                check=True,
            )
        self.assertEqual(len(snapshot(self.folders[key] / "audio")), 4)
