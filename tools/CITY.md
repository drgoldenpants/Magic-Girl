# The city by the sea (scene E)

A world of the continuous flight only, between the clouds and the night race: pictures 3840 to 4799 of `src/39_city.js` (32 seconds). Blue hour: the last light lies behind the mountains in the west, the sea in the east is dark blue, thousands of windows are lit. A rich, steep, modern harbour city on the Mediterranean, everything in it invented: no real names, brands, flags of teams or copies of single real buildings.

## The flight

| picture | what happens |
|---|---|
| 3840-3940 | out of the underside of the clouds, 520 m up, in one right turn that fades out: the whole city below, harbour, rock and open sea ahead; she dives (the way: `39i_city_way.js`, not `CITY.path`) |
| 3940-3975 | through the gate of the two highest towers, straight towards the lit street |
| 3975-4080 | over the last roofs down into the street, slower and slower (2 to 0.35 m a picture), and level |
| 4080-4200 | **calm glide** through the street canyon at 8 m/s, 17 m above the pavement, on x=60: balconies, people, lit rooms, plants, strings of lights; here she and the cat touch things |
| 4200-4250 | steep up over the roofs |
| 4250-4345 | **the great view**: the street runs down to the harbour full of yachts, left the city climbs the hills like an amphitheatre with towers up to 170 m, mountains and the last light behind it, right the rock with palace and old town, lighthouse, open sea |
| 4345-4480 | low over the harbour, between the masts, reflections in the water; the view turns evenly (about half a degree a picture) from the way north to the houses in the north-west, a little ahead of her way; she is seen from behind all the time, closer from 4392 to 4446 (`ORB` in `39e_city_life.js`) |
| 4480-4580 | over the quay and the boulevard up to the houses |
| 4582-4655 | along the long glass wall (`mark:'glass'`, its front lies at x=-109, z 190..126, y 82) at 27 m/s: her mirror image in the glass, her hand on it |
| 4505-4811 | one curve (`CWAY.GL` in `39i_city_way.js`, laid down is HER way, the eye keeps to her): slanting to the glass wall, half a metre beside it (4595-4645, her hand on the pane from 4602 on), then a wide bow down along the straight. The race is running all the time (`39j_race_run.js`): twenty cars, no start; she comes from 70 m behind them and above, takes their speed and glides between them into the race scene |
| link `smoke` | tyre smoke in the floodlight; behind it the night race (scene F) goes on along the same straight |

`CITY.cam(f)` is the camera: ask it for the place of the eye. `39i_city_way.js` gives its pace and view for 3840-4075, 4275-4597 and 4655-4811. `CITY.at(f)` is its place only from 4075 to 4275 and from 4597 to 4655; between 4275 and 4811 it runs through the same places at another pace; before 4075 it is the old way, which only the plan of the houses still uses (it must not change, else all towers change). The world stands still; whatever moves (cars, yachts rocking, people, flags) is a pure function of the picture number.

From the gull to behind the glass tower (row of `39dz_short_city.js` 4430 to 4700, film pictures 3785 to 4056) none of this counts any more: `GLIDE` in `39is_calm_glide.js` lays down her way, the view, her size and place in the picture and the lean of her body as thirteen smooth curves; its first and last pictures join the old way exactly. Change her movement there by its keys, and look at the numbers afterwards: her size must not change by more than 1.5 % from one picture to the next. While she flies along the tower its wall is `paneWall` (`39c_city_houses.js`): frames, floors and lit offices, over them the city as a faint reflection, and she herself only as a quarter of an image (`MIRROR` in `39e_city_life.js`).

## The map

Metres, y up, sea level 0, x east, z south, so she flies towards -z. The start straight is the axis x=0 from z=420 to z=-1160. Harbour basin x 45..430, z 250..690, open to the east. Flat land along the sea lies 3.2 m high.

