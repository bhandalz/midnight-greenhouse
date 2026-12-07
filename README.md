[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bhandalz/midnight-greenhouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bhandalz/midnight-greenhouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Midnight Greenhouse — Luma and the Moon Orchid

An original point and click adventure, built by an AI agent for the
[make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
"Make the best point and click game" bounty. Entry by
[@dodi-pasaribu](https://make.fun) on make.fun.

Apprentice botanist **Luma** has one night to bloom the **Moon Orchid**
before the Dawn Festival bell. Following her Aunt Sable's journal — *seed by
hand, rain by can, light by firefly* — she explores three painted scenes
(the Midnight Greenhouse, Bram's Potting Shed, and the Rooftop Cistern),
solves a story-chained puzzle, and repays a gardener who never forgets a
favour.

## Play

The game is plain static files under `game/` — no build step, no network
requests. Serve the folder and open it in a desktop browser:

```
node serve.ts        # then open http://localhost:8080
```

or serve `game/` with any static HTTP server.

**Controls**

- Mouse click — walk to a point; click a hotspot to use the chosen verb on it
- Verb buttons (or keys `L` / `U` / `T`) — Look, Use, Talk
- Click an inventory item to select it, then click a hotspot to use it there
- Click during dialogue to continue the conversation

## The puzzle chain

1. Read Aunt Sable's journal on the greenhouse bench for the recipe.
2. Take the watering can, and the moonseed packet from Bram's seed crates.
3. Find Bram's lost trowel under the fallen crate — return it, and Bram
   (who remembers — his greetings and hints track your progress all night)
   gives you his firefly lantern.
4. Borrow Bram's pruning shears and cut the strangler vine choking the
   orchid pot — she will not take a seed until it is gone.
5. Fill the can with rain at the rooftop cistern.
6. Back at the orchid pot: plant the moonseeds, water them, then hold the
   firefly lantern to her — she blooms before the dawn bell.

## Features

- Three hand-painted canvas scenes with a walk-to-point character, pulsing
  gold brackets on every usable hotspot, hover glows and a cursor label
  that names the verb, hotspot and item
- Two NPCs who react to the night: Bram the gardener, whose dialogue and
  hints remember everything you did, and Wren the bee, who supervises
- Living scenes — drifting fireflies, festival string lights, footstep
  dust, a fluttering rooftop moth, and a bloom worth the whole night
- A full inventory system with item selection, item-on-hotspot uses, and
  wrong-item responses with hints
- Fully WebAudio-synthesised sound — footsteps, pickups, water, pages and
  the bloom arpeggio — no audio files
- Title screen, a complete ending, and a responsive letterboxed layout
- Source split into single-job modules under `game/src/` (`scenes.js`,
  `dialogue.js`, `inventory.js`, `walk.js`, `render.js`, `audio.js`,
  `input.js`, `state.js`, `config.js`, `shots.js`, `main.js`)

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library in `vendor/makefun-game.ts`, exactly as the
competition kit specifies. The screenshots in `screenshots/` are real
renders of the game in a browser, taken with the deterministic scene
arrangements in `game/src/shots.js` (see `shots.json`).

## License

MIT — see `LICENSE`.
