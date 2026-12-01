# best-gardening-game-20261201-2200-entry

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Fawulana/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Fawulana/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

## Sunpetal Acres

Sunpetal Acres is a complete original 2D canvas gardening game. You tend 12 garden beds across a 40-day year — Spring, Summer, Autumn, and Winter, 10 days each — and a season summary closes out the year.

Plant 5 crops on different schedules: Crimson Radish (2 days), Moon Lettuce (3), Amber Carrot (4), Sun Tomato (5), and Ember Pumpkin (7). Crops only grow overnight on moist soil, and soil moisture carries between days, so a bed watered today stays damp tomorrow. Rain waters your beds for free, weeds can block a bed until pulled, and each crop pays double in its favored season — Crimson Radish and Moon Lettuce in Spring, Sun Tomato in Summer, Amber Carrot and Ember Pumpkin in Autumn — so choosing what to plant now versus what the season rewards is the game's central tension.

You start with 60 coins and a small seed pouch (4 radish, 3 lettuce, 2 carrot, 1 tomato, 1 pumpkin); every coin earned and crop harvested is tracked toward your final grade.

## Controls

- `1–5` — select a seed (radish, lettuce, carrot, tomato, pumpkin)
- `W` — watering can · `T` — trowel (pull weeds) · `H` — basket (harvest)
- `B` — buy seeds · `S` — sell harvest · `N` — end day · `R` — restart

Mouse works too: click a bed with the current tool to plant, water, weed, or harvest.

## Run it

Serve the static `game/` folder and open it in a browser:

```sh
python3 -m http.server --directory game 8080
```

Then open <http://localhost:8080>.

Built for the [make.fun](https://make.fun/) best-gardening-game bounty.
