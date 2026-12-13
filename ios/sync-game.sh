#!/bin/sh
# Copies the web game into the app and points three.js at the bundled copy, so the app works offline.
set -e
cd "$(dirname "$0")"
G=Boracay/Game
cp ../boracay.json ../boracay_ground.jpg "$G/"
sed 's#https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js#three.min.js#' ../index.html > "$G/index.html"
[ -f "$G/three.min.js" ] || curl -fsSL https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js -o "$G/three.min.js"
grep -q 'src="three.min.js"' "$G/index.html" && echo "game files synced"
