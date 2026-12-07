# Mak Compass — Implementation Plan

A minimalist, mobile-first single-page guide for first-year students at Makerere University, Kampala. Built with plain HTML, CSS, vanilla JavaScript, and GSAP + ScrollTrigger (via cdnjs), loading all campus data from `data/data.json`.

---

## 1. File Tree

```text
mak-compass/
├── index.html          # Semantic single-page structure, Google Fonts, GSAP CDN, inline SVG illustrations
├── PLAN.md             # Implementation plan, file tree, and design tokens
├── css/
│   └── style.css       # Design tokens, reset, accessible focus states, layout, section styles, reduced-motion rules
├── js/
│   ├── main.js         # Data fetching (data/data.json), state, cascading form, result card, timetable renderer
│   ├── animations.js   # GSAP + ScrollTrigger choreography (line reveals, paper-cut SVG layers, reduced-motion guard)
│   └── chat.js         # Ask Gemini orientation helper UI + fallback answers from data/data.json
└── data/
    └── data.json       # Colleges, programmes, mentors, timetables, and orientation Q&A fallbacks
```

---

## 2. Design Tokens

### Colors
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--color-bg` | `#F3F1E8` | Page background (warm off-white paper) |
| `--color-surface` | `#FAF9F4` | Elevated cards, form inputs, SVG lit planes |
| `--color-surface-muted` | `#E7E3D5` | Paper-cut shadows, borders, folded SVG planes |
| `--color-primary` | `#1F3FBF` | Deep blue brand, primary buttons, headlines accent, SVG roofs/blocks |
| `--color-primary-dark` | `#152C8A` | Hover/active states, isometric shaded sides |
| `--color-primary-soft` | `rgba(31, 63, 191, 0.09)` | Subtle pills, hover washes, table row tint |
| `--color-accent` | `#D95D39` | Warm terracotta accent (map pin, clock/marker highlights only) |
| `--color-ink` | `#111833` | Primary body copy and headings (high contrast on `#F3F1E8`) |
| `--color-ink-muted` | `#4B526B` | Secondary descriptions, labels, metadata |
| `--color-on-primary` | `#F3F1E8` | Text and icons on `#1F3FBF` surfaces |

### Typography
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--font-display` | `'Space Grotesk', system-ui, sans-serif` | Huge display headlines, section titles, button labels |
| `--font-body` | `'Inter', system-ui, sans-serif` | Body text, form controls, timetable data, chat |
| `--text-hero` | `clamp(2.75rem, 8vw, 6.25rem)` | Hero headline (`line-height: 0.96`, `letter-spacing: -0.035em`) |
| `--text-h2` | `clamp(2rem, 5vw, 3.75rem)` | Section headings (`line-height: 1.02`, `letter-spacing: -0.025em`) |
| `--text-lead` | `clamp(1.0625rem, 1.8vw, 1.3125rem)` | Sub-lines and introductory copy (`line-height: 1.55`) |
| `--text-body` | `1rem` | Standard body text (`line-height: 1.6`) |
| `--text-sm` | `0.875rem` | Eyebrows, badges, metadata |

### Spacing & Layout
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--space-1` | `0.25rem` (4px) | Tight micro gaps |
| `--space-2` | `0.5rem` (8px) | Inline icon gaps |
| `--space-3` | `0.75rem` (12px) | Compact stack spacing |
| `--space-4` | `1rem` (16px) | Base element gap |
| `--space-6` | `1.5rem` (24px) | Card padding (mobile), form gaps |
| `--space-8` | `2rem` (32px) | Card padding (desktop), column gaps |
| `--space-12` | `3rem` (48px) | Component group separation |
| `--space-16` | `4rem` (64px) | Section vertical padding (mobile) |
| `--space-24` | `6rem` (96px) | Section vertical padding (desktop) |
| `--container-max` | `72rem` (1152px) | Max content width with fluid side gutters (`clamp(1.25rem, 5vw, 3rem)`) |

### Shape, Elevation & Motion
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--radius-sm` | `0.5rem` | Inputs, tags |
| `--radius-md` | `1rem` | Cards, paper panels |
| `--radius-pill` | `9999px` | Primary CTA buttons, pills |
| `--border-hairline` | `1px solid rgba(17, 24, 51, 0.12)` | Crisp minimalist dividers |
| `--shadow-paper` | `0 14px 34px -16px rgba(17, 24, 51, 0.14)` | Subtle paper lift |
| `--focus-ring` | `3px solid #1F3FBF` (offset `3px`) | Visible keyboard focus indicator |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Smooth UI transitions (disabled under `prefers-reduced-motion: reduce`) |

---

## 3. Section Roadmap

1. **Global Design System & Hero (Current Milestone)**
   - CSS tokens, typography, accessible focus & skip-link, reduced-motion safeguards.
   - Hero section: `"Lost on campus? Start here."`, concise sub-line, `"Find my way"` CTA, and animated paper-cut isometric Makerere clock tower & campus SVG.
2. **Find My Way (Section 2)**
   - 3-field cascading form (Year, College from `data.json`, Programme filtered by College) + floor-plan paper-cut SVG.
3. **Your Result (Section 3)**
   - College `"Open in Google Maps"` action + mentor card (name, programme, languages, availability, `"Chat on WhatsApp"` button) + map-pin SVG.
4. **Timetables (Section 4)**
   - Programme selector rendering a clean weekly table on desktop and stacked cards on mobile.
5. **Ask Gemini (Section 5)**
   - Simple orientation Q&A input with friendly plain-language responses and fallback answers from `data.json`.
6. **Footer (Section 6)**
   - Minimal closing note and `"Built at Hack Day Makerere with Google Gemini"`.
