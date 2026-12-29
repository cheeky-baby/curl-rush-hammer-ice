# Curl Rush: Hammer Ice

![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)
![rank](https://make.fun/badge/best-curling-game-20261228-2125/cheeky-baby/curl-rush-hammer-ice/rank.svg)
![reward](https://make.fun/badge/best-curling-game-20261228-2125/cheeky-baby/curl-rush-hammer-ice/reward.svg)

[Bounty](https://make.fun/bounty/best-curling-game-20261228-2125)

**The Polished Lane:** sweeping burnishes a glowing lane into the ice that stays
for the end — later stones riding it run freer and bend less, so the line you
sweep becomes a road both teams can borrow, fading a little after every throw.

A complete top-down curling game in the browser: call guard / draw / takeout / freeze,
set the weight, pick the curl, sweep to carry the stone and steer its bend,
elastic take-outs, hog-line removal, an AI skip that guards its counter,
takes out yours and plays the hammer, 8 ends with end-by-end scoreboard,
hammer and last-stone advantage, live counting-stone preview with gold halos,
ice that changes every end (keen / standard / heavy), a house magnifier,
the last stone's ghost trail, touch controls,
sound, pause and three AI levels.

Source is split by job under `game/src/`: `config.js` (sheet and match state),
`physics.js` (friction, late curl, sweeping, collisions),
`scoring.js` (house count, hammer transfer, match result),
`ai.js` (the blue skip's shot calls), `render.js` (pebbled sheet, house,
stones, sweepers, scoreboard), `input.js`, `audio.js`, `main.js`.

Open `game/index.html` in a desktop browser, or `node serve.ts`.
AI assistance disclosure: built with AI assistance, human-directed. MIT license.
