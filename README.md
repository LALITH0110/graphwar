# GraphWar

**Artillery for mathematicians — write a function, watch it fly.**

A web remake of the classic [Graphwar](https://store.steampowered.com/app/1899600/Graphwar/), with Desmos-style live curve previews. Two teams of soldiers face off on a Cartesian battlefield; on your turn you type a function like `x/3 + 4sin(x/2)` and your shot traces the curve — exploding on terrain, eliminating **any** soldier it touches (friend or foe), and chipping craters out of the rock. Wipe out the other team to win.

The whole game is a single dependency-free `index.html`. Open it in a browser and play.

## Features

- **Live preview** — a dashed curve shows exactly where your shot will fly as you type
- **Friendly math input** — implicit multiplication (`3sin(x)`, `2x`), powers, `pi`/`e`, helpful error messages, quick-insert chips
- **vs Computer or two-player hotseat** — the bot simulates dozens of candidate curves against the real physics each turn
- **Suggest (×3 per game)** — get the same ranked shots the bot would take, and cycle through alternatives
- **Draw a shot (×3 per game)** — sketch a curve on the board with mouse or finger and the game least-squares-fits an equation to your stroke (lines, polynomials, and `a·x + b·sin(w·x)` with a frequency scan)
- **Destructible terrain** — every explosion chips a small crater; keep hammering a rock to bore a tunnel through it
- **Superpower orbs** spawn mid-field; shoot one to arm your team's next shot:
  - **Laser** — pierces terrain
  - **Wrap** — exits the top of the map and re-enters from the bottom
  - **Big Boom** — detonates on first contact, kills everyone in the blast radius (including you!), and carves the radius out of the terrain
  - **Shield** — the collector gets a bubble that absorbs one hit
- Light & dark themes, WebAudio sound effects, particles, screen shake, confetti — the works

## Controls

| Action | How |
|---|---|
| Fire | Type `f(x)` and press `Enter` (or the Fire button) |
| Recall last function | `↑` |
| Get a suggestion | `suggest` button (3 per game, cycling alternatives is free) |
| Sketch a shot | `draw` button, then drag on the board (3 per game) |
| Theme / sound / new game | Buttons in the header |

Old shot trails stay faint on the board — learn from every miss. You always shoot in the direction you face, and your curve is auto-shifted to start exactly at your soldier.

## Development

Everything lives in `index.html`: pure logic (expression parser, shot physics, AI, sketch fitting) at the top of the script, browser/game code below it. The pure section is `module.exports`-ed so Node can test it directly.

```sh
bash tests/run.sh
```

This extracts the script from `index.html` and runs all suites: parser & physics, superpowers, shields, craters, and sketch-fitting recovery tests.

## License

[MIT](LICENSE)
