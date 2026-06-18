<p align="center">
  <img src="assets/banner.svg" alt="VOXLPETS" width="100%" />
</p>

<h1 align="center">VOXLPETS · $VOXL</h1>

<p align="center"><b>Raise your AI pet in a voxel world.</b><br/>
Pick an 8-bit pet, give it a name, persona &amp; tasks, chat with it, then explore a voxel city and run missions &amp; pet battles together.</p>

<p align="center">
  <a href="https://t.me/voxelpets">Telegram</a> ·
  <a href="https://x.com/voxlpets">X.com</a> ·
  <a href="https://github.com/voxlpets/voxelonpets">GitHub</a>
</p>

---

## ✨ Overview

**VOXLPETS** is a browser-based, pure front-end experience that turns a cute 8-bit voxel pet into a personalized **AI companion**. Users design a pet, define its personality and the tasks it can help with, chat with it, and then step into a playable **isometric voxel world** to walk around, complete missions, collect coins, and battle other trainers' pets.

No build step, no framework — just **HTML + CSS + vanilla JS + Canvas 2D**.

## 🐾 Features

- **Voxel Pet Creator** — 9 species (Sheep, Cat, Lion, Penguin, Turtle, Fox, Dog, Bunny, Chicken, Pig), recolorable, all rendered as true isometric 3D voxels with idle bob + blink animation.
- **AI Companion Config** — name, nickname, persona (Cheerful / Chill / Sassy / Wise / Gamer), free-text personality, and a task list (reminders, coding buddy, motivation, etc.). Saved to `localStorage`.
- **Live Chat** — persona-driven replies that reference your missions, tasks, level, and the world. *(Currently a templated demo engine — ready to wire to the Claude API.)*
- **Voxel World Dashboard** — a 48×48 isometric city with neon buildings, a central plaza + fountain, a park with a lake, flowers, crystals, and lamps.
- **Road-only movement** — the player and pet can only travel on the road network (WASD / arrows mapped to the grid); the pet auto-follows along the path.
- **NPC Trainers** — many wandering trainers, each carrying their own voxel pet, marked with a ⚔ tag.
- **Pet Battles** — turn-based duels (Strike / Special / Guard) with HP bars and rewards (coins + XP).
- **Missions** — 6 co-op missions (walk-to + battle objectives) with a live tracker, mission pads, and a minimap.
- **$VOXL token section** — ticker, supply stats, live launch countdown, and a copyable contract address.

## 🪙 Token — $VOXL

| | |
|---|---|
| **Ticker** | `$VOXL` |
| **Launch** | **Jun 18, 2026 · 5:00 PM UTC** |
| **Contract (CA)** | `COMINGSOON` |
| **Supply** | 1,000,000,000 |
| **Tax** | 0% · LP burned |

> $VOXL powers the in-world economy — adopting pets, entering battles, and trading items. Earn it by completing missions and winning pet battles.

## 🚀 Run locally

It's a static site — just open it, or serve it:

```bash
# option 1: open directly
open index.html

# option 2: local server (recommended, enables localStorage + clean routing)
python3 -m http.server 8080
# then visit http://localhost:8080
```

**Flow:** `index.html` → **Create Your Pet** (set name/persona/tasks) → **Save &amp; Enter World** → `world.html` (play with WASD, press **E** near a ⚔ trainer to battle).

## 🗂️ Project structure

```
VOXLPETS/
├── index.html          # landing: hero, pet gallery, creator/config, token, roadmap
├── world.html          # voxel world dashboard (game + chat + battle)
├── assets/
│   ├── style.css       # landing theme (dark black/violet)
│   ├── world.css       # in-game HUD / battle UI
│   ├── pets.js         # voxel pet engine (shared) + creator + token countdown
│   ├── world.js        # world generation, movement, NPCs, missions, battle
│   ├── logo.svg        # full logo (mark + wordmark)
│   ├── banner.svg      # repo / GitHub banner (1200×420)
│   ├── banner-x.svg    # X (Twitter) header (1500×500)
│   ├── avatar.svg      # X profile picture / DP (512×512)
│   └── favicon.svg     # voxel-pet favicon
├── PRD.md
└── README.md
```

## 🛣️ Roadmap

- **Phase 1 ✅** — Voxel pet creator + persona &amp; task config
- **Phase 2 ✅** — Voxel city world + co-op missions &amp; pet battles
- **Phase 3** — Real AI chat (Claude) &amp; long-term memory
- **Phase 4** — Multiplayer: bring friends &amp; their pets into one world

## 🧰 Tech

Vanilla **HTML / CSS / JavaScript**, **Canvas 2D** isometric voxel renderer (painter's-algorithm depth sort, 3-face shaded cubes). Fonts: *Press Start 2P*, *Jersey 25*, *Space Mono*. Zero dependencies, zero build.

## ⚠️ Disclaimer

VOXLPETS is an experimental project. The chat is a local demo engine (no real AI yet) and `$VOXL` is pre-launch — the contract address is **not** live (`COMINGSOON`). Nothing here is financial advice.

---

<p align="center"><sub>© 2026 VOXLPETS — assembled by code, not one pet is the same.</sub></p>
