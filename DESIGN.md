---
name: TutorBridge
description: A working school marketplace for Georgia, dressed in Georgian cloisonné enamel.
colors:
  page: "#f6f4ee"
  tint: "#eeece5"
  line: "#e2e2e7"
  edge: "#858ea6"
  muted: "#4f5874"
  ink: "#141c3a"
  surface: "#ffffff"
  brand: "#1d2f6f"
  brand-dark: "#14224f"
  brand-soft: "#e6e9f4"
  on-brand: "#c9d2f0"
  gold: "#c9a227"
  gold-deep: "#a5831a"
  danger: "#a32b22"
  danger-soft: "#fbeae8"
  wait: "#7a5200"
  wait-soft: "#fbf0d9"
  done: "#1f6b43"
  done-soft: "#e3f1e8"
  math: "#0b7375"
  physics: "#b3263e"
  chemistry: "#b4531a"
  biology: "#1f66a8"
  english: "#2f7d4f"
  georgian: "#8b1e5c"
  history: "#6f6414"
  programming: "#6a3fa0"
typography:
  display:
    fontFamily: "Noto Serif Georgian, Georgia, serif"
    fontSize: "4.5rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Noto Serif Georgian, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Noto Serif Georgian, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.375
  body:
    fontFamily: "Noto Sans Georgian, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  lead:
    fontFamily: "Noto Sans Georgian, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Noto Sans Georgian, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
rounded:
  cell: "3px"
  sm: "4px"
  md: "6px"
  lg: "12px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.surface}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.brand-dark}"
  button-quiet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-quiet-hover:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand}"
  button-danger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.danger}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-gold:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
  shell:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
  tab-bar:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    height: "64px"
  badge:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
  status-pending:
    backgroundColor: "{colors.wait-soft}"
    textColor: "{colors.wait}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  status-approved:
    backgroundColor: "{colors.done-soft}"
    textColor: "{colors.done}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  status-rejected:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  subject-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "0 14px"
    height: "40px"
---

# Design System: TutorBridge

## Overview

**Creative North Star: "Georgian Cloisonné Enamel"**

TutorBridge is a working school marketplace, not a brochure. It borrows from Georgian cloisonné enamel its palette, its density and one signature move, and keeps layout and controls standard. A cobalt shell carries the site's chrome. A thin gold wire runs under it and around every enamel cell. Below the shell sits a warm light ground, where white cards hold the facts a student or teacher needs.

Each school subject owns one fired enamel colour at full strength. That colour marks the subject everywhere: the cell beside its name, the seats taken in a class, and the wash behind a timetable block. Gold is never fired into text; it is the wire that separates and outlines. Students and teachers are served equally, and Georgian and English share one pair of type families, so the two languages look alike. Georgian is the default language; English is one click away.

The world rejects the white SaaS card grid with a generic teal accent that it replaced, and it rejects busyness: one authored motion, one signature move, no decoration that does not carry data. No invented photos, logos, testimonials or numbers appear anywhere.

**Key Characteristics:**
- Cobalt shell (header and phone tab bar) closed by a 2px gold wire rule.
- Warm light ground with one seven-step neutral ramp tinted toward cobalt.
- One enamel colour per subject, each at least 4.5:1 on white.
- Seats drawn as cloisonné cells: gold walls, taken places fired in the subject colour.
- Serif headings, sans everything else, both Noto Georgian families.
- Flat surfaces; depth only on hover and in the phone menu.

## Colors

A cobalt and gold enamel frame around a warm paper ground, with eight subject enamels as the only saturated colours inside it.

