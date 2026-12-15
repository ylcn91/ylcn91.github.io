# Code Beyond Logic

Personal site of Yalçın Doksanbir. Built with Eleventy, Markdown and local web fonts. The experimental Alp landing has an independent visual system.

## Local use

Use Node 24 and run `npm ci` after cloning.

- `npm start` builds the site and starts the local preview at http://127.0.0.1:8174/.
- `npm run dev` starts Eleventy with automatic rebuilds.
- `npm test` builds the site and checks internal links, legacy fragments, metadata, the archive, sitemap and Atom feed.
- `npm run preview` serves the latest build on [127.0.0.1:8174](http://127.0.0.1:8174). Rebuild after editing if you use this static preview.

## Publish an essay

Create `src/posts/YYYY-MM-DD-my-title.md` with the following front matter and an English Markdown body.

```yaml
---
layout: post
title: "My title"
description: "A short standalone introduction to the essay."
tags: [engineering]
---
```

Use level-two headings for sections. The filename supplies the publication date and the permanent address `/my-title.html`. The archive, section index, reading time, share images and feed are generated. Keep published slugs stable. Put illustrations under `src/assets/images` and use paths beginning with `/assets/images/`. The home selection is in `src/_data/picks.json`.

## Animated figures

Place a single line such as `<figure data-plate="branch"><figcaption>Explain the outcome here.</figcaption></figure>` between paragraphs. Use each figure once per essay. The SVG drawing and its still state come from `lib/plates/`. Times are percentages of one cycle. The page loads `src/assets/plates.js` only for illustrated posts. Illustrations loop while visible and pause offscreen or in a hidden tab. Reduced motion and disabled JavaScript keep the end state. Atom carries the caption.

## Build details

- `src/whoami.md` is a page and stays outside the feed. Edit the profile in `src/_data/profile.json` and the layout in `src/_includes/profile.njk`. Keep papers, published abstracts and preprints labelled separately. The public addresses `/archive` and `/archive.html` resolve to the same archive on GitHub Pages.
- `scenes/desk.js` and `scenes/hardware.js` implement the Three.js workstation. Drag the model, use the left and right keys to change the selected disk and press Enter to open it. The fallback WebP is a still render of the same model.
- `src/_data/models.json` maps each essay to a model and the actions shown under it. The render loop is in `scenes/article.js` with the geometry and actions in `scenes/memoirs.js`, `scenes/exhibits.js`, `scenes/illustrations.js`, and `scenes/alp-essays.js`. The Meshy models in `src/assets/objects/` use meshopt-compressed GLB with WebP textures. These are local build inputs. The browser never needs an API key. Use a small `src/assets/thumbs/` WebP for article links. Keep a still render under `src/assets/models/` for slow connections and non-WebGL browsers.
- `scenes/valley.js`, `scenes/sierra.glsl` and `scenes/aerostat.js` run the landscape and balloon at `/alp/`. Other sections use `scenes/atmosphere.js`. The artwork animates automatically when visible. Reduced motion slows the scene.
- `lib/assets.js` generates social images. `lib/paintings.js` prepares responsive sizes and tiny previews of Alp paintings using a local cache.
- `alp/` contains the experimental landing and `alp/older/` retains the earlier version. The access form opens an email draft. There is no submission service. Alp loads its existing font providers from external hosts. Lenis is bundled locally.
- `test/legacy.json` records public article and profile fragments from the previous site.
- Only `_site/` is deployable. GitHub Pages must use GitHub Actions before the manual **Publish blog** workflow can publish this build. The workflow has no push trigger. The source branch still needs to be pushed to the intended repository before publication.

## Trabzon study

An original generated interior imagines a desk by a window in Trabzon. Three.js adds changing light, steam over the tea and a projected wave grid for highlights on the distant sea. The full image remains visible without WebGL. The effects run automatically while the scene is in view and the tab is visible.

The [water quality notes](https://github.com/gokayfem/shader-skills/blob/main/skills/shader-art-coding/references/water-quality.md) and the [deep water swell study](https://github.com/gokayfem/glsl-studies/blob/main/liquids/lib/12_deep_water_swell.glsl) informed the wave and lighting design. The runtime has no dependency on these repositories.

## Typography

IBM Plex Sans is the locally served variable family for titles, copy, and navigation. IBM Plex Mono covers dates, reading times, counters, and code. The social card renderer uses the same typefaces from the installed font packages. The experimental Alp landing keeps its own design.

## Reader estimates

A reader is a browser profile that spends at least 30 seconds with the article body visible in the focused tab and reaches at least 20% of that body. The threshold is an estimate. A deep link can satisfy the progress condition. It cannot verify attention or identify people across browsers, private windows, or cleared storage. Feed readers are outside this measurement.

The first qualifying read creates a random key in localStorage. The client derives separate SHA-256 tokens for the blog and article from that key. The database stores the tokens and aggregate counts, without names, email addresses, IPs, or per-read timestamps. The site-wide token is stable across article submissions. Browser storage also records which articles have been counted. Clients with Do Not Track, Global Privacy Control, blocked storage, or unavailable secure browser APIs skip reporting. Counts are public estimates, and the public write endpoint trusts the browser’s qualification signal. Apply a rate limit at the service edge before public use.

- Preview and Eleventy dev servers use the local SQLite file `.local-data/readers.db`. It stays out of Git and the published site. The local counter does not import or update production data.
- Each article shows its reader estimate. Home and Archive show the blog-wide unique count. List rows omit zero counts. Missing or unavailable APIs leave the counts hidden.
- GitHub Pages serves static files. The optional hosted endpoint is a separate Worker with a D1 binding. No endpoint is configured by default. The public site makes no counter requests when `READERS_API_URL` is unset.
- To prepare an authorised deployment, build the site to generate `.cache/reader-paths.json`. Copy `readers/wrangler.example.toml` to `readers/wrangler.toml` and set the D1 database ID and exact origin. Apply `readers/schema.sql` to that database before deploying the Worker. Set the repository variable `READERS_API_URL` to the full HTTPS endpoint ending in `/api/readers` and rebuild the site. Rebuild and redeploy the Worker when the essay list changes. Keep the database, deployment credentials, and configuration outside `_site`.
