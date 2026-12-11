# Cargo Drift — Pocket Prototype (browser, M0+M1)

Phone-light browser version of the Cargo Drift prototype: one `index.html`, no install,
no build tools, no GPU required. Runs in any modern mobile browser (also works on desktop).

Same scope and tuning as the Godot version: 2 t tug, 80 kN main / 20 kN RCS thrusters,
zero gravity, zero damping, 10 t cargo cube, 2 m / 30° grabber cone, magnetic lock,
0.1 m/s release kick.

## Run it on your phone (pick one)

**Option A — GitHub Pages (best, once):**
1. Make this repo **public** (Settings → General → Danger Zone → Change visibility).
   GitHub Pages on private repos needs a paid plan.
2. Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → Save.
3. Wait ~1 minute, then open `https://vimpide.github.io/<repo-name>/` on your phone.

**Option B — open the file directly:**
1. Download `index.html` from this repo onto the phone.
2. Open it with Chrome/Firefox (internet needed once, for the physics + 3D libraries from CDN).

**Desktop test:** just open `index.html` in a browser, or `python3 -m http.server` in this
folder and visit `http://localhost:8000`.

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
