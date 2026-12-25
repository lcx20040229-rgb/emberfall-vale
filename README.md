# emberfall-vale

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/lcx20040229-rgb/emberfall-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/lcx20040229-rgb/emberfall-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Emberfall Vale** — a complete open-world lantern quest in one painted valley.
Carry Mira's ember lantern from Emberwick Village across Lantern Bridge to the
Ember Lighthouse, gather the five scattered ember shards, ring Castle
Thornwick's festival bell and come home by the south road. Cross the world
three ways: on foot (WASD / click-to-walk, Shift to sprint), by horse-cart,
and by sailboat on the river and sea inlet. A live minimap and full map (M)
draw the gold route to every objective; ten named landmarks — village, market,
windmill, farm, Whisperwood, Silverfall waterfall, bridge, harbor, lighthouse,
castle and standing stones — are joined by roads, with six villagers to talk
to, a day that turns from morning to festival night, and fireworks at the end.

No libraries, no network: plain canvas JavaScript split into `world.js`
(landmarks, roads, quests), `render.js` (the painted valley) and `game.js`
(state, input, quest logic).

## Run it

```sh
node serve.ts        # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: game + screenshots + dossier.json
```

Controls: **WASD** walk · **Shift** sprint · **mouse** click-to-walk ·
**E** ride cart / sail boat · **F** talk & interact · **M** full map.

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
