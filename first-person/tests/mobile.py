"""Replay a fixed jetpack flight using throttled mobile Chromium. See README.md."""
import argparse
import base64
import json
import shutil
import statistics
import time
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--game", type=Path, default=HERE.parent, help="first-person source directory")
parser.add_argument("--out", type=Path, default=Path("mobile-run"))
parser.add_argument("--renderer", choices=["webgl", "software"], default="webgl")
parser.add_argument("--cpu", type=float, default=4, help="Chromium CPU slowdown")
parser.add_argument("--desktop", action="store_true", help="control run without mobile emulation")
parser.add_argument("--quick", action="store_true", help="short smoke test")
parser.add_argument("--chromium", default=shutil.which('chromium'))
args = parser.parse_args()
root = args.game.resolve()
args.out.mkdir(exist_ok=True, parents=True)
mobile = not args.desktop
profile = dict(width=740, height=360, dpr=2, cores=4, memory=2, heap=256, cpu=args.cpu) if mobile else dict(
    width=1120, height=620, dpr=1, cores=8, memory=8, heap=768, cpu=1)
# 1 metre at 30 Hz approximates an unboosted jetpack descent near the transition.
sweep = [n + .5 for n in range(90, 17, -1)]
if args.quick:
    sweep = [90.5, 73.5, 63.5, 62.5, 61.5, 54.5, 42.5, 33.5, 32.5, 31.5, 18.5]
path = ([("up", y) for y in [6, 19, 27, 29, 34, 52, 65, 105, 150, 210]]
        + [("cross", y) for y in [210, 180, 155, 135, 120, 112, 105, 98, 95, 93]]
        + [("down", y) for y in sweep] + [("low", y) for y in [15, 12, 9, 6, 4, 2]])
errors = []

# Instruments an in-memory copy. No test mode or profiling code ships in the game.
source = (root / 'main.js').read_text()
for term, replacement in [
    ("requestAnimationFrame(frame);", ""),
    ("renderer.render(scene,camera);", "window.renderStart=performance.now();renderer.render(scene,camera);")
]:
    if source.count(term) != 1:
        raise ValueError("Game loop changed, update mobile simulator: " + term)
    source = source.replace(term, replacement)
source += '\n' + (HERE / 'replay.js').read_text()


def local_asset(route):
    # All requests resolve inside the game folder and its GIS file.
    name = urlparse(route.request.url).path
    if name == '/first-person/main.js':
        return route.fulfill(body=source, content_type='text/javascript')
    file = (root.parent / name.lstrip('/')).resolve()
    if file.is_file() and (file.is_relative_to(root) or file == root.parent / 'boracay.json'):
        return route.fulfill(path=file)
    route.abort()


def percentile(values, frac):
    return sorted(values)[round((len(values)-1) * frac)]


with sync_playwright() as pw:
    flags = ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader',
             '--js-flags=--max-old-space-size=' + str(profile["heap"])]
    if args.renderer == 'software':
        flags.append('--disable-webgl')
    browser = pw.chromium.launch(headless=True, executable_path=args.chromium, args=flags)
    page = browser.new_page(viewport=dict(width=profile['width'], height=profile['height']),
                            is_mobile=mobile, has_touch=mobile, device_scale_factor=profile['dpr'])
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text[:250]) if msg.type == 'error' else None)
    cdp = page.context.new_cdp_session(page)
    cdp.send("Emulation.setHardwareConcurrencyOverride", {"hardwareConcurrency": profile['cores']})
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": profile['cpu']})
    page.add_init_script("Object.defineProperty(navigator,'deviceMemory',{value:%s})" % profile['memory'])
    page.route("**/*", local_asset)
    start = time.monotonic()
    page.goto("http://localhost/first-person/index.html", timeout=120000)
    try:
        page.wait_for_function('!!window.replay', timeout=45000)
    except Exception:
        print(errors)
        raise
    ready = round((time.monotonic()-start)*1000)
    actual = page.evaluate("replay.profile")
    assert actual['renderer'] == args.renderer, actual
    assert actual['touch'] == mobile and actual['cores'] == profile['cores'], actual
    assert actual['memory'] == profile['memory'] and actual['dpr'] == profile['dpr'], actual
    assert actual['screen'] == [profile['width'], profile['height']], actual
    print('Ready', ready, 'ms', actual, flush=True)
    rows = []
    for i, pose in enumerate(path):
        sample = page.evaluate('pose=>replay.step(...pose)', pose)
        assert not errors, errors
        shot = sample.pop("shot")
        if shot:
            (args.out / ('%03d.jpg' % i)).write_bytes(base64.b64decode(shot.split(',')[1]))
        rows.append(sample)
        if i % 10 == 0 or sample['update'] > 180:
            print(i, sample, flush=True)
    browser.close()

descent = [row for row in rows if row['stage'] == 'down']
summary = dict(readyMs=ready, ascentWorstUpdate=max(r['update'] for r in rows if r['stage']=='up'))
for key in ['update', 'submit', 'synchronized', 'triangles', 'calls', 'change', 'heapMiB']:
    vals = [r[key] for r in descent if r[key] is not None]
    if vals:
        summary[key] = {'median': statistics.median(vals), 'p95': percentile(vals, .95), 'max': max(vals)}
results = dict(profile=profile, actual=actual, quick=args.quick, summary=summary, frames=rows)
(args.out / 'results.json').write_text(json.dumps(results, indent=2))
print(json.dumps(summary, indent=2))
