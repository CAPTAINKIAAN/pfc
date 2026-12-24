# Pop Fighting Championship

A free, fan-made fantasy UFC league for friends. All money is pretend. Not connected with the UFC, ESPN or bet365.

- `index.html`: the site
- `cloud.js`: connects the site to Firebase
- `faceoff.js`: draws the 8-bit face-offs. Add a fighter's look to `LOOK` to draw him in full
- `fighters.png`: the fighters' bodies in three builds, coloured in by `faceoff.js`. Made by `node tools/fighters.mjs`
- `live.js`: reads UFC.com's live feed during a card (display only, never saved)
- `data/ufc.json`: rankings, fighters, fight cards, odds and results

## Credits

Built with Claude.

- Flags: [flag-icons](https://github.com/lipis/flag-icons) by Panayiotis Lipiridis, MIT License, turned into pixel art
- Fonts: Press Start 2P (Copyright 2012 The Press Start 2P Project Authors) and VT323 (Copyright 2011 The VT323 Project Authors), both under the [SIL Open Font License 1.1](https://openfontlicense.org)
- Fight data: UFC.com, ESPN and Wikipedia
