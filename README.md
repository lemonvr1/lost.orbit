# LOST ORBIT • Liftoff

Campaign starts on Earth. Choose Solar System for unrestricted flight with your Checkpoint 4 save, or Training circuit for the gate course. The three solo saves are separate on the same browser origin. Crew runs start fresh and are temporary. The pilot selects the mode before hosting.

## Back in and lift off

1. Choose Solar System • Free landings. In Campaign, research and equip the destination kit first. Earth is always open.
2. On Quest, hold right grip and flick the right stick sideways to select a world. Release the grip and center both sticks. Tap the right trigger for Guide. Wait until you reach orbit around your selection.
3. Hold the **left stick back** to lower the ship. Release to hover. The pad aligns the ship and slows it near the ground. Once down, center the stick and press A to open the hatch.
4. Press **B** to bring the crew aboard and arm the engines. Hold the **left stick forward** to climb through 72 game meters. Center it when the orbit display returns. Press B on the pad to get back out.

| Pilot action | Keyboard | Touch |
|---|---|---|
| Approach selected orbit | G | Guide |
| Back in | Hold ↓ | Hold Reverse |
| Open hatch | Q | Open door |
| Board and arm | L | Launch |
| Power the climb | Hold W or ↑ | Hold ▲ |
| Cancel while grounded | L | Exit on pad |

The first 72 meters are a local launch zone. The map compresses the remaining distance to orbit. Throttle builds gradually against local gravity. Very small moons have a minimum downward pull during launch. Cut power early and the ship coasts, then falls if it lacks the speed to clear the zone. The pad brakes the final drop. Add thrust again to recover.

For a free approach in cruise, turn the nose away from a world and reverse into it. Tail-first contact at up to 80 game km/s starts the assisted descent even if another destination is selected. Faster collisions destroy the ship. Nose-first entry, left grip or L still starts the precision challenge. Inside 40 game km you can use left grip or L without touching the surface.

## Crew and saves

The public release supports Render and GitHub Pages. The developer console is in a separate private build. Regular saves keep their existing browser keys. All clients in a crew must use the same version.

The pilot sends full snapshots with sequence numbers. A delayed older snapshot cannot overwrite a newer one. Duplicate input numbers are ignored per seat. Periodic checks compare selected received fields with the pilot's reference, including motion, inventory, landing state and boss progress. A failed check skips that frame and logs a warning. The next valid frame restores shared state. These checks cover message consistency only. They do not verify rendering or prevent cheating.

Performance mode reduces desktop render resolution and sets a lower XR framebuffer scale before the session starts. Training uses a single instanced mesh for 90 background rocks. See ROADMAP.md for test coverage.

## Crew interactions

Host a crew, then have friends join as Gunner and Captain. Use Ready on the lobby screen to signal readiness. Launch remains a pilot decision. Crew messages and markers are available only in multiplayer. A player who leaves can manually rejoin an open seat using the same code while the pilot stays connected. Ready status resets on departure.

| Action | Keyboard | Quest in a crew |
| --- | --- | --- |
| Toggle Crew | Tab | X |
| Select a call | A / D | Left stick sideways |
| Send | Enter | A |
| Close | Tab | B |
| Pause | Esc | Select Pause in Crew and press A |
| Resume | Esc | X |
| Switch between seat and deck | E | B with Crew closed |
| Use nearby station | Q | A on deck |

Touch players can use Crew, the two call arrows and Send. The panel shows who is ready, where everyone is and the shared ore count. Opening the panel stops your movement inputs while the simulation continues. In solo VR, X still pauses directly.

With the panel closed, use 1 for Ready or Stand by, 2 for Regroup here, 3 for Need repairs, 4 for Shields please, 5 for All clear, or 6 for Return to ship. Regroup here places a gold marker at your current position for 25 seconds during exploration. All clear removes it. In flight, Regroup here requests a deck meetup. Requests leave power routing and ship movement under manual control.

All three players can use Mining and Storage on deck. Stand close to Mining on the left or Storage on the right, about five meters behind the seats. Mining awards one ore per destination or training leg across the crew. Storage spends one ore to restore up to 20 hull and refill shields. It restores a missing wing when hull reaches at least 50. The pilot controls the training hatch. A guest walking on deck returns automatically when the crew starts an excursion or encounter. Crew positions, facing and crouching are shared. Headset and individual hand movements are local.

## Settlements and orbital ports

Start in Campaign, open the hatch and walk straight toward Port Dawn. The exchange is about ten meters ahead, before the amber beacon. Approach on foot. The pilot opens Trade, browses the eleven offers and confirms one unit at a time. Closing the market resumes movement for everyone.

