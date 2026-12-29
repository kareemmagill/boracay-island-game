# Gangsters, Tourists & Alcohol: Boracay

A retro open-world island game that runs in your browser. Drive, ride, sail, fly and cause trouble on a real-scale Boracay, in the Philippines, built from real map data.

**▶ Play it now: https://kareemmagill.github.io/boracay-island-game/**

No install, no account. It works on desktop and on phones (landscape is best).

![White Beach](screenshots/white-beach.jpg)

## What you can do

- **Explore the whole island** at real scale: White Beach, Stations 1–3, D'Mall, Bulabog, Diniwid, Puka Beach and the main road, with real roads and buildings.
- **Take anything that moves:** cars, jeepneys, tricycles, scooters, a horse, a skateboard, dinghies, bangkas, paraws, speedboats, water taxis, catamarans, a helicopter and a seaplane. You can bail out of the aircraft with a parachute.
- **Heat:** crimes raise your Heat. The police chase you on foot, by car, by helicopter and by coast guard boat. Lose them, change your clothes, or get arrested.
- **Money:** rob tills and tourists, sell cars to mechanics and bank your cash. The money you bank multiplies your final score.
- **Hotels, hospitals and pharmacies:** a night at a hotel takes you into the night scene, with bar music, beach parties, fireworks out at sea and trouble in the streets.
- **Chaos:** knock over power poles and black out the neighbourhood, set buildings on fire, ram boats until they sink, and get flung in slow motion by explosions.

![Police chase](screenshots/police-chase.jpg)
![Night party](screenshots/night-party.jpg)
![Dinghy](screenshots/dinghy.jpg)
![Explosion](screenshots/explosion.jpg)

## Controls

Everything works with just a mouse or a finger. Drag in the lower-left half of the screen for the move stick, click or tap the round buttons on the right, drag on the right side to turn the camera, and use the mouse wheel or a pinch to zoom. Keyboard keys also work on a computer:

| Keyboard | On screen |
|---|---|
| W A S D: walk or drive | Move stick (left thumb) |
| E: get in or out, use | Context button (yellow) |
| Space: handbrake or jump | On-screen buttons |
| F or click: attack | ROB / attack button |
| Tab or right mouse: weapon wheel | WEAPON button |
| M: island map (pauses the game) | Tap the minimap |
| C and V: camera modes and presets | CAM button |
| N: mute | Speaker button |

Your high scores are kept in your own browser only.

## How it's made

One HTML file plus the island data (boracay.json) and a tree map (boracay_trees.png, drawn from the OpenStreetMap land use by `tools/make_tree_map.py`), written in plain JavaScript with [three.js](https://threejs.org/) (r128). To run it locally, serve the folder with any static web server, for example `python3 -m http.server`, and open `index.html`.

To change the game, edit the files in [`src/`](src/README.md), one for each part of the game (the island, the police, the traffic and so on). Then run `python3 tools/build.py`, which joins them into `index.html`.

## Credits

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL)
- Places from Overture Maps (CDLA-Permissive-2.0)
- Terrain from AWS Open Data Terrain Tiles
- three.js © three.js authors (MIT)

Real place and business names come from the map data. Everything else, including the people, vehicles and events, is fictional. This is an original game and isn't affiliated with any other game or company.

Made in Boracay by [Freedom Kitesurfing](https://freedom-kitesurfing.com). More projects are on the Yacht Hack page.
