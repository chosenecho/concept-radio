"""No ADB calls. Exercise the same report checks used in live mode."""
import copy
import io
import json
import unittest
import zipfile
from unittest.mock import patch

import qa

BASE = 1_800_000_000_000


def line(t, event, i):
    return f"{(BASE + t)/1000:.6f} 123 123 I RadioPilot: {event} index={i}"


def state(t, i, ms, power="Awake", done=False):
    return dict(index=i, ms=ms, at=t, deviceMs=BASE + t, playing=not done, completed=done,
                version="series-demo", power=power, error="")


def report(n):
    return dict(synthetic=True, mode="full", samples=[state(1000, 0, 1000)],
                pid=123, oldPid=123, newPid=124, tapDeviceMs=BASE - 5,
                apk=dict(lengths=[40000] * n, version="series-demo"),
                log=[], reopenLog=[], minimumMs=0, endedUI=["本组已结束 · 从头重听"])


def full(n=10):
    r = report(n)
    for i in range(n):
        r["log"] += [line(40000*i, "START", i), line(40000*(i+1), "END", i)]
        r["samples"] += [state(40000*i+t, i, t, "Asleep") for t in (1500, 21500)]
    end = n * 40000
    r["samples"].append(state(end+500, n-1, 40000, "Asleep", True))
    r.update(wake=state(end+3000, n-1, 40000, done=True), reopen=state(end+8000, n-1, 40000, done=True))
    return r


def episode(i):
    return dict(episodeId=f"ep{i}", termId=f"t{i}", title=f"track{i}", revision="rev",
                sha256=qa.digest(bytes([i])), duration=40, sources=[dict(title=f"来源{i}", url="https://example.org/")],
                deconstruct=[f"解读{i}"], cues=[dict(text=f"甲{i}。", id=f"cue{i}a", paragraph=0, start=0, end=20),
                                              dict(text=f"乙{i}。", id=f"cue{i}b", paragraph=0, start=20, end=40)])


def reading(order):
    r = report(2)
    r.update(mode="reading", nextDeviceMs=BASE+8200, log=[line(0, "START", 0), line(8300, "START", 1)], reader=[])
    for action, t, i in [("open", 3000, 0), ("close", 5500, 0), ("again", 8000, 0),
                         ("next", 11000, 1), ("pause", 13500, 1)]:
        entry = order[i]
        buttons = ["播放" if action == "pause" else "暂停", "收起全文" if action != "close" else "展开全文", "下一篇"]
        row = state(t, i, t - 8300*i)
        if action == "pause":
            row.update(playing=False, ms=3300)
        texts = [entry["title"]]
        if action != "close":
            texts += ["".join(c["text"] for c in entry["cues"]), *entry["deconstruct"], entry["sources"][0]["title"]]
        r["reader"].append(dict(action=action, pages=[dict(state=row, texts=texts, buttons=buttons)]))
    return r


def package(order, change):
    tracks = []
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w") as z:
        z.writestr("classes.dex", b"fixture")
        for i, entry in enumerate(copy.deepcopy(order)):
            path = f"track-{i:02}.mp3"
            z.writestr("assets/"+path, bytes([i]))
            entry.update(key=entry.pop("episodeId"), durationMs=40000, path=path)
            tracks.append(entry)
        queue = dict(tracks=tracks, version=qa.version("series", tracks))
        change(queue)
        z.writestr("assets/queue.json", json.dumps(queue))
    return data.getvalue()