For a quick orbital visit choose Solar System. From stable orbit at Earth, Saturn or Hearth, use Dock station. Center the marker in the green band for one second. Once docked, open the hatch and walk forward to the exchange. Undock to return the whole crew to orbit. You can cancel during approach.

| Action | Keyboard | Quest |
| --- | --- | --- |
| Dock in orbit | Y | Hold right grip and tap A |
| Center docking marker | A / D | Left stick sideways |
| Open hatch | Q | A |
| Walk forward | W | Left stick forward |
| Open market on foot | Y | Click right stick |
| Browse | A / D | Left stick sideways |
| Confirm one transaction | Enter | A |
| Close market | Y | B |
| Undock or cancel | L | B outside market |

### Trading guide

The crew starts with 60 credits. Produce, coolant and circuits share eight cargo slots. Ore uses the existing mining inventory. Only the pilot confirms purchases or sales. Solo saves retain the wallet and goods, including after respawn. Crew runs are temporary. Ship loss still resets loose ore.

| Location | Exchange | Produce | Coolant | Circuits | Ore |
| --- | --- | ---: | ---: | ---: | ---: |
| Earth | Port Dawn | 5 | 14 | 11 | 8 |
| Mars | Red Mesa | 14 | 8 | 6 | 5 |
| Titan | Amber Reach | 16 | 5 | 14 | 7 |
| Hearth | Orchard | 4 | 13 | 18 | 10 |
| Earth orbit | Meridian | 8 | 10 | 7 | 9 |
| Saturn orbit | Halo Nine | 18 | 8 | 12 | 12 |
| Hearth orbit | Farpoint | 9 | 17 | 10 | 13 |

Prices are fixed for this checkpoint. An exchange pays two credits below its listed price when you sell. For example, buy eight produce on Earth for 40 credits and sell at Halo Nine for 128. The crew earns 88 credits. All exchanges also offer full hull and wing repairs for 20 credits, ten points of worn drive capacity plus a refill for 14, and a shield refill for 8.

Settlements use the same outdoor layout with local terrain, signs and lighting. Buildings are scenery. The stations have walkable trading decks with artificial gravity.

## Boss encounters

For a quick flight, select Solar System and launch. Choose Bosses in Earth orbit. In Campaign, launch from the surface first. Encounters are optional and can be replayed at any planet or moon in either system. Stop in a stable orbit with Guide before opening the selector.

| Action | Keyboard | Quest |
| --- | --- | --- |
| Open Bosses | X | Hold right grip and push the right stick up |
| Next contact | X | Right trigger |
| Engage | Enter | A |
| Move | WASD | Left stick |
| Pulse | F | Right trigger |
| Cycle power | C | Y |
| Exit selection or withdraw | K | B |
| Respawn after loss | L | B |

The pilot selects the encounter and moves the ship. The gunner handles Pulse and the captain routes power. The pilot covers vacant seats. Tap Pulse repeatedly while the core is exposed for double damage. Each fight has three phases with shorter warnings as the boss weakens. The ring shrinks toward impact. When the HUD reads SAFE, stay clear until the countdown ends.

| Contact | Flight tip | First win in ore |
| --- | --- | --- |
| Space Leviathan | Move sideways for Breach, change altitude for Tail sweep and keep moving outward through Vortex. | 12 |
| Prism Manta | Switch between vertical movement for Tail sweep and lateral movement for Dive. | 5 |
| Hollow Jelly | Resist the inward pull during Vortex. Fly back to center for Bloom. | 6 |
| Ironclaw | Center horizontally for Pincer, then leave the marked area for Breach. | 7 |
| Crown Mothership | Dodge Grid diagonally. Watch for Dive, Bloom and Pincer between rotations. | 15 |

A win restores shields, repairs up to 25 hull and records a trophy. Replays award two ore. Withdrawal keeps damage and grants no rewards. A loss costs loose cargo and preserves trophies on Earth respawn. Solo saves include active encounters. Crew trophies last for the session.

## Beyond Titan

1. Choose Solar System for a quick test, or launch from Earth in Campaign. In flight use Wormhole or O. In VR hold right grip and push the right stick down. The pilot guides the crew to the Titan Passage at warp and stops outside it.
2. Choose Enter gate, O or Quest A to cross. You can also fly manually into the sphere. The crossing takes three seconds.
3. In The Veil, choose a destination and use Guide. Campaign has separate research targets here. Free flight lets you test landings immediately.
4. Use Return gate, O or right grip plus right stick down to approach the return passage. Enter again to reach Saturn. Select Earth or use Home to fly back.

