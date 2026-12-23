# LOST ORBIT • Checkpoint history and verification

Checkpoint 4 introduced bounded planetary sites, automatic landing, vertical gravity, deployable rovers, spacewalks, floating stations and solar heat hazards.

Checkpoint 5 added manual touchdown, landing failures, a sliding airlock with sound, walking, sprinting and low-gravity jumping. Campaign starts on Earth and includes research and crafting for 30 destinations.

Checkpoint 6 added toggle crouching, an optional asteroid field with raiders and salvage, and a Titan shortcut and cache. Physical crouch calibration remains an option for later VR polish.

Checkpoint 7 added an Earth homecoming, three wrecks, shared docking, roaming creatures, salvage and a log archive.

Checkpoint 8 added the two-way Titan Passage, six landing sites in The Veil, local research, a shared expedition clock and Vesper. The pilot can retreat from the tidal warning. Both fatal outcomes allow a return to Earth orbit.

Checkpoint 9 added five optional encounters, including the Space Leviathan and Crown Mothership, with shared crew combat, three phases and replay rewards.

Checkpoint 10 added four surface settlements, three orbital docks, shared cargo, market prices, ship services and a crew wallet.

Checkpoint 11 added readiness, crew calls, on-foot rally markers, deck avatars and cooperative station use.

Checkpoint 12 added versioned crew updates, input deduplication, monitoring and rendering changes. The development build has its own console and isolated save keys.

## Flight Update 01

This release adds the larger cruiser, separate Quest movement and turning controls, manual entry from free flight, speed-based impacts and a 3D Vesper encounter.

- Node regression checks include Mercury and Venus entry at three simulation rates, cruise, warp, overdrive, independent translation and rotation, and continuous motion at ejection.
- Local Chromium with simulated controller input exercised both landings, braking, opening the hatch, walking, relaunch, impacts, respawn, deck travel and both Vesper outcomes. A separate three-client PeerJS run checked shared mining, the Venus crash, Mercury touchdown, the airlock, crew strafing and ejection. Rendering was skipped during the fast input and network tests. Visual checks used software WebGL separately.
- The new controls and performance still need a physical Quest playtest. The Render service and public network were not used for these tests.

## Earlier verification record

- Automated Node checks covered flight, navigation, hazards, planetary exploration, docking, gear, salvage, all five bosses, markets and crew stations. Network tests covered duplicates, out-of-order delivery, an intentional mismatch followed by recovery, skipped snapshots at a simulated 20 percent loss rate and synthetic 220 ms intervals. These were deterministic simulations.
- Three local Chromium clients with PeerJS and a local relay exercised ready checks, shared ore and repairs, crew positions and crouching, a landing, a regroup marker and a captain leaving and rejoining. Both guests reported zero sampled mismatches during that run. Networking tests suppressed continuous rendering.
- A private WebSocket test checked the host gate, guest restrictions, a gunner joining a phase-three fight in progress, AI pause, docking, cargo and snapshot acknowledgments.
- A separate headless Chromium run checked PIN rejection and acceptance, model creation for 41 entries, scenario launch actions, six hull selections, spawning, removal, resource overrides, selected orbit and landing replays and simulated controller keypad input.
- The browser tests ran locally with software rendering where images were captured. No physical Quest, public internet room, real network impairment, hardware benchmark or live GitHub deployment was tested. On a headset, verify controller focus and comfort, check performance in the densest scenes and repeat a three-player trip before public release.

## Liftoff

- Added reverse approaches to all 37 landing sites, including cloud decks and the six Veil worlds. Precision landings remain available.
- Replaced timed departures with pilot thrust, local gravity, coasting and pad recovery. The 72-meter clearance zone maps into the existing orbital scale.
- Added shared climb instruments, engine sound, pad wash and height markers. The Reduced motion setting suppresses debris.