### Primary
- **Cobalt Enamel** (#1d2f6f): The shell (header, tab bar), primary buttons, links, focus rings, text selection, form accent and caret.
- **Deep Cobalt** (#14224f): Primary button hover.
- **Cobalt Wash** (#e6e9f4): Quiet button hover, gold button hover.
- **Cobalt Mist** (#c9d2f0): Text and links resting on the cobalt shell; white marks the current page.

### Secondary
- **Gold Wire** (#c9a227): The 2px rule under the header and over the tab bar, the current-page underline, link underlines, the card hover border, the focus ring on the shell, the Sign up button's 1px rim, the bridge mark's strokes, and the count badge fill on cobalt (with ink text).
- **Deep Gold Wire** (#a5831a): The walls of enamel cells and seat grids, where the wire sits on white.

### Tertiary: Subject Enamels
Each is set through `--c` by `enamel(subject)` and passes 4.5:1 on white, so it may also colour the subject name.
- **Maths Teal** (#0b7375)
- **Physics Crimson** (#b3263e)
- **Chemistry Orange** (#b4531a)
- **Biology Blue** (#1f66a8)
- **English Green** (#2f7d4f)
- **Georgian Wine** (#8b1e5c)
- **History Olive-Gold** (#6f6414): darker and greener than Chemistry Orange so the two never read as one.
- **Programming Violet** (#6a3fa0)

### Neutral
- **Paper Ground** (#f6f4ee): Page background, scrollbar track.
- **Tint** (#eeece5): Menu item hover, the "removed" status fill.
- **Line** (#e2e2e7): Card borders, dividers inside cards, subject chip borders.
- **Edge** (#858ea6): Input borders, quiet button borders, empty-state dashes, scrollbar thumb.
- **Muted Ink** (#4f5874): Secondary text, placeholders.
- **Ink** (#141c3a): Body text and headings.
- **White** (#ffffff): Card, input and button surfaces.

### Status
- **Waiting** (#7a5200 on #fbf0d9), **Done** (#1f6b43 on #e3f1e8), **Danger** (#a32b22 on #fbeae8): application and sponsorship status pills, invalid inputs, danger buttons.

### Named Rules
**The Gold Is Wire Rule.** Gold only outlines, rules, underlines, or fills a badge on cobalt that carries ink text. Gold never colours text.

**The One Enamel Per Subject Rule.** A subject's colour comes only from its `--color-<subject>` token through `enamel()`. English is green and Biology is blue; History is olive-gold, kept apart from Chemistry orange. Never introduce a second colour for a subject.

**The Frame Holds the Cobalt Rule.** Cobalt fills only the shell and primary buttons. Inside the page, saturated colour belongs to subjects and status.

## Typography

**Display Font:** Noto Serif Georgian (Georgia, serif), headings only, bold.
**Body Font:** Noto Sans Georgian (system-ui, sans-serif), everything else.

Both families cover Latin and Georgian, so the two languages share one voice. Numbers that line up (seats, times, counts) use tabular figures.

### Hierarchy
- **Display** (600, 4.5rem desktop / 2.5rem phone, line-height 1.1, -0.01em, balanced): The home page title only.
- **Headline** (600, 3rem desktop / 2.25rem phone, line-height 1.2, -0.01em, balanced): Every page `h1`.
- **Title** (700, 1.25rem, leading snug): `h2` section titles, card titles. The wordmark is larger (1.375rem on phones, 1.5rem up), and home subject headings are 1.5rem to 1.875rem in the subject colour.
- **Lead** (400, 1.125rem): The home intro and a class's goal (semibold there), max 42rem measure.
- **Body** (400, 0.875rem): Card text, buttons (600), nav links (600). Inputs use 1rem on phones to stop zoom.
- **Label** (600, 0.75rem): Status pills, badges, sponsor lines; tab bar labels at 11px.

## Layout

Content sits in one centred column (max 72rem, 16px side padding), 32px from the shell on phones and 40px from 640px up. Sections are 48px apart with a 20px gap under their title row. Cards sit in a grid with 16px gaps: one column, two from 640px, three from 1024px. Breakpoints are Tailwind defaults (640px `sm`, 1024px `lg`).

On phones a signed-in person gets a 64px tab bar fixed at the bottom; `--tab-bar` reserves that height in page padding and in scroll padding, so a focused field never hides under it. From 640px up everything lives in the header.

## Elevation & Depth

Flat at rest. Surfaces separate by tone (paper ground, white card) and 1px lines, never by shadow.

**Shadow Vocabulary:**
- **Card lift** (`0 8px 24px -14px rgb(20 28 58 / 0.22)`): Class and teacher cards on hover, together with a gold border.
- **Menu float** (Tailwind `shadow-lg` tinted ink at 10%): The phone popover menu only.

**The Flat at Rest Rule.** Nothing casts a shadow until it is hovered or floats over content.

## Shapes

Gently rounded and consistent: 6px on buttons and inputs, 12px on cards, empty states and panels, 8px on the phone menu, 4px on status pills, 3px on seat grids, 3px on single enamel cells. Pills (fully round) are reserved for the subject chips on home and the count badge.

The signature form is the enamel cell: a 14px square, 1px deep-gold wall, white when empty, fired in `--c` when filled. Seat grids set cells edge to edge (18px wide, one row up to 12, larger classes in equal rows) so neighbours share one gold wall, like cloisonné. A 1px gold rule opens the home page's audience band.

## Components

### Buttons
Plain, confident, one weight.
- **Primary** (`.btn`): cobalt fill, white 14px semibold text, 6px radius, 40px min height (44px for the home hero pair), 8px 16px padding; hover deep cobalt; disabled 60% opacity; busy shows a progress cursor.
- **Quiet** (`.btn-quiet`): white, Edge border, ink text; hover cobalt border, Cobalt Wash fill, cobalt text.
- **Danger** (`.btn-danger`): white, Line border, danger text; hover danger border and soft danger fill.
- **Gold** (`.btn-gold`): the only button on the cobalt shell (Sign up). White, 1px Gold Wire border, ink text; hover Cobalt Wash.

### Links
`.link`: cobalt semibold text with a 1px gold underline 5px below; hover turns the underline cobalt.

### Inputs
`.input`: white, Edge border, 6px radius, 40px min height, 8px 12px padding; hover cobalt border; invalid gets a danger border and soft danger fill. Focus is the global 2px cobalt outline at 2px offset.

### Cards
Class and teacher cards: white, 1px Line border, 12px radius, 20px padding (24px from 640px), the whole card one link (stretched title link). Top to bottom: subject mark with grade or city, serif title, teacher, seat grid, a Line-divided next lesson block, sponsor names. Hover: gold border and card lift.

### Subject Mark
A fired enamel cell plus the subject name in its enamel colour, 14px semibold. The same mark appears on cards, detail pages and timetable entries.

### Seats (Signature Component)
One cell per place, cells sharing gold walls; taken places fired in the subject colour, free places white, then "n of m places" in muted tabular text. The grid is decorative; the sentence carries the meaning.

### Subject Chips
Home only: white pill, Line border, cell plus name, 40px high; hover border and text in the subject colour.

### Timetable Blocks
`.wash`: the subject colour at 10% over white (18% on hover), a 25% subject border, 6px radius.

### Status
Small 4px-radius pills: waiting amber, approved/accepted green, rejected/declined red, removed grey on Tint.

### Navigation
- **Shell header:** cobalt with a 2px gold bottom rule; gold bridge mark and serif wordmark; nav links Cobalt Mist, white on hover; the current page white with a 2px gold underline. Focus rings on the shell are gold. Nav links are 16px (15px on phones). The language switch is the flag of the other language, drawn as SVG, with the language name as its accessible label.
- **Phone tab bar:** cobalt, 2px gold top rule, 64px, icon over an 11px label; the current tab white with a gold icon.
- **Count badge:** Gold Wire fill, ink bold 12px tabular text, fully round, with a screen-reader label.
- **Phone menu:** a white popover, 8px radius, Line border, 44px items with Tint hover.

### Sponsors
A muted "Sponsored by" line followed by company names in ink semibold. Names are plain text: no generated logos.

### Empty State
Dashed Edge border, white at 60%, 12px radius, 24px padding, muted 14px text.

## Do's and Don'ts

### Do:
- **Do** colour a subject only through `enamel(subject)` and `var(--c)`.
- **Do** keep gold as wire: the 2px shell rule, 1px cell walls (#a5831a), 1px underlines, the 1px Sign up rim, the card hover border.
- **Do** put ink (#141c3a) text on any gold fill.
- **Do** use Noto Serif Georgian for headings and Noto Sans Georgian for everything else, in both languages.
- **Do** keep surfaces flat at rest and lift only on hover (`0 8px 24px -14px rgb(20 28 58 / 0.22)`).
- **Do** show sponsors as plain text names.
- **Do** reserve page bottom space with `--tab-bar` for anything near the bottom on phones.
- **Do** limit motion to the one notice arrival (450ms clip reveal, `cubic-bezier(0.16, 1, 0.3, 1)`), off under reduced motion.

### Don't:
- **Don't** set any text in gold.
- **Don't** give a subject a second colour, or swap English (green) and Biology (blue).
- **Don't** use cobalt fills inside the page except for primary buttons.
- **Don't** invent logos, photos, testimonials, users or numbers.
- **Don't** add decoration that carries no data; the result must never feel busy.
- **Don't** put a cobalt button on the cobalt shell; use the gold-rimmed white one.
