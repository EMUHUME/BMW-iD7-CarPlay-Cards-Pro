# BMW-iD7-CarPlay-Cards-Pro

**BMW iDrive 7 CarPlay Cluster Lane Guidance & Adaptive Frosted Navigation Cards**

[中文 README](./README.md) · [Quick Install](#quick-install) · [Before You Install](#before-you-install) · [Attribution Notice](./NOTICE)

> **Free & Open Source · GPL-3.0 · Author: Benn**
> Refined across **21 iterations** and **48 real-road vehicle test cases** on BMW iDrive 7 (MGU). Built as a drop-in overlay enhancement on top of `cluster-render` + `waze-on-cluster`, with deep support for **Amap (高德)** and **Baidu Maps (百度地图)** alongside Apple-inspired day/night frosted glass aesthetics.

---

## Why This Enhanced Edition?

- Upstream protocol turn cards rely on Apple's CarPlay route guidance metadata, which **Amap and Baidu Maps do not broadcast** on BMW iDrive 7;
- Standard screen-capture card scripts struggle with Chinese map apps (missing or flickering cards on Baidu Maps), muddy daytime glass, black-boxed green highway exit badges, inconsistent lane-card heights, false subcards triggered by music lyrics, transition flicker, and Node 8 memory growth.

This repository intentionally **does not bundle base projection binaries** (`cluster-render` / `waze-on-cluster`). Whether you run the upstream base or a custom lossless base, you can install these enhanced overlay components cleanly in under a minute.

---

## Key Improvements vs. Upstream / Stock

| Area | Upstream / Stock | `BMW-iD7-CarPlay-Cards-Pro` (v21) |
|---|---|---|
| **Navigation Apps** | Protocol card blank on Amap/Baidu; stock capture misses Baidu | **Full Amap + Baidu Maps support** (split / fullscreen / 2D / 3D / top toolbar) |
| **Seamless Day/Night Adaptation** | Color inversion or muddy cards on theme/map switches | **Auto-adapts across Dark/Light HMI × Day/Night Map × Split/Fullscreen (8 combos)** — seamless switching through tunnels & dusk/dawn |
| **Glass Aesthetics** | Flat dark or muddy gray backing | **Adaptive Frosted Glass**: BMW deep cool slate (night) & Apple porcelain frosted white (day) with `2.2px` micro-rim |
| **Green Exit Badges** | Black-boxed or left-clipped | **Emerald green rounded pills** with centered 3×3 supersampled crisp white text |
| **Multi-Lane Subcards** | Inconsistent scale, lyric false positives | Unified `50px` visual height, Catmull-Rom AA, gray fork branches preserved, **zero lyric false triggers** |
| **ETA Bar** | Soft/faint gray text & uneven margins | Unified glyph height (`≤ 1px` variance), per-segment contrast boost, balanced margins |
| **Fullscreen Speed Overlay** | Stacked layout with mask/border, always polling | **Horizontal BMW sport bold-italic `68 km/h`** (subtle shadow, borderless, embedded glyph pack with zero external file deps), zero bus polling when hidden/sleeping |
| **Transition Stability** | Flicker during maneuver animations | 2-frame structural debounce + visual-jump guard (`0ms` delay on distance countdowns) |
| **Performance & Flash** | ~`16.2ms/frame`, Node 8 GC creep | **`9.25ms/frame` (43% faster)**, zero-alloc double buffering, `200MB` watchdog, optional `/tmp` RAM-disk log guide for eMMC protection |

---

## Visual Showcase

> **Rendering Disclaimer**:
> - Every preview explicitly distinguishes **Central Map Mode (中央模式)** and **Fullscreen Panel Mode (全屏模式)**;
> - **The map background shape/contour in these previews is for layout illustration only (actual map framing follows your vehicle's live cluster)**;
> - **All navigation main cards, multi-lane subcards, junction views, ETA pills, and the borderless fullscreen speed digits are genuine pixel-accurate renders from this component**;
> - **Note**: This release is verified on the digital instrument cluster (Central & Fullscreen modes). **The author has not tested BMW Head-Up Display (HUD) output**—feedback from HUD-equipped vehicles is welcome.

### 1. Lane-Level Guidance & 3D Junction Diagrams (Central vs. Fullscreen Mode)
![Multi-Lane Subcards](./docs/images/03-multilane-subcard.png)

### 2. Adaptive Day & Night Frosted Glass (Central Map Mode)
![Day and Night Frosted Glass](./docs/images/01-day-night-glass.png)

### 3. Emerald Green Highway Exit Badges & Fork Arrows (Central Map Mode)
![Green Exit Badges](./docs/images/02-green-exit-badge.png)

### 4. Seamless Amap & Baidu Maps Support (Fullscreen Mode)
![Amap and Baidu Maps](./docs/images/04-amap-baidu-compat.png)

### 5. Real-Car Cluster Photos (Central vs. Fullscreen Mode)
![Real-Car Cluster Photos](./docs/images/05-real-car-photos.png)

---

## Quick Install

Connect to your head unit, **copy the prompt below**, and send it directly to your AI agent (WorkBuddy / Codex / Claude, etc.) for automatic safe installation with backup & rollback:

> [!TIP]
> **AI One-Click Install Prompt (Copy & Send)**
>
> ```text
> Please install BMW-iD7-CarPlay-Cards-Pro from https://github.com/EMUHUME/BMW-iD7-CarPlay-Cards-Pro on my BMW iDrive 7 head unit.
> First read skills/install-bmw-id7-cards-pro/SKILL.md in that repository and strictly follow all prerequisites, local backup steps, Node 8 syntax checks, read-only rootfs protection, hot-reload deployment, optional RAM-disk log setup, and rollback rules. Never restart waze-on-cluster or cluster-render. Report the final verification status when done.
> ```

---

## Before You Install

- **Not sure what's installed on your head unit? Just send the prompt above**: The AI agent runs a read-only check first and tells you clearly what your head unit has:
  - **Base projection already installed (`cluster-render` + `waze-on-cluster`)**: Installs fresh or upgrades seamlessly in one go—**no need to pre-install stock `carplay-dashboard` or `carplay-speed-hud`**;
  - **No base projection installed yet**: This repository does not bundle base binaries. The AI will pause without modifying your head unit, explain clearly what is missing, and optionally guide you to install the upstream base (`robertnisipeanu/idrive-apps` or your head-unit store) before continuing.
- **Avoid store overwrites**: Please **do not update `carplay-dashboard` (navigation cards) from the store** after installing. If it gets overwritten accidentally, simply re-send the prompt above to restore `BMW-iD7-CarPlay-Cards-Pro` in under a minute.

---

## License & Attribution

- Licensed under **[GNU General Public License v3.0 (GPL-3.0)](./LICENSE)** — completely free and open source.
- **Author**: **Benn** (`https://github.com/EMUHUME/BMW-iD7-CarPlay-Cards-Pro`).
- Any redistribution, fork, derivative work, AI packaging, or commercial distribution **must preserve attribution to `Benn`**, keep source copyright headers and `NOTICE` intact, and release modifications under GPL-3.0.
- Built on the shoulders of `robertnisipeanu/idrive-apps` and `cauliflowermossgrape/idrive7-apps`.
