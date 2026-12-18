"""Create a standalone comparison of two completed WebGL flight runs."""
import argparse
import base64
import json
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('before', type=Path)
parser.add_argument('after', type=Path)
parser.add_argument('html', type=Path)
args = parser.parse_args()


def read(folder):
    report = json.loads((folder / "results.json").read_text())
    assert not report["quick"] and report['actual']['renderer']=='webgl', "Use full WebGL runs"
    frames = []
    for i, row in enumerate(report["frames"]):
        if row["stage"] != "down":
            continue
        data = (folder / ("%03d.jpg" % i)).read_bytes()
        frames.append(dict(row, src='data:image/jpeg;base64,'+base64.b64encode(data).decode()))
    report["frames"] = frames
    return report


data = [read(args.before), read(args.after)]
assert data[0]['profile'] == data[1]['profile'], "Choose matching device profiles"
assert [f['alt'] for f in data[0]['frames']] == [f['alt'] for f in data[1]['frames']]
template = Path(__file__).with_name('comparison.html').read_text()
args.html.write_text(template.replace('/* RUNS */',json.dumps(data).replace('<',r'\u003c')))
