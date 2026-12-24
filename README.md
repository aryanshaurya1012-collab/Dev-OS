# Dev-OS: Cinematic 3D Portfolio Engine

Dev-OS is an interactive 3D WebGL portfolio showcase and live studio configurator built with **React 18, Vite 6, Three.js, React Three Fiber, Drei, Framer Motion, and Tailwind CSS**.

It combines chamfered 3D project monoliths arranged along a cylindrical arch with dual-mode themes, keyboard-first navigation, shareable URL deep links, and an in-app Portfolio Maker Studio persisted to `localStorage`.

---

## Core Architecture & Features

### 1. Themes, Atmosphere & Lighting
- **5 Dual-Mode Themes** (`Dark` & `Light` modes defined in `src/data/portfolio.js`):
  - **Wine Maroon (Gloss)** (`wine`)
  - **Deep Sapphire (Gloss)** (`sapphire`)
  - **Golden Amber (Gloss)** (`amber`)
  - **Silk Beige (Matte)** (`cashmere`)
  - **Rose Pink (Satin)** (`rose`)
- **Backward Compatibility**: `LEGACY_MAP` in `getActiveTheme()` transparently resolves legacy theme IDs (`obsidian` → `wine`, `cobalt` → `sapphire`, `emerald` → `cashmere`) from older saved configs, JSON imports, or URL hashes.
- **Light / Dark Mode Toggle** (`M` key or header toggle) with smoothly damped transitions via `maath/easing` across `scene.background`, `scene.fog` (`14`–`38`), lights, and studio floor properties.
- **Studio Lighting & Stage Details**:
  - Ambient fill, warm/accent directional key & rim lights, overhead spotlight, and an active-project accent `pointLight`.
  - Reflective studio floor plane with a radial center glow pool, two subtle concentric architectural floor rings, and floating `Sparkles`.
  - Dark-mode optical post-processing (`CRTEffect`) combining subtle film `Noise` and `Vignette` via `@react-three/postprocessing`.

### 2. 3D Monoliths & Stage Kinematics
- **Chamfered Physical Monoliths**: Shared rounded `ExtrudeGeometry` bezel (`4.48 × 5.86`, beveled rim) paired with a soft radial glowing backplate (`5.6 × 6.9`) and grounded floor shadow (`4.8 × 2.4`).
- **Editorial HTML Card Overlay**: `<Html transform distanceFactor={5.0}>` rendering `350×460px` interactive cards supporting:
  - Zero-padded indices (`01 // 05`), category badge, year, title, description, tech pills, and **Explore Case Study** CTA.
  - Optional `coverImage` (with graceful `onError` fallback), optional highlight `metric` badge, and generative per-card SVG `NodeMotif` telemetry strips.
- **Curved Arch Trajectory & Camera Rig**:
  - Cards recede smoothly along a cylindrical arch in Z and angle inward toward the viewer.
  - Responsive aspect-ratio `CameraRig` (`fov: 32`) pulls back on narrow portrait viewports (`z = 21.0` / `17.5`) vs. desktop (`z = 14.5`).
  - Smooth mouse-orbit camera parallax, damped 3D hover tilt & Z-lift unified across both the WebGL mesh and DOM card surface, and subtle vertical breathing float.
  - Respects `prefers-reduced-motion` (disables breathing float and parallax tilt when enabled) and announces active project changes via an `aria-live="polite"` region.

### 3. Navigation, HUD & Controls
- **Carousel Navigation**:
  - Mouse wheel / trackpad horizontal or vertical scroll
  - Horizontal pointer drag-to-scrub with release snapping (and click-vs-drag suppression)
  - Touch swipe gestures on mobile
  - Clicking any side card, gallery dot, or the bottom `←` / `→` buttons
- **Keyboard Shortcuts**:
  - `←` / `→` (or `↑` / `↓`): Previous / next project
  - `1`–`9`: Jump directly to a project by position
  - `Space` / `Enter`: Open the active project's Case Study modal
  - `⌘K` / `Ctrl+K` / `/`: Open the searchable **Command Palette**
  - `M`: Toggle Light / Dark mode
  - `P`: Open Profile Drawer
  - `C`: Open Direct Contact modal
  - `E`: Open Portfolio Maker Studio
  - `Esc`: Close any open modal, drawer, or palette
- **HUD Extras**:
  - **Auto-Showcase** play/pause toggle in the bottom `GALLERY` bar (`4.5s` cadence, auto-pauses on hover, drag, manual navigation, or open modals).
  - **Case Study Stepper**: `Prev Study` / `Next Study` navigation (`←`/`→`), cover preview, metric chip, and **Share** button copying the project brief + deep link.
  - **URL Hash Deep-Linking**: Automatically syncs and restores `#project=<id>&theme=<theme>&mode=<dark|light>` via `window.history.replaceState`.

### 4. SaaS Portfolio Maker Studio & Persistence
- **LocalStorage Persistence**: Automatically saves customizations under `devos_showcase_v4`, with a 2-step **Confirm Reset?** guard to restore defaults.
- **7 Studio Tabs** (lazy-loaded modal):
  1. **Profile**: Name, role, location, and bio/manifesto.
  2. **Projects**: Full CRUD (add, inline edit, duplicate, reorder, delete, focus card in 3D), plus optional highlight metric, cover image URL, architectural highlights, live URL, and source URL.
  3. **Skills**: Add/remove custom skills with quick-add presets.
  4. **Socials**: GitHub, LinkedIn, X/Twitter, direct email, and an optional **Contact Form Endpoint** (e.g., Formspree or JSON webhook). When set, the Contact modal submits a real `POST` request with loading and inline error/success handling; when left blank, it honestly opens the visitor's pre-filled `mailto:` client alongside a **Copy Message** button.
  5. **Theme & Style**: Toggle Dark / Light mode and pick from the 5 atmosphere themes.
  6. **Starter Presets**: 4 one-click archetypes (`Creative Developer & WebGL`, `Web3 & Protocol Architect`, `Generative AI & Agent Builder`, `Design Technologist & Architect`).
  7. **Import / Export**: Copy JSON bundle, download `.json`, export `portfolio-config.js`, or import via file upload / pasted JSON (legacy theme IDs are normalized automatically).

---

## Tech Stack

- **Framework**: React 18 + Vite 6 (lazy-loaded `CommandPalette` & `EditorModal`, `manualChunks` splitting React, motion/icons, and Three.js bundles)
- **3D & Post-Processing**: Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`
- **Physics / Easing**: `maath/easing`
- **Motion & Icons**: `framer-motion`, `lucide-react`
- **Styling**: Tailwind CSS 3 (`Playfair Display`, `Inter`, monospace accents)

---

## Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd dev-os

# Install dependencies
npm install

# Start development server
npm run dev

# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## Configuration Notes

- **Default Content**: Edit `src/data/portfolio.js` (or export `portfolio-config.js` from the Studio) to replace the default placeholder profile and projects.
- **Contact Form Delivery**: Set `socials.contactEndpoint` in `src/data/portfolio.js` or inside **Studio → Socials** to enable HTTP `POST` delivery (`{ topic, email, message }`). Leaving it empty keeps static deployments fully functional using the visitor's mail app.
