/* PLAY LAB MUSIC LIBRARY (Diego, 2026-12-29): 100 original focus tracks, synthesised live, no audio files.
   Every game takes its own tracks from here (PLAYLISTS), so no two games share a song. Tiny Electron keeps its original sound.
   Built for long play: instrumental only, steady tempo, consonant harmony (strong beats land on chord notes),
   soft attacks, and a changing song form so the loop never grates.
   Track row: [title, bpm, key (MIDI), mode, chords (scale degrees), lead, second lead, drums, bass, arpeggio, sound of the place, seed] */

const MODES = { ion: [0, 2, 4, 5, 7, 9, 11], lyd: [0, 2, 4, 6, 7, 9, 11], dor: [0, 2, 3, 5, 7, 9, 10], aeo: [0, 2, 3, 5, 7, 8, 10], mix: [0, 2, 4, 5, 7, 9, 10] };
const SOFT = { ion: [0, 1, 2, 4, 5], lyd: [0, 1, 2, 4, 5], dor: [0, 1, 2, 4, 5], aeo: [0, 2, 3, 4, 6], mix: [0, 1, 2, 4, 5] }; // notes safe to pass through
const BASS = { hold: "x...............", two: "x.......f.......", walk: "x...f...o...f...", pulse: "x.x.x.x.x.x.f.f.", bounce: "x..x..f.x..o..f.", son: "x..f.fx..f.f....", sparse: "x.........f....." };
const ARP = { none: "", up: "0.1.2.3.", roll: "01231210", wave: "0..2..1.", high: "..3...2.", steps: "0.2.1.3.", ripple: "0123.21." };

export const FAMILIES = [
  ["deep", "Deep focus", "Concentración profunda"], ["ocean", "Ocean", "Océano"], ["forest", "Forest and garden", "Bosque y jardín"],
  ["space", "Space", "Espacio"], ["workshop", "Workshop and puzzle", "Taller y rompecabezas"], ["road", "Open road and sky", "Carretera y cielo"],
  ["city", "Mellow beats", "Ritmos suaves"], ["night", "Night calm", "Calma nocturna"], ["quest", "Adventure", "Aventura"], ["bright", "Bright and playful", "Alegre y juguetona"], ["spain", "Spain and Latin America", "España y América Latina"]
];

