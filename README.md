# ORBITAL — Prototype 0.2

ORBITAL PHASE 1.1 combat prototype. A lightweight first-person 3D combat test for landscape mobile browsers and desktop.

## Included
- Three.js 3D field and first-person camera
- Procedural first-person arms, gloves, and OR-01 energy sidearm
- Weapon recoil, muzzle flash, light pulse, and laser tracer
- Center-screen hitscan firing with target hit detection
- Hit particles, hit marker, and synthesized sound effects (Web Audio)
- Humanoid hostile unit with simple chase, melee attack, and health
- Player health, damage flash, respawn, and temporary spawn protection
- Desktop and touch controls

## Controls
### Desktop
- WASD: move
- Mouse: look
- Space: jump
- Left click: fire (first click locks the pointer; click again to fire)

### iPhone / Android
- Landscape orientation
- Left virtual stick: move
- Swipe on the right side: look
- JUMP: jump
- FIRE: shoot

## Run locally
Requires internet access to load Three.js from jsDelivr.

    python -m http.server 8000

Open http://localhost:8000 on the PC. For a phone on the same Wi-Fi, open the PC's LAN IP address on port 8000. HTTPS is recommended for public mobile testing.

## Current limitations
- No online multiplayer or server authority yet
- Enemy navigation is direct pursuit; no obstacle avoidance
- Weapon and character view model are procedural placeholder geometry
- No account, persistence, inventory, or progression
- Visual and performance tuning still needs real iPhone and Android device testing

## Next
1. Replace placeholder view-model geometry with a Blender character/weapon asset
2. Add enemy attack telegraph, stagger, and ranged variants
3. Add network authority and 2–4 player synchronization
