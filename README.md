# RUTHENOR

Official website for **RUTHENOR** — an independent multi-sector technology company founded by **Barath Raj**, operating across Artificial Intelligence, Advanced Computing, Cybersecurity, Software Engineering, Scientific Research, and Technology Innovation.

**Repository:** [https://github.com/Barath-codes-007/ruthenor-website](https://github.com/Barath-codes-007/ruthenor-website)  
**Live Website (LIVE):** [https://barath-codes-007.github.io/ruthenor-website/](https://barath-codes-007.github.io/ruthenor-website/)

---

## Website Features & Interactions

- **Glitch Odometer Preloader (`js/preloader.js`)**: 3-column digit odometer (`#stripH`, `#stripT`, `#stripO`), sequential statement reveal (`ENGINEERING THE NEXT TECHNOLOGY FRONTIER`), 5-slice clip-path glitch exit, and `prefers-reduced-motion` support.
- **Velocity-Responsive Cursor Sparks & Ambient Layer (`js/ambient.js`)**: Fullscreen `#bokeh` glow canvas, 4-layer `#spark-cursor` canvas (radial crimson aura, fading motion ribbon, electric micro-arcs on fast direction changes, and gravity-driven streak sparks with click bursts), plus `.pf-ripple` click rings.
- **3D Tilting Hero Banner & Draggable Shards (`js/hero-shards.js`)**: Pointer-tracked `#heroBanner` 3D tilt paired with 5 depth-layered SVG shards (`.shard[data-depth]`) that support pointer dragging and underdamped spring return.
- **Scroll-Driven 3D Helical Tunnel to 3x3 Showcase (`js/tunnel.js`)**: Drives 9 RUTHENOR focus-sector cards across the `#projects` sticky viewport from a 3D helical spiral into a centered 3x3 showcase grid, complete with progress bar (`#pProg`), floating cursor tooltips (`#pTip`), and click-to-prefill contact routing.
- **Interactive Hanging Portrait Physics (`js/pendulum.js`)**: Underdamped second-order pendulum simulation on `#hangSwing` with coupled `rotateZ`/`rotateY`/`rotateX` motion, dynamic glare sheen (`#hangGlare`), hover sweep momentum, and pointer/touch drag-and-release physics.
- **Capabilities, Core Domains & Toolkit Marquee (`js/main.js`, `css/styles.css`)**:
  - Ease-out stats counters (`6` Core Focus Sectors, `6` Engineering Pillars, `14+` Core Technologies).
  - Radial `.card-spotlight` cursor tracking and `.grid-blur` sibling dimming across `#services` and `#skills`.
  - Dual counter-scrolling engineering toolkit marquees (`#marquee-row-1`, `#marquee-row-2`).
- **Organic Symbiote Submit Button & Contact Channels (`js/liquid-button.js`, `js/main.js`)**: 28-node spring-coupled `#venomCanvas` capsule button that bulges toward cursor proximity, paired with client-side form validation, `#toast` feedback, and direct Email / Phone / WhatsApp (`wa.me`) links.
- **Auto-Hiding Glass Navigation (`js/main.js`)**: Scroll-direction auto-hide header (`#nav`), active section underline tracking, and accessible mobile drawer (`#navDrawer`).

---

## Technology Stack

Built as a dependency-free, pure static web application with no build pipeline required:

- **Markup:** Semantic HTML5 (`index.html`)
- **Styling:** CSS3 (`css/styles.css`) with CSS custom properties, `oklch()` obsidian-crimson glassmorphism, 3D transforms, and responsive breakpoints
- **Scripting:** Modular ES2022+ JavaScript (`js/main.js`, `js/preloader.js`, `js/ambient.js`, `js/hero-shards.js`, `js/tunnel.js`, `js/pendulum.js`, `js/liquid-button.js`)
- **Graphics & Motion:** HTML5 Canvas 2D API, inline SVG `<clipPath>` / `<linearGradient>` / `<radialGradient>`, `IntersectionObserver`, and `requestAnimationFrame`
- **Typography:** [Geist](https://fonts.google.com/specimen/Geist) via Google Fonts with `ui-sans-serif, system-ui, sans-serif` fallback
- **Hosting:** Deployed on GitHub Pages via `.github/workflows/deploy.yml` (includes `.nojekyll`)

---

## Project Structure

```text
RUTHENOR/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages static deployment workflow
├── index.html                  # Main single-page application markup
├── css/
│   └── styles.css              # Design tokens, glassmorphism, layout & animations
├── js/
│   ├── main.js                 # App bootstrap, data, reveals, stats, nav & contact form
│   ├── preloader.js            # Odometer preloader & 5-slice glitch exit
│   ├── ambient.js              # Bokeh canvas, 4-layer spark cursor & click ripples
│   ├── hero-shards.js          # Hero 3D banner tilt & draggable SVG shards
│   ├── tunnel.js               # Scroll-driven 3D helical tunnel -> 3x3 grid showcase
│   ├── pendulum.js             # Hanging founder frame pendulum physics
│   └── liquid-button.js        # Spring-coupled symbiote canvas submit button
├── public/
│   └── images/
│       ├── barath-founder.png  # Founder studio portrait
│       └── sectors/            # 9 sector showcase images (sector-01..09.jpg)
├── IMPLEMENTATION_REPORT.md    # Feature & verification report
├── .nojekyll                   # Bypass Jekyll processing on GitHub Pages
└── .gitignore
```

---

## Installation & Local Development

Because the site uses native ES modules (`<script type="module" src="js/main.js">`), serve the directory over a local HTTP server rather than opening `index.html` directly via `file://`.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Barath-codes-007/ruthenor-website.git
   cd ruthenor-website
   ```

2. **Start a local static server:**

   Using Python 3:
   ```bash
   python -m http.server 8000
   ```

   Or using Node.js:
   ```bash
   npx serve .
   ```

3. **Open in your browser:**
   Visit `http://localhost:8000` (or the port printed by your static server).

4. **Syntax check (optional):**
   ```bash
   node --check js/main.js js/preloader.js js/ambient.js js/hero-shards.js js/tunnel.js js/pendulum.js js/liquid-button.js
   ```

---

## Deployment

- **GitHub Repository:** [https://github.com/Barath-codes-007/ruthenor-website](https://github.com/Barath-codes-007/ruthenor-website)
- **Live Website (LIVE):** [https://barath-codes-007.github.io/ruthenor-website/](https://barath-codes-007.github.io/ruthenor-website/)
- **Deployment Workflow:** Automatically deployed from the `main` branch root via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) using GitHub Pages Actions (`.nojekyll` bypasses Jekyll processing).

---

### Licence

This project's original source code (`index.html`, `css/styles.css`, and `js/*.js`) is proprietary software owned by **Barath**. All rights reserved.

Viewing this repository does not grant permission to copy, modify, redistribute, sublicense, or commercially use its original source code or protected original assets without prior written permission from the copyright holder. See [LICENSE](./LICENSE).

Third-party components (including Geist fonts and Feather/Lucide icon paths) and external/sector visual assets remain subject to their respective licences and applicable usage rights; see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
