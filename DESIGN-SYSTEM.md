# Design System

Reference: Dribbble shot 23114511 "Developer Portfolio Landing Page" (Moskur Alam) —
design language recreated, content/brand fully Hamzi's.

## Colour tokens
| Token | Value | Use |
|---|---|---|
| `--cream` | `#f6f1e7` | Page background |
| `--cream-2` | `#efe7d8` | Secondary surfaces, footer |
| `--ink` | `#16130f` | Text, borders, dark sections |
| `--ink-soft` | `#4a443a` | Body copy |
| `--yellow` | `#ffc531` | Portrait shape, highlights, hover shadows |
| `--coral` | `#ff6b57` | Marquees (ink text), accents |
| `--coral-deep` | `#d94f3d` | Large coral headline words on cream |
| `--coral-text` | `#b83a2a` | Small coral text on cream (4.5:1 or better) |
| `--deep` / `--deep-2` | `#132042` / `#1b2b55` | Dark surfaces (blue ink) |
| `--blue` | `#2b5cff` | Primary CTA |
| `--line` | `#ddd2bf` | Hairlines, offset shadows |
| `--card` | `#fffdf7` | Card surfaces |

## Type
- Display: **Fraunces** 900, tight leading, italic coral emphasis word per headline.
- Body/UI: **Space Grotesk**. Labels/meta: **Space Mono** uppercase, letter-spaced.
- Hero: clamp(3.4rem → 8.2rem). Section H2: clamp(2.4rem → 4.4rem).

## Signature elements
- Arched portrait over a rotated yellow blob, hard offset shadow (14px ink).
- Floating proof badges (latency, languages, university).
- Slanted coral marquee ticker between hero and about.
- Hard-shadow cards (offset solid shadow, lifts to yellow/coral on hover).
- Coral stats band with animated counters.

## Motion rules
- Reveals: fade + 34px rise, 0.8s expo-out, once. Hero staggered 90ms.
- Magnetic buttons, 5° card tilt, hero parallax, cursor ring — desktop fine-pointer only.
- Marquee pauses on hover. Everything off under `prefers-reduced-motion`.

## Layout
- One column (`--col`) for nav, sections and footer: 1320px up to 1920, growing past it.
- Root font size scales past 1920x1080, capped at 1.25x.
- Breakpoints: 1020px (grids → 2 col), 820px (mobile menu, stacked hero/projects),
  560px (single column, full-width CTAs).
- Radius: buttons 6px with hard offset shadow; cards 22px, projects 28px; pill tags. Borders 2–2.5px ink.
