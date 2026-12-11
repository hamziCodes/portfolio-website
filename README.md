# HAMZA. — Voice AI Developer Portfolio

Personal portfolio of **Syed Muhammad Hamza Sultan (Hamzi)** — Full Stack AI Developer in Islamabad, Founder of [Wavia](https://wavia.vertexdevstudio.tech), CEO of [CINQ Studios](https://cinqstudios.com), final-year BSCS (Data Science & ML) at Bahria University.

## This version

- **Branch:** `main` (table-tennis version, for now)
- **Hero photo:** Table tennis at NIC
- Chosen from seven photo versions of the same site on branches `kai/v1-polo` … `kai/v7-vest`.

## Screenshots

![Desktop hero](docs/screenshots/desktop-hero.svg)

![Mobile hero](docs/screenshots/mobile-hero.svg)

## Run locally

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Structure

```text
index.html          Page markup and content
css/style.css       Design system, layout, responsive rules, animations
js/main.js          Scroll reveals, parallax, magnetic buttons, counters, menu
assets/favicon.svg  Favicon
assets/photos/      9 hero photos as SVG-wrapped JPEGs (text-only push friendly)
docs/screenshots/   Desktop and mobile hero screenshots
ARCHITECTURE.md     How the site is put together
SITEMAP.md          Sections and anchors
DESIGN-SYSTEM.md    Colour, type and motion rules
sitemap.xml         Search-engine sitemap
robots.txt          Crawler rules
```

## Design and animation notes

- Cream editorial layout, Fraunces serif display type, coral/yellow/blue accents.
- Ghost "HAMZA" word runs vertically in Space Mono outline along the left edge, clear of the portrait.
- Scroll reveals, hero parallax, slanted tech ticker, magnetic buttons, cursor ring, card tilt, animated counters.
- Responsive for phone and desktop; `prefers-reduced-motion` respected; semantic landmarks, skip link, focus rings.

## Content

Hero, about, services, featured works (Wavia, Awaaz Khata, Spice Hut, IDS, CTXbank), academic projects, skills, experience, proof points and contact. Open to contract work and collaborations.

## Links

- GitHub: https://github.com/hamziCodes
- LinkedIn: https://www.linkedin.com/in/hamzasultan-dev/
- Wavia: https://wavia.vertexdevstudio.tech
- CINQ Studios: https://cinqstudios.com
- Email: hamza05sultan@gmail.com

## v8 decision picker (`kai/v8-decision-picker`)
Branch off main (v5 table-tennis). Same site, plus a decision panel:
- **9 hero photos** in a scroller under the portrait window: Polo, Suit, Cap, Mirror, Table Tennis (main), Hoodie, Vest, Vest · Mountains (new), Black Kurta (new). Click a thumb or use ← →.
- **ROOT CAUSE (fixed):** the branch shipped `assets/portrait.css` with `.portrait img{content:url("data:image/webp…")}`, which replaces the hero image in Chromium — thumb/arrow clicks changed `src` and the counter, but the displayed photo never changed. The sheet is removed (delete it from the branch); photos are SVG-wrapped JPEGs, no extra sheet needed. Drag also rebuilt: one screen-aligned `translate → rotate → scale` transform with a zoom-dependent pan clamp.
- **Image controls:** zoom slider (1–2.5×), Fit/Fill toggle, Rotate 90° steps, Reset. Free drag reframes (first drag zooms to 1.35×); arrow keys nudge 4px, Shift+arrows 1px; double-click resets. Pointer events throughout, so mouse + touch work; phone targets are 44px.
- **Floating badges are draggable** (5 founders, languages, Bahria University) — drag moves the CSS `translate` property, so it composes with the float animation instead of fighting it; positions persist in localStorage.
- **Badges:** "5 founders · CINQ Studios" (real fact from this README) replaces the <283ms latency badge; languages badge is English + Urdu only.
- **Font picker** (top left, next to hamza.): six truly distinct families — Editorial/Fraunces, Modern/Sora, Grotesk/Space Grotesk, Mono/JetBrains Mono, Classic/Playfair Display, Instrument/Instrument Serif. Each changes display, body and labels. Changes the whole site.
- **Case:** UPPERCASE is the default for headings, brand and buttons; the logo itself stays lowercase "hamza." in every mode. Sentence/lowercase still selectable.
- **Theme picker:** Cream (default), Midnight (dark), Aubergine (Wavia C2 palette).
- **Colour:** Services uses a deep violet-ink tone (#221334 / #2d1b47) — the complement of the cream/coral/yellow palette — and the CTXbank card (5th project) uses the same violet gradient (#221334 → #6d28d9) instead of the muddy near-black.
- Choices save in localStorage (v2 key — v1 Sentence-case picks are reset so the new UPPERCASE default applies; photo choice and B&W carry over). This is a decision tool, not the shipped site: pick a photo/font/case/theme, then that choice gets baked into main.
