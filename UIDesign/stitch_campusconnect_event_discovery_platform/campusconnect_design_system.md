---
name: "CampusConnect Design System"
description: "A clean, modern, and structured light-mode design system for CampusConnect, a university event discovery and registration platform."
---

## Overview

CampusConnect is a modern, approachable campus event discovery and registration platform built for university students. The interface balances clarity and warmth: crisp white cards rest on a cool light-slate canvas (`#F8FAFC`), anchored by a vibrant Violet (`#6D5EF8`) brand identity and high-contrast Dark Navy (`#111827`) typography. Status feedback is unmistakable—Emerald Green (`#10B981`) confirms registrations, while Coral (`#F97360`) signals capacity warnings without visual clutter.

The design style is **Modern Minimalist**: generous 8px-grid breathing room, flat tonal layering with hairline borders, and zero decorative noise so students can scan events, inspect details, and register in seconds.

## Colors

The palette preserves CampusConnect's exact brand and semantic hexes while pairing interactive surfaces with WCAG AA–compliant foreground tokens.

- **Brand Violet (`#6D5EF8`):** Used for brand marks, active filter states, icon accents, and focus rings; interactive primary buttons pair a slightly deeper accessible violet (`#5543DF`) with crisp white text (`#FFFFFF`) to guarantee 4.5:1+ contrast.
- **Surfaces & Ink:** `#F8FAFC` forms the global page canvas, `#FFFFFF` elevates cards and navigation bars, `#111827` (Dark Navy) carries primary headings and titles, and `#475569` (Slate) carries secondary metadata.
- **Semantic Status:** Emerald Green (`#10B981`) is reserved strictly for confirmed registration states; Coral (`#F97360`) is reserved strictly for capacity warnings and full-event alerts.

```yaml
colors:
  brand-violet: "#6D5EF8"
  brand-violet-soft: "#F3EEFF"
  brand-violet-text: "#3C22C7"
  success: "#10B981"
  success-container: "#ECFDF5"
  on-success-container: "#065F46"
  coral: "#F97360"
  coral-container: "#FFF1EE"
  on-coral-container: "#9A2B1C"
  light:
    primary: "#5543DF"
    on-primary: "#FFFFFF"
    primary-container: "#F3EEFF"
    on-primary-container: "#3C22C7"
    surface: "#F8FAFC"
    on-surface: "#111827"
    on-surface-variant: "#475569"
    surface-container: "#FFFFFF"
    on-surface-container: "#111827"
    surface-container-low: "#F1F5F9"
    on-surface-container-low: "#475569"
    outline: "#E2E8F0"
    outline-variant: "#CBD5E1"
```

## Typography

CampusConnect uses **Alata** for geometric, friendly display and section headings, **Instrument Sans** for clean, highly legible UI body copy and metadata, and **Source Code Pro** for tabular timestamps, seat counts, and email pills.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alata"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

CampusConnect uses a **Responsive Max-Width Container** (`max-w-6xl`, 1152px) centered on desktop with 24px horizontal page padding, collapsing smoothly from a 3-column event grid on desktop (`lg:grid-cols-3`) to 2 columns on tablet (`md:grid-cols-2`) and 1 column on mobile. All spacing strictly follows the **8px grid** (`8px`, `16px`, `24px`, `32px`).

```yaml
spacing:
  xs: 8px
  sm: 16px
  md: 24px
  lg: 32px
  xl: 48px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast** (`#FFFFFF` cards against the `#F8FAFC` canvas) paired with crisp `1px` `#E2E8F0` hairline borders and subtle, diffused ambient shadows (`shadow-sm` at rest, `shadow-md` on card hover). Avoid heavy drop shadows or glassmorphism blurs.

## Shapes

Shapes are friendly and structured: cards and containers use a `12px` border radius (`rounded-md`), buttons, inputs, and alert banners use an `8px` border radius (`rounded`), and filter chips, status badges, and user email pills use full pill rounding (`rounded-full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Hovering a card or button transitions color, border, and subtle elevation in `150ms` with `ease-out`; no layout-shifting animations or decorative loops are used.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is concise, student-friendly, and action-oriented. Use **Title Case** for event names, page navigation, and button labels (`"Explore Events"`, `"Register Now"`, `"View Details →"`), and **sentence case** for descriptions and helper text. Dates use short month format (`"Apr 12, 2025"` or `"12 Nov"`), and seat counts are always explicit (`"8 seats left"`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