| World | Landing site |
| --- | --- |
| Pelagos | Shallows and a moving wave |
| Rimefall | Ice spires |
| Hearth | Green valley |
| Inferna | Volcanic field |
| Lumora | Luminous forest |
| Oblivion | Desert ruins |

The shared surface clock advances twelve times faster on Pelagos. It is a story effect. Crew controls and simulation speed stay the same. The wave and terrain features are scenery. Wreck boarding is available in the Solar System.

### Vesper

The Vesper readout measures from its center. Guide stops at about 680 game units. From there, aim inward and use manual Thrust. Inside 560 the ship feels a pull. Turn away and thrust to escape before reaching 364. At capture, a direct approach stretches the ship into light. A glancing approach sends it spiraling out into space. The eight-second sequence begins at the helm with cockpit warning lights and an audible alarm when Audio is enabled. The camera then follows the tumbling cruiser from outside. VR limits camera roll automatically. Desktop players can clear Reduced motion for more roll. Both end the flight. The pilot can press L or Quest B to respawn in Earth orbit with discoveries, research and logs intact.

Reduced motion and No flash start enabled on each device. Clear Reduced motion for the full ship spiral. The camera horizon stays level. The lens, travel distances, pull and endings are stylized game effects.

## Returning to Earth

Choose Home or press U from the flight controls to guide the ship toward Earth. In VR hold the right grip and move the right stick sideways to select Earth and use the right trigger for Guide. Warp is optional. Use the landing controls once in orbit. After landing, open the airlock and walk straight past the amber beacon toward the Welcome Home sign. Within four meters of the family, use Say hi, Q or right stick click. The greeting is a short in-game interaction. Launch again when ready.

## Abandoned ships

From a stable orbit around a Solar System planet or moon, the pilot chooses Board wreck, presses B on the keyboard, or holds right grip and clicks the right stick in VR. If you are still on the ground, launch first. The mission loads a nearby wreck for the whole crew.

1. Steer with A/D or the left stick until the docking marker stays in the middle band for one second.
2. Open the airlock with Q or Quest A. Walk forward. The first amber terminal is seven meters from the starting point. Use Q, A or Use terminal near each console.
3. Each log opens the next compartment. Crouch with Z or right grip to pass the roaming creature quietly. Getting caught recalls you to the hatch and preserves the crew's logs for that visit.
4. After the third log the pilot can extract the crew from anywhere with L, Quest B or Extract. Leaving earlier abandons that visit. Each completed ship awards four ore once.
5. In orbit, cycle Chart, M or right grip past the map to read the recovered logs. The Wayfarer, Blue Finch and Daybreak share a corridor layout with different signs, exterior details and clues. After all three are archived they can be replayed.

The pilot controls docking and extraction. Anyone can unlock a compartment. Solo progress is saved locally. Multiplayer records last for the session.

## Titan quick start

For immediate access choose Solar System, start flying, select ★ Titan and choose Guide. Warp speeds up the trip. Use Land when the panel shows ORBIT TITAN. On Quest, hold the right grip and push the left stick down to select Titan and tap the right trigger to guide. In Campaign, Titan is the ninth research destination, after Saturn. Craft the insulated helmet to unlock landing. Selecting the shortcut does not skip research.

Walk forward through the open airlock. Continue past the amber beacon to a cyan cache about 26 meters from the start. Crouch on foot within 2.5 meters of it for four ore and up to ten points of restored energy capacity. The crew shares this one-time reward. The orange dunes, dark lake patches and view of Saturn are stylized scenery.

## Crouch

Toggle Crouch with Z, the on-screen button, or the right grip on Quest while walking on a surface, on a cloud station or on deck. This lowers your viewpoint and slows movement. Jumping or switching to a rover stands you up. Ground stance is shared with the crew. Deck stance is shared in crew sessions. This is a controller toggle, with no automatic physical crouch detection. In orbit the right grip still opens the orbital chart.

## Salvage sorties

The pilot can choose Salvage from the flight controls in Campaign or Solar System, including when the belt crossing prompt appears between Mars and Jupiter. Passing through without accepting continues your route. A sortie temporarily holds the route and moves the crew into a local arcade course. After completing or withdrawing, press Guide to resume travel.

| Action | Desktop | Quest |
|---|---|---|
| Select Titan | I | Right grip + left stick down |
| Start salvage | K | Right grip + left stick up |
| Withdraw | K | B |
| Steer | WASD | Left stick |
| Pulse | F | Right trigger |
| Cycle power | C | Y |

