# HAMZA. — Personal Portfolio (Redesign)

Static, dependency-free portfolio for **Syed Muhammad Hamza Sultan (Hamzi)** — Full Stack AI
Developer, CEO @ CINQ Studios, Founder @ Wavia. Design language recreated from the reference
Dribbble shot "Developer Portfolio Landing Page" by Moskur Alam (cream editorial serif, yellow
portrait shape, coral ticker/stats) with Hamzi's own content and honest proof points.

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```
No build step. Deploy = upload this folder to any static host (Vercel/Netlify/GitHub Pages).

## Structure
- `index.html` — single-page site, semantic sections, SEO/OG/JSON-LD
- `css/style.css` — design system + responsive + reduced-motion
- `js/main.js` — reveals, counters, magnetic buttons, tilt, parallax, cursor, mobile menu
- `assets/` — portrait (webp+jpg), favicon
- `preview/` — verified desktop/mobile screenshots
- `ARCHITECTURE.md`, `SITEMAP.md`, `DESIGN-SYSTEM.md`

## Content rules honoured
- No invented stats/testimonials/clients. Stats band = <283ms, 4 languages, 5 founders, ~10 branches.
- No "open to internships"; open to contract work & collaborations.
- No Vertex headline; one subtle footer line only.
- Project order: Wavia, Awaaz Khata, Spice Hut, IDS, CTXbank; academic projects separate.
