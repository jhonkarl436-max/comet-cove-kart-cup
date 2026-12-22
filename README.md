[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/jhonkarl436-max/comet-cove-kart-cup/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/jhonkarl436-max/comet-cove-kart-cup/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

# Comet Cove Kart Cup

Fast-paced arcade racing built for the [make.fun](https://make.fun/bounty/best-kart-racer-game-20261222-1600) platform.

![make.fun](https://make.fun/badge.svg)
![rank](https://make.fun/badge/rank/best-kart-racer-game-20261222-1600/jhonkarl436-max-2.svg)
![reward](https://make.fun/badge/reward/best-kart-racer-game-20261222-1600/jhonkarl436-max-2.svg)

---

## How to Play

- **Steering & Acceleration:** Arrow keys or WASD to steer and accelerate.
- **Drifting:** Hold `Shift` while turning to initiate a drift. Charge the drift until sparks turn gold, then release `Shift` for a powerful mini-boost.
- **Items:** Press `Space` to deploy your collected item.
- **Menu & Flow:** Press `Enter` to start the race or advance to the next event; press `R` to restart; press `M` to return to the main menu.

---

## The Cup

Compete across 3 thrilling tracks in a Grand Prix featuring 8 competitive racers, 3 laps per race, and dynamic cup scoring.

### Tracks
1. **Comet Cove Circuit** — *Sunny teal coastlines and swaying palm trees.*
2. **Ember Peak Switchbacks** — *Dark volcanic rock with bubbling lava flows.*
3. **Moonlit Harbor Grand Prix** — *Bustling night port glowing with neon lights.*

### Racers (8)
- You — Comet Kid
- Aero Ace
- Verde Viper
- Solar Spark
- Nebula Nomad
- Magma Maven
- Pink Pulsar
- Frost Phantom

### Race Format & Scoring
- **Laps:** 3 laps per track.
- **Cup Points:** Awarded per race position: `15`, `12`, `10`, `8`, `6`, `4`, `2`, `1` points for 1st through 8th place respectively.

---

## Items

Equipped with a robust comeback design, item boxes grant more potent items and extended boosts to racers trailing behind in the pack:

1. **Turbo Pepper (🌶️):** Grants an explosive burst of top speed. More potent and longer lasting when trailing behind!
2. **Comet Orb (☄️):** Fires a homing orb that relentlessly tracks and spins out the leading racer.
3. **Oil Slick (🛢️):** Drops a slippery hazard behind your kart to trip up pursuers.
4. **Bubble Shield (🛡️):** Envelops your kart in a protective barrier against hazards and attacks.
5. **Comet Star (⭐):** Invincibility and blazing speed with enhanced catch-up duration when further back.
6. **Storm Bell (🔔):** Summons thunderclouds over every opponent ahead, striking and slowing them down.

---

## Racing Line and Shortcuts

- **Racing Line:** Maintain momentum by hugging apexes, avoiding off-road slowdowns, and chaining drift boost charges through tight hairpins.
- **Shortcuts:** Each track features hidden or high-risk cut-through paths that require precise drifting or boost timing to clear successfully.

---

## Screenshots

- `1-grid.jpg`
- `2-race.jpg`
- `3-item.jpg`
- `4-finish.jpg`

---

## Tech Stack

- **Architecture:** Pure static files served without backend dependencies.
- **Rendering:** HTML5 2D Canvas.
- **Network:** Zero network requests during gameplay (fully offline client).
- **Source Structure:** Modular ES modules split per task:
  - `config.js` (tracks, racers, items, physics constants)
  - `world.js` (track geometry, pathing, physics simulation)
  - `render.js` (canvas graphics, UI, effects)
  - `input.js` (keyboard handling)
  - `shots.js` (screenshot harness automation)
  - `main.js` (game loop and state management)

---

## License

MIT License. See [LICENSE](LICENSE) for details.
