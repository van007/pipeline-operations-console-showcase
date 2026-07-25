# Pipeline Operations Console — Showcase

A single-page showcase for **Pipeline Operations Console**: an AI-assisted console
that puts real-time monitoring, predictive maintenance, and regulatory compliance
for an entire pipeline network onto one screen.

This repository is the **showcase site only**. The production application is
closed-source; nothing in here is part of it, imports from it, or describes how it
is built. The architecture section of the page is deliberately a *generalized*
reference architecture — responsibilities and trust boundaries, not an
implementation.

## Everything on this page is simulated

Every number, segment ID, risk score, cost figure, assistant answer and generated
report is **fictional**, written for this showcase and stored in
`data/showcase.json`. There is no backend, no login, no live data feed and no
model call anywhere in this repository — the "ask the console" and "one-click
report" demos are scripted playback. Treat the page as a product illustration,
not as evidence of a specific deployment's results.

The demo network — 1,284 segments across 62 trunk lines — is one size among many,
not a limit; the on-page schematic draws a readable sample of it.

## Running it locally

Static files, no build step and no dependencies. Serve the repository root over
HTTP (opening `index.html` from the filesystem will fail — the demo data is
fetched, and `file://` blocks that):

```
python3 -m http.server 8000
```

Then open <http://localhost:8000>. The only external request the page makes is to
Google Fonts; everything else ships in this repository.

## Deploying

The repository root *is* the site root, so GitHub Pages needs no configuration
beyond turning it on:

1. Push this repository to GitHub.
2. **Settings → Pages → Build and deployment → Deploy from a branch →
   `main` / `/ (root)`.**
3. Open the published URL and check: both themes flip, all three demos on the
   Proof section run, fonts load, and nothing 404s.

All asset paths are relative, so the site works from a project page
(`/<repo-name>/`) as well as from a user page or a custom domain. `.nojekyll` is
present so nothing is filtered on the way out.

The site is live at
<https://van007.github.io/pipeline-operations-console-showcase/>. `og:url`,
`og:image` and `<link rel="canonical">` are absolute and point there; moving to a
custom domain means editing those four URLs in the head of `index.html` and
adding a `CNAME` file.

## What's in here

| Path | What it is |
|---|---|
| `index.html` | The whole page — every section, all markup and inline SVG |
| `css/tokens.css` | Design tokens, base, atmosphere and motion primitives |
| `css/site.css` | Layout and components for this page; references tokens only |
| `js/theme.js` | Light/dark toggle, resolved before first paint |
| `js/reveal.js` | Scroll-reveal observer |
| `js/vignettes.js` | The three Proof demos |
| `data/showcase.json` | All fictional data the demos read |
| `design-language.html` | The design system this page is built from |
| `assets/og.jpg` | Share-card image |
| `favicon.svg` | Favicon, themed to match the page |

## Accessibility

Keyboard operable end to end, one `h1` with no heading-level skips, labelled SVGs,
a skip link, live regions on the two demos that update asynchronously, and text
contrast measured at **4.5:1 or better in both themes** (graphical elements at
3:1 or better). `prefers-reduced-motion` is honoured everywhere: the page becomes
fully static and the demos render their complete end state immediately.

## License

© Varun Nidhi. All rights reserved — see [`LICENSE`](LICENSE). This showcase is
published to be read, not reused: no license is granted to copy, modify or
redistribute its content, copy, or design. The design language it is built on
belongs to [varunnidhi.com](https://varunnidhi.com).
