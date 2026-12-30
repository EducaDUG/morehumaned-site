# Canopy Courier / Mensajero del Dosel (2026-12-30)

Simulation-only Play Lab. Public, age 12+.

## Five concepts (scored 1 to 5, out of 25)
| Concept | Originality | Learning | Immersion | Fun | Feasible | Total |
|---|---|---|---|---|---|---|
| A. Canopy Courier: a sugar glider flies evidence between treetop nurseries | 4 | 5 | 5 | 4 | 4 | 22 |
| B. Moth Lantern: a night survey where light reveals evidence | 5 | 4 | 4 | 3 | 3 | 19 |
| C. Root Diver: tunnel inside soil and seedling | 4 | 3 | 4 | 3 | 4 | 18 |
| D. Living Bridge: race vines you grow yourself | 4 | 4 | 3 | 4 | 3 | 18 |
| E. Greenhouse Airship: keep a flying greenhouse | 3 | 4 | 3 | 3 | 5 | 18 |

Pick: **A**, the brief's own pitch. It won on learning and immersion; no registry game is a glide with stations (nearest: Whale Song's forward swim, Sky Courier's delivery). Riskiest moment built first: the glide with a readable glider and a soft landing.

## Improved on the brief
- Seed pictures, ribbons and leaf-sharing are objects in the world, not panels.
- Observations are solid ink, guesses dotted, on the same spot, so the difference is seen.
- A pause, three flying speeds, three seats (behind, Pip's eyes, above), drag anywhere to steer.
- The two rhythms drift further apart the more conditions differ; the same is shown on six dials.

## Science
- Height record: days 1,3,5,7,9,11. Light 1,3,5,7,9,11 cm; dark 1,5,9,14,18,19 cm. Simulated, bean seedlings only.
- Leaves after 7 days: 6 h: 2,3,3,3,3,4. 12 h: 3,4,4,4,4,5. Means 3 and 4, ranges 2.
- Flight 4 heights at noon are invented classroom data, labelled simulated.
- Music shows no clear effect **in this simulated garden**; the game does not claim more than that.

## Lessons for the next game
- Draw calls, not triangles, were the limit: 1381 fell to about 500 by batching hair and hiding far objects. Do both from the start.
- At a bench, check no frame or rail crosses the things to be tapped.
- A `run` object read by the HUD must be cleared together with the HUD, or one error stops the whole loop.

## Honest state
- WebGL2 through the vendored three.js r128. WebGPU was not used.
- Voice is the device voice. Not tested on a real phone, by ear, or by a child. Flights were driven by script at phone size.

## Version 2 (2026-12-30): an arcade game, not a lab
Diego: the five experiment flights were not understandable to someone who only wants to play and knows no science.
Now: one plant on Pip's back reacts live. Drag left and right. Sunshine grows leaves, shade stretches it pale, water stops drooping, music changes nothing. Three levels. No reading needed beyond one sentence.
Dropped from the brief: prediction, seed assignment, means and overlap. The five-flight version is in git (commit before this one).
