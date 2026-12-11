# Cargo Drift — Pocket Prototype (browser + APK, M0+M1)

Phone-light version of the Cargo Drift prototype: one `index.html`, no install,
no build tools, no GPU required. Runs in any modern mobile browser (also works on desktop)
and ships as a real Android APK via Capacitor + GitHub Actions.

Same scope and tuning as the Godot version: 2 t tug, 80 kN main / 20 kN RCS thrusters,
zero gravity, zero damping, 10 t cargo cube, 2 m / 30° grabber cone, magnetic lock,
0.1 m/s release kick.

## Install as an Android app (APK)

1. Open the repo's **Releases** page → the **"Cargo Drift — latest APK"** release.
2. Download `app-debug.apk` on your phone.
3. Open it; Android asks to allow installs from your browser ("install unknown apps") — allow once.
4. Install. You get a "Cargo Drift" launcher icon, landscape fullscreen, screen stays awake.

The APK is a debug build signed with a CI-generated key — fine for personal use.
Every push that touches `www/` or `android/` rebuilds it automatically (`.github/workflows/apk.yml`).

## Run in a browser instead

**GitHub Pages (needs the repo public):** Settings → Pages → Deploy from branch `main` / root,
then open `https://vimpide.github.io/<repo-name>/` on your phone.

**Directly:** download `index.html` (plus the icon/manifest files if you want the PWA bits)
and open it in Chrome/Firefox — internet needed for the first load (CDN libraries).

**Desktop test:** open `index.html`, or `python3 -m http.server` and visit `http://localhost:8000`.


## Controls (touch)

| Control | Action |
| --- | --- |
| Left half drag | Translate: up/down = forward/back, left/right = strafe |
| Right half drag | Turn the ship — **release and the auto-stabilizer stops the spin** |
| UP / DOWN (hold) | Vertical thrust |
| STOP SPIN | Emergency rotation brake |
| GRAB | Latch cube when "IN RANGE" (button glows) / release with a small kick |

A blue guide line always points at the cargo, and a 4-step tutorial walks through
the first grab. Desktop fallback: WASD + Space/Ctrl, mouse drag = turn, X = stop spin, F = grab.

## Exit tests (same as the doc)

- **M0:** flying the bare tug for 5 minutes is a little fun.
- **M1:** pushing the 10 t cube across the room and stopping it dead feels satisfying.

## How it works

- **Three.js** renders; **Rapier (WASM, compat build)** simulates — both loaded from jsDelivr CDN.
- Physics: gravity 0, fixed 60 Hz step, masses from collider density
  (tug ≈ 2 000 kg, cube = 10 000 kg), so loaded thrust ≈ 6.7 m/s² — the doc's feel.
- Grab = `JointData.fixed` frozen at the grab moment (true mass coupling: you feel the
  10 t on the 2 t tug), release impulse kick 0.1 m/s × cube mass.
- Room: 30 × 15 × 30 m zero-g box, corner marker cubes for orientation.

## Notes

- First load needs internet (CDN). ~1.5 MB total, cached afterwards.
- If the screen says "Failed to load from CDN", check the connection and reload.
