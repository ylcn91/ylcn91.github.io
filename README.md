# Code Beyond Logic

Personal site of Yalçın Doksanbir. Built with Eleventy, Markdown and local web fonts. The experimental Alp landing has an independent visual system.

## Local use

Use Node 24 and run `npm ci` after cloning.

- `npm start` builds the site and starts the local preview at http://127.0.0.1:8174/.
- `npm run dev` previews all posts with automatic rebuilds. For a static preview including drafts, use `npm run build:drafts` and `npm run preview:drafts`. Both preview modes use `.cache/preview/` and mark pages `noindex`.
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

Set `draft: true` while reviewing. Remove it and confirm the date when ready. Production builds exclude drafts and posts dated after the build time (UTC). Changing a date alone never publishes a draft. A release still requires a manual build and deployment. The output directory is regenerated on each full build. Preview files and the Markdown source remain readable to anyone with access to them, including readers of a public Git repository.

Use level-two headings for sections. The filename supplies the publication date and the permanent address `/my-title.html`. The archive, section index, reading time, share images and feed are generated. Keep published slugs stable. Put illustrations under `src/assets/images` and use paths beginning with `/assets/images/`. The home selection is in `src/_data/picks.json`.

## Animated figures

Place a single line such as `<figure data-plate="branch"><figcaption>Explain the outcome here.</figcaption></figure>` between paragraphs. Use each figure once per essay. The SVG drawing and its still state come from `lib/plates/`. Times are percentages of one cycle. The page loads `src/assets/plates.js` only for illustrated posts. Illustrations loop while visible and pause offscreen or in a hidden tab. Reduced motion and disabled JavaScript keep the end state. Atom carries the caption.

## Build details

- `src/whoami.md` is a page and stays outside the feed. Edit the profile in `src/_data/profile.json` and the layout in `src/_includes/profile.njk`. Keep papers, published abstracts and preprints labelled separately. The public addresses `/archive` and `/archive.html` resolve to the same archive on GitHub Pages.
- `scenes/desk.js` and `scenes/hardware.js` implement the Three.js workstation. Drag the model, use the left and right keys to change the selected disk and press Enter to open it. The fallback WebP is a still render of the same model.
- `src/_data/models.json` optionally maps an essay to a model and the actions shown under it. The render loop is in `scenes/article.js` with the geometry and actions in `scenes/memoirs.js`, `scenes/exhibits.js`, `scenes/illustrations.js`, and `scenes/alp-essays.js`. The Meshy models in `src/assets/objects/` use meshopt-compressed GLB with WebP textures. These are local build inputs. The browser never needs an API key. Use a small `src/assets/thumbs/` WebP for article links. Keep a still render under `src/assets/models/` for slow connections and non-WebGL browsers.
- `scenes/valley.js`, `scenes/sierra.glsl` and `scenes/aerostat.js` run the landscape and balloon at `/alp/`. Other sections use `scenes/atmosphere.js`. The artwork animates automatically when visible. Reduced motion slows the scene.
- `lib/assets.js` generates social images. `lib/paintings.js` prepares responsive sizes and tiny previews of Alp paintings using a local cache.
- `alp/` contains the experimental landing and `alp/older/` retains the earlier version. The access form opens an email draft. There is no submission service. Alp loads its existing font providers from external hosts. Lenis is bundled locally.
- `test/legacy.json` records public article and profile fragments from the previous site.
- Only `_site/` is deployable. GitHub Pages must use GitHub Actions before the manual **Publish blog** workflow can publish this build. The workflow has no push trigger. The source branch still needs to be pushed to the intended repository before publication.

## Trabzon study

An original generated interior imagines a desk by a window in Trabzon. Three.js adds changing light, steam over the tea and a projected wave grid for highlights on the distant sea. The full image remains visible without WebGL. The effects run automatically while the scene is in view and the tab is visible.

