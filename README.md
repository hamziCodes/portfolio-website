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
assets/portrait.css Hero portrait (embedded data URI, text-only push friendly)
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
- **Drag to reframe:** drag the photo inside the window, it zooms 1.35× and pans; double-click resets. Touch works too.
- **B&W toggle** on the portrait, to check the black-and-white look.
- **Font picker** (top left, next to HAMZA.): Editorial/Fraunces, Classic/Playfair, Modern/Sora, Grotesque/Bricolage, Elegant/Cormorant, Instrument Serif. Changes the whole site.
- **Case toggle:** Sentence / lowercase / UPPERCASE for headings.
- **Theme picker:** Cream (current), Midnight (dark), Aubergine (Wavia C2 palette).
- Choices save in localStorage, so a refresh keeps the pick. This is a decision tool, not the shipped site: pick a photo/font/case/theme, then that choice gets baked into main.
