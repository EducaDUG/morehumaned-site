# The Reef That Sings: design note

## Five concepts (scored 1 to 5: originality, learning, immersion, fun, feasibility)
| Concept | O | L | I | F | Fe | /25 |
|---|---|---|---|---|---|---|
| A. **Hydrofoil voyage**: sail, sing back the buoys, pull the sea off a tricky chart, carry lanterns, rebuild a reef | 4 | 4 | 5 | 5 | 4 | **22** |
| B. Reef architect: place rock and coral from above and watch species arrive | 3 | 3 | 3 | 3 | 5 | 17 |
| C. Manta flight: swim as the ray, map the reef by echo | 3 | 2 | 5 | 4 | 4 | 18 |
| D. Lighthouse keeper: send light songs to many boats from a tower | 4 | 4 | 3 | 3 | 4 | 18 |
| E. Submarine survey: photograph and count fish along lines | 3 | 4 | 4 | 3 | 4 | 18 |

A was picked. It is the brief's cockpit idea, made into a game a stranger can play.

## What a player does
One action at a time, each level opening with one sentence and a Play button.
1. **Follow the manta**: drag to steer, scoop up lights, then echo the buoys' song (2, 3, 4 notes).
2. **The tricky sign**: two towers look three times apart. Drag the sea down to uncover zero: 18 and 20 of 25.
3. **Six little boats**: lanterns are right turns. Find a skipper the song did not help, then share the lanterns fairly (means 6 and 7, gaps 4 and 2).
4. **Song or practice?**: the player's own second try, then a swapped order test (39 and 39), then catch the two bottles the seller left out.
5. **The rays return**: choose a short hard route or a long easy one, place frames, count fish before and after, slide four years, unpack a mystery box.

## Changed from the brief
- A third-person view by default; "Skipper's eyes" is a button (Diego's camera rule).
- No trim lever while steering: one control at a time.
- Sharing lanterns replaces the floating equalizer, so the average is something you do.
- The sheltered and direct routes differ in length and song length; both restore the reef.
- The equal-practice story is told with six boats, not two new crews.
- Years are labelled "story time": real reefs take much longer and do not all recover.

## Honesty
The records are invented. Buoy song is for human navigation only. More fish afterwards does not prove the frames caused it, and the game says so.

## Technology
WebGL through vendored three.js r128, custom sea and sky shaders, instanced coral, grass and fish. WebGPU is not used. No bloom or depth-of-field post-processing.
