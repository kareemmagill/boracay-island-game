# Boracay for iPhone and iPad

This is the App Store version of the game: a small native app that holds the whole web game inside it. It runs offline and full screen, with no browser bars, and it keeps high scores between launches.

## How it works

- `Boracay/App.swift` is a full-screen web view. It serves the bundled files from the app's own `app://game/` address, and it hides the status bar and home indicator.
- `Boracay/Game/` holds the game: `index.html`, `boracay.json`, `boracay_trees.png`, and a local copy of `three.min.js` (r128, MIT licence), so the game needs no internet connection.
- `sync-game.sh` copies the latest game from the repository root into the app and points it at the bundled three.js. Run it after every game update.
- `project.yml` describes the Xcode project. If you change it, regenerate the project with `xcodegen generate` (install with `brew install xcodegen`).

## Updating the game inside the app

```bash
cd ios && ./sync-game.sh
```

Then raise the version in `project.yml` (`MARKETING_VERSION` for what players see, `CURRENT_PROJECT_VERSION` for each upload), run `xcodegen generate`, and upload a new build.

## Putting it on the App Store

1. **Join the Apple Developer Program** at developer.apple.com/programs. It costs US$99 a year; an individual account is enough.
2. **Open `Boracay.xcodeproj` in Xcode.** In the Boracay target, open Signing & Capabilities and choose your team. If someone already uses the bundle ID `com.freedomkitesurfing.boracay`, pick another one.
3. **Test on your own iPhone:** plug it in, choose it as the run destination, and press Run.
4. **Create the app in App Store Connect** (appstoreconnect.apple.com): My Apps, then +, then New App. Use the same bundle ID and pick a name. If "Boracay" is taken, try "Gangsters, Tourists & Alcohol: Boracay".
5. **Upload a build:** in Xcode, choose Product, then Archive, then Distribute App, then App Store Connect. The build appears in TestFlight after a few minutes, so friends can try it before release.
6. **Fill in the store listing:**
   - screenshots: at least one set for a 6.9-inch iPhone, plus an iPad set because the app runs on iPad;
   - a description, keywords and a support URL (a page on freedom-kitesurfing.com works);
   - a privacy policy URL;
   - the age rating questionnaire: cartoon violence, crime and alcohol references will probably give 17+;
   - App Privacy: "Data not collected", because nothing leaves the phone.
7. **Submit for review.** Review usually takes one to three days.

## Before submitting: three review risks

- **Map data only.** The game uses no satellite imagery: the tree map (`boracay_trees.png`) is drawn from OpenStreetMap land use by `tools/make_tree_map.py`. The in-game credits name OpenStreetMap (ODbL), Overture Maps and the AWS terrain tiles, which allow use in an app.
- **Resemblance to an existing game.** Apple rejects apps that look like copies of famous games. Keep the name, icon and screenshots clearly original. The comic-panel poster used for the icon will be looked at closely.
- **Too much like a website.** Apple rejects apps that are just a website in a frame. This app is self-contained and works offline, which is the usual way past that rule. Mention that in the review notes.