/* Ten tracks per family, in FAMILIES order. */
const T = [
  // deep focus
  ["Still Water Mind", 62, 50, "dor", [0, 3, 0, 4], "epiano", "bell", "none", "hold", "wave", "rain", 101],
  ["The Long Thought", 66, 48, "aeo", [0, 5, 2, 6], "piano", "epiano", "soft", "two", "up", "none", 102],
  ["Paper and Lamp", 70, 53, "ion", [0, 5, 3, 4], "piano", "celesta", "brush", "two", "none", "rain", 103],
  ["Slow Compass", 64, 45, "dor", [0, 1, 3, 0], "vibes", "piano", "soft", "sparse", "wave", "none", 104],
  ["Quiet Engine", 72, 52, "mix", [0, 6, 3, 0], "epiano", "vibes", "pulse", "hold", "roll", "none", 105],
  ["One Page at a Time", 68, 55, "ion", [0, 2, 3, 3], "celesta", "piano", "none", "two", "steps", "stream", 106],
  ["Blue Margin", 60, 46, "lyd", [0, 1, 0, 4], "vibes", "bell", "none", "hold", "high", "wind", 107],
  ["Steady Hands", 76, 50, "dor", [0, 3, 6, 3], "marimba", "epiano", "lofi", "two", "up", "none", 108],
  ["Clear Window", 74, 57, "ion", [3, 4, 5, 0], "harp", "piano", "soft", "two", "roll", "none", 109],
  ["Under the Noise", 58, 43, "aeo", [0, 6, 5, 6], "piano", "strings", "none", "hold", "none", "waves", 110],
  // ocean
  ["Song of the Deep", 52, 43, "lyd", [0, 1, 0, 1], "whale", "bell", "none", "hold", "high", "waves", 201],
  ["Kelp Cathedral", 60, 48, "dor", [0, 3, 0, 6], "glass", "whale", "none", "hold", "wave", "bubbles", 202],
  ["Coral Morning", 78, 55, "lyd", [0, 1, 4, 0], "kalimba", "marimba", "shaker", "two", "ripple", "waves", 203],
  ["Manta Glide", 66, 50, "ion", [0, 2, 3, 1], "flute", "vibes", "soft", "two", "roll", "waves", 204],
  ["Blue Hole", 54, 41, "aeo", [0, 5, 0, 3], "whale", "glass", "none", "sparse", "none", "bubbles", 205],
  ["Tide Pool Lanterns", 70, 52, "lyd", [0, 4, 1, 0], "celesta", "harp", "none", "two", "steps", "stream", 206],
  ["Turtle Current", 82, 53, "mix", [0, 6, 0, 3], "marimba", "kalimba", "shaker", "walk", "up", "waves", 207],
  ["Silver Shoal", 90, 57, "ion", [0, 4, 5, 3], "harp", "celesta", "brush", "walk", "ripple", "bubbles", 208],
  ["Moon on the Sea", 56, 45, "dor", [0, 1, 6, 3], "piano", "whale", "none", "hold", "wave", "waves", 209],
  ["Lighthouse Watch", 64, 47, "aeo", [0, 3, 5, 4], "piano", "strings", "none", "two", "none", "waves", 210],
  // forest and garden
  ["Fern Light", 80, 55, "ion", [0, 3, 0, 4], "kalimba", "flute", "shaker", "two", "up", "stream", 301],
  ["The Little Colony", 100, 55, "ion", [0, 5, 1, 4], "marimba", "kalimba", "tribal", "bounce", "steps", "none", 302],
  ["Rain on Big Leaves", 68, 50, "dor", [0, 3, 0, 3], "kalimba", "vibes", "soft", "two", "wave", "rain", 303],
  ["Honey Afternoon", 92, 52, "mix", [0, 3, 6, 0], "harp", "flute", "brush", "walk", "roll", "stream", 304],
  ["Seed to Tree", 74, 53, "lyd", [0, 1, 0, 5], "flute", "harp", "soft", "two", "ripple", "wind", 305],
  ["Pollen Drift", 86, 57, "ion", [3, 0, 4, 5], "celesta", "kalimba", "shaker", "two", "up", "none", 306],
  ["Valley Returning", 72, 48, "ion", [0, 4, 5, 3], "flute", "strings", "soft", "two", "roll", "stream", 307],
  ["Old Oak Council", 66, 45, "dor", [0, 6, 3, 4], "marimba", "flute", "tribal", "sparse", "none", "wind", 308],
  ["Fireflies", 62, 52, "lyd", [0, 1, 4, 1], "bell", "celesta", "none", "hold", "high", "stream", 309],
  ["Garden Gate", 96, 60, "ion", [0, 2, 5, 3], "kalimba", "harp", "brush", "walk", "steps", "none", 310],
  // space
  ["Orbit Drift", 58, 41, "lyd", [0, 1, 0, 4], "bell", "glass", "none", "hold", "high", "none", 401],
  ["Slingshot Dawn", 76, 48, "lyd", [0, 4, 1, 0], "glass", "strings", "pulse", "two", "up", "none", 402],
  ["Ring Gardens", 64, 50, "ion", [0, 2, 3, 4], "celesta", "bell", "none", "hold", "ripple", "wind", 403],
  ["Red Planet Walk", 82, 45, "dor", [0, 3, 1, 0], "soft", "glass", "soft", "walk", "steps", "wind", 404],
  ["Comet Tail", 98, 52, "mix", [0, 6, 3, 4], "soft", "celesta", "pulse", "pulse", "roll", "none", 405],
  ["Station Window", 60, 46, "aeo", [0, 5, 6, 0], "epiano", "glass", "none", "hold", "wave", "none", 406],
  ["Seasons Turning", 70, 50, "ion", [0, 5, 3, 4], "flute", "bell", "none", "two", "up", "none", 407],
  ["Nebula Lullaby", 54, 43, "lyd", [0, 1, 5, 4], "glass", "vibes", "none", "hold", "none", "wind", 408],
  ["Gravity Waltz", 84, 55, "dor", [0, 4, 3, 1], "vibes", "soft", "brush", "two", "steps", "none", 409],
  ["First Light on Mars", 68, 53, "lyd", [0, 1, 4, 5], "strings", "bell", "soft", "two", "high", "none", 410],
  // workshop and puzzle
  ["Copper Coils", 88, 60, "ion", [0, 3, 1, 4], "marimba", "celesta", "shaker", "two", "steps", "none", 501],
  ["Clockmaker", 94, 57, "ion", [0, 5, 1, 4], "celesta", "marimba", "pulse", "walk", "up", "none", 502],
  ["Mirror Hall", 72, 56, "lyd", [0, 1, 0, 1], "glass", "celesta", "none", "hold", "ripple", "none", 503],
  ["Three States", 90, 52, "mix", [0, 3, 6, 3], "vibes", "marimba", "lofi", "walk", "roll", "none", 504],
  ["Domino Theory", 108, 58, "ion", [0, 4, 5, 3], "marimba", "soft", "brush", "bounce", "steps", "none", 505],
  ["Blueprint", 84, 50, "dor", [0, 3, 0, 4], "epiano", "vibes", "lofi", "two", "wave", "none", 506],
  ["Gene Ladder", 96, 53, "lyd", [0, 1, 4, 0], "harp", "piano", "soft", "walk", "roll", "none", 507],
  ["Small Sparks", 100, 52, "ion", [3, 4, 0, 5], "kalimba", "celesta", "shaker", "bounce", "up", "none", 508],
  ["The Fuse Box", 70, 45, "dor", [0, 6, 0, 3], "piano", "vibes", "soft", "sparse", "none", "rain", 509],
  ["Lantern Workshop", 78, 55, "mix", [0, 6, 3, 0], "harp", "flute", "brush", "two", "wave", "none", 510],
  // open road and sky
  ["Red Dust Highway", 104, 50, "mix", [0, 6, 3, 0], "pluck", "flute", "brush", "walk", "up", "wind", 601],
  ["Green Lights", 116, 52, "ion", [0, 4, 5, 3], "pluck", "soft", "four", "pulse", "roll", "none", 602],
  ["Above the Clouds", 102, 60, "lyd", [0, 1, 4, 0], "flute", "strings", "brush", "two", "ripple", "wind", 603],
  ["Courier's Morning", 94, 48, "dor", [0, 3, 6, 4], "epiano", "pluck", "lofi", "walk", "steps", "none", 604],
  ["Ridge Line", 120, 45, "dor", [0, 6, 3, 6], "pluck", "soft", "drive", "pulse", "up", "none", 605],
  ["Coast Road", 100, 55, "ion", [0, 2, 3, 4], "vibes", "pluck", "lofi", "walk", "roll", "waves", 606],
  ["Tailwind", 110, 57, "ion", [3, 0, 4, 0], "soft", "flute", "four", "bounce", "steps", "wind", 607],
  ["Pizza Run", 112, 53, "mix", [0, 3, 0, 6], "marimba", "pluck", "brush", "bounce", "up", "none", 608],
  ["Glider", 88, 50, "lyd", [0, 1, 0, 4], "strings", "flute", "soft", "two", "high", "wind", 609],
  ["Last Mile Home", 92, 46, "ion", [0, 5, 3, 4], "epiano", "harp", "brush", "walk", "wave", "none", 610],
  // mellow beats
  ["Window Seat", 82, 50, "dor", [0, 3, 1, 4], "epiano", "vibes", "lofi", "two", "none", "vinyl", 701],
  ["Corner Cafe", 86, 53, "ion", [1, 4, 0, 5], "piano", "epiano", "lofi", "walk", "none", "vinyl", 702],
  ["Night Bus Notes", 78, 45, "aeo", [0, 5, 3, 4], "vibes", "piano", "lofi", "two", "wave", "rain", 703],
  ["Sticker Book", 90, 55, "ion", [0, 2, 5, 3], "marimba", "epiano", "lofi", "bounce", "none", "vinyl", 704],
  ["Rooftop Sketch", 84, 48, "dor", [0, 1, 6, 3], "soft", "vibes", "lofi", "walk", "steps", "none", 705],
  ["Signal Lamps", 118, 47, "aeo", [0, 6, 5, 6], "soft", "pluck", "four", "pulse", "up", "none", 706],
  ["Packet Trails", 112, 52, "dor", [0, 3, 0, 6], "celesta", "soft", "drive", "bounce", "roll", "none", 707],
  ["Grid Glow", 96, 50, "mix", [0, 6, 3, 4], "epiano", "celesta", "lofi", "walk", "ripple", "none", 708],
  ["Tea Break", 74, 57, "ion", [3, 2, 1, 0], "harp", "piano", "brush", "two", "none", "vinyl", 709],
  ["Homework Hour", 80, 52, "lyd", [0, 1, 4, 0], "vibes", "harp", "lofi", "two", "wave", "rain", 710],
  // night calm
  ["Keeper of the Lamp", 60, 48, "dor", [0, 3, 0, 4], "piano", "strings", "none", "hold", "none", "waves", 801],
  ["Attic Stars", 56, 52, "lyd", [0, 1, 0, 5], "celesta", "bell", "none", "hold", "high", "wind", 802],
  ["Blackout Candles", 64, 45, "aeo", [0, 3, 6, 2], "piano", "harp", "none", "sparse", "wave", "rain", 803],
  ["Sleeping Town", 58, 55, "ion", [0, 3, 5, 4], "bell", "piano", "none", "hold", "up", "none", 804],
  ["Owl Hours", 62, 43, "dor", [0, 6, 4, 3], "flute", "glass", "none", "sparse", "none", "wind", 805],
  ["Slow Rain Study", 66, 50, "aeo", [0, 5, 2, 4], "epiano", "piano", "soft", "two", "wave", "rain", 806],
  ["Deep Blue Evening", 54, 46, "ion", [0, 5, 1, 3], "glass", "strings", "none", "hold", "ripple", "waves", 807],
  ["Heartbeat Rest", 72, 45, "aeo", [0, 6, 5, 4], "strings", "piano", "heart", "hold", "none", "none", 808],
  ["Pulse and Breath", 112, 45, "dor", [0, 3, 6, 4], "strings", "soft", "heart", "bounce", "roll", "none", 809],
  ["Inside the River", 104, 46, "dor", [0, 1, 3, 0], "soft", "marimba", "heart", "walk", "ripple", "bubbles", 810],
  // adventure
  ["Desert Seekers", 74, 50, "aeo", [0, 6, 5, 6], "flute", "harp", "tribal", "sparse", "wave", "wind", 901],
  ["Buried Map", 80, 48, "dor", [0, 3, 1, 0], "kalimba", "flute", "tribal", "two", "steps", "wind", 902],
  ["The Fault Below", 78, 38, "aeo", [0, 5, 3, 4], "strings", "marimba", "tribal", "walk", "none", "wind", 903],
  ["Green Cells Rising", 106, 50, "dor", [0, 6, 3, 6], "soft", "pluck", "drive", "bounce", "up", "none", 904],
  ["Survival of the Curious", 86, 53, "dor", [0, 1, 6, 0], "kalimba", "strings", "tribal", "two", "roll", "none", 905],
  ["Valley Quest", 92, 55, "mix", [0, 3, 4, 0], "flute", "strings", "brush", "walk", "up", "stream", 906],
  ["Rainforest Path", 96, 52, "dor", [0, 3, 6, 3], "marimba", "flute", "tribal", "bounce", "steps", "rain", 907],
  ["Defenders' Dawn", 100, 47, "aeo", [0, 6, 2, 3], "soft", "strings", "drive", "pulse", "roll", "none", 908],
  ["Summit Camp", 76, 57, "ion", [0, 4, 3, 0], "harp", "flute", "soft", "two", "ripple", "wind", 909],
  ["Carbon Forest", 84, 50, "ion", [0, 2, 3, 4], "flute", "vibes", "soft", "walk", "wave", "stream", 910],
  // bright and playful
  ["Slice of Sunshine", 108, 55, "ion", [0, 3, 4, 0], "pluck", "marimba", "brush", "bounce", "up", "none", 1001],
  ["Quick Fingers", 120, 57, "ion", [0, 4, 5, 3], "soft", "celesta", "four", "pulse", "roll", "none", 1002],
  ["Bubble Parade", 100, 60, "lyd", [0, 1, 4, 0], "celesta", "kalimba", "shaker", "bounce", "steps", "bubbles", 1003],
  ["Gathering Day", 96, 57, "ion", [0, 5, 3, 4], "kalimba", "harp", "shaker", "walk", "ripple", "none", 1004],
  ["Fair Ground Science", 112, 53, "mix", [0, 6, 3, 0], "marimba", "soft", "brush", "bounce", "up", "none", 1005],
  ["Paper Planes", 104, 52, "ion", [3, 4, 2, 5], "flute", "pluck", "brush", "walk", "steps", "none", 1006],
  ["Jelly Jumps", 116, 55, "lyd", [0, 4, 1, 0], "vibes", "soft", "four", "bounce", "roll", "none", 1007],
  ["Market Stall", 98, 50, "ion", [0, 1, 3, 4], "harp", "marimba", "shaker", "walk", "up", "none", 1008],
  ["Nimble Minds", 114, 58, "mix", [0, 3, 6, 4], "celesta", "pluck", "pulse", "pulse", "steps", "none", 1009],
  ["High Five", 106, 60, "ion", [0, 4, 3, 4], "soft", "vibes", "brush", "bounce", "ripple", "none", 1010],
  // Spain and Latin America: Salamanca (guitar and student band)
  ["Night Line to Salamanca", 72, 45, "aeo", [0, 6, 5, 4], "guitar", "flute", "brush", "two", "roll", "wind", 1101],
  ["Lantern Carriage", 66, 50, "dor", [0, 3, 0, 6], "guitar", "celesta", "none", "two", "ripple", "none", 1102],
  ["Dawn over the Tormes", 78, 52, "ion", [0, 4, 5, 3], "bandurria", "guitar", "soft", "walk", "up", "stream", 1103],
  ["Golden Stone", 84, 50, "ion", [0, 3, 4, 0], "guitar", "bandurria", "palmas", "walk", "steps", "none", 1104],
  ["Under the Arches", 74, 57, "aeo", [0, 3, 6, 4], "guitar", "flute", "palmas", "two", "roll", "none", 1105],
  ["Student Serenade", 88, 55, "mix", [0, 6, 3, 0], "bandurria", "guitar", "shaker", "bounce", "wave", "none", 1106],
  // above the clouds: the treetop flights
  ["Glide Above the Mist", 88, 57, "lyd", [0, 1, 4, 3], "flute", "kalimba", "shaker", "walk", "ripple", "wind", 1201, "forest"],
  ["Lanterns in the Canopy", 76, 52, "ion", [0, 3, 5, 4], "kalimba", "harp", "soft", "two", "roll", "stream", 1202, "forest"],
  ["Seed Courier", 94, 55, "mix", [0, 6, 3, 4], "marimba", "flute", "brush", "bounce", "up", "none", 1203, "forest"],
  // match day: the football cup menus and the draw
  ["Tunnel Walk", 96, 50, "mix", [0, 6, 3, 0], "strings", "bell", "soft", "two", "up", "none", 1301, "quest"],
  ["Draw Night", 82, 53, "lyd", [0, 1, 4, 0], "celesta", "vibes", "brush", "walk", "ripple", "none", 1302, "quest"],
  ["Road to the Final", 104, 48, "ion", [0, 4, 5, 3], "soft", "strings", "pulse", "bounce", "steps", "none", 1303, "quest"],
  // the singing reef: storm crossing, under the arch, golden return
  ["Kestrel in the Swell", 98, 50, "dor", [0, 6, 3, 0], "strings", "soft", "pulse", "walk", "wave", "wind", 1401, "quest"],
  ["Under the Arch", 72, 53, "lyd", [0, 1, 4, 0], "celesta", "harp", "none", "two", "ripple", "stream", 1402, "quest"],
  ["Golden Homecoming", 90, 55, "ion", [0, 4, 5, 3], "flute", "marimba", "shaker", "bounce", "up", "none", 1403, "quest"],
  // the glass glider: inside the cell, the sunlit chamber, the gallery
  ["Opal Current", 92, 52, "lyd", [0, 1, 4, 0], "celesta", "vibes", "soft", "walk", "ripple", "stream", 1501, "quest"],
  ["Green Chamber", 84, 57, "ion", [0, 3, 4, 0], "harp", "flute", "shaker", "two", "wave", "none", 1502, "quest"],
  ["Signal Gallery", 112, 50, "dor", [0, 6, 3, 4], "vibes", "marimba", "pulse", "bounce", "steps", "none", 1503, "quest"],
  // the loom: knitted islands, water gates, the long bridge
  ["Loom Stride", 104, 50, "dor", [0, 3, 6, 0], "marimba", "pizz", "shaker", "bounce", "steps", "none", 1601, "quest"],
  ["Thread Swing", 96, 55, "mix", [0, 6, 3, 0], "flute", "marimba", "pulse", "walk", "wave", "none", 1602, "quest"],
  ["Woven Bridge", 120, 52, "ion", [0, 4, 5, 3], "pizz", "vibes", "shaker", "bounce", "up", "none", 1603, "quest"],
  // Mexico City (El gran mural): harp and jarana
  ["Harp on the Scaffold", 100, 55, "ion", [0, 3, 4, 3], "harp", "guitar", "jarocho", "son", "roll", "none", 1701, "spain"],
  ["Jacaranda Morning", 88, 50, "ion", [0, 4, 4, 0], "harp", "flute", "jarocho", "son", "ripple", "none", 1702, "spain"],
  ["Painted Balconies", 94, 53, "mix", [0, 3, 6, 0], "guitar", "harp", "jarocho", "son", "up", "none", 1703, "spain"],
  ["Volcano at Dusk", 76, 48, "lyd", [0, 1, 4, 0], "harp", "marimba", "shaker", "son", "wave", "wind", 1704, "spain"],
  ["Leaf Sail Morning", 112, 57, "lydian", [0, 1, 4, 3], "pizz", "flute", "shaker", "bounce", "up", "none", 1701, "quest"],
  ["Green Harbour Strings", 92, 55, "major", [0, 3, 4, 0], "pizz", "vibes", "shaker", "half", "up", "none", 1702, "quest"],
  ["Treetop Lanterns", 104, 50, "lydian", [0, 4, 3, 4], "pizz", "bells", "shaker", "bounce", "up", "none", 1703, "quest"],
  // Mexico City canals (Las trajineras): soft mariachi strings
  ["Strings on the Water", 92, 55, "ion", [0, 3, 4, 0], "strings", "guitar", "brush", "son", "roll", "stream", 1801, "spain"],
  ["Marigold Canal", 84, 50, "ion", [0, 4, 4, 0], "guitar", "strings", "shaker", "son", "up", "stream", 1802, "spain"],
  ["Lanterns on the Trajinera", 76, 53, "mix", [0, 3, 6, 0], "strings", "harp", "soft", "son", "wave", "none", 1803, "spain"],
  ["Harbour Lights", 88, 50, "dor", [0, 3, 6, 0], "bandurria", "guitar", "bomba", "son", "roll", "ocean", 1901, "spain"],
  ["Cuatro Under Stars", 80, 55, "ion", [0, 4, 5, 3], "bandurria", "celesta", "bomba", "son", "ripple", "ocean", 1902, "spain"],
  ["The Old Fort", 94, 52, "mix", [0, 6, 3, 0], "guitar", "bandurria", "bomba", "son", "up", "ocean", 1903, "spain"],
  ["Brass Rails at Sunrise", 100, 50, "mix", [0, 6, 3, 0], "guitar", "flute", "shaker", "bounce", "up", "wind", 2001, "road"],
  ["Canyon Shade", 86, 52, "dor", [0, 3, 6, 3], "kalimba", "guitar", "tribal", "walk", "wave", "wind", 2002, "road"],
  ["Lantern Bloom", 108, 55, "lyd", [0, 1, 4, 0], "marimba", "flute", "shaker", "bounce", "ripple", "none", 2003, "road"],
  ["Danza of the Blue Stones", 72, 53, "ion", [0, 4, 4, 0], "piano", "bandurria", "bomba", "son", "wave", "none", 2101, "spain"],
  ["Bells over the Plaza", 66, 55, "ion", [0, 5, 3, 4], "celesta", "guitar", "soft", "son", "ripple", "none", 2102, "spain"],
  ["Evening Danza", 76, 50, "dor", [0, 3, 4, 0], "guitar", "piano", "brush", "son", "roll", "crickets", 2103, "spain"],
  // Foldwater: paper and deep water
  ["Blacklight Stacks", 84, 52, "dor", [0, 3, 0, 4], "celesta", "harp", "soft", "two", "ripple", "ocean", 2101, "ocean"],
  ["Paper Fins", 96, 55, "lyd", [0, 1, 4, 0], "kalimba", "flute", "shaker", "walk", "wave", "ocean", 2102, "ocean"],
  ["Reef Unfolding", 104, 50, "ion", [0, 4, 5, 3], "marimba", "celesta", "shaker", "bounce", "up", "none", 2103, "ocean"],
  ["Patio of Oranges", 104, 52, "aeo", [0, 6, 5, 4], "guitar", "bandurria", "palmas", "son", "roll", "crickets", 2201, "spain"],
  ["Lanterns in Triana", 96, 55, "aeo", [0, 3, 6, 5], "guitar", "flute", "palmas", "son", "up", "none", 2202, "spain"],
  ["Rumba by the River", 112, 50, "dor", [0, 3, 4, 0], "bandurria", "guitar", "palmas", "son", "wave", "none", 2203, "spain"],
  // Roofs of the Aurora: a cold fjord, warm windows
  ["Lamps on the Fjord", 78, 50, "dor", [0, 3, 4, 0], "guitar", "flute", "soft", "two", "roll", "wind", 2201, "ocean"],
  ["Copper Tool Belt", 108, 55, "ion", [0, 5, 3, 4], "marimba", "kalimba", "shaker", "walk", "wave", "wind", 2202, "ocean"],
  ["Northern Drums", 116, 48, "min", [0, 5, 2, 4], "harp", "celesta", "son", "bounce", "up", "ocean", 2203, "ocean"],
  ["Lanterns of April", 100, 52, "ion", [0, 4, 4, 0], "guitar", "flute", "palmas", "son", "ripple", "none", 2301, "spain"],
  ["Ribbons on the Wheel", 92, 55, "mix", [0, 3, 6, 0], "bandurria", "celesta", "palmas", "son", "wave", "none", 2302, "spain"],
  ["Soft Sevillana", 108, 50, "ion", [0, 5, 3, 4], "guitar", "bandurria", "palmas", "son", "roll", "none", 2303, "spain"],
  // Lantern Fox: slow, even and wordless, made to sit behind quiet focus
  ["Fox by the Still Water", 66, 53, "ion", [0, 3, 0, 4], "kalimba", "flute", "none", "two", "ripple", "wind", 2401, "night"],
  ["A Lamp for the Deer", 60, 50, "lyd", [0, 1, 0, 3], "harp", "celesta", "none", "two", "roll", "wind", 2402, "night"],
  ["Petals Going Home", 72, 55, "ion", [0, 5, 3, 0], "marimba", "harp", "soft", "two", "ripple", "none", 2403, "night"],
  ["Morning on the Seventh", 96, 55, "ion", [0, 3, 4, 0], "marimba", "flute", "cumbia", "two", "roll", "none", 2401, "spain"],
  ["Wax Palm Breeze", 88, 50, "aeo", [0, 3, 4, 0], "flute", "guitar", "cumbia", "two", "ripple", "wind", 2402, "spain"],
  ["Monserrate Sun", 102, 53, "mix", [0, 3, 6, 0], "kalimba", "marimba", "cumbia", "two", "wave", "none", 2403, "spain"],
];

