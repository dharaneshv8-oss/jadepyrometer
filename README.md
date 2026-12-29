# Jade Pyrometer

A 2D HTML5 Canvas game built with vanilla JavaScript (ES modules), HTML5, and CSS3.

## Project Structure

```text
jade pyrometer/
├── index.html          # Main entry point
├── css/
│   └── style.css       # Layout, theme, and canvas styling
├── assets/
│   ├── images/         # Sprites, tiles, and UI graphics
│   └── audio/          # Sound effects and music
└── js/
    ├── main.js         # Bootstraps the Game instance
    ├── config.js       # Global constants, dimensions, palette, and states
    ├── core/
    │   ├── Game.js         # Main loop, delta clamping, state transitions
    │   ├── InputManager.js # Keyboard input tracking
    │   └── StateManager.js # Game state machine
    ├── entities/
    │   └── Entity.js       # Base entity class
    ├── systems/
    │   └── Renderer.js     # Canvas 2D DPR-aware renderer
    └── utils/
        └── helpers.js      # Shared math utilities
```

## Running Locally

Because the game uses ES modules (`type="module"`), serve the folder over a local HTTP server instead of opening `index.html` directly via `file://`:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Controls

- `Enter` / `Space` — Start or resume
- `Esc` / `P` — Pause / resume
