# Claude Session Summary — Széchényi Residence Apartment Picker
## Last updated: Session 1

> **MIGRATION RULE:** When the user says "lets migrate to a new chat" or similar, always generate a fresh, detailed version of this document covering everything from the current session before ending. Update all status flags, add new issues discovered, update the component architecture section with any changes made. The user will save this file to the repo and give it to the next Claude session.

---

## Project Overview

The user is an architect working as a solo creative technologist on real estate projects — handling branding, design, architecture, web design, and custom interactive code components. This is a **Framer website** for a boutique residential project called **Széchényi Residence**.

The main deliverable is a **custom interactive apartment picker** — a code component that lives on the Framer homepage. It shows a building render on the left and scrollable apartment cards on the right, synchronized so scrolling through the cards also highlights windows on the building image via dark webp overlays.

---

## Tech Stack & Architecture

- **Frontend:** Framer (website builder) with custom React code components
- **Data source:** JSON file hosted on GitHub raw URL — fetched at runtime by the component
- **Asset hosting:** GitHub public repo
- **Future data pipeline:** Airtable (client edits) → Make.com → GitHub API (auto-updates JSON)
- **No Framer CMS dependency** — deliberately avoided because Framer's CMS is not accessible from custom code components (officially blocked as of early 2026)

---

## GitHub Repository

- **Repo:** `UnbuiltMarket/interactive-apartment-filter-szechenyiresidence`
- **Branch:** `main`
- **Key files:**
  - `apartments.json` — apartment data (root level)
  - `assets/overlays/` — dark webp overlays (e.g. `101_utca.webp`, `302_udvar.webp`)
  - `assets/floorplans/` — floorplan webp images (e.g. `101.webp`, `302.webp`)
  - `SyncedViewer.jsx` — the Framer code component (also in repo for reference)
  - `CLAUDE_SESSION.md` — this file

**Data URL used in Framer:**
```
https://raw.githubusercontent.com/UnbuiltMarket/interactive-apartment-filter-szechenyiresidence/main/apartments.json
```

---

## Apartment Data — Complete Dataset

| Unit | Side | Category | Beltér | Terasz | Overlay file | Floorplan |
|------|------|----------|--------|--------|--------------|-----------|
| entrance | utca | — | — | — | entrance.webp | — |
| 101 | utca | 1 háló | 42.70 | — | 101_utca.webp | 101.webp |
| 102 | utca | 1 háló | 42.74 | — | 102_utca.webp | 102.webp |
| 103 | udvar | 1 háló | 52.45 | 1.23 | 103_udvar.webp | 103.webp |
| 104 | udvar | 1 háló | 53.27 | 1.42 | 104_udvar.webp | 104.webp |
| 201 | utca | 1 háló | 44.93 | 1.12 | 201_utca.webp | 201.webp |
| 202 | utca | 1 háló | 45.01 | 1.12 | 202_utca.webp | 202.webp |
| 203 | udvar | 1 háló | 52.56 | 1.23 | 203_udvar.webp | 203.webp |
| 204 | udvar | 1 háló | 53.31 | 1.42 | 204_udvar.webp | 204.webp |
| 301 | utca | Stúdió | 28.15 | — | 301_utca.webp | 301.webp |
| 302 | mindketto | 3 háló | 66.34 | 27.03 | 302_utca.webp + 302_udvar.webp | 302.webp |

**Special units:**
- `entrance` — `showCard: false`, utca side only, passive overlay (participates in blink animations, never has a card or hitbox)
- `302` — `side: "mindketto"`, appears on BOTH utca and udvar views, has TWO overlay files (`overlayUtca` + `overlayUdvar` fields in JSON)

**Detail page URL format:** `/apartmans/101`, `/apartmans/302` etc.

**SVG viewbox:** 2048 × 2048 for both front and back renders.

**Filter categories used in Framer property controls:** `Stúdió`, `1 háló`, `3 háló`
(Note: "Garázs" appears in the filter bar in the UI but garages are NOT in the dataset — they're excluded from the picker. Remove "Garázs" from filterOptions in Framer if it's still there.)

---

## SVG Path Mapping

### Front (utca) — from `front_svg.svg`
| Unit | SVG Path |
|------|----------|
| 101 | `M351.46,1091.61h576.77l-.38,163.15H350.31` |
| 102 | `M1197.3,1103.5l526.91,1.91-1.15,152.43-494.41.37-31.74.77` |
| 201 | `M350.76,838.34l576.38,11.87.77,214.85-577.15-2.3` |
| 202 | `M1196.96,857.23l529.66,10.34-1.15,224.43-528.89-2.3` |
| 301 | `M328.78,825.64l-39.83-35.23,11.11-1.91,358.47-159.32,299.49,8.81-65.11,159.7,3.45,20.3,18,18.38` |
| 302 | `M1407.89,653.68l367.91,171.06,8.94,1.53-54.38,33.45-522.64-14.3,31.15-36.77-75.57-163.34` |

### Back (udvar) — from `back_svg.svg` (polygons converted)
| Unit | svgType | SVG Path / Points |
|------|---------|-------------------|
| 103 | polygon | `M1040.9,1213.8 239.52,1214.95 236.65,1474.61 1028.27,1480.93 1040.9,1213.8` |
| 104 | path | `M1062.16,1217.25h740.49s10.91,255.64,0,255.64h-722.68l-17.81-255.64Z` |
| 203 | polygon | `M1043.33,855.97 239.07,855.97 239.07,1204.1 1035.29,1204.1 1043.33,855.97` |
| 204 | polygon | `M1063.31,857.06 1063.31,1204.61 1803.22,1204.61 1803.22,861.08 1063.31,857.06` |

