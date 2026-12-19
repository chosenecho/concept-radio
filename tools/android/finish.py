"""Guarded AVD UI test of the last episode, queue end, and explicit replay."""
from controls import ROOT, PKG, SERIAL, identity, inspect_apk, adb_path, adb, poll, prefs, require, shell, wake
import json
from pathlib import Path
import re
import subprocess
import tempfile
import time
from xml.etree import ElementTree


def tap(label, fraction=.5):
    raw = adb('shell', '-tt', 'uiautomator dump /dev/tty')
    tree = ElementTree.fromstring(raw[raw.index('<hierarchy'):raw.index('</hierarchy>') + 12])
    matches = [n for n in tree.iter('node') if n.get('package') == PKG and
               n.get('content-desc', '').split('，')[0] == label and n.get('enabled') == 'true']
    require(len(matches) == 1, 'Expected one active ' + label)
    x, y, right, bottom = map(int, re.findall(r'-?\d+', matches[0].get('bounds', '')))
    shell(f'input tap {round(x+(right-x)*fraction)} {(y+bottom)//2}')


def main():
    info, apk = identity()
    bundle = inspect_apk(subprocess.check_output(
        [adb_path(), '-s', SERIAL, 'exec-out', 'run-as', PKG, 'cat', apk]), 'six')
    out = Path(tempfile.mkdtemp(prefix='finish-', dir=ROOT / '.vitest/native-lead')) / 'report.json'
    report = dict(identity=info, apk=bundle['sha256'], passed=False)
    print(out, flush=True)

    def check(name, index, playing, minimum, completed=False):
        def read():
            s = prefs()
            if s['index'] == index and s['playing'] == playing and s['ms'] >= minimum and not s['error']:
                if s['completed'] == completed and s['version'] == bundle['queue']['version']:
                    return s
        report[name] = poll(read, 16)
        out.write_text(json.dumps(report, indent=2), encoding='utf8')

    def restart():
        shell('am force-stop ' + PKG)
        shell('am start -W -n ' + PKG + '/.MainActivity')
        time.sleep(1)

    wake()
    require(shell('pm clear ' + PKG) == 'Success', 'Reset failed')
    restart()
    tap('第6篇')
    check('selected', 5, True, 500)
    require(report['selected']['ms'] < 5000, 'Expected new episode')
    shell('input keyevent KEYCODE_MEDIA_PAUSE')
    check('pauseBeforeSeek', 5, False, 500)
    tap('播放进度', .84)
    check('seek', 5, False, 22000)
    tap('播放')
    check('afterSeek', 5, True, 22000)
    check('end', 5, False, 33000, True)
    restart()
    check('restored', 5, False, 33000, True)
    tap('播放')
    check('replay', 0, True, 500)
    require(report['replay']['ms'] < 5000, 'Expected explicit replay from zero')
    shell('input keyevent KEYCODE_MEDIA_PAUSE')
    check('paused', 0, False, 500)
    report['passed'] = True
    out.write_text(json.dumps(report, indent=2), encoding='utf8')


if __name__ == '__main__':
    main()
