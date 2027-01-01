# Tools for the turned view

They need Node, Playwright, Chrome and ffmpeg. Copy the folder beside the checkout (`work/runner` in the workspace) or adjust the paths.

- `probe18.mjs`: where she is in every picture (`probes.json`).
- `wood18.mjs`, `town19.mjs`: how far the way from her to the lens is free, for every direction. The wood and the flower hill may lift the lens; beside the bridge, the cliffs and the houses it only comes nearer.
- `slope.js`: how high the lens has to be over the flower hill, from the shape of the ground itself. The result is merged into the measurement of 1424–1680.
- `table18.mjs <scene.js> <folder> <orbit.js>`: writes `dist/orbit.js` from these. Run it again after a change of `pausedView`, `orbitLean`, `ORBITSWELL` or of a scene's ground.
- `programs18.mjs`: writes `dist/programs.js`. Run it after every change of a shader text.
- `look.mjs <dist> <out> <pictures> [8 | yaws | demo | film] [pitch]`: contact sheets of any pictures from any side.
- `demo18-run.mjs`: draws the tech demo (14 turns round her in 5562 pictures) as video pieces.
- `jumps18.py`: pictures of a video that differ from the one before by more than usual. `same18.py`: compares two folders of stills.
- `edge18.mjs <dist> [reduced]`: thirteen awkward cases of turning, letting go and pausing. `swing18.mjs`: speed while turning.