**Note:** 302 on the back view currently uses the same front path — no separate back SVG path exists yet. If the back render shows 302 in a different position, a new path is needed.

---

## Component Architecture: SyncedViewer.jsx

### Core concept
- Outer `div` with `height: dynamicHeight` = `100vh + n * 150px` (n = filtered apartment count)
- Inner `div` with `position: sticky; top: 0; height: 100vh` — stays pinned while parent scrolls
- Scroll progress maps `-rect.top / totalScrollable` → `activeIndex`
- `activeIndex` drives: overlay opacity on building image, card scale/opacity, SVG hover state

### Key derived data splits
```
apartments (all from JSON)
  └── sideOverlayItems  — all on current side incl. entrance (showCard: false)
        └── sideApartments  — card-eligible only (showCard !== false)
              └── filteredApartments  — after category filter applied
```

### Entry blink sequence
When viewport hits the sticky boundary: scroll locks for 1.333s, CSS blink animation plays on all overlays, then releases. Fires once per entry direction (resets on exit).

### Filter/view transition (`executeSmoothTransition`)
1. Fade out cards (opacity 0)
2. Apply new filter/view state + reset `activeIndex` to 0
3. Scroll to `window.scrollY + rect.top` (entry boundary — NOT page top, fixed in session 1)
4. Fade cards back in

### SVG path types
The component handles three SVG shape types via `resolvePathD()`:
- `svgType: "polygon"` → converts space-separated points to M…L…Z path
- `svgType: "path"` → uses `svgPath` directly
- no svgType → treated as path d string

### 302 dual overlay logic
```js
const overlayUrl = apt.side === "mindketto"
    ? (isFrontView ? apt.overlayUtca : apt.overlayUdvar) || apt.overlay
    : apt.overlay
```

### Entrance (passive overlay)
- Never gets `activeIndex`, never rendered as a card, never gets SVG hitbox
- Participates in blink animation as `doubleBlinkInactive`
- Always `opacity: 1` outside of blink (no active state, never goes to 0)

### Property controls exposed in Framer
`dataUrl`, `frontImage`, `backImage`, `imageMaxWidth`, `imageAspectRatio`, `imageOffsetY`, `imageWidth`, `imageHeight`, `filterOptions`, `accentColor`, `activeButtonColor`, `inactiveButtonColor`, `activeTextColor`, `inactiveTextColor`, `cardBg`, `cardBgActive`, `instructionText`, `frontViewText`, `backViewText`, `allFilterText`

---

## Current Status (end of Session 1)

### ✅ Working
- JSON fetch on mount — loads immediately
- Building image renders with front/back toggle
- Cards render from JSON data with floorplan thumbnails, m² values, arrow links
- Scroll-driven active index — synced between cards and building overlays
- Filter bar with view toggle + category filters
- Filter transition (smooth fade + scroll to entry boundary)
- Entrance as passive overlay
- 302 dual overlay (utca/udvar)
- SVG hitboxes for hover interaction
- Blink entry animation

### 🔧 Known issues / next to fix
1. **Next section overlap** — the section below the component starts to appear before all cards are scrolled through. Likely a Framer layout issue: the parent section containing SyncedViewer needs **"Fit Content"** height, not a fixed height. The `willChange: "transform"` bug was already removed (that was breaking sticky).
2. **Card design** — current card design (code-rendered) is considered placeholder. User wants to redesign. Agreed approach: build an interactive preview artifact in Claude chat first (showing all states: active, inactive, hover), approve design, then swap into component. Reference: the original design had a pill shape with strong left number block, glassmorphic bg, Beltér | Terasz columns, arrow circle.
3. **"Garázs" in filter** — appears in the UI filter bar but no garage units exist in the dataset. Remove from `filterOptions` in Framer property controls.
4. **Scroll per item** — currently 150px per card. User may want to tune this.
5. **302 back SVG path** — currently uses front path on back view. If back render places 302 differently, needs its own path.
6. **Make.com pipeline** — not yet set up. Blueprint needed: Airtable → Make → GitHub API to auto-update apartments.json when client edits data.
7. **Cookie consent** — user asked if GDPR cookie consent is needed. Answer: the component itself doesn't set cookies or track users. Whether the site needs a cookie banner depends on other Framer integrations (analytics, etc.), not this component.

### 🎨 Design notes
- Accent color: `#4B000F` (deep burgundy)
- Background: dark brownish-red (from Framer site theme)
- Cards: glassmorphic, white text on dark bg
- Filter bar: glassmorphic pill, `backdrop-filter: blur(12px)`
- Building renders: 2048×2048 SVG coordinate space, rounded corners `borderRadius: 36px`

---

## Workflow Notes

- User pastes component code directly into Framer's code component editor
- GitHub Desktop used for commits (user is not comfortable with terminal)
- Always output **full file** ready to paste — no diffs
- Keep one long conversation per component — context is everything
- User's GitHub username: `UnbuiltMarket`
- Framer site URL: `szechenyiresidence.framer.website`
