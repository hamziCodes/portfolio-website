# HAMZA. — Voice AI Developer Portfolio

Personal portfolio of **Syed M. Hamza Sultan (Hamzi)** — Full Stack AI Developer in Islamabad, Founder of [Wavia](https://wavia.vertexdevstudio.tech), CEO of [CINQ Studios](https://cinqstudios.com), final-year BSCS (Data Science & ML) at Bahria University.

## This version

- **Branch:** `kai/v8-decision-picker` (decision branch — not the live site)
- **Hero photo:** Hoodie, black & white
- Same final hero as `main` (Hoodie, black & white, roles under the frame, personal badges) **plus the decision picker**: 5 shortlisted photos, **Upload mine** to try a photo from your own device (downscaled in the browser, kept in `localStorage` on that device only), drag to reframe, zoom/fit/rotate/reset, B&W toggle. Opens exactly like main; choices persist in `localStorage` (`hamza-picker`).
- Badges (floating, on the portrait): `🎓 Final year · still figuring it out`, `🤖 Blame the AI · it did it (but I fix it)`, `☕ Runs on coffee · and deadlines` — draggable, positions saved in `localStorage` (`hamza-badges`). Emoji are the real Apple iOS emoji artwork (via the emoji-datasource-apple package), embedded in the page so they look identical on every device.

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
js/photos.js        Draggable floating badges (positions persist)
assets/favicon.svg  Favicon
assets/photos/      Hero photo (Hoodie, B&W)
docs/screenshots/   Desktop and mobile hero screenshots
ARCHITECTURE.md     How the site is put together
SITEMAP.md          Sections and anchors
DESIGN-SYSTEM.md    Colour, type and motion rules
sitemap.xml         Search-engine sitemap
robots.txt          Crawler rules
```

## Design and animation notes

- Cream editorial layout, Fraunces serif display type, coral/yellow/blue accents.
- Hero fits the viewport on any desktop screen: type, portrait and spacing scale with vw and svh, nothing cut off.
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

Emoji artwork in the hero badges is the real Apple iOS emoji art, self-hosted from the emoji-datasource-apple package (Apple artwork, used the way sites normally do it) so the emojis look identical on every device.
