"""Use a second foreground app to test Android audio focus on the disposable AVD."""
import json
import subprocess
import tempfile
import time
from pathlib import Path

from run import (PKG, ROOT, SERIAL, adb, adb_path, identity, inspect_apk, play_button,
                 poll, prefs, require, shell, wake)

PROBE = 'org.conceptradio.focusprobe'


def main():
    info, path = identity()
    require(shell('pm path ' + PROBE).startswith('package:'), 'Install the test probe first')
    apk = inspect_apk(subprocess.check_output(
        [adb_path(), '-s', SERIAL, 'exec-out', 'run-as', PKG, 'cat', path]), 'six')
    dest = Path(tempfile.mkdtemp(prefix='focus-', dir=ROOT / '.vitest/native-lead')) / 'report.json'
    report = dict(identity=info, apk=apk['sha256'], cases=[], passed=False)
    print(dest, flush=True)

    def save():
        dest.write_text(json.dumps(report, indent=2), encoding='utf8')

    def observe(playing, minimum=0):
        def read():
            row = prefs()
            if (row['playing'] == playing and row['ms'] >= minimum and row['index'] == 0
                    and row['version'] == apk['queue']['version'] and not row['error']):
                return row
        return poll(read, 12)

    wake()
    try:
        for name, gain, cancel in [('transient', 2, False), ('duck', 3, False),
                                   ('manual-pause', 2, True), ('permanent', 1, False)]:
            case = dict(name=name, passed=False)
            report['cases'].append(case)
            save()
            shell('am force-stop ' + PROBE)
            require(shell('pm clear ' + PKG) == 'Success', 'Reset failed')
            shell('am start -W -n ' + PKG + '/.MainActivity')
            x, y = poll(lambda: play_button(adb('shell', '-tt', 'uiautomator dump /dev/tty')), 25)
            shell(f'input tap {x} {y}')
            case['started'] = observe(True, 1100)
            pilot_pid = int(shell('pidof ' + PKG))
            case['pilotPid'] = pilot_pid
            shell(f'am start -W -n {PROBE}/.FocusProbe --ei gain {gain}')
            pid = int(shell('pidof ' + PROBE))

            def logged(token):
                lines = shell(f'logcat -d --pid={pid} -v brief -s FocusProbe:I')
                case['probe'] = lines
                return token in lines

            poll(lambda: logged(f'gain={gain} result=1'), 8)
            case['paused'] = paused = observe(False)
            require(paused['ms'] >= case['started']['ms'], 'Rewound on focus loss')
            if cancel:
                shell('input keyevent KEYCODE_MEDIA_PAUSE')
            time.sleep(1.4)
            require(prefs() == paused, 'Position changed during interruption')
            shell('input keyevent KEYCODE_BACK')
            poll(lambda: logged('release=1'), 8)
            if cancel or gain == 1:
                time.sleep(2.5)
                case['after'] = prefs()
                require(case['after'] == paused, 'Unexpected restart')
            else:
                case['after'] = observe(True, paused['ms'] + 300)
                require(case['after']['ms'] - paused['ms'] < 3500, 'Unexpected jump')
                shell('input keyevent KEYCODE_MEDIA_PAUSE')
                observe(False)
            require(shell('pidof ' + PKG) == str(pilot_pid), 'Pilot process changed')
            case['playerLog'] = shell(f'logcat -d --pid={pilot_pid} -v epoch -s RadioPilot:I')
            expected_starts = 1 if cancel or gain == 1 else 2
            require(case['playerLog'].count('START index=0') == expected_starts,
                    'Unexpected number of first-episode starts')
            case['passed'] = True
            print('PASS', name, paused['ms'], case['after']['ms'], flush=True)
        report['passed'] = True
    except Exception as exc:
        report['error'] = str(exc)
        raise
    finally:
        save()
        shell('am force-stop ' + PROBE)
        shell('am force-stop ' + PKG)


if __name__ == '__main__':
    main()
