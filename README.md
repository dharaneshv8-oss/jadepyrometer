# Jade Pyrometer

A 2D HTML5 Canvas puzzle-action game set in an **Imperial Terrace Garden**, built with vanilla JavaScript (ES modules), HTML5, and CSS3 — zero external asset dependencies.

## Features

- **Responsive Fixed-Resolution Canvas**: `1280 × 720` logical resolution with uniform aspect-ratio scaling and DPR-aware smooth rendering.
- **Imperial Terrace Garden Visual Theme**: procedural parallax twilight sky, haloed moon, distant pagoda, drifting mist, jade pillars, swaying lanterns, stone platforms, and glowing kilns.
- **Two Playable Levels**:
  - **Level 01 · Outer Terrace**: beginner-friendly single-bridge intro with an interactive 4-step tutorial and no counterweights.
  - **Level 02 · Jade Foundry**: advanced 3-kiln layout with dual polarity bridges (`RELAY` + `MAIN`) and active cracking stone counterweights.
- **Core Mechanics**:
  - Interactive **Filament Color Matching** (click-drag or click-then-click).
  - **Multi-Node Opposite Polarity Bridges** with formation animations, stability bars, and failure shake feedback.
  - **Kiln Temperature Regulation** and fragile core integrity management.
  - **Cracking Stone Counterweights** relieved by correct filament matches.
  - **Procedural Web Audio API SFX** with mute controls, particle bursts, and fade transitions.
- **Full UI Flow**: animated Main Menu, Level Selection, Instructions, Pause Overlay (`Resume` / `Restart Level` / `Return to Menu`), `LEVEL_COMPLETE`, and `GAME_OVER`.

## Controls

| Action | Control |
| --- | --- |
| Start / Resume | `Enter` or `Space` |
| Match Filaments | Click & drag (or click left then right node) |
| Toggle MAIN Bridge (`+` / `−`) | `Q` / `E` or click block |
| Toggle RELAY Bridge (Level 2) | `A` / `D` or click block |
| Quick-Balance Unstable Bridge | `Space` |
| Reposition Polarity Block | `Shift + Drag` |
| Pause / Resume | `Esc` or `P` |
| Instant Restart (while paused) | `R` |
| Mute / Unmute Audio | `M` or menu **Sound** button |

## Project Structure

```text
jade pyrometer/
├── index.html                  # Main entry point, menus, and pause overlay
├── README.md                   # Documentation and deployment guide
├── .gitignore
├── css/
│   └── style.css               # Imperial jade-and-gold theme & layout
├── assets/
│   ├── images/
│   └── audio/
└── js/
    ├── main.js                 # Bootstraps Game on DOMContentLoaded
    ├── config.js               # Global dimensions, palette, and states
    ├── core/
    │   ├── Game.js             # Main loop, state wiring, level resets
    │   ├── InputManager.js     # Keyboard & mapped pointer input
    │   └── StateManager.js     # State machine with lifecycle hooks
    ├── entities/
    │   ├── Entity.js           # Base entity class
    │   └── JadePyrometer.js    # Jade-tablet assembly with nodes & fragile core
    ├── levels/
    │   ├── Level1.js           # Outer Terrace config & visual guide
    │   └── Level2.js           # Jade Foundry config & stepped ledges
    ├── systems/
    │   ├── AudioManager.js     # Procedural Web Audio synthesizer
    │   ├── CollisionManager.js # AABB, circle, and pair checks
    │   ├── CounterweightSystem.js # Cracking stone weights
    │   ├── EnvironmentRenderer.js # Imperial Terrace Garden backdrop
    │   ├── FilamentMatcher.js  # Color matching & live preview curves
    │   ├── HudRenderer.js      # Top bar HUD
    │   ├── KilnTemperatureSystem.js # Multi-kiln heat gauges
    │   ├── ParticleSystem.js   # Burst particles & transition fade
    │   ├── PolaritySystem.js   # Multi-node opposite polarity bridges
    │   ├── Renderer.js         # DPR-aware 2D Canvas scaling
    │   └── TutorialGuide.js    # 4-step Level 1 tutorial
    └── utils/
        └── helpers.js          # Shared math utilities
```

## Local Setup

Because the project uses native ES modules (`type="module"`), serve it over a local HTTP server instead of opening `index.html` via `file://`:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Deploying to GitHub Pages

1. Push the repository to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/jade-pyrometer.git
   git branch -M main
   git push -u origin main
   ```
2. Open your repository on GitHub → **Settings** → **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
4. Your live game will be published at:
   `https://<your-username>.github.io/jade-pyrometer/`