class Checks(unittest.TestCase):
    def test_dynamic_count(self):
        for n in (1, 10, 31):
            r = full(n)
            if n == 31:
                r["minimumMs"] = 1200000
            self.assertEqual(qa.full_result(r)["transitions"], n-1)
            self.assertEqual(qa.full_result(r)["elapsedMs"], n*40000)

    def test_bad_completion(self):
        changes = [
            lambda r: r["log"].pop(1),
            lambda r: r["log"].append(line(401000, "START", 0)),
            lambda r: r["log"].__setitem__(3, line(78000, "END", 1)),
            lambda r: r["log"].__setitem__(2, line(41100, "START", 1)),
            lambda r: r["samples"][2].update(power="Awake"),
            lambda r: r["samples"][3].update(ms=32000),
            lambda r: r["samples"][4].update(version="old"),
            lambda r: r["samples"][1].update(playing=False),
            lambda r: r["samples"][5].update(at=1),
            lambda r: r["samples"].pop(3),
            lambda r: r["samples"][-1].update(completed=False),
            lambda r: r["wake"].update(index=1),
            lambda r: r["reopen"].update(playing=True),
            lambda r: r["reopenLog"].append(line(405000, "START", 0).replace("123 123", "124 124")),
            lambda r: r.update(endedUI=[]),
            lambda r: r.update(newPid=123),
            lambda r: r.update(minimumMs=1200000),
        ]
        for i, change in enumerate(changes):
            with self.subTest(case=i):
                r = full()
                change(r)
                with self.assertRaises(ValueError):
                    qa.full_result(r)

    def test_reading(self):
        order = [episode(i) for i in range(2)]
        r = reading(order)
        self.assertEqual(qa.reading_result(r, order)["starts"], 2)
        pages = r["reader"][0]["pages"]
        pages.append(dict(state=state(4400, 0, 4400), texts=[pages[0]["texts"].pop()], buttons=pages[0]["buttons"]))
        self.assertEqual(qa.reading_result(r, order)["pages"][0], 2)
        for i, change in enumerate([
            lambda r: r["log"].insert(1, line(4000, "START", 0)),
            lambda r: r["reader"][0]["pages"][0]["texts"].pop(),
            lambda r: r["reader"][0]["pages"][0]["texts"].pop(2),
            lambda r: r["reader"][0]["pages"][0]["texts"].__setitem__(1, "乙0。甲0。"),
            lambda r: r["reader"][1]["pages"][0]["state"].update(playing=False),
            lambda r: r["reader"][2]["pages"][0]["state"].update(ms=0),
            lambda r: r["reader"][3]["pages"][0]["texts"].append("甲0。"),
            lambda r: r["reader"][3]["pages"][0]["buttons"].clear(),
            lambda r: r["reader"][4]["pages"][0]["state"].update(playing=True),
        ]):
            with self.subTest(case=i):
                r = reading(order)
                change(r)
                with self.assertRaises(ValueError):
                    qa.reading_result(r, order)

    def test_package(self):
        order = [episode(i) for i in range(10)]
        self.assertEqual(qa.inspect(package(order, lambda q: None), order)["lengths"], [40000]*10)
        for change in [lambda q: q.update(version="bad"),
                       lambda q: q["tracks"][0].update(sources=[]),
                       lambda q: q["tracks"][0].update(cues=[]),
                       lambda q: q["tracks"][0].update(deconstruct=[]),
                       lambda q: q["tracks"].pop()]:
            with self.assertRaises(ValueError):
                qa.inspect(package(order, change), order)

    def test_accessibility(self):
        xml = '<hierarchy><node package="org.conceptradio.pilot" enabled="true" clickable="true" ' \
              'content-desc="收起全文" bounds="[8,16][108,120]" /></hierarchy>dump complete'
        with patch.object(qa.native, "adb", return_value=xml):
            self.assertEqual(qa.button(qa.dump(), "收起全文"), (8, 16, 108, 120))
        with patch.object(qa.native, "adb", return_value="ERROR: could not get idle state."):
            with self.assertRaisesRegex(ValueError, "idle Android UI"):
                qa.dump()

    def test_live_reader_snapshot(self):
        expected = [{"package": qa.PKG, "enabled": "true", "clickable": "true",
                     "content-desc": "收起全文", "bounds": "[8,16][108,120]", "text": "第一句。"}]
        def response(nodes):
            return "INSTRUMENTATION_RESULT: radioNodes=" + json.dumps(nodes) + "\nINSTRUMENTATION_CODE: 0"
        with patch.object(qa.native, "shell", return_value=response(expected)):
            self.assertEqual(qa.playing_ui(), expected)
        for raw in ("", response([]), response([{"package": "other"}]),
                    response(expected).replace("CODE: 0", "CODE: 1")):
            with patch.object(qa.native, "shell", return_value=raw), self.assertRaises(ValueError):
                qa.playing_ui()


if __name__ == "__main__":
    unittest.main(verbosity=2)
