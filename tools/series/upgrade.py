"""Check an authentic, completed predecessor after installing a strictly extended series."""
import argparse
import io
import json
import subprocess
import time
import zipfile
from pathlib import Path

from locate import capture, qa, native, require


def verify(before, run, apk, output):
    info, installed = native.identity()
    old = json.loads((before / "locate.json").read_bytes())
    require(old["passed"] is True and old["identity"]["package"] == qa.PKG, "Invalid predecessor")
    cursor = native.preferences((before / "end.xml").read_text(encoding="utf-8"))
    previous = old["apk"]
    following = len(previous["lengths"])
    require(cursor["index"] == following - 1 and cursor["version"] == previous["version"] and
            cursor["completed"] and not cursor["playing"] and cursor["ms"] == previous["lengths"][-1],
            "No old queue end")
    order, stamp = qa.reference(run / "site")
    data = subprocess.check_output([native.adb_path(), "-s", native.SERIAL, "exec-out", "run-as",
                                    qa.PKG, "cat", installed], timeout=120)
    require(qa.digest(data) == qa.digest(apk.read_bytes()), "Different installed app")
    current = qa.inspect(data, order)
    require(len(order) > following and current["lengths"][:following] == previous["lengths"],
            "Not an extended queue")
    with zipfile.ZipFile(io.BytesIO(data)) as package:
        tracks = json.loads(package.read("assets/queue.json"))["tracks"]
        require(qa.version("series", tracks[:following]) == previous["version"],
                "The predecessors' recording identity or order changed")
    target = order[following]
    output.mkdir(parents=True, exist_ok=True)
    require(native.prefs() == cursor, "Old preferences unavailable")
    nodes = qa.playing_ui()
    qa.button(nodes, "播放")
    texts = [n["text"] for n in nodes if n.get("text")]
    require(target["title"] in texts and any(("第 " + str(following + 1) + " 篇") in s and
            "准备收听" in s for s in texts), "Wrong upgraded masthead")
    capture(output, "waiting")
    time.sleep(1)
    require(native.prefs() == cursor, "Premature progress")
    qa.tap(qa.playing_ui(), "播放")
    native.poll(lambda: native.prefs()["playing"] and native.prefs()["ms"] > 0, 10)
    qa.tap(qa.playing_ui(), "暂停")
    native.poll(lambda: not native.prefs()["playing"], 5)
    after = native.prefs()
    require(after["version"] == current["version"] and after["index"] == following and
            not after["completed"] and not after["error"] and 0 < after["ms"] < 12000,
            "Failed to start the appended episode")
    capture(output, "paused")
    record = dict(identity=info, siteSha256=stamp, old=previous, apk=current, before=cursor,
                  displayed=texts, firstAppended=target["episodeId"], after=after, passed=True)
    (output / "upgrade.json").write_text(json.dumps(record, indent=2, ensure_ascii=False), encoding="utf8")
    print(record["firstAppended"], after)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    for key in ("before", "run", "apk", "output"):
        parser.add_argument(key, type=Path)
    args = parser.parse_args()
    verify(args.before, args.run, args.apk, args.output)
