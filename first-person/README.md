# Boracay • Island Run

This original first-person web mode uses the existing island data in the root of the Boracay Island Game repository. Its renderer, models, input, vehicle handling and flight simulation are independent of the classic game. The classic browser and iOS files are unchanged.

Serve the repository root with `python3 -m http.server 3000`, then open [the first-person game](http://localhost:3000/first-person/). Use a browser with hardware-accelerated WebGL 2 for best performance. Browsers without WebGL 2 use a slower software renderer with simplified lighting and scenery. There is no package install, build step or API key.

## Play

The yellow convertible is yours. Start a courier job on foot or in a vehicle and visit Station 1, Willy’s Rock and Station 2 to earn ₱1,500. You can switch between walking, driving and flying during the job. To deliver, lose any patrol, come within 11 metres of the stop and descend to 6 metres or lower. Your wallet and vehicles last for this play session.

| Action | Keys |
| --- | --- |
| Move or fly | W A S D |
| Drive | W A S D or arrow keys |
| Look around | Drag or click to capture the mouse. Arrow keys also work on foot and in flight. |
| Enter or exit a car | E |
| Reposition a stopped car in a clear lane and keep the current job | F |
| Jump or brake | Space |
| Launch or land the jetpack | J |
| Climb | Space |
| Descend | Q or Ctrl |
| Hover | Release both altitude keys |
| Boost, sprint | Shift |
| Start or cancel courier job | G |
| Map, fast travel, street imagery | M |
| Controls | H |
| Pause | P or Esc |
| Sound | N |
| Return to the starting area and cancel the job | R |

Hold W or the up arrow to follow the bends on Shore Drive. Steer to take manual control. Hold S or the down arrow to brake and reverse. If blocked, tap **Reposition car** or press F while stopped.

Press **J** or tap the backpack to launch. If you are driving, the game first looks for a clear place to exit. The jetpack lifts you to about 19 metres unless you take over the altitude controls. Release the controls to hover. Boost drains energy and releasing it lets you recharge. Press **J** again for an automatic landing, or once more during descent to hover. If the landing area is blocked, move to clear ground and try again.

On a phone, use the left stick, swipe to look, tap the backpack to fly, and hold the arrows for altitude. The double chevron boosts. The pause menu opens jobs and controls. Tap the radar to open the map.

## Map

The input GIS file is unmodified. East and south are positive X and Z in metres. Map links convert the player's planar position back to latitude and longitude using the origin and scale factors from the GIS file. **Street View** opens Google Maps at that location and heading. Coverage varies, and the link needs internet access.

Terrain and shore heights are adjusted for play. Shore Drive is a fictional lane that follows White Beach. Inland roads, land-use areas, place names and footprints are drawn from the data. The near view streams tiles, while flight uses a coarser island model. Detail changes with altitude and structures can differ from real buildings. See [credits](credits.txt) for sources and licenses.

## Rendering on phones

A coarse pointer, at most 2 GB of reported RAM, or at most two reported CPU cores selects the lighter profile. The software renderer also uses this profile. It caps the 3D buffer at 370,000 pixels, disables dynamic shadow maps and uses simpler vegetation, buildings, water and distant vehicles. It reduces resolution in small steps if frame times stay high and restores it after several fast intervals. The HUD keeps its own resolution.

The distant terrain uses a precomputed map and heights. As you descend, a second layer supplies real building footprints and roofs. Nearby streets, buildings, trees and water detail fade in over different altitude ranges. Terrain work is spread across frames, with one new nearby tile per frame on a phone after the initial scene. Elevation samples and visible scenery have bounded caches. An ordered pixel pattern fades opaque objects without drawing a full second scene. Some grain is visible during the transition.

## Tests

See [flight comparisons and cockpit recovery](tests/README.md) for captured frames, measurements and steps to reproduce the fixes.

From `first-person`, run the following checks with Node.js 24.

```sh
node tests/map.mjs
node tests/driving.mjs
node tests/lod.mjs
node tests/quality.mjs
```

### Low-resource phone simulator

Use Python 3.10+ with Playwright and Chromium. The simulator uses installed Chromium if available. Supply `--chromium /path/to/chromium` to override it. Without a system Chromium, install the browser with `python3 -m playwright install chromium`. The game and all data load directly from the source folder. No web server is needed.

```sh
python3 -m pip install playwright
python3 tests/mobile.py --out mobile-run
python3 tests/mobile.py --renderer software --quick --out software-check
python3 tests/mobile.py --desktop --quick --out desktop-check
```

The default run emulates a 740 × 360 touch viewport at pixel ratio 2. Chromium runs with 4× CPU throttling and a 256 MB V8 old-space limit. Four cores and 2 GB of RAM are reported to the game. These two values are browser hints. Chromium does not enforce a total system memory or core limit. The test uses the host graphics implementation. It cannot predict thermal throttling, total memory usage, battery life or frame rate on a specific handset.

The test injects a deterministic camera track into an in-memory copy of the game loop. It climbs to 210 m, moves to a second stretch of White Beach and samples every metre of descent from 90.5 to 18.5 m before approaching the ground. Each sample advances the game clock by 1/30 second, independent of the host frame rate. A quick run skips intermediate heights. Use `--cpu 6` to increase the CPU slowdown.

Each output directory contains JPEG captures and `results.json`. Times are in milliseconds. `update` includes game logic, terrain work, camera and HUD before the draw. `submit` also includes the renderer call. `synchronized` also includes copying pixels from the canvas for comparison. None of these times alone measures real handset FPS. `change` is the mean absolute RGB difference as a percentage of full range in the central crop of successive frames. Camera motion and texture detail affect this metric. Compare it at the same altitude and inspect the matching frames.

With a previous first-person source directory and its adjacent `boracay.json`, compare full WebGL runs using the same settings.

```sh
python3 tests/mobile.py --game /path/to/previous/first-person --out previous-run
python3 tests/compare.py previous-run mobile-run comparison.html
```

### Optional asset and offline builds

The game ships with map assets. To regenerate them after GIS changes, install `@napi-rs/canvas@0.1.100` and run `node tools/bake-terrain.mjs`. For a single-file HTML build, install `esbuild@0.28.2` and run `node tools/standalone.mjs ../Boracay-Island-Run.html`.
