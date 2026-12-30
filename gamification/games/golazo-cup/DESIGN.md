# Golazo Global Cup: design note (2026-12-30)

## Diego's brief (kept)
Football game with a 2027 console feel. National teams (his list, plus Uruguay, Portugal and later the Philippines), away kits, Spain best then Germany, France, Argentina, Brazil. You watch the match from several cameras until the whistle; free kicks and penalties are played by working out speed and velocity, with kinetic energy shown. You choose the size of your wall (too many and they pass). Tight, thrilling matches, late drama, red and yellow cards with the referee running, slowing and stopping. 60 s per half (changed to 45 s the same day, Diego), stoppage time 2-3 and 5-9 minutes, extra time 15 + 15 and penalties. Maths stops you answer by typing. Half-time crowd and flags, an exciting draw, round of 16 to final, lose and start again, a back button. About 60 wins in 100. His pictures (broadcast penalty and free-kick views, curved ball path) were inspiration.

## Changed on purpose
- Own name, "Global Cup" not the governing body's names, invented squads, real home and away colours (from each team's Wikipedia kit, 2026-12-31) with no crests or sponsor marks.
- "Round of 8" and "round of 16/4/semi" in the brief became four rounds: 16, quarter, semi, final.
- Team strengths are game numbers in Diego's order, not an official ranking.
- No five-concept round: Diego specified the concept in detail.

## How the learning drives it
Aim sets direction, slider sets speed, so velocity is literally the control. The ball flies with gravity, drag and spin (`sim.js`); wall height, crossbar, keeper reaction and dive speed decide the result, and the banner says why in numbers. Scaffold: round of 16 shows the whole path and the heights, later rounds show less of the path and no computed heights. A correct maths stop gives a longer path and a slower keeper.

## Drama director
`decide()` in `sim.js`: each match leans for or against you (about 6 in 10 for), then late events are chosen from the score: red cards, late penalties, counter-attacks. `test.mjs` simulates thousands of matches: even teams 58% wins, Spain v India 84%, India v Spain 29%, about 89% of even matches within one goal.

## Honest limits
Players are built from simple jointed shapes, not scanned athletes, so it is not photoreal. No real player likenesses. Tested by script in a browser at phone and wide size, not on a real phone, not judged by ear. Trailers (Diego asked, 2026-12-30): tools/trailer/cine-golazo-cup.py then build-golazo-cup.py, in trailers/golazo-cup/.

## Sound and show
Whistle and crowd are synthesised in game.js. Broadcast music: tools/golazo-music.py writes music/*.mp3. Lines that name a team: commentary.js, recorded with tools/record-voice.py golazo-cup.

Flags: official artwork from Wikimedia Commons (public domain), flags/<TEAM>.png, 2026-12-30.
Fouls are played at the true spot (inside 16.5 m is a penalty). VAR: foulScene and varCheck in game.js.
Tests: tools/qa-golazo-keeper.py and tools/qa-golazo-match.py.
