# The game's source files

The game runs from one file, `index.html`. That file is made by joining the files in this folder, so don't edit it by hand. Change a file here, then run this from the project folder:

    python3 tools/build.py

| Folder | What's in it |
|---|---|
| `game/map` | The island, streets, trees, landmarks, D'Mall, White Beach, the piers |
| `game/shops` | Shops, restaurants, hotels and stalls |
| `game/characters` | The person you play, their clothes and luggage |
| `game/npcs` | Everyone else: the crowd, sellers, guards, police, your gang, the dogs |
| `game/vehicles` | Cars, traffic, crashes, boats, aircraft, kites, horses |
| `game/look` | Light, sky, night, shading, materials |
| `game/effects` | Smoke, fire, blood, power poles, fireworks, things that fall over |
| `game/rules` | Crime, Heat, robbery, fighting, weapons |
| `game/story` | The levels and the conversations |
| `game/controls` | Touch, buttons, keys, the camera |
| `game/screens` | Start, map, scores, what's new, bug reports |
| `game/sound` | Sound effects and music |
| `game/core` | Setup, the main loop, automatic quality, the test track |
| `page` | The page round the game: its layout, styling and loading screen |
| `images`, `sounds`, `models` | Pictures, recorded voices and one boat model, packed into `index.html` by the build |

The first line of every game file says what it's for. `python3 tools/build.py --list` shows them all with their sizes.

## How the join works

The game's code runs from top to bottom, and the order matters. So a file is made of parts, and each part starts with a line like this:

    //@@ 1610 HB, driveInput, ROADAS, stepCar, st0

The number is the part's place in the game. The build collects the parts from every file, puts them in number order and leaves the `//@@` lines out.

- To add a part, give it a free number between the two parts it should run between.
- Lines above a file's first part are notes. They don't go into the game.
- A `+` after the number means the part carries on along the same line as the part before it.
- `@@b64:sounds/taho-seller.mp3@@` stands for a picture, sound or model from this folder.

## Checking

- `python3 tools/build.py --check` says whether `index.html` matches these files.
- `python3 tools/build.py --where 12345` shows which source line became line 12345 of `index.html`, which helps with error messages.
- If [Node](https://nodejs.org/) is installed, the build also catches typing mistakes and names the file and line.

## Making something look better

The rules stay as they are: speeds, handling, sizes, hit areas, prices. A new model keeps the size of the one it replaces, so crashes and shots land the same. `game/vehicles/car-models.js` holds looks and handling numbers in one list, so take care there.

- Vehicles: shapes are in `game/vehicles/vehicle-shapes.js` and `boat-shapes.js`, made with the tools in `game/look/shape-tools.js`. Riders must fit under the roof with a hat on.
- Hills: `game/map/hills.js` has one line each for Mount Luho and Diniwid (place, size, height). Everything that stands on the ground asks `heightAt(x,z)`; everything that drives tilts with `hillTilt`.
- Anything that searches the map while loading should start near its target and stop early: `blocked()` tests every wall and vehicle.
