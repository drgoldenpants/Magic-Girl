# The story of the one flight

From home at dawn to the great city at night, in one flight without a cut. The owner set this order with a numbered storyboard; the transitions may change the scenes, but nothing may look strange: everything must be possible in the real world, and place, weather and time of day go on steadily.

| pictures | leg | what happens | time of day |
|---|---|---|---|
| 0 | T1 | the farm: the cat jumps on, slow magical lift-off, blast in a burst of dust that turns into golden morning mist | dawn, pink and gold |
| 238 | I | along the steam train on the high bridge over the misty forest | early morning |
| 449 | L | down among the trees: the glowing forest | under the leaves, blue |
| 711 | C1 | out into the sun: flower meadow and flower valley | morning |
| 854 | K | green hills with white and yellow flowers | late morning |
| 1171 | C2 | low over the grass to the edge of the cliff | noon |
| 1289 | D | over the edge, along the cliff, through the arch, low over the bay, last cliffs, cruise liner, container ship | afternoon |
| 2032 | J | rain comes in over the sea | clouded, violet grey |
| 2145 | M | evening sea, her hand in the water, thunderstorm | last light, storm |
| 2316 | A | up through the storm clouds | dark, then light from above |
| 2433 | N | out above the clouds: a roll into the sun | sunset, gold and pink |
| 2591 | H | evening clouds | pink and violet |
| 2815 | G | steeply up: above the islands | late evening sun |
| 3123 | S | cloud towers, airliner, rocket | from gold to violet dusk |
| 3615 | E | dive to the city, street canyon, balloons, harbour, glass tower, down to the start line | night, red afterglow |
| 4587 | F1 | car race; she pulls up from the track into a thin night cloud | night |
| 4878 | E2 | high above the start straight: track, stands, city and bay fall away, fireworks, she flies towards the moon, fade | night, moon |

## The four rules above all others (owner, 24 December)

1. **One continuous flight. It must not even feel like a transition.** No fades, no dissolves that one can see, no white-out, no curtain of cloud, mist, steam, leaves, dust or rain that closes the picture to change the place. The next place is already standing there: far ahead at first, small and in haze, then nearer, then she is in it. Where two worlds are two programs, the first draws the real land of the second in the distance, or both draw the same land, the same sky and the same sun in the pictures round the change, so that the pictures before and after are the same picture. The film does not fade out at its end either.
2. **No jump of colour anywhere.** Light and colour glide with the hour of the day, never faster than one can feel. Sky, haze, sun and the green of the land are the same on both sides of every change.
3. **No other people.** The girl and her cat are the only living figures; no driver, passenger, sailor, spectator, guest or passer-by anywhere, not even small or behind glass. Animals may stay.
4. **The train scene is the yardstick of detail for every scene:** near, middle and far ground, each with things in it; nothing smooth, nothing empty, nothing painted soft where there should be a thing.

`python3 tools/yardstick.py <piece> <first picture>` measures both on a drawn piece. Limits: no colour jump over 2.0, no colour drift over 10 within a second, detail at least 8, at most .15 of the lower half empty (the train scene: 9-11 and .05). Numbers are a help, the eye decides.

## The way from place to place

The owner's rule: transitions must make sense in the real world and in physics. So:

1. It is one journey through one country. The next place is seen ahead of her, small, before she gets there; the last one stays behind or below.
2. No curtain: no wall of mist, leaves or cloud that merely covers the picture. A cloud, wood, hill or rain front may hide the change only if it is seen coming, has a size and a place, and she has a reason to fly through or over it.
3. She moves with weight: speed, turn and climb change gently, she banks into the turn; the eye follows behind her and never jumps.
4. Sun, wind, height, weather and time of day go on; they never go back.

| from - to | what one sees |
|---|---|
| farm - train | the dust of the blast clears behind her; she flies on low over road, grass and crops; ahead a railway line crosses her way; the train comes in from afar on the right; she turns with it and lines up beside it; the line runs on into the wooded mountains and over the high viaduct |
| train - forest | she tips over the side of the bridge, past the steel towers, down the wooded slope; tree tops come nearer, a gap in the wood with a stream, in below the crowns; it gets dark because the crowns close above her |
| forest - meadow | daylight between the last trunks, the meadow is seen outside, small and bright; past the last trunks and bushes into the open |
| meadow - hills | over the brow of the slope, the wide hills open behind it |
| hills - cliff meadow | over the last hilltop; the sea already lies as a blue line on the horizon |
| cliff meadow - coast | over the edge |
| coast - rain | a rain front stands over the sea behind the ships; low over the water into it |
| rain - evening sea | the rain thins out, a line of gold light on the horizon grows |
| evening sea - clouds | a thundercloud towers ahead; steeply up into it, dark, a soft flash; lighter from above, out on top |
| above the clouds (A - N - H - G - S) | one sea of clouds, one evening. The change is hidden by a cloud tower she curves round or a crest she skims over, never by white-out; horizon and sun stay in view |
| clouds - city | dusk; the deck gets thin, the light of a great city glows through from below; down through a gap, the city lies under her |
| city - race | the track is part of the city and is seen from above long before; down onto the start line |
| race - ending | she pulls up from the finish until only night sky, stars and fireworks are in view, then levels out: the track, the city and the bay lie below |

Not in this story: the fields after the blast, the first bay (world B) as a world of its own.

How it is built: `src/62_journey.js` holds the order (`STORY`) and the stretches (`STRETCH`: a world may come more than once); `src/61_links.js` the links of the first story, `src/61a_standin.js` stand-ins, and every finished new link has a file of its own, `src/61b_<from>_<to>.js`, that sets `LINKDEF['<from>><to>']`.
