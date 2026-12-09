# Architecture

## Stack
Vanilla HTML/CSS/JS. No framework, no build step, no dependencies except Google Fonts
(Fraunces, Space Grotesk, Space Mono). Chosen for speed, longevity and zero maintenance.

## Layers
| Layer | File | Responsibility |
|---|---|---|
| Content | `index.html` | Semantic sections, meta/OG/JSON-LD, all copy |
| Presentation | `css/style.css` | Tokens, layout, responsive breakpoints, motion |
| Behaviour | `js/main.js` | IntersectionObserver reveals/counters, header state, mobile menu, magnetic buttons, card tilt, hero parallax, cursor accent |
| Assets | `assets/` | Portrait (webp primary, jpg fallback/OG), SVG favicon |

## Behaviour contracts
- All animation is progressive enhancement: content is readable with JS disabled
  (reveals only hide when JS runs — see note below), and `prefers-reduced-motion`
  disables marquee/float/parallax/tilt and smooth scroll.
- Pointer effects (cursor, magnetic, tilt, parallax) only on `(hover:hover) and (pointer:fine)`.
- Counters animate once when the stats band enters the viewport.
- Mobile menu: full-screen overlay, Esc to close, body scroll locked while open.

## Performance
- One CSS + one JS file, deferred script, webp portrait (~68KB), system-font fallbacks.
- No images besides portrait/favicon; project visuals are pure CSS.

## Accessibility
- Skip link, semantic landmarks, aria-labels on nav/menu/scroll cue, focus-visible rings,
  alt text, contrast-checked ink-on-cream and white-on-coral/blue, keyboard-safe menu.

## SEO
- Title/description/canonical, Open Graph + Twitter card, Person JSON-LD, robots.txt, sitemap.xml.

## Future options
- Add a Blog section (nav slot exists in reference), case-study subpages per project,
  contact form via a form endpoint, Urdu toggle. Keep the no-build rule unless content grows.
