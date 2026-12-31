# Pop Fighting Championship

A free, fan-made fantasy UFC league for friends. All money is pretend. Not connected with the UFC, ESPN or bet365.

- `index.html`: the site
- `cloud.js`: connects the site to Firebase
- `faceoff.js`: draws the arcade-style face-offs in the cage
- `looks.js`: how each drawn fighter looks in a face-off
- `live.js`: reads UFC.com's live feed during a card (display only, never saved)
- `data/ufc.json`: rankings, fighters, fight cards, odds and results
- `news.js`: The Daily Clinch, the newspaper on the News tab. `data/news.json` is the day’s edition: a few short headlines in our own words, linking to the full stories on ESPN and MMA Junkie (through Yahoo Sports). `tools/news.mjs` lists the stories to choose from and checks the edition
- `daily.js`: gives every game a new puzzle at midnight UK time, loads the coming three weeks into Firebase from the host’s page, and works out the league points across all the games: 2 for first and 1 for second, once a day up to 15 January 2027 and once a week, Saturday to Friday, from 16 January. The puzzles run to 31 December 2027. `data/trivia.json`, `data/sprawl.json` and `data/throw.json` are the last sets from before the games went daily, open until 3 January 2027
- `trivia.js`: Deep Cut, the trivia game. Its questions are in `data/daily/`, one file a day, and `data/trivia-names.json` lists every UFC fighter. `moments.js` draws the scenes on the lift’s floors
- `sprawl.js`: Sprawl, the connections game. Its puzzles are encrypted in `data/daily/locked/`; the host’s page unlocks them into Firebase, where the rules check every guess
- `pointdown.js`: Point Down, the winner-takes-all bets between two players whose fighters meet. The host’s page pays them out in turn with trades and the market
- `walkout.js`: Walkout, the guess the fighter game. Who is hidden each day is encrypted in `data/daily/locked/`, and `data/walkout/` holds the facts the answers come from, one file per version; keep the old ones. The host’s page loads the coming days into Firebase, where the rules open an answer only once it’s been asked for
- `seasons.js`: the seasonal looks (Christmas, New Year, Ramadan, Easter and Halloween). Each switches itself on and off by the UK date, every year; the dates are at the top of the file
- `throw.js`: Throw, the spelling bee. Each day’s letters and words are encrypted in `data/daily/locked/`; the host’s page loads the coming days into Firebase, where the rules time each go and check and score every word
- `chain.js`: Chain Wrestling, the wiki game. `data/chain.json` holds the pages: 1,269 fighters, who they fought and where they trained, from Wikipedia. Each day’s route is encrypted in `data/daily/chain/`, and a go is saved as its list of clicks, which every page checks against the links
- `scramble.js`: Scramble, the hard word search. Each day’s board and clues are encrypted in `data/daily/scramble/`, and guests’ boards are in `data/guest/scramble.json`. A find is saved as its first and last square, and the answers open when the day does
- `guest.js`: lets people outside the league play the games. They get their own puzzles each day from `data/guest/`, never the league’s own questions, and their goes stay in their browser
- `belts.js`: who will be champion at the end of 2027. Picks are hidden bids in a market window of their own, so they need no security rules, and the host confirms the final champions
- `trophies.js`: draws the trophy cabinet on profiles and decides who has earned what
- `name-fonts.js`: the free username fonts in Edit profile, made by `tools/name-fonts.py`
- `tools/`: helpers for drawing new fighters, explained in `tools/LOOKS.md`; the site doesn't use them

## Credits

Built with Claude.

- Flags: [flag-icons](https://github.com/lipis/flag-icons) by Panayiotis Lipiridis, MIT License, turned into pixel art
- Fonts: Press Start 2P (Copyright 2012 The Press Start 2P Project Authors) and VT323 (Copyright 2011 The VT323 Project Authors), both under the [SIL Open Font License 1.1](https://openfontlicense.org)
- Username fonts: 8-bit versions of Anton, Graduate, Permanent Marker, Black Ops One, Bangers, Rye, Lobster, Pirata One, Creepster and Metal Mania. Authors and licences are in `fonts/NAME-FONTS-LICENSES.txt`
- Fight data: UFC.com, ESPN and Wikipedia
- News: ESPN and MMA Junkie
