# RealDrive 3D — Racing Simulator

A browser-based 3D driving game prototype built with **Three.js**, JavaScript, HTML, and CSS. This is the first playable foundation for a larger car-game project.

## Current features

- 3D sports car assembled from modeled body panels, cabin, wheels, rims, lights, mirrors, and spoiler.
- Third-person chase camera with smooth follow behavior.
- Highway environment with road markings, shoulders, hills, trees, fog, sunlight, and real-time shadows.
- Traffic vehicles in three lanes.
- Acceleration, braking, steering, speed, distance, gears, and collision detection.
- Speedometer and driving HUD.
- Keyboard controls and touch controls for mobile.
- Pause, restart, and sound toggle.

## Run the game

You need an internet connection because Three.js and the display fonts are loaded from CDNs.

### Option 1 — VS Code Live Server

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Install the **Live Server** extension if you do not already have it.
4. Right-click `index.html` and choose **Open with Live Server**.
5. The game opens in your browser.

### Option 2 — Python local server

From the project folder, run:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

> Do not open the HTML file directly with a `file://` URL. The game uses JavaScript modules and should be served over localhost.

## Controls

| Action | Keyboard |
|---|---|
| Accelerate | W / Arrow Up |
| Brake | S / Arrow Down |
| Steer left | A / Arrow Left |
| Steer right | D / Arrow Right |
| Pause / resume | P / Escape |

On touch devices, use the on-screen arrow and pedal controls.

## Project files

- `index.html` — game layout and interface.
- `style.css` — responsive HUD, menus, and visual styling.
- `game.js` — Three.js scene, vehicle models, environment, traffic, and game loop.

## Roadmap

1. Improve vehicle geometry and add selectable cars.
2. Add engine, tire, wind, and collision audio.
3. Add steering physics, drifting, braking distance, and better collision response.
4. Add multiple maps, weather, day/night, and race modes.
5. Add garage, upgrades, lap timing, checkpoints, and saved best scores.
6. Optimize models, shadows, and performance for lower-end PCs and mobile.

## Note

This is an early playable prototype, not a finished photorealistic AAA simulator. Vehicle models and physics will be refined in future versions.