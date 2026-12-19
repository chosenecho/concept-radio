"""Match a rebuild against emulator evidence. APK timestamps/signatures may vary."""
from pathlib import Path
import hashlib
import json
import sys
from zipfile import ZipFile
from audit import verify


def check(condition, reason):
    if not condition:
        raise ValueError(reason)


def payload(apk):
    with ZipFile(apk) as z:
        return {f.filename: hashlib.sha256(z.read(f)).digest() for f in z.infolist()
                if not f.filename.startswith('META-INF/')}


def read(path):
    return json.loads(Path(path).read_bytes())


def main():
    site, tested, rebuilt, *extra = map(Path, sys.argv[1:])
    verify(rebuilt, site)
    check(payload(tested) == payload(rebuilt), 'New code or assets, repeat device test')
    if len(extra) == 2:
        controls, finish = map(read, extra)
        for r in (controls, finish):
            check(r['passed'] and r['apk'] == hashlib.sha256(tested.read_bytes()).hexdigest(), 'APK mismatch')
        check([controls[k]['index'] for k in ('started', 'next', 'previous', 'nextAgain')] == [0,1,0,1],
              'Unexpected skip order')
        check(controls['pause'] == controls['reopen'] and not controls['reopen']['playing'] and
              controls['resumed']['playing'] and controls['resumed']['ms'] > controls['pause']['ms'], 'Resume')
        check(finish['end'] == finish['restored'] and finish['end']['completed'] and
              not finish['end']['playing'] and finish['replay']['index'] == 0 and finish['replay']['playing']
              and finish['seek']['ms'] > 22000 and finish['afterSeek']['playing'], 'Queue end')
    elif len(extra) == 1:
        check(read(extra[0])['index'] == read(site / 'm1b-chapters/index.json'), 'Historical Web index mismatch')
    else:
        raise ValueError('Expected both control logs or the historical Web log')
    print('Rebuild payload and controls/reference match')


if __name__ == '__main__':
    main()
