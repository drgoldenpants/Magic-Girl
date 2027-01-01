# Magic Delivery on ChatGPT Sites

Update the existing public Site at https://magic-delivery.drgoldenpants.chatgpt.site/ using the Sites skill. The project ID is `appgprj_6b348f1f4c00819182d98ad7f8a74067`. The static root is `dist/`. Keep the existing URL and audience unless the owner requests a change.

## Two branches, two sites

- GitHub `main` is the official site, file for file. GitHub `devel` is the next version. There are no other branches.
- Build and test on `devel`. Publish `devel` only to the devel site, `main` only to the official one. Publishing the official site needs the owner's yes.
- `sites.json` lists both sites. `node package.mjs official <new folder>` (only on `main`) and `node package.mjs devel <new folder>` write the files for each: the devel package has its own title, its own or no project ID, and sends no speed reports. Never put the official project ID into a devel package.
- First devel publish: create a new Site, private to the owner, from a devel package. Then put its project ID and address into `sites.json` on `devel` and commit.
- Release: on `main`, `git merge --no-ff devel`, `node check.mjs`, push, package `official`, publish as below.

## Source and checks

The Site's managed Git repository is the authoritative deployment source. Its original live player in version 2 came from Site commit `64542f7435258bd6d34391f15f98a0109ec21593`. The upstream animation is from drgoldenpants/Magic-Girl, commit `e53c7b24c214bf002fbc4e2be8bdca771a75bdb4`. A copy of the Site source is also in `chatgpt-site/` in the local Magic-Girl repository. Compare newer Site changes before applying local edits.

- Edit the static files directly. There is no bundler. Run `node check.mjs` in this directory and preview with `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist`.
- Keep the text-free full-viewport experience, animated idle loop, silhouette glow, click or tap to fly, drag to look round her while the film goes on (it returns behind her on release), and colored resolution icon. The player draws WebGL 2 frames in a worker, with a main-thread fallback. Keep the flight live on desktop. The silent opening.mp4 loop only covers startup and is replaced by WebGL. Keep rider.bin synchronized with the 240 idle poses. The mobile screen has one play icon for flight.mp4 and a short requirements note. The ?live=1 URL bypasses the mobile screen. Verify the mobile screen loads neither the recording nor engine assets before selection. See README.md for controls.
- The sound is stored in the asset scripts under the key `flight.mp3` (`dist/data/04.js`). It is the film's mix with the owner's song as backing track, which the owner asked for on the public Site; keep it when updating. Use only audio supplied or authorized by the owner.
- Test in a GPU-enabled browser. Check that liveFlight.drawn advances, the main element gets class near over the girl and running after a click, and the SVG data-h value matches the canvas height. Check the full 185.4-second flight and return to idle. Look for errors and long frame times, especially in the city.

## Publishing an authorized update

1. In a session with edit access to this Site, load the current Sites skill. Call get_site with the project ID above and verify the live URL, access mode, and latest version. Obtain a fresh create_source_repository_write_credential for this project. Keep it in memory only.
2. Use the skill's site-workflow.mjs source helper to open the current managed checkout before editing. Supply the project ID and the credential through the documented parameters. Keep the complete opening result. For a stale local copy, open a fresh checkout and merge changes there.
3. Apply the edits to the managed checkout. Run the helper again with the opening result as source, the check command as an argument array, and a new absolute archivePath outside the checkout. This commits and pushes to Site Git. Preserve .openai/hosting.json. GitHub and Site Git are separate.
4. For the public Site, pass the helper's project_id, commit_sha and archive to save_site_version. Use the returned version ID with deploy_site_version. Poll get_deployment_status until it succeeds. Check the live URL in a fresh browser and confirm that public access is unchanged.

Never commit tokens, credential responses or browser cookies. A future session needs its own signed-in Sites access. If the connection is unavailable, keep the edits local until it is restored.
