# Magic Girl

A 91-second film of a girl with a red bow on a broom, drawn completely by code. It rebuilds the shots of two short video clips: a flight above the clouds, over an ocean and a flower meadow, down a cliff, past a race car at night, through a storm, past a steam train, over the sea at dusk, across green hills and through a glowing forest.

## Three versions

The long flight (3:05) exists in three looks. Story, camera and sound are shared; each look has a branch of its own, and `index.html` there is that version as one page.

| Version | Branch | What it is |
| --- | --- | --- |
| 3D | [`3d`](https://github.com/drgoldenpants/Magic-Girl/tree/3d) | The film in 3D light. `main` holds the same. |
| Painted 1 | [`painted-1`](https://github.com/drgoldenpants/Magic-Girl/tree/painted-1) | The first painted look: clear drawn shapes and lines. Finished, kept as it is. |
| Painted 2 | [`painted-2`](https://github.com/drgoldenpants/Magic-Girl/tree/painted-2) | The soft, hand-painted look. In work. |

- `index.html` is the whole film as one page. It needs a browser with WebGL2 and nothing else: no server, no downloads, no libraries.
- `node tools/build_web.mjs <folder>` makes the same live player as a small web site: a short page, the code and the baked assets in ten files that load side by side. `tools/web_programs.cjs` lists the shader programs it prepares ahead. Phones do not have the memory for the live film, so there the page plays `film.mp4` with `poster.jpg` as its title picture; both lie in the folder beside `index.html`, and `#video` or `#live` at the end of the address chooses by hand.
- `node tools/build_share.mjs <folder> <sound.mp3>` makes a page to share: a computer draws the flight live with that sound, a phone or tablet plays it as a video (`#live` and `#video` choose by hand). The video pieces and the picture for the start lie in the folder and are not in this repository; the sound is the output of `tools/sound/with_song.py` as an MP3. While the live film runs, small text at the top right tells how busy the graphics card is with it and how many pictures a second it draws.
- The same code draws the film files (MP4) picture by picture at higher quality than a browser can manage live.

## What is code and what is not

Every picture is computed: geometry, clouds, water, plants, light, cloth and hair. No frame, texture or cut-out from the clips or from reference pictures is stored in this folder.

The clips were used for measuring only. These things were read off them: camera paths, the poses of the rider, outlines of coasts, clouds and rocks, colours of light, coarse maps of where grass, pale rock, steam and mist lie, the large cloud masses of the dusk sky (as ellipses), a rough 3D map of where wood and leaves fill the forest (cells of 34 cm), a coarse brightness map of the two storm cloud layers (one value per cell, 52 to 72 cells across) with a table of sky colours by direction, and the timing of the cuts. They are stored as numbers (`src/1*_*.js`, `tools/landmarks/`, `tools/rider/landmarks/`). The face, hair, bow, dress and shoes follow the proportions of two reference pictures of a figurine.

It is a very close rebuild, not a pixel-identical copy. Differences on purpose:

- Camera and rider fly more evenly, and passing clouds and scenery keep one speed, so some of them pass at another moment than in the clips.
- The caption that lies over the clips is left out.
- She wears a longer dress that stays down in the wind, as on the figurine.
- The race car has invented lettering and emblems.

## How a picture is made

1. The scene is drawn with its depth and its movement (`src/3*.js`).
2. Movement becomes motion blur, as in a camera.
3. The rider is drawn on top, with single straws and single hairs (`src/26*.js`, `src/27_rider.js`).
4. Glow, colour, lens errors and grain follow (`src/40_post.js`).

Clouds, rocks, trees and distant landscapes were computed beforehand by the scripts in `tools/` and lie in `assets/`.

In the one flight the clouds of the daytime are not painted: `src/29_live_sky.js` lets one field of cumulus grow, drift and dissolve over farm, train, meadows, cliff and sea, and gives the land its cloud shadows (`lvSun`) and the water its mirrored sky (`lvMirror`). The head of the file explains how.

The land, rocks, trees, race track, train and cloud layers of a shot have one fixed place and size. Only the camera, the rider, water, wind and weather move. The camera paths and her course in the picture were read off the clips and then smoothed (`src/11_calm.js`, `src/25_rider_pose.js`), because the measured ones tremble. The hills are one single height map (`tools/still_hills.py`).

The dress, the hair and the bow move by simulation. A cloth solver (`tools/rider/garment.c`, `tools/rider/hairsim.mjs`) computed them for every shot with the wind of that shot. The page plays a compact copy of the result; the film files use the full one.

## Build the page

    node tools/build.mjs

This joins `src/*.js` and `assets/` into `index.html`.

## Draw the film

    node tools/render_film.mjs --dir <work folder> --audio <film.wav> --master <large file.mp4> --mp4 <normal file.mp4> --limit 95

This needs Node, Playwright with Chromium, and ffmpeg. It can be stopped and started again; finished pictures are kept. The comment at the top of the script lists all options (size, smoothing, single shots).

To share the work between several machines, let each draw some shots and join the pieces at the end:

    node tools/render_part.mjs <work folder> D:409-600 D:600-784
    tools/join_parts.sh <folder with all pieces> <film.wav> <film.mp4>

The film has 2767 pictures. The shots: A 0-102, B 102-208, C 208-409, D 409-784, F 784-1079, G 1079-1371, H 1371-1579, I 1579-1778, J 1778-1884, K 1884-2192, L 2192-2442, M 2442-2598, N 2598-2767.

The finished film has 1920x1080 pictures, 30 a second, and lasts 92 seconds. The film files are too large for this folder.

There is also a version of the same film with the shots of one place joined into one: 1 minute 47 seconds, order clouds, coast, meadows, race, train, forest, evening sea. The pictures between the shots are drawn like all others (`src/62d_joined.js`, letter Q for `tools/render_part.mjs`); `tools/join_first.sh` puts everything together.

The first film can also begin with the take-off: she starts from the lane, pulls up over the train into a white cloud and comes out above the evening clouds of the first shot.

    node tools/render_part.mjs <work folder> Y:0-514
    python3 tools/pre_song.py <film.wav> <sound.wav>
    tools/pre_join.sh <work folder>/frames <first film.mp4> <sound.wav> <film.mp4>

One picture:

    node tools/shoot.cjs <folder> 1086 --w 1920 --film

Pictures are counted as in the clips: 0 to 1370 are the first clip, 2000 to 3372 the second.

## The continuous flight

There is a second film: one flight without a cut, 5562 pictures, 3 minutes 5.4 seconds, nearly always seen from behind her. She hovers over a farm lane, the black cat gallops up and leaps on to the bristles; rings of wind run out through the grass, her hair floats up, she rises slowly, and then she shoots off low over the ground and leaves a wall of dust behind. A steam train comes in from the side at a crossing; she lines up with it and flies along its roofs over a viaduct. She flies low over a mountain forest, dips in between the trunks and through a glowing blue wood. She races out over green pasture; single daisies grow to drifts and to one great bed of cosmos that leads up to the rim of a cliff: she drops over it, flies along the face, past a waterfall and out to sea, past a white cruise liner, a container ship and a tanker. A thunderstorm stands on the horizon, grows and closes over her, with rain, lightning and great waves. On the way she shoots through the hollow of a great breaker (its shape is computed: `tools/breaker.py`, `src/68gb_barrel.js`). She climbs straight up through the one cloud into clear sky, shoots along between towers of cloud; a great airliner breaks out of the side of the long bank of cloud beside her, she flies over its wing and along its windows until it opens up, leans into its turn and goes away into the evening, its wake throws her about, and it grows dark. Through a hole in the clouds she dives into a harbour city at night, round its towers, through its streets, and down to the track in the middle of a race. She pulls up over the bay into the fireworks and draws their sparks into a singularity that swallows her. A second one opens over the farm; she comes out of it, takes shape again, lands in a great ring of dust, gets off with the cat and waves goodbye.

On the way she and the cat touch things: her hand cuts a cloud, brushes through flowers and draws a line of foam on the sea, the cat swats at a firefly, lantern flowers light up when she taps one, and a dolphin comes up under her hand.

The city is invented and drawn by code like everything else: `src/39_city.js` holds its ground plan, its light and the flight, `src/39a_*.js` to `src/39e_*.js` hold the harbour and the mountains, the streets, the houses, the start of the race and the life in it. `tools/CITY.md` is its plan.

The take-off is in `src/38d_takeoff.js` (her way, ground, trees, sky), `src/38f_farm.js` (cottage, fences, village), `src/38e_dust.js` (dust), `src/42c_takeoff_light.js` (light and floating seeds), `src/27d_takeoff_act.js` (how she moves) and `src/27e_takeoff_cat.js` (the cat). The coast is in `src/11b_coast_path.js` (her way), `src/34d_coast.js` (its shape), `src/34e_coast_look.js` (rock, arch, waterfall), `src/34f_birds.js` and `src/37_ships.js`; the world above the clouds in `src/38_above.js` and the airliner in `src/38b_a_plane_body.js` (its shape and skin), `src/38b_plane.js` (trails, vapour, lamps) and `src/68lb_plane_way.js` (its way, her way beside it, the cloud that pours off it, its wake). There she flies about three times as fast as in the short film (pictures 3215 to 4240): `src/38r_high_speed.js` has the way with its own clock, the clouds along it and the wisps she tears through, `src/68r_high_wind.js` what the speed does to her and to the air round her. `HSHORT` in the first of them shows this stretch in 290 pictures less: what happens goes by a clock of its own that runs faster between the moments, her way does not.

The flower bed between wood and cliff is in `src/33a_flower_bed.js` (what blooms where), `src/33i_blossoms.js` (the open blossoms close to her) and `src/33h_petals.js` (petals in her wake, butterflies); `src/33g_short_hills.js` and `src/62f_hills_skip.js` leave out 290 pictures of the way over the green hills. `src/69c_short_coast.js` does the same with 89 pictures of the low way along the cliffs: she comes out of the drop with the liner already ahead; `src/34m_reach.js` draws the way along the wall until she reaches it, where the coast she comes from and the one she comes to lie side by side. `src/39dz_short_city.js` leaves out 280 pictures of the city in three places (the slow street before the balloons, the roofs, the harbour behind the gull): it keeps one row of pictures without gaps in which everything runs, and `src/39i_short_way.js` lays the way of the eye in that row.

At the edge of the cliff she slows down, sits up and looks down before she lets go. `src/11_dive_path.js` holds this (`DIVE_V` her speed, `DIVEACT` her place before the camera, `DIVETIP` the slow tilt of the broom and the round arc over the edge), `src/69o_dive_ready.js` how she sits up and lies down, `src/27_rider_dive.js` the still pose of the fall (`DIVELOCK`). Above the clouds the airliner falls back, rises and slides over her head: `src/68lb_plane_way.js`. The page with `?oldway` shows both places as they were.

The slalom low over the water towards the liner (left, right, left; pictures 1937 to 2206 of the film) is in `src/69e_slalom.js`: her lean, her swing across the picture, the calmer eye, the side the spray goes to, and how cat, hair, bow and hem answer.
The way down from the evening clouds to the city (pictures 3405 to 3469 of the film) is in `src/63f_cloud_down.js`: one body of cloud that stands still over the town, billows beside her way, rose light from above, the glow of the town from below, and veils instead of a hole where it opens. `CDOWN.off=1` gives the old way.

Her hair and her bow swing in the wind of her way: `src/69r_hair_wind.js` keeps seven sprung weights round her head for the whole film (`HAIRWIND.on=false` gives the calm hair). `src/69s_race_dress.js` makes the cloth behind her flutter faster over the race track. `src/69t_lens_drops.js` wets the storm (pictures 2334 to 2622): drops burst on the lens, draw together, show the picture upside down and are blown outwards, and her dress, bag and hair turn dark and drip; when she climbs, glass and cloth dry within a second and a half; `LENSDROPS.on=false` leaves all of it out.

The end (pictures 5352 to 5561 of the film) is in `src/69k_end_letters.js`: the world sinks into black, only the cat stays lit, and it writes the title by jumping from letter to letter. `ENDLET.T` holds the pictures of the landings (`tools/sound/part_end.py` rings to them), `ENDLET.LETS` the letters, drawn as strokes.

`src/62_journey.js` puts the worlds in a row, `src/63_*.js` to `src/68_*.js` draw what she flies through in between. `tools/JOURNEY.md` explains how such a passage is built. `src/69_tempo.js` says how fast it all runs: `own:1` is the flight at its own length (picture 5401 to 5700 of the film are the long race, `filmOrder()` in `src/62_journey.js`), `own:0` a short film that flies the same way in 2700 pictures, 1 minute 30 seconds.

    node tools/render_part.mjs <work folder> V:0-5562
    tools/join_parts.sh <folder with all pieces> <film.wav> <film.mp4> 5562

The sound: `tools/song.py <song> --plan flight --dry --wav song.wav` shortens the full song to one verse and one last chorus, with three joins on the beat, at its original speed; `tools/sound/mix.py song.wav film.wav` puts the sound effects under it, which are computed as well (`tools/sound/part_*.py`), and lets them go on alone after the last chord. The full song is not in this folder. The backing track is "Follow Me (Drier Bridge)", `music/Follow-Me-Drier-Bridge.mp3`, by the owner of this film. `tools/sound/with_song.py music/Follow-Me-Drier-Bridge.mp3 <film or sounds> <out.wav>` lays it under the finished film as its backing track: the song plays whole, and it steps back a little wherever a sound matters (`KEYS`: blast, whistle, thunder, wave, airliner, race, black hole, title).

## Check the film

    node tools/test_player.cjs
    node tools/test_resize.cjs
    python3 tools/check_jumps.py <folder with pictures> <clip 1> <clip 2>
    python3 tools/compare_strip.py <sheet.png> <folder with pictures> <clip 1> <clip 2> 1680 6 16 4

The first two test the page: the player, and changing the picture size while the film runs. `check_jumps.py` lists places where the film changes more suddenly than the clip. `compare_strip.py` puts the clip and the film above each other on one sheet. The clips are not in this folder.

## Rebuild the rider and the cloth

`tools/rider/build_dress.sh` lists all steps from the cut of the dress to the packed simulation. It needs Python with Blender (`bpy`), numpy, scipy and OpenCV. The other `tools/bake_*.py` scripts say in their first lines what they produce.
