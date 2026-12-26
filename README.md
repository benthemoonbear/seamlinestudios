# Seamline Studio

The website for [Seamline Studio](https://seamlinestudios.co.uk): websites, made to measure.

A single hand-written page (`index.html`) with no build step and nothing to install.

## Hosting on Netlify
1. In Netlify, choose **Add new site → Import an existing project → GitHub** and pick this repository.
2. Leave the build command empty. The publish folder is the repository root (set in `netlify.toml`).
3. Click **Deploy**.

## Turning on the enquiry form
The contact form uses Netlify Forms.
1. In Netlify, open the site, go to **Forms** and click **Enable form detection**.
2. Redeploy once (**Deploys → Trigger deploy → Deploy site**).
3. Under **Forms → Form notifications**, add an email notification so each enquiry is emailed to you.

## Adding a project to the portfolio
The projects are written straight into `index.html`, so search engines and AI tools can read them.
1. Save a 1280×800 screenshot of the site's homepage as `img/new-client.jpg`.
2. Make the smaller and lighter copies: `img/new-client-640.jpg`, `img/new-client.webp` and `img/new-client-640.webp` (or ask Claude to do it).
3. In `index.html`, find the comment `PORTFOLIO:`, copy one whole `<article class="project">` block and change the name, link, text, image names and number.
4. To mark unfinished work, keep `<span class="status">In progress</span>` after the number.
5. Commit the change. Netlify publishes it within a minute.

## Files
- `index.html` – the whole site
- `img/` – portfolio screenshots
- `favicon.*`, `apple-touch-icon.png`, `icon-*.png`, `site.webmanifest` – browser and home-screen icons
- `og-image.jpg` – the preview image shown when the link is shared
- `llms.txt` – a plain summary of the business for AI search tools
- `seo-explained.html`, `found.css`, `found.js` – the SEO demo, on its own page
- `404.html` – the page-not-found page


## The homepage (December 2026 rebuild)

- `index.html`, `site.css` and `site.js` are the whole homepage. Black, one blue (`--blue`), one idea per screen.
- `film/hall-wide/` (148 frames) and `film/hall-tall/` (every second frame) are one continuous shot (metal logo, three website walls, two phones, then between them into the blue, where the offer is waiting), rendered by `film.py` in `Videos/seamline-web3d` on Ben's PC, then packed with `packf.py`. Scrolling plays it.
- Each site is an `<article class="cap" data-at="...">`; `data-at` is the frame where the camera stops in front of it. A new site needs a new wall in `film.py` and a new render.
- The film opens on the whole logo, then the halves part and the camera goes through. Its frame 1 is frame 58 of `film.py`.
- Without scripts, or with reduced motion on, the page shows the first frame and each site as a normal picture.

## The 3D advert
`video/advert.mp4` and its poster `video/advert.webp` are shown in the 3D ads section. To change it, replace those two files (960x402 or the same shape). Prices for everything, adverts included, are in `assistant/data.js`.