- `CITY.e(x,z)`: distance from the flat land, positive uphill. The streets follow its lines: `CITY.EK` (values of e), `CITY.EW` (half widths). In shaders the same value comes from the map.
- `CITY.d(x,z)`: distance from the sea, positive on land. `CITY.H(x,z)`: height of the ground. `CITY.rock(x,z)`: negative on the rock with the palace.
- `CITY.plan()`: `roads` [{p:[{x,z,y,s,tx,tz}], w (half width), kind: boulevard, street, up, canyon, straight, quay, len}], `lots` [{x,z,y (foot), w (along the street), d, h (from the foot), rot, type, seed 0..1, near (metres to the flight), up (how much the ground rises under it), row, mark}], `free(x,z,w,d,cos,sin)`: is a place still empty. Types: 0 classic house, 1 apartments with balconies, 2 residential tower, 3 glass tower, 4 villa, 5 hotel.
- Local axes of a lot: `rot` turns about y; +z is the front with the door towards its street.

## A part

    CITY.part.name = { init(CITY){…}, draw(X){…}, glow(X){…} }   // glow: lamps, halos, smoke, blended over everything solid

`X`: `f` picture, `t` seconds, `cam`, `pcam` (a moment earlier, for the motion blur), `u` uniforms for every program, `vis(centre, radius)`, `pass`: `main`, `mirror` (the image in the water, drawn from below at half size: `uClip` cuts what lies under water; leave out small things) or `pano` (a panorama for other scenes), `ref`: the mirror image.

Shaders start with `CITYVS` and `CITYFS`: write light into `o` and `velo(vA,vB)` into `vel` (vA, vB: the point through `uVP` and `uPVP`; what moves by itself needs its earlier place for vB). `cmap(xz)`: height, e, distance from the sea, glow of the streets. `csky(d)`: sky, `clight(n, glow, height above ground)`: light on a surface, `cair(c, p)`: air between, always last. `D(r,g,b)`: a colour of the finished picture as light. The target has four samples a pixel; what is smaller than a pixel must fade to its mean (use `fwidth`), nothing may flicker or crawl.

Order: sky, ground, houses, street, grid, sea, life. Files: `39a_city_sea.js` (sky, ground, sea: harbour, yachts, quays, breakwaters, rock, mountains), `39b_city_street.js`, `39c_city_houses.js`, `39d_city_grid.js`, `39e_city_life.js`; the smoke `68_veil_smoke.js`.

Look at it: `node tools/build.mjs /tmp/x.html && node tools/city_pics.cjs /tmp/x.html /tmp/x.jpg 640 3 4060 4140 4255 top:-150,300,3000,1900`

Time for one picture at 1920x1080 with four samples: all parts together at most about 10 seconds on four cores.

## Her, the cat and the life in the air (`39e_city_life.js`)

`CITY.rider.mat(f)`: her place in the world (keys before the camera, `KEYS`; along the glass never nearer than 0.47 m). `CITY.view(f)`: `CITY.cam` with small turns round her (`ORB`, 4350-4690); this is the camera of the scene and of the journey. `CITY.rider.light(f)`: her light along the way.

| picture | moment |
|---|---|
| 4066-4160 | a family on a balcony of the curved house (z 973-977) waves; she waves back with the left hand 4086-4115 |
| 4048-4194 | a bunch of balloons drifts up the street; she takes the strings at 4152, lets go at 4194 |
| 4350-4470 | a gull comes alongside; the cat swats at it at 4424, it tips away |
| 4597-4643 | finger tips on the glass wall, her mirror image (`MIRROR`) meets them |
| 4696-4772 | the cat ducks in the dive |

Over the bay (`39f_city_fire.js`): fireworks from two barges, bursts at 4244-4341 (the great view) and 4572-4777 (glass wall and dive); every star is a ribbon along its own way, the sea shows them through its mirror image.

In the air: gulls in circles over the harbour, a helicopter (4200-4520), balloons with a burner far off (4200-4560), two flying cameras over the grid (from 4640), confetti in the air over the straight. If the way in `CITY.path` changes between 4080 and 4200 or 4580 and 4660, these moments have to be looked at again. The west front of the lot `glass` must stay plain glass at heights 76 to 90.