export const TRACKS = T.map((r, i) => ({ id: i + 1, title: r[0], family: r[12] || FAMILIES[Math.floor(i / 10)][0], bpm: r[1], key: r[2], mode: r[3], chords: r[4], lead: r[5], lead2: r[6], drums: r[7], bass: r[8], arp: r[9], air: r[10], seed: r[11] }));

/* Each game owns its tracks (never shared). A new game takes unused ones or adds new rows above.
   tiny-electron has no list on purpose: it keeps its original relaxing sound. */
export const PLAYLISTS = {
  "roofs-of-the-aurora": [147, 148, 149], "lantern-fox": [153, 154, 155],
  "foldwater": [141, 142, 143], "el-tablao": [144, 145, 146], "la-feria": [150, 151, 152], "la-ciclovia": [156, 157, 158],
  "dune-tram": [135, 136, 137], "la-torre-del-reloj": [138, 139, 140],
  "whale-song": [11, 15, 19], "reef-keeper": [13, 16, 18], "lightkeeper": [20, 71, 77],
  "ant-trails": [22, 21, 30], "honey-keeper": [24, 26, 1], "nature-positive": [27, 25, 100], "gather-grove": [94, 28, 29],
  "slingshot-solar": [31, 32, 38], "seasons-orbit": [37, 33, 40],
  "wire-works": [41, 42, 8], "mirror-maze": [43, 7, 72], "phase-shift": [44, 39, 46], "rube-lab": [45, 95],
  "gene-garden": [47, 23, 9], "spark-lab": [48, 50, 6], "blackout-house": [49, 73, 4],
  "outback-pizza": [51, 58, 56], "fuel-run": [52, 57, 53], "volt-courier": [54, 60, 61], "sky-courier": [59, 3, 96], "trail-rider": [55, 36, 35],
  "packet-post": [66, 67, 62], "power-day": [68, 63, 5], "overload": [65, 70, 2],
  "heart-racer": [79, 78, 34], "gut-run": [80, 64, 75], "cell-squad": [84, 88, 14],
  "dig-site": [81, 82, 89], "fault-line": [83, 10, 76], "selection-pressure": [85, 87, 12], "carbon-valley": [90, 86, 69],
  "slice-shop": [91, 98, 17], "reaction-rush": [92, 97, 99], "resonance-run": [93, 74],
  "canopy-courier": [107, 108, 109], "lumen-drift": [116, 117, 118], "seam-riders": [119, 120, 121], "sunwing-run": [126, 127, 128], "reef-that-sings": [113, 114, 115], "golazo-cup": [110, 111, 112],
  "gran-mural": [122, 123, 124, 125], "las-trajineras": [129, 130, 131], "el-faro": [132, 133, 134],
  "tren-de-las-letras": [101, 102, 103], "plaza-mayor": [104, 105, 106]
};

