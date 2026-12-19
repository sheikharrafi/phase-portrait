# PhaseLab

Interactive **2D & 3D phase portrait plotter** for linear and nonlinear dynamical systems. Graph vector fields, nullclines, eigenvectors, Poincaré stability classifications, and real-time RK4 trajectories directly in the browser.

**Live Site:** [phaselab.skrafi.dev](https://phaselab.skrafi.dev)

![PhaseLab 2D & 3D Phase Portrait Plotter](./public/og-image.png)

---

## Features

- **2D & 3D Phase Portraits** — Seamless switching between planar phase planes and interactive 3D phase space with inertial orbit rotation and camera presets (`Iso`, `XY`, `XZ`, `YZ`).
- **Three Input Modes**
  - **Matrix Mode (`X′ = AX`)** — Live `2×2` and `3×3` matrix editors with quick actions (`-A`, `Aᵀ`, `Random`, `Reset`).
  - **Equations Mode** — Custom nonlinear ODE systems for `dx/dt`, `dy/dt`, and `dz/dt` supporting `sin`, `cos`, `tan`, `exp`, `ln`, `sqrt`, `abs`, `pi`, and `^`.
  - **Solution Mode (`X(t)`)** — Parametric trajectory families with interactive `c₁`, `c₂`, and `c₃` integration constant sliders.
- **Real-Time Eigenanalysis & Stability** — Computes trace, determinant, discriminant, rank/nullity, characteristic polynomial, eigenvalues, eigenvectors, Wronskian, general solution, and an interactive **Poincaré `(Tr, Det)` stability diagram**.
- **Numerical RK4 Engine** — Forward and backward 4th-order Runge-Kutta integration with marching-squares nullclines (`dx/dt = 0`, `dy/dt = 0`) and offscreen canvas caching for smooth 60–120 Hz rendering.
- **Responsive Across Devices** — Persistent collapsible sidebar on desktop; slide-out drawer plus a one-tap quick navigation bar (`Plotter | Examples | Stability | FAQ`) on mobile and tablet.
- **Light & Dark Themes** — Daylight paper default and neutral dark theme persisted in `localStorage` with WCAG AA contrast.
- **Export & Sharing** — High-DPI PNG export, shareable deep-link URLs (`?preset=...`), algebraic report copy, and local saved systems history with pinning.
- **SEO & Agent Discovery Ready** — Structured JSON-LD (`WebApplication`, `FAQPage`, `BreadcrumbList`), OpenGraph/Twitter cards, `sitemap.xml`, `robots.txt`, `llms.txt`, `manifest.webmanifest`, and `/.well-known/ard.json`.

---

## Built-In Example Systems

| Dimension | System | Type |
| --- | --- | --- |
| 2D | Stable Node (Sink) | Linear |
| 2D | Saddle Point | Linear |
| 2D | Stable Spiral (Focus) | Linear |
| 2D | Center & Closed Orbits | Linear |
| 2D | Van der Pol Oscillator | Nonlinear (Limit cycle) |
| 2D | Lotka–Volterra Predator-Prey | Nonlinear (Ecology) |
| 2D | Damped Pendulum | Nonlinear (Mechanics) |
| 2D | Duffing Double-Well | Nonlinear (Mechanics) |
| 3D | Lorenz Attractor | Nonlinear (Chaos) |
| 3D | Rössler Attractor | Nonlinear (Chaos) |
| 3D | Spiral Saddle (Shilnikov) | Linear |

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / Pause simulation |
| `R` | Reset camera view |
| `C` | Clear user-added curves |
| `Esc` | Close open drawer |

Click anywhere on the canvas to seed a new trajectory. Drag to pan (2D) or orbit (3D), and scroll or pinch to zoom.

---

## Local Development

Requires **Node.js 18+**.

```bash
# Install dependencies
npm install

# Run the server (http://localhost:3000)
npm run dev
```

### Scripts

```bash
npm run dev    # Start Express server on port 3000
npm start      # Production server start
npm run lint   # Syntax check across server, SEO helpers, and client scripts
npm test       # Run unit tests (node:test)
```

---

## Environment Variables (Optional)

Copy `.env.example` to `.env` when deploying with Node (`server.js`):

| Variable | Description |
| --- | --- |
| `PORT` | Server port (defaults to `3000`) |
| `APP_URL` | Canonical origin URL (e.g. `https://phaselab.skrafi.dev`) for sitemaps, canonical tags, and JSON-LD |
| `GOOGLE_SITE_VERIFICATION` | Google Search Console HTML meta verification token |
| `INDEXNOW_KEY` | Optional IndexNow key for Bing/Yandex/Seznam/Naver instant indexing |

---

## Deployment

- **Node.js Hosting (Recommended):** Run `npm start` (`node server.js`). Serves hardened security headers (CSP, HSTS, `nosniff`), dynamic canonical/OG/JSON-LD injection, ETag revalidation, and dynamic SEO endpoints (`/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/manifest.webmanifest`, `/.well-known/ard.json`).
- **Static Hosting (GitHub Pages / Cloudflare Pages / Netlify / Vercel):** Deploy the `public/` directory. Pre-generated static `sitemap.xml`, `robots.txt`, `llms.txt`, `manifest.webmanifest`, and `.well-known/ard.json` files are included so crawlers receive valid XML/JSON/text without hitting SPA fallbacks.

### IndexNow (Bing / Yandex / Seznam / Naver)

1. Generate a key at [Bing IndexNow Get Started](https://www.bing.com/indexnow/getstarted).
2. Host a UTF-8 file at `public/<YOUR_KEY>.txt` containing only `<YOUR_KEY>` (or set `INDEXNOW_KEY` on Node hosting, which serves `/<YOUR_KEY>.txt` automatically).
3. Submit all URLs to `api.indexnow.org` after deploying:
   ```bash
   INDEXNOW_KEY=<YOUR_KEY> APP_URL=https://phaselab.skrafi.dev npm run indexnow
   ```
   *(If your domain uses Cloudflare, you can also enable **Crawler Hints** directly in Cloudflare.)*
4. Confirm submitted URLs in [Bing Webmaster Tools](https://www.bing.com/webmasters).

---

## Project Structure

```text
├── public/
│   ├── index.html              # Semantic app shell, reference guide, and FAQ
│   ├── styles.css              # Design tokens, light/dark themes, responsive layout
│   ├── app.js                  # Canvas renderer, RK4 playback, drawers, and events
│   ├── math.js                 # Expression parser, 2×2/3×3 eigenanalysis, RK4, presets
│   ├── theme-init.js           # Early theme initialization (prevents flash)
│   ├── favicon.svg             # App icon
│   ├── og-image.png            # Social preview card
│   ├── robots.txt              # Static crawler directives
│   ├── sitemap.xml             # Static XML sitemap
│   ├── llms.txt                # Machine-readable overview & example links
│   ├── manifest.webmanifest    # Web app manifest
│   └── .well-known/
│       └── ard.json            # Agentic Resource Discovery manifest
├── lib/
│   └── seo.js                  # Pure SEO, sitemap, manifest, ARD, and JSON-LD builders
├── tests/
│   ├── math.test.js            # Math & eigenanalysis unit tests
│   └── seo.test.js             # SEO & ARD unit tests
├── server.js                   # Express server with security headers & dynamic routes
└── package.json
```

---

## Security

- Strict Content Security Policy (`script-src 'self'`, zero `eval`, zero inline scripts).
- Safe recursive-descent math expression parser (no `Function` or `eval` on user equations).
- HTML/XML/JSON-LD escaping on all dynamic metadata and saved history rendering.
- No third-party tracking scripts or API keys exposed to the browser.

---

<p align="center">
  Made with <span style="color:#d92d20;">❤</span> by <a href="https://github.com/sheikharrafi"><strong>SK.Arrafi</strong></a>
</p>
