#!/usr/bin/env python3
"""Joins the files in src/ into index.html, the one file the game runs from.

  python3 tools/build.py                write index.html
  python3 tools/build.py --check        say whether index.html matches src/, write nothing
  python3 tools/build.py --where 12345  which source line became line 12345 of index.html
  python3 tools/build.py --list         every game file: how big it is and what it is for

How the files fit together is explained in src/README.md.
"""
import base64, pathlib, re, shutil, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'src', ROOT / 'index.html'
MARK = re.compile(r'//@@ (\d+)(\+?)(?: |$)')
HOLE = re.compile(r'@@(?:text:([^@\n]+)|(game))@@')
FILE = re.compile(r'@@b64:([^@\n]+)@@')


def stop(msg):
    sys.exit('build stopped: ' + msg)


def read(path):
    if not path.is_file():
        stop(f'{path.relative_to(ROOT)} is missing')
    return path.read_bytes().decode('utf-8')


def game_parts():
    """Every part of every game file, in number order: [number, joins the line above, file, first line, text]."""
    parts = {}
    for f in sorted((SRC / 'game').rglob('*.js')):
        part = None
        text = read(f)
        for n, line in enumerate((text if text.endswith('\n') else text + '\n').split('\n')[:-1], 1):
            m = MARK.match(line)
            if m:
                num = int(m[1])
                if num in parts:
                    stop(f'part {m[1]} is in both {parts[num][2].relative_to(ROOT)} and {f.relative_to(ROOT)}')
                part = parts[num] = [num, bool(m[2]), f, n + 1, []]
            elif line.startswith('//@@'):
                stop(f'{f.relative_to(ROOT)}:{n} should look like "//@@ 0420 what it is"')
            elif part:
                part[4].append(line + '\n')
        if part is None:
            stop(f'{f.relative_to(ROOT)} has no //@@ part in it')
    return [[*p[:4], ''.join(p[4])] for _, p in sorted(parts.items())]


def pieces():
    """The whole page as [file, first line, text], in order, and which of them are the game script.
    Pictures and sounds are still named, not put in."""
    page, out, at = SRC / 'page' / 'page.html', [], 0
    text = read(page)
    for m in HOLE.finditer(text):
        out.append([page, text.count('\n', 0, at) + 1, text[at:m.start()]])
        if m[2]:
            start = len(out)
            for _, joined, f, line, body in game_parts():
                if joined:
                    out[-1][2] = out[-1][2].removesuffix('\n')
                out.append([f, line, body])
            game = slice(start, len(out))
        else:
            out.append([SRC / m[1], 1, read(SRC / m[1])])
        out[-1][2] = out[-1][2].removesuffix('\n')  # the last line break of a file is not part of the page
        at = m.end()
    out.append([page, text.count('\n', 0, at) + 1, text[at:]])
    return out, game


def where(line, out):
    """The source lines that ended up on this line of index.html."""
    at, found = 1, []
    for f, first, text in out:
        last = at + text.count('\n')
        if at <= line <= last and text and not (line == last and text.endswith('\n')):
            found.append(f'{f.relative_to(ROOT)}:{first + line - at}')
        at = last
    return found


def check_syntax(game):
    """Has node read the joined script, if node is installed. A mistake is reported at its source line."""
    node = shutil.which('node')
    if not node:
        return
    with tempfile.TemporaryDirectory() as d:
        js = pathlib.Path(d) / 'game.js'
        js.write_bytes(('{\n' + ''.join(p[2] for p in game) + '\n}\n').encode('utf-8'))
        r = subprocess.run([node, '--check', str(js)], capture_output=True, text=True)
    if r.returncode:
        m = re.search(r'game\.js:(\d+)', r.stderr)
        spot = where(int(m[1]) - 1, game) if m else []
        stop(f"{' / '.join(spot) or 'the game'}: {next((l for l in r.stderr.splitlines() if 'Error' in l), r.stderr)}")


def main(args):
    out, game = pieces()
    if args[:1] == ['--where'] and len(args) == 2 and args[1].isdigit():
        print('\n'.join(where(int(args[1]), out)) or 'index.html is not that long')
        return
    if args == ['--list']:
        for f in sorted((SRC / 'game').rglob('*.js')):
            text = read(f)
            print(f"{f.relative_to(SRC / 'game')!s:42}{len(text) // 1000 or 1:4}k  {text.split(chr(10), 1)[0].lstrip('/ ')}")
        return
    if args not in ([], ['--check']):
        sys.exit(__doc__)
    check_syntax(out[game])
    used = set()

    def embed(m):
        used.add(SRC / m[1])
        if not (SRC / m[1]).is_file():
            stop(f'src/{m[1]} is missing')
        return base64.b64encode((SRC / m[1]).read_bytes()).decode()

    page = FILE.sub(embed, ''.join(p[2] for p in out)).encode('utf-8')
    for f in sorted(SRC.rglob('*')):
        if f.is_file() and f.suffix in ('.jpg', '.png', '.webp', '.mp3', '.bin') and f not in used:
            print(f'note: {f.relative_to(ROOT)} is not used anywhere')
    if args:
        same = OUT.is_file() and OUT.read_bytes() == page
        print('index.html matches src/' if same else 'index.html is NOT what src/ makes')
        sys.exit(0 if same else 1)
    OUT.write_bytes(page)
    print(f'index.html written: {len(page):,} bytes')


main(sys.argv[1:])
