# 🌵 El Pollo Loco

A 2D jump-and-run browser game written in plain JavaScript with the Canvas API, without frameworks or libraries.

Help Pepe cross the desert, collect coins and salsa bottles, and defeat the giant Endboss.

![Pepe hits the Endboss with a salsa bottle](images/readme/endboss.png)

## Features

- **Three enemy types:** two kinds of chickens and an Endboss that chases Pepe, turns around and gets faster as he loses health
- **Two ways to fight:** jump on chickens or throw salsa bottles
- **Collectibles:** bottles are ammunition, and five coins restore health
- **Sound:** music and effects with a mute button that remembers your choice
- **Desktop and mobile:** keyboard controls, touch buttons on phones and tablets, and a fullscreen mode

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | ← / → | ◀ / ▶ |
| Jump | Space | ⤒ |
| Throw a bottle | D | 🍾 |

## Run it locally

```bash
git clone https://github.com/naiba19/El_Pollo_Loco.git
```

Open the folder in VS Code and start `index.html` with the Live Server extension. There is nothing to install or build.

## How it works

The game is object-oriented. Everything on the canvas inherits from `DrawableObject`, and everything that moves from `MovableObject`:

```
DrawableObject
├── MovableObject
│   ├── Character
│   ├── Chicken, SmallChicken, Endboss
│   ├── ThrowableObject
│   └── Cloud, BackgroundObject
├── Coin, Bottle
└── StatusBarBase
    └── StatusBar, BottleBar, CoinBar, EndbossBar
```

- **One game loop:** `World.runLoop()` is the only loop. It uses a fixed timestep of 60 steps per second, so the game runs at the same speed on every monitor.
- **Logic and drawing are separate:** `World` updates the objects and applies the rules, and `WorldRenderer` only draws.
- **Collision boxes:** each object can shrink its box with offsets, so hits match what you see instead of the transparent image border.

| Folder | Content |
|---|---|
| `classes/` | Game objects, world, renderer and keyboard state |
| `js/` | Start and end of the game, audio, sound setting and fullscreen |
| `levels/` | Level setup |
| `images/`, `audio/`, `fonts/` | Assets |

## Credits

Created by Naiba Radshabov as an educational project at Developer Akademie GmbH, which provided the project task and related content.
