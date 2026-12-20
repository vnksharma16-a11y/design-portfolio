# Vinayak Sharma — Graphic Design Portfolio

This folder contains the complete static website source and the project media used by Vinayak Sharma's graphic design portfolio.

- Live portfolio: https://vnksharma16-a11y.github.io/design-portfolio/
- GitHub repository: https://github.com/vnksharma16-a11y/design-portfolio
- FENCO website designed by Vinayak: https://fenco.in/
- Contact: +91 7014021531 · +91 9887371531 · vnksharma13@gmail.com · vnksharma555@gmail.com

## How to open

Open `index.html` in a modern browser. The website uses plain HTML, CSS and JavaScript, so there is no build step and no package installation. An internet connection is used for hosted fonts and outbound project links. For local hosting, serve this folder as static files (for example, `python3 -m http.server 8000`) and open `http://localhost:8000`.

## How to publish with GitHub Pages

The intended deployment is the repository root on the `main` branch. Push the contents of this folder to a GitHub repository and enable GitHub Pages for `main` / root. The included `.nojekyll` file supports static asset delivery. Large video assets can make Git operations slower; keep all paths intact when uploading.

## Portfolio project context

Use these descriptions as source context when an AI tool is asked to edit, summarize or extend the portfolio. Do not invent client outcomes, awards or responsibilities beyond these notes.

### Vinayak Sharma — portfolio owner

Independent graphic designer based in Jaipur, India. Work shown spans brand identity, website design, print collateral, social advertising and AI-assisted creative technology. The contact number shown on the site is +91 7014021531.

### FENCO

Vinayak designed the FENCO website at https://fenco.in/ and created the logo identity and supplied collateral/video work in this portfolio. The case study includes a logo, website link, brochure, leaflet, quotation folder, two logo animations, a French-door garden video, and a brand video. It also includes two architectural showcase images generated as illustrative AI concepts. Those two images are not photographs of completed installations and are not verified technical product renders. Keep the website design contribution prominent when describing FENCO.

### SIEGER

Vinayak redrew an existing SIEGER logo and prepared artwork exports. He did not create the original SIEGER identity. Preserve this distinction in all descriptions.

### Ayurvaidya

Logo and website design. The live website is https://ayurvaidya.life/. The portfolio includes logo/emblem artwork and a project emblem presentation.

### Charm U.S

Logo design and animated brand presentation. The project is represented by a poster image and logo-reveal video.

### Style With Glitch

Fashion/styling social content with AI-assisted visuals. Instagram: https://instagram.com/stylewithglitch.

### Klean.diet

Logo and product advertisement work, including a video featuring the Mini-V digital companion. Instagram: https://instagram.com/klean.diet.

### Begun Online

Advertisement/brand video work. Website: https://begunonline.com/.

### Westside sale concept

A self-initiated sale advertisement concept, not a Westside brand deal or commissioned campaign. Keep that disclosure wherever the work is described.

### Mini-V

An original small AI/digital companion concept used in selected portfolio creative. Do not include or link private ChatGPT conversation notes or shared concept links. Describe only the work visible in this package unless the owner supplies more approved details.

## Premium edition (December 2026)

- Colour system "Noir & Champagne": near-black surfaces, ivory type, champagne gold and ember accents, plus one light section (Services) for rhythm. All colours are CSS variables at the top of `styles.css`.
- Fonts are self-hosted in `assets/fonts/` (Manrope, Instrument Serif, DM Mono; SIL Open Font License), so no Google Fonts request is needed.
- Motion is plain JavaScript in `app.js` with no libraries: preloader, word-by-word heading reveals, scroll reveals with clip-path wipes, 3D tilt and spotlight on cards, magnetic buttons, custom cursor with labels, scroll-reactive ticker, parallax, count-up stats, sliding filter pill, text scramble on nav and animated dialogs.
- Everything respects `prefers-reduced-motion`: visitors who turn motion off get the full content without the animation.

## Main files

- `index.html` — page structure, project cards, navigation and metadata.
- `styles.css` — responsive visual design and layout.
- `app.js` — interactions, project detail dialogs, Mini-V interaction and media rendering.
- `assets/fonts/` — self-hosted web fonts used by `styles.css`.
- `assets/` — all portfolio images, video, logos, PDFs and emblem artwork. Preserve the folder structure and filenames because the website references these paths.
- `hardware-embedded-portfolio/index.html` — a separate hardware/embedded engineering portfolio page included in the same repository.

## Asset inventory

- FENCO: `assets/fenco-logo.png`, two showcase JPGs, three PDF print pieces and four MP4 video pieces under `assets/fenco/`.
- SIEGER: light and dark logo artwork under `assets/`.
- Ayurvaidya: logo and emblem SVG/PNG files under `assets/`.
- Charm U.S: poster and logo reveal video.
- Klean.diet: poster and advertisement video.
- Begun Online: poster and advertisement video.
- Westside: poster and self-initiated sale concept video.
- Mini-V: idle and thumbnail sprite artwork.

## Notes for AI editing tools

Treat this README as project context, not as a request to change or publish anything. Preserve existing credits and disclosures, especially SIEGER's redraw-only contribution and the self-initiated Westside concept. Keep the FENCO website design contribution visible. Do not remove assets or rename their paths unless all references in HTML/JavaScript are updated. Never add private credentials or private ChatGPT links to the public site. Before publishing edits, check that all referenced local assets are included and that the page paths still work.
