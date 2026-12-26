# The continuous flight: how a link is built

The film is one flight without a cut. `drawJourney(n)` (`src/62_journey.js`) draws picture `n`. Between two worlds she flies through a **link**: something that fills the whole picture for a moment. The world is changed while it is hidden. The girl never stops and is never hidden.

A link is an object in `VEILS`, one file each, and one or more lines in `LINKS`:

    VEILS.name = {
      draw(x, L, J)   // behind the girl:  {tex, van:[u,v], rad, n}, a list of them, or null
      front(x, L, J)  // before the girl:  the same, optional
      haze(x, L, J)   // mist between camera and girl: [share, [r,g,b]] or null, optional
      tint(x, L, J)   // light on the girl, multiplies her layer: [r,g,b], optional
    }

- `x`: pictures from the change (negative: still in the old world). 30 pictures a second. `L`: the line in `LINKS`. `J.side`: 'A' old world, 'B' new world.
- `tex`: RGBA16F texture, premultiplied, **colours as they are seen in the finished picture** (0..1, sRGB), alpha = cover. The half picture size is enough for soft things, full size for hard edges. The core translates the colours into the light of each scene, so both sides of the change look the same.
- `van`: point of the picture the flight goes to (u, v from below), `rad`: length of the smear outwards from it as a share of the distance (motion blur; .05 to .15).
- The link must be **fully opaque for |x| <= hold/2**: both worlds stand still then. Everything it shows has to be a pure function of `x` (no state from picture to picture, no `Math.random`).
- It is drawn on both sides from the same numbers, never use `J.side` for the look of it.
- `camA`, `camB` in the line: extra turn of the scene's camera [pitch, yaw, roll] in degrees as a function of `x`; must be [0,0,0] at the far end. `van` in the line: before and after.
- `inn`, `out`: how long before and after it is seen, `hold`, `pose`: how long she glides from the old pose to the new one.

## It has to be possible

Whatever she flies through is a thing in the world, not an effect in the picture:

- **It stands still.** The camera of a scene turns, rolls and moves; the thing is seen by exactly that camera. `journeyFlight(leg)` has it for every picture of the leg `i = n - a`: `w[i]` (camera, 4x4, place and turn in the units of that scene, with the turns of the links), `v[i]` (way of one picture), `F1`, `F`. `journeyView(j, x)` gives the same against the moment of the change, which is what the clouds use. No distance of its own, no easing, no fixed place in the picture.
- **It is there all the time.** `inn: 999` means: from the first picture of that world. Far away it is small and hazy, and what stands nearer hides it (`POST.env.tex[1].z` is the distance of the drawn scene, 0 or more than 3500: sky). Nothing fades in, grows, opens or changes its shape or its light while she comes nearer. The link before it is drawn over it.
- **Her way is one way.** `camA`/`camB` turn the camera and her way with it: looking up she climbs, and the ground falls back. `gas(x)` (before the change) and `gasB(x)` (after it) are her speed as a multiple of the speed of the scene.
- Uprights are upright, water is level and at the height of the scene's water, light comes from the sun of that scene.

- She has one body. Around the change she is drawn in both worlds in the same place and pose, through one lens that glides from the one scene's to the other's, and her hair and dress flutter on (`clothAt`), although both worlds stand still.
- Mist takes the world away by distance: what is far goes first, what is near last, and it comes back the other way round. Inside a cloud something must pass all the time (`wisp`), or she seems to hang still. An opening once seen only grows.
- Lightning is a stroke and one or two return strokes in the same channel, seven pictures or so, and it lights the cloud around it.
- She leans into a turn (`camA` with a roll).
- `JX` is set while the journey is drawn: changes inside a scene that are meant for it alone ask for it, the normal film stays as it is.

Two notes on the core: what `draw` returns is laid over the finished picture (like paint, `c*(1-a)+v`), so thin layers keep their colour before dark things. An entry `{pass:(cur,nxt)=>{…}}` instead of `{tex:…}` is a pass of its own on the drawn world: `cur.tex[0]` is the scene (its light, not the finished picture), `nxt` is bound to be drawn on.

Look at it: `node tools/build.mjs && node tools/journey_pics.cjs out.jpg 480 4 L3:-40 L3:-20 L3:0 L3:20`

To try things out without loading anew each time: `node tools/look/serve.cjs <page.html> 1280 720 8801` in the background, then send it scripts with `curl` (the head of the file says how). The daytime sky (`src/29_live_sky.js`) can be drawn alone there in seconds, with the eye held still while the clouds go on.