Fly through gold ore crates, cyan energy cells, purple rescue pods and green repair supplies. Red rings mark hazards. The cockpit shows offsets to the next collectible. A crew gunner can clear nearby marked rocks and engage a fictional raider. The pilot covers an empty gunner seat. The captain can prioritize engines, shields or pulse. Collisions drain shields and can damage the hull. Ship loss requires a crew respawn and costs loose cargo.

Every second rock cleared yields one ore. A rescued pod gives three ore, a gold crate gives two, and clearing the raider gives two. Finishing with at least three pickups grants two bonus ore and up to 15 hull points. Early withdrawal keeps collected items but skips the bonus. Solo saves include the active field and collected pickups. Crew sessions remain temporary.

## Your first research expedition

1. Open the door using the cyan switch, Q or Quest A. Wait for the hiss and doors to clear. Walk straight to the amber beacon for one ore.
2. Open Lab with H or Quest Y. Move the cyan marker under amber with A/D, the minus and plus buttons or the left stick. Use Enter, Record or Quest A twice, retuning between readings.
3. Confirm the blueprint to craft lunar dust seals with one ore. The kit equips and selects the Moon. Close Lab, arm with L or Quest B, hold W or the left stick forward until clear, then use Guide to reach orbit.
4. Land manually. Open the Moon airlock and collect its surface beacon to start Venus research. Continue to Mercury, Mars and the other destinations. The campaign includes 30 kits. These are permanent destination unlocks. An EVA sample gives ore but does not complete a surface expedition.
5. If short of ore, scan a previously unscanned orbit, recover a beacon or use Mining on deck. Revisit Earth if necessary. The lab is available outside the ship or while stopped at the controls, away from solar danger. The pilot runs the lab in crew mode. Everyone can collect samples and view progress.

## Precision landing

From stable orbit, select Land. Align the white marker with the green band using A/D or left stick horizontal. Release steering near the center to settle drift. Hold W, the up arrow on screen or forward on the left stick to brake. Backward increases descent speed.

Touch down within 2.5 game meters of center with downward speed at or below 2.8 m/s and sideways speed at or below 1.8 m/s. The pilot controls landing for everyone. A hard impact, excessive drift or a missed pad destroys the ship. The crew respawns in Earth orbit with research, equipped kits and sample history retained. Loose ore is lost.

## Expedition controls

| Expedition action | Desktop | Quest Touch |
|---|---|---|
| Land from orbit or close approach | L | Left grip |
| Open the airlock | Q or click switch | A or touch switch |
| Sprint on foot | Hold Shift | Hold left stick click |
| Lab | H | Y while stopped |
| Begin a spacewalk | J | Left stick click |
| Move and turn | W/S and A/D | Left stick moves and strafes, right stick turns |
| Jump on foot | Space | A |
| Enter or exit rover | F | Right trigger |
| Rise or descend in space | Hold Space or V | Right stick up or down |
| Board the crew and arm the engines | L | B |
| Thrust during liftoff | Hold W | Hold left stick forward |
| Respawn after ship loss | L | B |

Touch controls switch with the activity. Sprint is a toggle on touchscreens. Exit the airlock before jumping or deploying a rover. Head toward the amber beacon to recover a sample. During EVA, rise about three meters to reach it. The crew gets one ore for the first recovery in each site's surface and EVA activities. A rover deploys at your position on the ground.

Landing loads a local, bounded site with assisted or precision touchdown and powered launch. The four gas and ice giants have fictional cloud stations with artificial gravity. Other sites use approximate vertical gravity with assisted jumps on tiny moons. Decorative rocks do not block movement. Ground exploration is limited to 59 meters from the site center, stations to 33 meters, and EVA to 28 meters horizontally. EVA has assisted braking. This build does not simulate planet-wide terrain, orbital physics or suit survival.

## Solar heat

Guidance stops at a safe observation distance. To test the hazard, guide to the Sun and wait for orbit, then engage manual Thrust toward it. At 418 scaled units from the center, an alarm and warning appear and closing speed is limited. Use Stop before the countdown reaches zero. Crossing 310 units destroys the ship and ends the flight for the whole crew. The pilot can respawn at Earth with prior discoveries and energy capacity intact. Cargo resets. Landing and EVA are disabled at the Sun. These distances are fictional game rules.

## Solar System quick start

Free flight starts near Earth with the Moon selected. Choose Guide to turn toward the target and accelerate. Warp increases travel speed. The ship slows automatically at its destination. Select another destination to stop guidance and choose Guide again. Switching on Thrust instead moves straight ahead. Steering also cancels guidance while keeping the ship moving. Stop before starting a different drive mode.

