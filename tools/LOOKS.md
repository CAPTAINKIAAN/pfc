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

## Making him look like himself

Two men should never share a face. After hair and beard, set at least `face`, `eyes`, `brows`, `nose` and `mouth`, then whatever else makes him easy to spot. Pick the thing you notice first in his photo and make sure it shows at phone size. The style stays the same: bold and 8-bit, not realistic.

If he has tattoos people know him by, draw them in `tattoos.js` under a short name, one letter per pixel, in the right place and colour, and put `ink:{art:'name'}` on his line. Draw our own simple version. Never trace. Sleeves can use a repeating pattern (listed under `ink` below), and `word('LORD')` writes capitals. Add `t:1` to a hand-drawn piece with letters or numbers, so it still reads the right way round when he stands on the right. The arm on the left of the picture is his right arm. For small or plain tattoos the words under `ink` are enough.

## Words

- `t` skin: pale, fair, tan, olive, brown, dark, or halfway between two (`fair-tan`); `red:1` for ruddy skin
- `face` shape: oval, long, narrow (long and thin), square, wide (square and broad), round, diamond (wide cheekbones, small chin), lantern (long, heavy jaw); `crown` 0 to 1, a taller head
- `eyes`: open, deep (shaded, heavy lid), narrow, wide, almond, droop (outer corners down), squint (smiling)
- `brows`: normal, thin, soft (faint), thick, low (straight, close to the eyes), angry, arch, tilt
- `nose`: straight, long, hook, broad, flat, bent (been broken), small
- `mouth`: normal, thin, full, down, smirk, smile, grin, open; `lip` lip colour
- `ear`: big, small
- `marks`, any of: hollow (cheeks), lines (around the mouth), brow (forehead lines), bags, flush, freckle
- `px` anything only he has, such as a scar, mole or face tattoo: a list of `[x, y, wide, high, colour]` on the head
- `bod` body: `sh` shoulders and `wa` waist (-2 to 2), `nk` neck, `arm`, `leg` (about .9 to 1.15), `abs` 0 none to 3 very cut, `fat` 0 to 1
- `fur` chest and stomach hair where it really grows: a list of `[left, top, right, bottom, how many]`; chest is about 42 to 65 across and 41 to 56 down; `fc` its colour
- `hair`
  - Shaved or short: bald, thin (shaved, bare on top), buzz, low (very short, sharp line), crop, crop2 (short, faded sides), high (short top, shaved sides), caesar (short, no fade), box (flat, faded sides), skin (skin fade, dark top), peak (shaved, widow's peak), lineup (sharp straight line, tall forehead), recede (back at the temples), tight (cropped curls), shaved (shadow only)
  - Medium: swept, swept2, pomp (tall quiff), brush (stands straight up), slick (combed back), thick, tousle, bangs (fringe), shag (big and messy), streak, choppy (messy, faded sides), mullet (side fringe and a tail), surfer (long, straight, side fringe)
  - Curly: curltop (curls on top, faded sides), curls, mop (big curls), twists, afro, bigafro
  - Long: long (straight), wave, longcurl, tail (tied or mullet), dreads, rows (cornrows), braids (cornrows with a braid behind), topbraids (braids on top, shaved sides), cornrows (tight rows, ends hanging behind)
- `hc` hair colour; `hh` lighter hair strands (optional); `brow` eyebrow colour if it differs; `eye` iris colour for striking light eyes only
- `beard`: 0, stubble, short, full, long, longred (long, with lighter strands), strap (no moustache), straplong (long, no moustache), goatee, goatlong, thin (thin moustache and chin), chin (chin only), stache (moustache only), brush (thick moustache), tash (moustache and chin, not joined), van (tash plus light jaw growth), sharp (short, crisp edges), patchy, chinstrap (jaw and chin, faint lip), curtain (big, bare lip), wiry (long, full, lighter ends); `bc` beard colour if it differs
- `build`: lean (about bantamweight to lightweight), mid (muscular welterweight to light heavyweight), big (thick, heavyweight), heavy (large belly)
- `h` height: 1.0 is about 5ft 11in, .93 is 5ft 5in, 1.07 is 6ft 5in
- `box:1` boxing gloves, for a man drawn for a boxing match
- `ears:1` cauliflower ears; `chair` chest hair 1 light, 2 heavy; `smile:1`
- `sh` shorts: `[main colour, trim colour]`; `shp` pattern: plain, band (checked waistband), slash, fleck, stars, short
- `ink` tattoos, only the ones he has:
  - `near` (arm on the left of the picture) and `far` (lead arm): a pattern for the whole arm, or with `up` or `low` after it for the upper arm or forearm only (`'smoke'`, `'tribal up'`, `'script low'`). Patterns: smoke (shaded sleeve), tribal (bold lines), japan (coloured), script (lettering), bits (small scattered pieces), dark (nearly solid), black
  - `chest`: numbers, scorpion, shield, diamond, runes, script, beast, letters, birds, stars, sun, wings, half (his right side), full, all (chest and stomach), colour, mask, sword (throat to stomach)
  - `belly`: 1 to 3 small pieces, 4 lettering, 5 a disc; `neck` 1 or 2; `legs`, `cheek`, `wrist`: 1

`tools/refs.py` tips: UFC.com's page name can differ from ours (`robert-valentin-frey`, `benjamin-johnston`), and its search returns the wrong man for some retired fighters (Ortiz, Rampage Jackson, Griffin). ESPN's search (`site.api.espn.com/apis/search/v2?query=NAME`) gives a head and shoulders photo of the right one. Always check the photo is him.

If nothing fits, use the closest word. Add a new one to `faceoff.js`, `looks.mjs` and this list only if he would be unrecognisable without it.
