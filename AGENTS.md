# Notes for AI agents

Read `README.md` first for what the app does and how to run it.

## Ground rules

- **Accuracy beats jokes.** Every excuse must be a real astronomical event that astrology or folk belief
  really does treat as unlucky, and every explanation in `details.js` must be culturally and
  astrologically accurate. Humor is welcome only when it doesn't bend a fact. When you add or change a
  claim, check it against a source and say which claims you couldn't verify.
- **Only misfortune.** Don't add events that astrology treats as neutral or lucky (Jupiter retrograde, new
  moons, equinoxes, ordinary sign changes, benefic conjunctions).
- **No build step, no new dependencies.** It's a static page plus a few ES modules. Astronomy Engine is the
  only dependency: `package.json` pins it for Node tests, and the import map in `index.html` loads the same
  version from jsDelivr. If you bump one, bump both.
- **Keep it private.** Nothing on the page sends data anywhere. The visitor's location is only used in
  the browser for Rahu Kalam.

## Coupling that's easy to break

- A card's glyph comes from its `LOOK` symbol in `index.html`, or else from the excuse's `planet` field.
- `test.js` matches parts of titles (`pre-shadow`, `Mars in Cancer`, `total solar`), so rewording a title
  can break a test.
- The front of a card is one plain-language line; all the astrology goes on the back.
- Excuse `id`s key `LOOK` (category label and symbol) in `index.html`, `LIFE` (the plain-language
  line on the front) in `details.js`, and the `switch` statements in `details.js` (the card's back) and `sky.js`
  (its picture). A new excuse needs an entry in all four.
- A `LIFE` line may be blunt, but it can only restate what the longer text for the same event says. Change them together.
- `details.js` reads extra fields that `excuses.js` attaches to each excuse (`a`/`b` for aspects, `planet`/`sign`
  for debilities, and so on). Its tables are keyed by planet names in the `PLANETS` order of `excuses.js`
  (`Sun-Mars`, not `Mars-Sun`). `npm test` fails if a combination that can actually happen has no text.
- `sky.js` reads `date`, `retro`, `events` and `window` from the excuses. Pictures must stay computed from real data;
  if one distorts something (the log distance scale), its caption has to say so. `test.js` checks them against JPL.
- `stars.js` is generated: Yale Bright Star Catalogue from HEASARC's `bsc5p` table, V < 5.5, within 16° of the ecliptic.
- Glyphs get `\uFE0E` (the text variation selector) appended so iOS doesn't render ♀ ♂ as emoji. Keep it.
- `og:image` and the canonical link in `index.html` are absolute URLs on the live domain. Update both if the
  domain changes. `og.png` is a static 1200×630 render; regenerate it if the branding changes.

## Verifying a change

1. `nvm use && npm test`. Node 16 can't load Astronomy Engine's ESM build, so use Node 26, the version in `.nvmrc` and `package.json`.
2. For anything visible, serve the folder (`python3 -m http.server`) and screenshot it in headless Chrome
   at desktop and phone width. Pass `--force-prefers-reduced-motion`, or the cards are captured mid-fade.
   Headless Chrome won't go narrower than about 500px, so for a real 390px phone check, load the page in a
   390px-wide iframe.
3. Vercel deploys `main`, so pushing to `main` is a production deploy.

## Known simplifications

- One 3° orb for every aspect, where traditional orbs are wider and differ by planet.
- Station dates come from a day-by-day scan, so they're accurate to about a day.
- "Eclipse season" is ±17 days around an eclipse, an approximation of the astronomical definition.
- The void-of-course check includes Uranus, Neptune and Pluto (the modern method), even though the
  explanation cites William Lilly, who used only the seven classical planets.
