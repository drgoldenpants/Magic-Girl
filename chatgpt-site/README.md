# Magic Delivery

The Site hosts the live WebGL player from [Magic Girl](https://github.com/drgoldenpants/Magic-Girl/tree/e53c7b24c214bf002fbc4e2be8bdca771a75bdb4) on the `ghibli-style` branch. The continuous cut is 5,562 pictures at 30 frames per second, with 12 chapters. All assets are local to the Site.

The player and drawing data in `dist/` come from the project's `tools/build_web.mjs` and use the full-flight timeline. The sound is the project's stereo effects mix generated with `tools/sound/mix.py - effects.wav`, encoded at 44.1 kHz. No backing song or previous film render is included.

Serve `dist/` from a static web server. A browser with WebGL 2 and floating-point render targets is required for live drawing.

The player fills the viewport. It draws the opening on a loop and lights up the girl's silhouette on hover. A click or tap starts the flight and requests browser fullscreen. Click again to pause. Space, K and Enter toggle playback. Use F for fullscreen, M for mute and the arrow keys to seek. Hold Shift while seeking to move by chapter.

The browser uses the WebGL renderer in scene.js. The worker prepares the next world ahead of the current one where supported. The interactive build uses sampled coast paths, less expensive secondary cloth motion, cached scenery, and simplified distant lighting. The sound clock determines which animation frame to draw on slower hardware. The small indicator at the top right reflects the most recent drawing buffer height. Green means 1440p, blue 1080p, amber 720p, orange 540p and red 360p. Pulsing white means the graphics are loading.
