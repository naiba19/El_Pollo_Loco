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
│   ├── ChickenBase
│   │   └── Chicken, SmallChicken
│   ├── Endboss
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
| `css/` | Styles for the game, dialogs and mobile devices; `style.css` holds the basics |
| `images/`, `audio/`, `fonts/` | Assets |

## Challenges and solutions

After the first finished version I tested the game critically again and found bugs that only show up when you play for longer or on other devices.

- **The second game was won immediately.** Every new game reused the same level object, so the Endboss was still dead after going back to the home screen. Now each game creates a fresh level. The lesson: shared objects keep their state.
- **Timers piled up.** Every object ran its own `setInterval`, and none of them were stopped. After five restarts, almost 200 were running. One central game loop replaced them all.
- **Key presses got lost.** The throw key was only checked every 200 ms, so about half of the short taps did nothing. The game now remembers a tap until the bottle is thrown.
- **Chickens died without being touched.** Jumping on enemies used different measurements than normal collisions. Both now share the same collision boxes.
- **Dialogs disappeared in fullscreen.** Browsers only show what is inside the fullscreen element, so the dialogs and touch buttons had to move into the game container.
- **The Endboss was too easy.** Every hit froze him for longer than it took to throw the next bottle. A short freeze combined with a longer protection time made the fight fair but challenging.

## Credits

Created by Naiba Radshabov as an educational project at Developer Akademie GmbH, which provided the project task and related content.
