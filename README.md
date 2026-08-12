# NEON VOID — Cyberpunk 3D Web Experience

![License](https://img.shields.io/badge/license-MIT-cyan)
![Three.js](https://img.shields.io/badge/Three.js-0.160-pink)
![Status](https://img.shields.io/badge/status-ready-brightgreen)

A pure frontend cyberpunk 3D demo built with **Three.js**.  
No frameworks, no build tools, no dependencies to install — just open `index.html` or deploy to any static host / GitHub Pages.

---

## Features

- Real-time 3D neon cityscape with procedural buildings
- Bloom post-processing for authentic neon glow
- Atmospheric fog + digital rain particles
- Holographic rings & floating data cubes
- OrbitControls (drag / zoom / pan)
- Full HUD interface with glitch aesthetics
- Responsive layout
- FPS & camera coordinate readout

---

## Quick Start

### Local

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/cyberpunk-3d-web.git
cd cyberpunk-3d-web

# Just open the file (or use any static server)
# Option A – double click index.html
# Option B – Python
python -m http.server 8000

# Then open http://localhost:8000
```

> **Note:** Because the project uses ES modules + import maps, a local server is recommended (opening via `file://` may be blocked by the browser).

### Deploy to GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Source: **Deploy from a branch** → choose `main` / `root`.
4. Wait a minute, then open `https://YOUR_USERNAME.github.io/cyberpunk-3d-web/`.

---

## Project Structure

```
cyberpunk-3d-web/
├── index.html      # Main entry + HUD markup
├── style.css       # Cyberpunk UI styles
├── script.js       # Three.js scene & logic
└── README.md
```

---

## Tech Stack

| Layer          | Tech                          |
|----------------|-------------------------------|
| 3D Engine      | Three.js r160 (CDN + ES modules) |
| Controls       | OrbitControls                 |
| Post-processing| UnrealBloomPass               |
| UI             | Vanilla HTML / CSS            |
| Fonts          | Orbitron + Share Tech Mono    |

---

## Controls

| Action              | Input                |
|---------------------|----------------------|
| Rotate camera       | Left mouse drag      |
| Zoom                | Scroll wheel         |
| Pan                 | Right mouse drag     |
| Switch HUD panels   | Top navigation       |

---

## Customization Ideas

- Change neon colors in `script.js` (`neonColors` array) and `style.css` (`:root` variables)
- Adjust bloom strength in the `UnrealBloomPass` constructor
- Add more buildings or different shapes in the city generation loop
- Replace the central tower with a custom GLTF model

---

## License

MIT — feel free to use, modify, and ship it in your own projects.

---

**Made for the void.**  
`[ NEON VOID ]`