export const playlist = (gameId) => {
  const id = String(gameId || "").replace(/-v\d+$/, "");
  const list = PLAYLISTS[id];
  return list ? list.map((n) => TRACKS[n - 1]) : null;
};

const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* A 2-bar motif (16 eighth notes): a few well-spaced notes moving mostly by step, so it can be hummed. */
function motif(r, busy) {
  const out = Array(16).fill(null); let d = 7 + [0, 2, 4][Math.floor(r() * 3)];
  for (let k = 0; k < 16; k++) {
    const chance = k % 4 === 0 ? 0.85 : k % 2 === 0 ? 0.45 * busy : 0.14 * busy;
    if (r() < chance) { d += [-2, -1, -1, 1, 1, 2, 0, 3][Math.floor(r() * 8)]; if (d > 12) d -= 3; if (d < 4) d += 3; out[k] = d; }
  }
  if (out[0] === null) out[0] = d;
  return out;
}

/* One player per AudioContext. load(track) sets the song, step(n, time, stepSeconds, tension) schedules one eighth note. */
export function createPlayer(ctx, out) {
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const nbuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2.8); }
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; comp.attack.value = 0.02; comp.release.value = 0.3; comp.connect(out);
  const conv = ctx.createConvolver(); conv.buffer = ir; const wet = ctx.createGain(); conv.connect(wet); wet.connect(comp);
  let song = null;

  function load(tr, at = ctx.currentTime, fade = 2) {
    if (song) { const old = song; old.gain.gain.setTargetAtTime(0.0001, at, fade / 4); old.air.forEach((s) => s.stop(at + fade + 0.5)); setTimeout(() => old.gain.disconnect(), (fade + 6) * 1000); }
    const gain = ctx.createGain(); gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(1, at + fade);
    gain.connect(comp); gain.connect(conv);
    wet.gain.setTargetAtTime(["lofi", "four", "drive", "pulse"].includes(tr.drums) ? 0.22 : 0.45, at, 0.5);
    const r = rng(tr.seed), busy = Math.min(1.3, Math.max(0.6, (tr.bpm - 30) / 70));
    const pan = (v) => { if (!ctx.createStereoPanner) return gain; const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(gain); return p; };
    song = { tr, gain, air: [], melody: motif(r, busy), answer: motif(r, busy), bridge: motif(r, busy * 0.8), left: pan(-0.35), right: pan(0.3) };
    air(tr.air, at, gain, song.air);
  }

  function air(kind, at, dest, keep) {
    const cfg = { rain: ["bandpass", 2600, 0.4, 0.022, 0, 0], waves: ["lowpass", 520, 0.7, 0.04, 0.11, 0.032], wind: ["bandpass", 420, 1.2, 0.03, 0.07, 0.018], stream: ["bandpass", 1500, 1.4, 0.012, 2.3, 0.004], bubbles: ["lowpass", 300, 0.7, 0.03, 0.3, 0.012], vinyl: ["highpass", 5000, 0.5, 0.004, 0, 0] }[kind];
    if (!cfg) return;
    const [type, hz, q, vol, lfoHz, depth] = cfg;
    const s = ctx.createBufferSource(); s.buffer = nbuf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; const g = ctx.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(dest); s.start(at); keep.push(s);
    if (lfoHz) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = lfoHz; a.gain.value = depth; l.connect(a); a.connect(g.gain); l.start(at); keep.push(l); }
  }

  function note(dest, f, t, dur, vol, type = "sine", att = 0.01, lpf = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, att + 0.05));
    let end = o; if (lpf) { const l = ctx.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = lpf; o.connect(l); end = l; }
    end.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.1);
  }
  function sweep(dest, f0, f1, t, dur, vol, type = "sine", vib = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.3, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (vib) { const l = ctx.createOscillator(), a = ctx.createGain(); l.frequency.value = 5; a.gain.value = f1 * vib; l.connect(a); a.connect(o.frequency); l.start(t); l.stop(t + dur); }
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dest, t, dur, vol, hz, kind = "highpass") {
    const s = ctx.createBufferSource(); s.buffer = nbuf; const f = ctx.createBiquadFilter(); f.type = kind; f.frequency.value = hz; const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random(), dur + 0.02);
  }

  const plucks = new Map();
  function ks(f) {
    const key = f.toFixed(1); if (plucks.has(key)) return plucks.get(key);
    const sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 1.6), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), line = new Float32Array(N), r = rng(Math.round(f * 10) + 1);
    for (let i = 0, p = 0; i < N; i++) { p = p * 0.45 + (r() * 2 - 1) * 0.55; line[i] = p; }
    for (let i = 0; i < len; i++) { const j = i % N, v = line[j]; d[i] = v * Math.min(1, (len - i) / 2000); line[j] = (v + line[(j + 1) % N]) * 0.4975; }
    plucks.set(key, b); return b;
  }
  function string(d, f, t, vol, dur = 1.6) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = ks(f); g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0.0001, t + dur * 0.5, dur * 0.2); s.connect(g); g.connect(d); s.start(t); s.stop(t + dur); }

  const VOICE = {
    guitar: (d, f, t) => { string(d, f, t, 0.2); string(d, f / 2, t, 0.05); },
    bandurria: (d, f, t, sd) => { for (let i = 0; i < 4; i++) string(d, f * 2 * (i % 2 ? 1.002 : 0.998), t + i * sd * 0.45, i ? 0.06 : 0.1, 0.5); },
    marimba: (d, f, t) => { note(d, f, t, 0.45, 0.09, "sine", 0.004); note(d, f * 4, t, 0.07, 0.015, "sine", 0.002); },
    kalimba: (d, f, t) => { note(d, f * 2, t, 0.9, 0.05, "sine", 0.003); note(d, f * 5.4, t, 0.1, 0.008, "sine", 0.002); },
    piano: (d, f, t) => { note(d, f, t, 1.5, 0.07, "triangle", 0.006, 1800); note(d, f * 2, t, 0.6, 0.018, "sine", 0.006); },
    epiano: (d, f, t) => { note(d, f, t, 1.6, 0.06, "sine", 0.012); note(d, f * 1.004, t, 1.6, 0.032, "triangle", 0.02, 900); },
    pluck: (d, f, t) => note(d, f, t, 0.35, 0.045, "sawtooth", 0.004, 1300),
    soft: (d, f, t) => { note(d, f, t, 0.7, 0.035, "square", 0.03, 900); note(d, f, t, 0.9, 0.04, "sine", 0.02); },
    bell: (d, f, t) => { note(d, f * 2, t, 2.8, 0.032, "sine", 0.008); note(d, f * 5.52, t, 0.9, 0.006, "sine", 0.008); },
    celesta: (d, f, t) => { note(d, f * 2, t, 1.2, 0.04, "sine", 0.004); note(d, f * 4, t, 0.5, 0.01, "sine", 0.004); },
    vibes: (d, f, t) => { note(d, f, t, 2, 0.055, "sine", 0.006); note(d, f * 3.99, t, 0.35, 0.008, "sine", 0.004); },
    harp: (d, f, t) => { note(d, f, t, 1.4, 0.07, "triangle", 0.003, 2400); note(d, f * 3, t, 0.3, 0.008, "sine", 0.002); },
    glass: (d, f, t) => { note(d, f * 2, t, 2.6, 0.026, "sine", 0.25); note(d, f * 2.006, t, 2.6, 0.022, "sine", 0.35); },
    flute: (d, f, t, sd) => { sweep(d, f * 1.97, f * 2, t, sd * 3.2, 0.045, "sine", 0.006); noise(d, t, 0.1, 0.007, f * 4, "bandpass"); },
    strings: (d, f, t, sd) => [0.996, 1.004].forEach((x) => note(d, f * x, t, sd * 5, 0.018, "sawtooth", sd * 1.5, 950)),
    whale: (d, f, t, sd) => { sweep(d, f * 0.75, f * 1.5, t, sd * 7, 0.06, "sine", 0.018); sweep(d, f * 1.5, f * 2, t + sd, sd * 5, 0.012, "triangle", 0.025); }
  };

  function drums(d, kind, k, t) {
    const kick = (v) => sweep(d, 110, 42, t, 0.2, v), hat = (v) => noise(d, t, 0.03, v, 8500), snare = (v) => noise(d, t, 0.14, v, 1900, "bandpass");
    if (kind === "soft") { if (k === 0 || k === 8) kick(0.09); if (k % 4 === 2) hat(0.006); }
    else if (kind === "lofi") { if (k === 0 || k === 7 || k === 10) kick(0.13); if (k === 4 || k === 12) snare(0.035); if (k % 2 === 0) hat(k % 4 ? 0.012 : 0.007); }
    else if (kind === "brush") { if (k === 0 || k === 8) kick(0.08); if (k === 4 || k === 12) noise(d, t, 0.2, 0.02, 3200, "bandpass"); if (k % 2) hat(0.004); }
    else if (kind === "palmas") { if (k === 4 || k === 12) noise(d, t, 0.05, 0.03, 1400, "bandpass"); if (k === 10) noise(d, t, 0.04, 0.014, 1600, "bandpass"); if (k === 0 || k === 8) kick(0.06); }
    else if (kind === "jarocho") { if (k === 0 || k === 6 || k === 12) kick(0.055); if ([2, 3, 5, 8, 9, 11, 14].includes(k)) noise(d, t, 0.035, k === 3 || k === 9 ? 0.022 : 0.011, 4200, "bandpass"); }
    else if (kind === "cumbia") { if (k % 4 === 0) noise(d, t, 0.09, 0.016, 5600, "bandpass"); if (k % 4 > 1) noise(d, t, 0.03, 0.01, 6400, "bandpass"); if (k === 0 || k === 8) kick(0.07); if (k === 4 || k === 12) sweep(d, 220, 150, t, 0.13, 0.03); if (k === 14 || k === 15) sweep(d, 130, 80, t, 0.18, 0.035); }
    else if (kind === "bomba") { if (k === 0 || k === 3 || k === 8) sweep(d, 130, 78, t, 0.24, 0.05); if (k === 6 || k === 11 || k === 14) sweep(d, 210, 150, t, 0.14, 0.022); if (k % 4 === 2) noise(d, t, 0.03, 0.009, 5200, "bandpass"); }
    else if (kind === "shaker") noise(d, t, 0.05, k % 4 === 2 ? 0.022 : 0.008, 6000);
    else if (kind === "tribal") { if (k === 0 || k === 3 || k === 8) sweep(d, 150, 90, t, 0.25, 0.1); if (k === 11 || k === 14) sweep(d, 230, 160, t, 0.15, 0.055); }
    else if (kind === "heart") { if (k === 0 || k === 8) kick(0.2); if (k === 2 || k === 10) kick(0.12); }
    else if (kind === "pulse") { if (k % 4 === 0) kick(0.09); if (k % 4 === 2) hat(0.012); }
    else if (kind === "four") { if (k % 4 === 0) kick(0.15); if (k % 4 === 2) hat(0.02); if (k === 12) snare(0.028); }
    else if (kind === "drive") { if (k === 0 || k === 6 || k === 10) kick(0.15); if (k === 4 || k === 12) snare(0.042); if (k % 2 === 0) hat(0.011); }
  }

  /* Song form, one section = 4 chords x 2 bars. 0 intro, 1 theme, 2 theme with drums, 3 bridge, 4 breathing space, 5 full. */
  const FORM = [0, 1, 2, 3, 4, 5];
  function step(n, t, sd, tens = 0) {
    if (!song) return;
    const tr = song.tr, mode = MODES[tr.mode], k = n % 16, chordNo = Math.floor(n / 16) % 4, sec = n < 384 ? FORM[Math.floor(n / 64)] : FORM[1 + Math.floor((n - 384) / 64) % 5];
    const c = tr.chords[chordNo], pitch = (deg) => tr.key + mode[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
    const tones = [c, c + 2, c + 4, c + 7];
    if (k === 0) {
      const color = tr.drums === "lofi" || tr.bpm < 70 ? [c, c + 2, c + 4, c + 6] : [c, c + 2, c + 4];
      color.forEach((deg) => { const f = mtof(pitch(deg) + 12); note(song.gain, f, t, sd * 17, 0.017, "triangle", sd * 3, 800); note(song.gain, f * 1.004, t, sd * 17, 0.009, "sine", sd * 4); });
    }
    const b = BASS[tr.bass][k];
    if (b !== "." && sec !== 0 && sec !== 4) note(song.gain, mtof(pitch(c + (b === "f" ? 4 : 0) - 7) + (b === "o" ? 12 : 0)), t, sd * 1.8, 0.085, "triangle", 0.015, 380);
    const a = ARP[tr.arp][k % 8];
    if (a !== undefined && a !== "." && sec !== 1) note(song.left, mtof(pitch(tones[+a]) + 24), t, sd * 2.2, sec === 4 ? 0.022 : 0.015, "triangle", 0.006, 2400);
    if (sec !== 0 && sec !== 4) {
      const line = sec === 3 ? (chordNo % 2 ? song.answer : song.bridge) : chordNo === 2 ? song.answer : song.melody;
      let deg = line[k];
      if (chordNo === 3 && k > 8) deg = null; // the phrase breathes
      if (chordNo === 3 && k === 8) deg = 7 + c;
      if (deg !== null) {
        const ok = k % 4 === 0 ? [c % 7, (c + 2) % 7, (c + 4) % 7] : SOFT[tr.mode];
        for (const nudge of [0, -1, 1, -2, 2]) if (ok.includes(((deg + nudge) % 7 + 7) % 7)) { deg += nudge; break; }
        const voice = sec === 3 ? tr.lead2 : tr.lead;
        VOICE[voice](song.right, mtof(pitch(deg)), t, sd);
        if (sec === 5 && k % 8 === 0) VOICE.celesta(song.left, mtof(pitch(deg + 7)), t + sd, sd);
      }
    }
    if (sec === 4 && k % 6 === 0) VOICE[tr.lead2](song.right, mtof(pitch(tones[(n / 2) % 3 | 0] + 7)), t, sd);
    if (sec === 2 || sec === 3 || sec === 5 || tens > 0.6) drums(song.gain, tr.drums, k, t);
  }

  return { load, step };
}
