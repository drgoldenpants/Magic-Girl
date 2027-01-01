# Speed of the live film

The goal: the film plays smoothly (30 pictures a second) on an ordinary computer, and looks exactly as it does now.

`next/` is the faster version in work. Files it does not have (assets, `worker.js`, `controls.js` ...) come from `../../dist`. When it is good, its files go into `chatgpt-site/dist`, then `node chatgpt-site/check.mjs`. The files of `next/` are in `dist` now (31 December 2026), ready to be published.

What it has more than `dist`: her dress and the cat are worked out ahead of time on other cores (`poses.js`, helpers in `flight.js`), the shaders are prepared side by side (`programs.js`), pictures are drawn some way ahead, the size follows the speed, and the idle scene moves in the wind.

## Tests

They need Node and Chrome and open their own window. Keep it in front, plug the computer in and close other heavy programs. Results go to `results/` (not in Git).

```
node chatgpt-site/tools/speed/test.mjs film next                 the whole film once, about 4 minutes
node chatgpt-site/tools/speed/test.mjs ab dist next 240,3735     two versions in turns: time, and whether they look the same
node chatgpt-site/tools/speed/test.mjs parts next 3735,4960      what in the picture takes the card's time
```

For a try-out copy a changed file into a new folder next to `next/` with all files of `next/`, and compare with `ab next <folder>`. `--pictures` keeps the pictures, `--url` only prints the address.

Compare versions only within one run (`ab`). The same version differed by a factor of two to four between runs on the same Mac.

## What was done on a real graphics card

Measured on an Apple silicon Mac with 10 cores, old and new in one run, pictures of 960 x 540, ms for one picture: 3620 299 to 68, 3735 440 to 74, 3945 423 to 117, 4960 347 to 80. In the film test the version before showed 2,418 of the 5,562 pictures, this one 4,169 to 4,863.

- City: the houses near by are drawn into the depth first (`chouz`), and their long shader `chou1` is cut into eight short ones, one for each group of materials. Asking the card for `SAMPLES` stopped the program in every picture; the answer is remembered now.
- Farm: what stands still is built once and kept (`still` in `FARM`). With the wind from before the click the whole yard was built twice for every picture.
- Helpers get eight pictures in a row, two at a time, and let go what the film has overtaken. Dealt out one by one, every dress was made twice.
- The last part is prepared before the city or after it, not in it. Every change of the picture size is a trial and is taken back if it does not help.
- `programs.mjs` writes `programs.js` anew. Run it after every change of the shaders or of `plans` in `flight.js`; it names the pictures that are missing there.

Still there: single stops of up to a second and a half where the next part is not ready in time, and 15 to 23 pictures a second in the harbor and the city. Next would be to build the city quicker (14 s alone, three times that beside the film).

## Where it was slow before that

Measured on an Apple silicon Mac with 10 cores, pictures of 960 x 540. A picture may take 33 ms.

| Pictures | Time in the film | What is seen | ms for one picture | of it the program |
|---|---|---|---|---|
| 3620 | 2:01 | harbor | 290 | 32 |
| 3735 | 2:05 | harbor | 412 | 30 |
| 3945 | 2:12 | street between the towers | 305 | 55 |
| 4960 | 2:45 | leaving the city | 315 | 44 |
| 5116 | 2:51 | flight home | 73 | 21 |
| 240 | 0:08 | farm | 55 | 40 |

Shown of 30 pictures a second in the film test: harbor (from 1:56) 62 %, city (2:06 to 2:17) 32 %, 2:44 to 2:46 25 %, night race 85 % and from 2:30 56 %, fireworks 76 %, flight home and end 71 to 76 %, farm 83 %. The scenes between farm and harbor are 94 % or better.

What is known:

- In the city the time is in the graphics card, not in the program.
- It goes away when the plain meshes (`drawElements`) are left out, at 3620, 3735 and 3945. Leaving out the instanced ones changes little there. At 4960 it is the other way round: the instanced ones cost it.
- A quarter of the size of the picture halves the time, so corners and filling both count.
- A city picture sends 18 to 25 million triangles, for half a million pixels. Most: harbor pieces `charb1` 6 to 8 million, house walls `liveWall` 1 to 2.3 million in 130 to 200 draws, plants on the houses `chouv` 0.5 to 1.3 million, ground `cgnd1` 0.7 million, drawn a second time for the mirror. At 3945 the city is drawn once more for the glass wall (`reflect`), and the shadows of the girl (`rdep`, 512 draws) come to 2 million.
- Nearly all shaders of the city contain `discard`, and one of the house shaders (`chou1`) is 84,000 characters long. Cards that sort out hidden surfaces by themselves cannot do that for shaders with `discard`. This is a guess, not measured.

What was tried and did not help on the Mac:

- Small lists of numbers sent into fresh memory (`STREAM` in `next/scene.js`): no clear gain.
- Values of a triangle taken from its first corner (`WEBGL_provoking_vertex`): no difference. It is still in, and may go.
- Leaving out the small uploads, the calculation passes on the card, or the blits: no difference.

What to try next, after `parts` has shown which things really cost it:

1. Do not send what is not seen: houses behind other houses, pieces smaller than a pixel, the far side.
2. Simpler shapes for what is far away, changing where it cannot be noticed.
3. Fill the depth first with a short shader, then the colors only where they are seen.
4. Draw mirror and glass wall with fewer things.
5. Then the program itself in the farm (`CROSS.draw`, `LINING.lay`).

## What must stay

- The look. Compare with `ab --pictures`: a few scattered pixels apart are normal (up to about 0.05 % over 8, mean up to 0.02). Anything that forms a shape in the `apart` picture is a change and has to be invisible, also in motion.
- One continuous shot. Nothing appears, disappears, jumps, blinks or jitters. Moving smoothly matters more than anything.
- The girl as she is. The idle scene as a seamless loop with wind, floating broom, turning mill, moving washing and clouds, and the click going on from it without a jump.
- The large picture sizes on strong computers.

If `scene.js` moves her, the camera, the broom or the cat at the end, the written-down poses (`poses-data.js`) no longer fit. Nothing breaks, the renderer then works them out itself, but slower. `programs.js` holds the shader texts for a quick start; changed shaders are made when needed. Both are renewed at the end.

`src/` at the top of the repository is the source of the film itself. `dist/scene.js` and `next/scene.js` are versions of it for the player. A change to the drawing that also changes the film belongs in all of them.