The [water quality notes](https://github.com/gokayfem/shader-skills/blob/main/skills/shader-art-coding/references/water-quality.md) and the [deep water swell study](https://github.com/gokayfem/glsl-studies/blob/main/liquids/lib/12_deep_water_swell.glsl) informed the wave and lighting design. The runtime has no dependency on these repositories.

## Typography

IBM Plex Sans is the locally served variable family for titles, copy, and navigation. IBM Plex Mono covers dates, reading times and code. The social card renderer uses the same typefaces from the installed font packages. The experimental Alp landing keeps its own design.

## Machine-readable articles

The build creates identical Markdown directories at `/llms.txt` and `/llms.md`, plus `/articles.json` with titles, summaries, dates and section anchors. Replace a post's `.html` extension with `.md` for a readable copy. The copy links to the canonical HTML article. These files come from the rendered posts in each build. They share the same publication filter as the feed.

`npm test` checks the two outputs separately. Never upload `.cache/preview` as a Pages artifact.

## Engineering questions

The blog answers reader questions in the articles themselves. It has no separate public question page. `src/_data/questions.json` contains sample English queries, short editorial answers and source anchors. Each test fixture includes a short verbatim excerpt from the corresponding section in the generated Markdown. This checks source drift, not the truth of every claim.

The prompt, answer and section ID for each visible article are **public** in `/articles.json` and available through WebMCP. The evidence fixture stays out of the JSON export. Multiple distinct questions can cite one section. Include sample size, conditions and observed limits in the answer. Label proposals and synthetic experiments explicitly.

For a manual check after publishing, ask the questions without suggesting the site. Compare the returned answer and source, including the section, with the entries in `/articles.json`. Record the product, date, citation and any missing limitation separately from search impressions. The local checks verify the available answers and links, not rankings or third-party citations.

## WebMCP

The blog registers three read-only tools when a supported WebMCP interface is present. Registration loads no index or article. Queries are matched locally against the generated article index. Reading a post fetches only a known article's Markdown on the same origin. This site does not run a remote MCP service.

| Tool | Example arguments | Result |
| --- | --- | --- |
| `search_posts` | `{"query":"gallery"}` | Up to five articles with slugs, canonical URLs and section IDs |
| `find_answers` | `{"query":"What happened to the QA queue after an agent started moving tickets?"}` | Up to three related questions with editorial answers and sources |
| `read_post` | `{"slug":"three-agents-on-one-devbox","section":"what-the-board-says"}` | Markdown from the named section. Omit the section for the full article |

For a browser check, serve the site on localhost and use a WebMCP-capable browser with the [Chrome testing feature](https://developer.chrome.com/docs/ai/webmcp) enabled. See [Chrome's imperative API](https://developer.chrome.com/docs/ai/webmcp/imperative-api) and the [community draft](https://github.com/webmachinelearning/webmcp) for the two registration formats. Browsers without either can follow the normal HTML and Markdown links. No origin trial token is included.

Try asking an agent on the site “Did the gallery actually open faster?” It should identify the placeholder, give both times under the same conditions, and link to the original section. For the QA queue example, the answer should distinguish median time in Test from engineering hours saved.

### Measuring retrieval

Run `npm run test:aeo` after a production build, or run `npm test` for the full suite. Inspect `.cache/aeo-results.json` for each question’s first result, expected URL fragment and rank. The local regression suite uses the following distinct checks.

- The sample prompt finds the matching editorial answer through WebMCP. The referenced Markdown section contains the stored evidence excerpt.
- A separate BM25 check indexes only the article text, title and headings from the production Markdown. It never indexes the question bank or the editorial answers. It ranks passages for each prompt, collapses duplicate hits by article and by section, and requires 200 different queries to find their expected section in the first three results.

These are authored examples, not live query logs. The same questions can guide edits and test regressions. A top-three hit locates a relevant passage but does not measure an external engine's ranking, comprehension or citations. Keep new questions distinct, check the answer against the section, and avoid treating repeated paraphrases as extra coverage.
