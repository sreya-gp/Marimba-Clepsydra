# Marimba Clepsydra

**Marimba Clepsydra** is a 2D mechanical percussion-themed water clock arcade game built with HTML5 Canvas, CSS3, and modular Vanilla JavaScript.

## Overview

Set within ancient mechanical percussion amphitheaters, players calibrate wooden marimba mallet pitches to control water-drip rates and time brass gate openings so target vessels reach their resonant equilibrium levels.

## Controls

- **Arrow Left / Right** or **A / D**: Adjust mallet pitch across marimba bars
- **Spacebar**: Activate / toggle mechanical water gate
- **Escape**: Pause game
- **R**: Restart current level
- **Mouse / Pointer**: Navigate menus and interact with controls

## Project Structure

```text
marimba-clepsydra/
├── index.html                 # Main HTML5 entry point
├── css/
│   ├── tokens.css             # Design tokens (palette, typography, spacing)
│   ├── main.css               # Base layout, background & responsive rules
│   ├── screens.css            # Menu, level select, settings & overlay screens
│   └── hud.css                # In-game HUD & arcade telemetry bar
└── js/
    ├── main.js                # Application bootstrap
    ├── config/
    │   └── constants.js       # Game constants, screens, levels & controls
    ├── core/
    │   └── stateManager.js    # Finite state & screen lifecycle manager
    ├── engine/
    │   ├── canvasManager.js   # Responsive HiDPI canvas manager
    │   ├── input.js           # Keyboard & pointer input handler
    │   ├── loop.js            # requestAnimationFrame loop
    │   └── renderer.js        # Amphitheater, gears, marimba & liquid renderer
    ├── game/
    │   └── clepsydraEngine.js # Core clepsydra physics & gameplay foundation
    ├── services/
    │   ├── audio.js           # Procedural Web Audio marimba & water synthesizer
    │   └── storage.js         # localStorage persistence for scores & settings
    └── ui/
        ├── levelSelect.js     # Five-level amphitheater selector
        ├── screenManager.js   # Screen transitions, modals & HUD bindings
        └── settingsPanel.js   # Settings UI controller
```

## Running Locally

Serve the root directory using any static HTTP server (required for ES modules):

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in a modern browser.