| Solar flight | Browser | Quest Touch |
|---|---|---|
| Cycle destinations | N / P or selector | Hold right grip + right stick left / right |
| Guide / stop | G | Right trigger as pilot |
| Manual thrust / stop | T | Right stick click |
| Turn / pitch | WASD or arrows on screen | Right stick |
| Manual forward, reverse and strafe | T for forward thrust, hold ↓ to reverse | Left stick, release to stop |
| Warp | R | Left trigger |
| Overdrive | Space | A |
| Orbital chart | M | Right grip |
| Survey while holding orbit | F or Scan | Gunner right trigger or pilot pulse pad when solo |
| Power priority | C | Y |
| Deck / return | E | B |
| Pause | Esc | X |

The cyan ring marks the destination until arrival. On the chart the selected body is cyan and the ship is a white square when in range. Selecting a moon switches to a local planetary chart. The first survey per body adds one ore. New guided arrivals restore up to five worn capacity points and refill charge. Any crew member can extract additional ore from the mining station once per orbiting destination. Engine priority increases flight speed. Other power settings apply primarily to training.

The Sun, eight planets, Pluto and 22 moons are represented. Distances shown in km are game units. Sizes, speeds, periods, colors and orbit shapes are illustrative. Arrival holds an offset from the selected body. Rings are visual. See ROADMAP.md for the remaining work.

## Installing Liftoff

LostOrbit_Liftoff.zip contains the full public build. Extract the contents into the Lost Orbit repository root and replace matching files. Keep index.html and Dockerfile at the top level. No files need to be removed. To review or undo an update, keep the earlier Git commit.

Keep the existing Render Docker settings in RENDER_SETUP.txt. For GitHub Pages, publish main from /(root). Use the published HTTPS address for WebXR. Reload every crew member’s page after deployment. Solo saves stay in the same browser on the same origin. A save from the previous timed launch resumes on the pad.

Run `node test.cjs` to check the game logic locally. No package installation is required for that test.

## Crew flight

1. The pilot chooses Host crew and shares the six-character code with trusted friends. The pilot should stay on the page.
2. Friends open the same build, enter the code, choose Gunner or Captain and press Join. There is one seat per role. Once connected, each friend chooses Board ship or Enter VR.
3. Wait for the roster, then launch as pilot. In VR, join before entering immersive mode. The pilot can cover unoccupied roles. The pilot's pause or deck walk holds the simulation. Guests can pause locally. Leaving restores the solo save. Crew runs are temporary.

The default connection uses PeerJS public signaling and WebRTC data channels. Network restrictions, unavailable public services and blocked peer connections can prevent joining. Room codes are for casual play with friends. There is no account authentication, voice or video. Deck avatars use the shared movement and crouch controls.

Optional fallback for a group with its own server: run npm install and npm start in relay/ on a Node host with WebSocket support. Put it behind HTTPS termination and enter the same wss:// address under Optional relay before hosting or joining. The server uses PORT or 9122, holds temporary rooms in memory and forwards game state. GitHub Pages does not run this service. This development relay is intended for private testing.

## Training circuit controls

| Task | Keyboard | Quest Touch |
|---|---|---|
| Steer or walk | WASD | Left stick |
| Overdrive, dock, next lap or retry | Space | A |
| Warp | R | Left trigger |
| Pulse | F | Right trigger |
| Cycle power | C | Y |
| Deck or seat | E | B |
| Use nearby station | Q | A on deck |
| Turn on deck | Drag | Right stick |
| Pause | Esc | X |

Touch players use the buttons and arrows. In VR the forward pads also respond to controller proximity. Set performance mode before entering VR.

Fly through cyan rings and collect amber cells. Each boost uses 25 charge and wears 5 capacity down to a minimum of 50. Cells restore 5 capacity and 15 charge. Warp accelerates the course until the final approach. At the station steer within two meters of center and press Boost to dock. Press it again to begin a new lap.

Raiders approach, circle, charge and evade. Move when the incoming alert appears. Pulse automatically selects the current raider. The captain cycles balanced, engines, shields and pulse priorities. Impacts can drain shields, damage the hull and cost a wing. A disabled ship can retry with Boost.

On deck any crew member can extract one ore per leg at Mining and spend one at Storage for 20 hull and a shield refill. Docking restores the wing and unlocks the airlock hatch. The station interior is not traversable.

Solo runs save in the browser on the same origin. Clearing browser data clears progress. Reloading ends a burst. Tests run with node test.cjs. Three.js r160 and PeerJS 1.5.5 are bundled with licenses.
