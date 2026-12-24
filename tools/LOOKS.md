# Drawing a fighter

Face-offs show arcade-style, full-body 8-bit fighters. `faceoff.js` does the drawing. `looks.js` says how each man looks, one line each, keyed by his id. Anyone without a line shows as a plain red or blue fighter.

## Rules

- Look each man up and write his look from what you see. Never copy, trace, pixelate or add a photo, to the site or to this repository.
- Keep the style as it is: clearly 8-bit, bold and simple. A more realistic version was tried and rejected.
- Men's fights only.
- Never guess. If there is no photo you are sure is him, leave him out.
- Describe only what you can see. Don't exaggerate or mock anyone.
- Match skin tone to the photo with care, and compare with men already drawn.

## Steps

1. `node tools/looks.mjs todo` lists undrawn men on cards in the next 7 days, as `id | name | division`.
2. `python3 tools/refs.py /tmp/refs "Name One" "Name Two"` makes contact sheets from UFC.com (needs Python with Pillow). Look at every sheet, and check that each photo is the right man. If one is missing, try the other form of his first name (Ben, Benjamin) or search the web.
3. Add one line per man to the end of the list in `looks.js`, under the id from step 1. Copy a similar man's line and change it.
4. `node tools/looks.mjs check`
5. `node tools/preview.mjs /tmp/preview.png id id ...` draws them (needs Playwright). Compare with the photos: hair, beard, skin tone, build, tattoos, shorts. Fix and repeat.
6. `node tools/looks.mjs stamp`, so browsers fetch the new files.

## Custom shorts

Some men have their own custom fight shorts. If he does, he wears them here too, and the same print is a free profile banner.

1. Search UFC.com for his "Unrivaled" fight shorts and look at a photo of the shorts themselves. If you can't find one, or aren't sure they're his, leave it: `sh` and `shp` are enough.
2. Add a drawing to `ART` in `prints.js`, in the colours and main motif of the real shorts. Draw it from scratch. No logos, sponsors, names or copied photos.
3. Add a line to `CUT` (which piece goes on his shorts) and add him to the END of `LIST`. Never reorder `LIST`: players' saved banners are numbers in it.
4. Add `print:'name'` to his line in `looks.js`. Keep `sh` and `shp`, which are used if the print doesn't load.
5. Check, preview and stamp as above. The gloves show the corner, so the shorts can be any colour.

## Words

- `t` skin: pale, fair, tan, olive, brown, dark
- `hair`
  - Shaved or short: bald, thin (shaved, bare on top), buzz, low (very short, sharp line), crop, crop2 (short, faded sides), high (short top, shaved sides), caesar (short, no fade), box (flat, faded sides)
  - Medium: swept, swept2, pomp (tall quiff), brush (stands straight up), slick (combed back), thick, tousle, bangs (fringe), shag (big and messy), streak
  - Curly: curltop (curls on top, faded sides), curls, mop (big curls), twists, afro, bigafro
  - Long: long (straight), wave, longcurl, tail (tied or mullet), dreads, rows (cornrows), braids (cornrows with a braid behind), topbraids (braids on top, shaved sides)
- `hc` hair colour; `hh` lighter hair strands (optional); `brow` eyebrow colour if it differs; `eye` iris colour for striking light eyes only
- `beard`: 0, stubble, short, full, long, longred (long, with lighter strands), strap (no moustache), straplong (long, no moustache), goatee, goatlong, thin (thin moustache and chin), chin (chin only), stache (moustache only); `bc` beard colour if it differs
- `build`: lean (about bantamweight to lightweight), mid (muscular welterweight to light heavyweight), big (thick, heavyweight), heavy (large belly)
- `h` height: 1.0 is about 5ft 11in, .93 is 5ft 5in, 1.07 is 6ft 5in
- `box:1` boxing gloves, for a man drawn for a boxing match
- `ears:1` cauliflower ears; `chair` chest hair 1 light, 2 heavy; `smile:1`
- `sh` shorts: `[main colour, trim colour]`; `shp` pattern: plain, band (checked waistband), slash, fleck, stars, short
- `ink` tattoos, only the ones he has:
  - `near` (arm on the left of the picture) and `far` (lead arm): 1 full sleeve, 2 bold lines, 3 coloured
  - `chest`: numbers, scorpion, shield, diamond, runes, script, beast, letters, birds, stars, sun, wings, half (his right side), full, all (chest and stomach), colour, mask, sword (throat to stomach)
  - `belly`: 1 to 3 small pieces, 4 lettering, 5 a disc; `neck` 1 or 2; `legs`, `cheek`, `wrist`: 1

If nothing fits, use the closest word. Add a new one to `faceoff.js`, `looks.mjs` and this list only if he would be unrecognisable without it.
