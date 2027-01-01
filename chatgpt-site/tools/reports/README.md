# Magic Delivery reports

A very small Site of its own. It collects the anonymous speed reports of [Magic Delivery](https://magic-delivery.drgoldenpants.chatgpt.site/) in a D1 database. The film's Site stays static and needs no change to its hosting.

## Put it online (once, in ChatGPT, with the Sites skill)

1. Create a **new** Site from this folder, name `magic-delivery-reports`. It is a Worker build (no `static` in `.openai/hosting.json`), with the D1 binding `DB`. Do not reuse the film's project ID.
2. Commands: `["bash","scripts/build.sh"]`, `["node","scripts/validate-artifact.mjs"]`, `["node","scripts/test.mjs"]` (the last needs Node 22.13 or newer). `drizzle/` holds the one migration.
3. Add the hosted secret `REPORT_KEY`: a random text of at least 16 characters, chosen by the owner. Without it nobody can read the reports over the web.
4. Audience: anyone on the internet, or visitors' reports are turned away at the sign-in page. Ask the owner before setting this.
5. In the film's Site, put the new address into `REPORTS` at the top of `dist/report.js` (without a stroke at the end), run `node check.mjs` and publish.

Tell the owner before publishing: a Site with a database may cost credits every month, a static one does not. Check the current price.

## Read the reports

- ChatGPT: the Site's Database tab, table `reports`.
- `/summary?key=<REPORT_KEY>`: one line for each card and system.
- `/export?key=<REPORT_KEY>`: the newest 2000 visits as JSON, with the speed of each chapter, every stop over a quarter of a second, and errors. Save it as a file and hand it to Claude to optimise further.

## What a report holds

Card, system, browser and its version, number of cores, memory, screen and window size, loading time, pictures a second, picture size, stops, errors. A random number for the visit, only so that a later report replaces the earlier one. No name, no cookie, no address. Browsers that send "do not track" or Global Privacy Control send nothing. Visitors see nothing of it.

Limits: 32 KB a report, 3000 visits a day, only from the film's address. `?report` on the film's page shows the report there instead of sending it.
