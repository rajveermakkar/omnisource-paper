<div align="center">

# Vellum

**A screen paper-texture overlay for macOS — open source, no Xcode required.**

Vellum lays a subtle, procedurally generated paper-grain texture over your
whole screen at low opacity, softening glare and contrast the way a matte
screen protector would — without any color shift. It's a from-scratch,
MIT-licensed take on the idea behind [Paperman](https://paperman.cc/),
built entirely with Electron and Node.

![License: MIT](https://img.shields.io/badge/license-MIT-a8bd6e.svg)
![Platform: macOS](https://img.shields.io/badge/platform-macOS-333333.svg)
![Built with Electron](https://img.shields.io/badge/built%20with-Electron-47848F.svg)
![Node >= 18](https://img.shields.io/badge/node-%3E%3D18-339933.svg)

<img src="docs/popover.png" width="320" alt="Vellum menu bar popover">

</div>

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Building a distributable app](#building-a-distributable-app)
- [Project layout](#project-layout)
- [How the overlay works](#how-the-overlay-works)
- [Permissions](#permissions)
- [License](#license)

## Features

**In the menu bar**
- One-click on/off, live intensity slider, texture swatches, snooze
- "Disable for `<app>`" quick action, scoped to whatever's frontmost right now

**Full settings dashboard**
- **Protection** — master toggle, intensity, pause on battery, launch at login, snooze
- **Textures** — 7 procedurally generated paper grains, rendered on a `<canvas>` at runtime (no image assets)
- **Circadian Rhythm** — fixed hours, or sunrise/sunset from coordinates you enter once, computed locally
- **Exceptions** — "Exclude listed" / "Only listed" per-app rules, matched by bundle ID or name
- **Display** — live list of connected monitors, full-screen behavior toggle
- **Hot Keys** — click-to-record global shortcut
- **About** — version and license info

**Under the hood**
- Click-through, always-on-top overlay windows — one per display, multi-monitor aware
- Redraws only when a setting or display actually changes — effectively 0% CPU at rest
- No telemetry, no account, no network calls

## Screenshots

<table>
<tr>
<td><img src="docs/settings-protection.png" alt="Protection settings"></td>
<td><img src="docs/settings-textures.png" alt="Texture picker"></td>
</tr>
<tr>
<td colspan="2"><img src="docs/settings-exceptions.png" alt="Per-app exceptions"></td>
</tr>
</table>

## Getting started

**Requirements:** macOS, [Node.js](https://nodejs.org/) 18 or newer (developed against Node 24).

```bash
git clone <this-repo>
cd opensource-paper
npm install
npm run dev
```

Vellum has no Dock icon — look for the folded-paper glyph in the menu bar.
The first time it needs to check the frontmost app (for Exceptions and the
"Disable for `<app>`" button), macOS will prompt for Automation permission —
see [Permissions](#permissions).

## Building a distributable app

```bash
npm run build
```

This regenerates the app icon (`assets/icons/icon.icns`, built from scratch
by `scripts/generate-icons.js` — no image-processing dependencies) and then
runs [`electron-builder`](https://www.electron.build/) to produce an
unsigned `.app`/`.dmg` in `dist/`.

> There's no Apple Developer signing identity configured, so Gatekeeper will
> block the first launch of the built app. Right-click it in Finder and
> choose **Open** once to allow it.

Want your own icon? Swap out `assets/icons/icon-1024.png` and run
`npm run icons` to regenerate both the tray icon and the `.icns`.

## Project layout

```
src/
  main/        Electron main process — overlay windows, tray, settings
               window, IPC, settings store, circadian/battery/hotkey/
               frontmost-app watchers
  preload/     contextBridge preload scripts (one per window type)
  renderer/
    popover/   Menu bar popover UI
    settings/  Full settings dashboard — sidebar shell + one module
               per section
    shared/    Theme CSS, hand-drawn icon set, procedural texture generator
  overlay/     Content for the fullscreen, click-through overlay window
scripts/       Icon generation (pure Node, no image libraries)
```

## How the overlay works

One transparent, click-through, always-on-top `BrowserWindow` is created
per connected display. Each one paints a tiled, procedurally generated
noise texture onto a `<canvas>` at low alpha, then does nothing else — it
only repaints when you change the texture or intensity, or a display's
resolution/scale changes.

Visibility is driven centrally by
[`src/main/effectState.js`](src/main/effectState.js), which combines the
master toggle, per-app exceptions, circadian schedule, snooze, and
battery-pause into a single effective on/off state and pushes it out to
every overlay window and open UI.

## Permissions

- **Automation (System Events)** — needed to detect the frontmost app, for
  per-app exceptions and the popover's "Disable for `<app>`" button. macOS
  prompts for this the first time it's needed.
- Nothing else. Vellum never simulates input and never captures the
  screen, so it needs no Accessibility or Screen Recording permission.

## License

MIT — see [LICENSE](LICENSE).
