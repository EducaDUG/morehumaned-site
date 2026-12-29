# Nature Positive / Naturaleza Positiva (2026-12-29)

Brief (Diego): an original real-time strategy and town-building game in the genre of Age of Empires where a prosperous town and a recovering natural world must grow together over 50 years.

## Five concepts
| Concept | Originality | Learning fit | Immersion | Fun | Feasible |
|---|---|---|---|---|---|
| A. Founder on horseback: ride the valley, act on the plot in front of you, then live five years at a time | 4 | 5 | 5 | 4 | 4 |
| B. Hawk commander: give orders while flying over the valley | 4 | 3 | 4 | 3 | 3 |
| C. Classic overhead RTS with units and fog of war | 2 | 3 | 1 (breaks the camera rule) | 4 | 4 |
| D. River keeper: a boat journey downstream, fixing each reach | 4 | 3 | 5 | 3 | 4 |
| E. Card-draft town council, decisions shown in a diorama | 3 | 3 | 2 | 3 | 5 |

Pick: **A**, with the hawk flight of B as a way to see the whole valley. It keeps the town-building and economy of an RTS but plays from inside the world (standards: camera rule).

## The idea is the rule
- A tree counts as habitat only when it has grown (5, 15, 25, 60 years).
- A timber plantation gives wood but almost no habitat.
- Careful felling gives less wood each year, forever, and sells for more. Clear felling gives a lot, then nothing, and leaves stumps that muddy the river.
- Lynx need one large connected habitat. The road cuts it until a green bridge is built.
- Otters need clean water and covered banks. Woodpeckers need old trees.
- Healthy nature pays: pollinators lift harvests and visitors pay to see wildlife.

## Flow
Guide (Mira) teaches one action at a time in the first valley. Ten turns of five years. Three valleys: Green Valley, Scarred Valley, Dry Hills. Five seals at year 50: money, people, more native habitat, species, resources. 3 seals = 1 star, 4 = 2, 5 = 3.

Model in `sim.js` (pure, tested by `node games/nature-positive/test.mjs`). One plot = one hectare.
