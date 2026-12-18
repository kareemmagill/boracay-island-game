# Boracay • Island Run

This original first-person web mode uses the existing island data in the root of the Boracay Island Game repository. Its renderer, models, input, vehicle handling and flight simulation are independent of the classic game. The classic browser and iOS files are unchanged.

Serve the repository root with `python3 -m http.server 3000`, then open [the first-person game](http://localhost:3000/first-person/). Use a browser with hardware-accelerated WebGL 2 for best performance. Browsers without WebGL 2 use a slower software renderer with simplified lighting and scenery. There is no package install, build step or API key.

## Play

The yellow convertible is yours. You can start a three-stop courier job on foot or in a vehicle. Any transport works for the job. Approach each stop within 11 metres and fly below 6 metres to deliver. Lose any patrol before you deliver. Your wallet and vehicles last for this play session.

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

On a phone, use the left stick, swipe to look, tap the backpack to fly, and hold the arrows for altitude. The double chevron boosts. The pause menu opens jobs and controls. Tap the radar to open the map.

## Map

The input GIS file is unmodified. East and south are positive X and Z in metres. Map links convert the player's planar position back to latitude and longitude using the origin and scale factors from the GIS file. **Street View** opens Google Maps at that location and heading. Coverage varies, and the link needs internet access.

Terrain and shore heights are adjusted for play. Shore Drive is a fictional lane that follows White Beach. Inland roads, land-use areas, place names and footprints are drawn from the data. The near view streams tiles, while flight uses a coarser island model. Detail changes with altitude and structures can differ from real buildings. See [credits](credits.txt) for sources and licenses.

## Tests

From the `first-person` directory, run `node tests/map.mjs` and `node tests/driving.mjs` with Node.js 22 or newer. The tests use the bundled GIS data and the game's collision geometry.
