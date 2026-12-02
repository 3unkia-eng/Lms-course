# agent.md — LMS Design System v3.0.0

> Status: AI draft — awaiting review by the design system owner. Source of truth: Figma file Foundation (`fkI3mGHWAToov6nhyWUZx5`): components page `🟢 | components` (239:4895), screens page `🟣 | dashboard` (239:1782, flow 250:1945, UI states board 263:3431). Snapshot 2026-12-02. Generated from the same data as `tokens.css` and the live docs site. Do not edit by hand; regenerate.

## 0. How to use this file

- Read sections 1–3 before any design or code task. Look up exact numbers in sections 4–6. Never estimate a value that is listed here.
- Product UI is English, left-to-right. Font: Inter (token `font/family`).
- Work in small steps: one component or one screen per task. After each step, report what you changed.
- Every AI draft (design, code, docs) must be reviewed by the design system owner or the component owner before release. Mark output as `AI draft` until approved.
- 2026-12-02: `tokens.css`, `tokens.json` and the public docs site (https://lms-course-rho.vercel.app/docs/) are regenerated from this same 3.0.0 snapshot. The prototype keeps the removed 2.x component variables as deprecated aliases in `src/styles/tokens.ext.css` until its screens are migrated.

## 1. Hard rules (MUST)

1. Use tokens for 100% of fills, strokes, text colors, spacing, gaps, radii and type. Literal hex, rgb, px or font names in UI code or Figma layers = defect. Border widths come from `border width/default` (1) and `border width/thick` (2). Only exception: icon size 16/20px, which has no token yet.
2. In Figma, use instances of the components in section 5. Never detach. If a need is not covered, stop and request a change (section 7).
3. In code, use CSS variables from `tokens.css` (`var(--…)`). Pick the most specific level available: component token > semantic token. Never use primitive (`--colors-*`, `--spacing-*`) or theme-palette (`--brand-*`, `--neutral-*`) tokens directly in UI.
4. No shadows or elevation tokens (owner decision, 2026-12-01). Separate layers (Menu, Modal, Tooltip, Card, Toast) with a 1px border (`border/*`, `border width/default`) and a surface token (`surface/*`, `background/*`). Never add drop shadows, blur or effect styles.
5. Icons follow the state of their component. Every icon is one flattened `Vector` layer with a stroke bound to a token (icon/primary in the Icons page), so a colour override survives an icon swap. In each variant the icon colour is bound to that component's state token (e.g. `Button/disabled/foreground`, `Icon button/disabled/icon`, `Input/disabled/icon`); a disabled component never shows an icon in icon/primary. Never draw icons with fills or several layers, and never set icon colour by hand on an instance. In the default state an icon uses the same dark colour as its text (icon/primary = text/primary, black in light, white in dark); an outlined icon-only control (Icon button) uses that same colour for its border. Gray icons are not allowed in the default state; only brand/tone, inverse and disabled tokens may differ.
6. Hover and dark mode come from the semantic layer. Do not create new component tokens just for dark mode.
7. Separate interactive states (hover, focus) from functional states (disabled, error).
8. Names describe purpose, not look or screen. Forbidden in names: colors (blue), screens (login), looks (big). Lowercase everything except the component name (`Button/filled/brand/hover/background`, `surface/brand/subtle/default`). Follow the formula in 1a.
9. Exactly one filled brand Button per view.
10. Text contrast ≥ 4.5:1; large text (≥ 24px, or ≥ 18.66px bold), icons and control borders ≥ 3:1, checked in both light and dark.
11. Touch targets ≥ 44×44 for primary controls; never below 24×24 including the label hit area.
12. Text never wraps inside Button, Badge, Tab, Nav item; truncate with ellipsis or shorten.

### 1a. Token naming formula (since 3.0.0)

Component token = `Component/[type]/[priority]/[state]/property`. Each segment answers one question: which component, which variant (type), which priority/intent, in which state, which property. Leave a segment out only when it does not exist for that token (no state → no state segment).

| Segment | Values in this system |
|---|---|
| Component | Capitalised name: Button, Input, Nav item … |
| type | Appearance or part: filled (primary), outlined (secondary), ghost (tertiary), track, thumb, indicator, tooltip … |
| priority | Intent or tone: brand, neutral, danger, warning, info, success; primary/secondary for chart series |
| state | default, hover, pressed, focus, disabled, loading, error, read-only, placeholder, checked, unchecked, active, selected, completed, current, upcoming, on, off |
| property | background (fills), border (strokes), text, icon, foreground (text + icon), radius, size, width, height, padding/horizontal, padding/vertical, gap, opacity, thickness |

Examples: `Button/filled/brand/hover/background`, `Button/outlined/danger/border`, `Button/subtle/brand/hover/background` (shared by outlined + ghost), `Button/brand/focus/border`, `Input/error/text`, `Toggle/track/on/background`, `Checkbox/checked hover/background`.
Semantic tokens keep `category/role/[variant]/[state]` (e.g. `surface/brand/medium/hover`). A new variant (e.g. a new intent) adds tokens with the same structure and never touches existing ones.
Avoid: hardcoded values (`#315EF5`), random names (`blue-new-final-2`), component values inside global foundations (`primitive/button-blue`), numbers outside the scale (`space-13`), two tokens for one job (`text-dark` = `text-black`).

### 1b. States: shared and component-specific

Every interactive component has the five shared states: default, hover, pressed, focus, disabled. Others depend on what the component is. Each state is a Variant value and has its own tokens. Interactive states (hover, pressed, focus) are CSS states in code; functional states (disabled, loading, error, read-only, checked, selected) are props.

| Component | Shared | Specific | Missing in Figma today |
|---|---|---|---|
| Button | default, hover, pressed, focus, disabled | loading | — |
| Icon button | default, hover, pressed, disabled; focus = Boolean ring | — | — |
| Input | default, hover, focus, disabled (no pressed) | placeholder (empty), filled (= default with value), error, read-only | — |
| Checkbox | default, hover, pressed, disabled; focus = Boolean ring | checked, indeterminate | — |
| Toggle (switch) | default, hover, pressed, disabled; focus = Boolean ring | checked (on/off) | — |
| Tab | default, hover, pressed, disabled; focus = Boolean ring | active (selected) | — |
| Nav item | default, hover, pressed, disabled; focus = Boolean ring | active | — |

Platform: desktop has hover, pressed, focus (keyboard Tab) and selected. Mobile has no hover: tap, pressed and long press. Never hide information behind hover only.

### 1c. Build path for every new or changed component

1 Usage: where and why (one job). 2 States (1b). 3 Variants (Decisions, section 2). 4 Edge cases (1d). 5 Component tokens named by 1a. 6 Alias each to a semantic token, never a raw value or palette step. 7 Build in Figma with a variable on every property; anatomy layers named in English (Container, Label, Leading Icon, Helper Text); no 'Frame 12'. 8 Test in real conditions: long text, dark mode, red brand, mobile width, and LTR/RTL mirroring.

### 1d. Edge-case checklist (answer before release)

- Content: very short (Yes) and very long labels; long values, labels and error messages; numbers, emails and URLs.
- Size: every Size variant; tight space (truncate with ellipsis, never wrap Button/Badge/Tab/Nav item labels).
- State: every state in 1b, including loading and disabled.
- Context: light and dark background, inside Card, Form, Dialog and on mobile full width.
- Button: icon only (needs aria-label), leading icon, trailing icon, long label, tight space, loading, disabled.
- Input: prefix and suffix (icon or unit), long label (wraps above the field), long error (wraps below), long value (truncates in the field), LTR value inside RTL layout.
- Direction: the product is English/LTR, but build with start/end (not left/right) in auto layout and CSS logical properties; directional icons (arrows, chevrons) mirror in RTL; numbers, emails and URLs stay LTR.
Each solved edge case widens where the component can be reused (Card, Form → Mobile, Dark, Dialog).


## 2. Decisions (pick exactly one)

| Situation | Do |
|---|---|
| Structure or behavior changes | New component |
| Overall look changes, same structure | New variant |
| Small content change or showing/hiding a part | Property (Boolean, Text, Instance swap) |
| Optional icon or focus ring | Boolean + Instance swap, not a variant |
| Structural container (Card, Modal) | Slot |
| Base control (Input) | No slot; every state is a variant |
| Same combination of Core components in ≥ 3 places with fixed behavior | New Composite component |
| Combination used in 1–2 places | Compose instances on the screen; no new component |

### 2b. Core component families

| Family | Job | Built | Not built (backlog) |
|---|---|---|---|
| Actions | user does something | Button, Icon button, Menu item + Menu (dropdown), File upload | — |
| Inputs | user enters data | Input (Select = trailing chevron + Menu, Textarea = Multiline) | Slider, Date picker |
| Selection controls | user chooses | Checkbox, Radio, Toggle, Chip, TabsList | — |
| Feedback | system shows status | Badge, Spinner, Progress bar, Skeleton, Alert, Toast, Empty state, Modal | — |
| Navigation | user moves | Nav item, Tab, Link, Breadcrumb, Pagination, Step / Stepper, Sidebar, Accordion | Collapsed Sidebar |
| Display | shows information | Avatar, Card, Divider, Tooltip, Icon (Icons page), Stat card, charts, tables | — |

Build a backlog item only when a screen needs it, through the 1c path.

### 2c. Screens and layout (Figma)

- Desktop screens are 1440×1024, fixed, clip content. Sidebar fills the height; Main > Content fills and scrolls vertically when taller.
- No empty grey gaps: columns fill the frame height. Never use Spacer frames; use auto layout gap tokens.
- Screen background is background/primary (white in light). Cards use Card tokens; card gaps gap/lg 16; content padding padding/xl 24; sections layout/section gap 40.
- Divider = 1px rectangle filled with border/secondary, set to fill width; not a stroke on the parent.
- Text hierarchy: titles text/primary, body and labels text/secondary, captions and meta text/tertiary (on white or card only).
- Icons come from the Icons page (81:22), vectors flattened, 16 or 20 px, stroke bound to an icon/* or component icon token; after an instance swap re-check the icon colour.
- Motion (Gauge fill, Activity heatmap entrance) lives in the main component, plays once, and must be off with reduced motion.
- Every component has two boards next to the components board: `<Component> · Documentation` (pill header per emphasis, grid rows = size or intent × size, columns = states) and `<Component> · Usage examples` (3–4 small LMS contexts in Cards with ↳ callouts naming Appearance · Intent · Size · State). Each Documentation board ends with a **Usage** section (two cards: When to use / When not to use) and a **Do & Don't** section (Do card with a green bar `border/success` + check icon, Don't card with a red bar `border/error` + cancel icon, side by side), modelled on Material 3 guidelines. Edge cases live on the separate Edge case page as one `<Component> · Edge cases` board per component; every edge case is a Do card (instance on `surface/secondary/default`, linked to the component) and, where it applies, a Don't card next to it showing the wrong handling (text overflow, light colours on a dark surface, missing focus ring, left-aligned RTL). Inter only; every value bound to a token or text style.
- Every flow screen has its UI-state siblings on the UI states board: loading (Skeleton), empty (Empty state), error (Alert), success (Toast), and a mobile version.

### 2d. Responsive (breakpoints are tokens)

Collection `✨ Layout`: `breakpoint/md` = 768 (tablet starts), `breakpoint/lg` = 1280 (desktop starts), `layout/card min width` = 160, `layout/course card min width` = 280. Never hardcode a breakpoint; read the token (`--breakpoint-md`, `--breakpoint-lg`). Test widths: 320, 375, 767 | 768, 1024, 1279 | 1280, 1440, 1920.

| Part | Desktop ≥ 1280 | Tablet 768–1279 | Mobile < 768 |
|---|---|---|---|
| Sidebar | visible, 238 wide | hidden; Topbar `Show menu`=true opens it as a navigation drawer over `background/overlay` | hidden; same drawer |
| Topbar | search field right-aligned | menu button + search field | menu button + `Show search button`=true (search field hidden) |
| Page header | `Layout`=inline, breadcrumb on | inline | `Layout`=stacked: heading full width, actions full width below (gap/lg) |
| Gutters | padding/xl 24 | padding/xl 24 | padding/lg 16 |
| Stat cards | 4 in a row | 2 × 2 (Pair wraps, min `layout/card min width`) | 2 × 2; one column at 320. Never 3 + 1 |
| Course cards | grid, min `layout/course card min width` 280 | 2 columns | 1 column |
| Body / overview columns | 2 columns (main + 360 side) | stacked | stacked |
| Form rows with 2 fields | side by side | side by side | stacked, each field fills |
| Footer actions | right-aligned row | right-aligned row | stacked, full width, primary first |
| Stepper | label + description | `Show description`=false | `Show label`=false; current step title above |
| Activity table | all columns | all columns | `Show course`=false, `Show progress`=false on header and rows |
| Line chart | X label every 5 days | same | every other label |
| Session row | drag handle + badge | same | drag handle and Free preview badge hidden; title wraps |
| Modal | sm 400 / md 560 | same | fills the width minus 16 on each side |
| Toast | top right | top right | full width at the top, 16 margin, text wraps |

Figma pages: ` 📱 | responsive · tablet` (1090:12537) and ` 📱 | responsive · mobile` (1090:13142), 15 screens + leave modal + 3 navigation drawers each. Audit report: `figma-fixes/responsive/breakpoint-audit.md` (0 overflow issues at all 9 widths).


## 3. Tokens

Levels (a token may alias only lower levels; any brand or neutral color must go through `brand/*` or `neutral/*`, never straight to `colors/*`): **Primitive** (Global tokens, Type tokens) → **Theme palette** (Brand, Neutral) → **Semantic** (color, spacing, radius, typography, stroke) → **Component**.

CSS name = `--` + Figma name, lowercase, with `/`, space and `_` replaced by `-`. Example: `Nav item/active/background` → `--nav-item-active-background`.

Modes are HTML attributes on any element: `data-theme="dark"`, `data-brand="red-brand"`, `data-neutral="gray"`, `data-radius="none-radius"`, `data-font="new-font"`. Defaults: light, default brand, blue neutral, default radius, Inter. A nested element with one mode attribute resets the others; repeat all of them.

### 3.1 Semantic color (resolved, default brand & neutral)

| Token | CSS | Light | Dark |
|---|---|---|---|
| background/primary | `--background-primary` | #ffffff | #000000 |
| background/secondary | `--background-secondary` | #f3f4f6 | #111827 |
| background/tertiary | `--background-tertiary` | #e5e7eb | #1f2937 |
| background/brand | `--background-brand` | #6366f1 | #818cf8 |
| surface/primary/default | `--surface-primary-default` | #ffffff | #111827 |
| surface/primary/hover | `--surface-primary-hover` | #f9fafb | #1f2937 |
| surface/secondary/default | `--surface-secondary-default` | #f3f4f6 | #1f2937 |
| surface/secondary/hover | `--surface-secondary-hover` | #e5e7eb | #374151 |
| surface/tertiary/default | `--surface-tertiary-default` | #e5e7eb | #374151 |
| surface/tertiary/hover | `--surface-tertiary-hover` | #d1d5db | #4b5563 |
| surface/brand/subtle/default | `--surface-brand-subtle-default` | #e0e7ff | #312e81 |
| surface/brand/medium/default | `--surface-brand-medium-default` | #4f46e5 | #818cf8 |
| surface/brand/medium/hover | `--surface-brand-medium-hover` | #4338ca | #818cf8 |
| surface/error/soft/default | `--surface-error-soft-default` | #ffe9e6 | #68160e |
| surface/success/soft/default | `--surface-success-soft-default` | #e1f3de | #063e17 |
| surface/warning/soft/default | `--surface-warning-soft-default` | #ffebd4 | #4a2f00 |
| surface/info/soft/default | `--surface-info-soft-default` | #dbeafe | #1e3a8a |
| border/primary/default | `--border-primary-default` | #d1d5db | #374151 |
| border/primary/hover | `--border-primary-hover` | #9ca3af | #4b5563 |
| border/secondary | `--border-secondary` | #e5e7eb | #1f2937 |
| border/brand | `--border-brand` | #a5b4fc | #a5b4fc |
| border/error | `--border-error` | #e06f5f | #ff8a79 |
| border/success | `--border-success` | #689d6c | #82b885 |
| border/warning | `--border-warning` | #bd862e | #dba046 |
| border/info | `--border-info` | #3b82f6 | #60a5fa |
| text/primary | `--text-primary` | #000000 | #ffffff |
| text/secondary | `--text-secondary` | #4b5563 | #d1d5db |
| text/brand | `--text-brand` | #4f46e5 | #a5b4fc |
| text/error | `--text-error` | #80281e | #ffb4a8 |
| text/success | `--text-success` | #1d5128 | #a4d2a5 |
| text/warning | `--text-warning` | #624000 | #f3bd6f |
| text/info | `--text-info` | #1e40af | #93c5fd |
| text/inverse | `--text-inverse` | #ffffff | #000000 |
| icon/primary | `--icon-primary` | #000000 | #ffffff |
| icon/secondary | `--icon-secondary` | #374151 | #9ca3af |
| icon/brand | `--icon-brand` | #4f46e5 | #a5b4fc |
| icon/border | `--icon-border` | #d1d5db | #f3f4f6 |
| icon/error | `--icon-error` | #80281e | #ffb4a8 |
| icon/success | `--icon-success` | #1d5128 | #a4d2a5 |
| icon/warning | `--icon-warning` | #624000 | #f3bd6f |
| icon/info | `--icon-info` | #1e40af | #93c5fd |
| icon/inverse | `--icon-inverse` | #ffffff | #000000 |
| text/disabled | `--text-disabled` | #9ca3af | #6b7280 |
| background/overlay | `--background-overlay` | #0f121a7a | #000000a3 |
| border/focus | `--border-focus` | #4f46e5 | #a5b4fc |
| surface/brand/subtle/hover | `--surface-brand-subtle-hover` | #c7d2fe | #3730a3 |
| surface/error/medium/default | `--surface-error-medium-default` | #b65042 | #e06f5f |
| surface/error/medium/hover | `--surface-error-medium-hover` | #9d3d30 | #ff8a79 |
| surface/error/medium/pressed | `--surface-error-medium-pressed` | #80281e | #ffb4a8 |
| surface/error/soft/hover | `--surface-error-soft-hover` | #ffd6d0 | #80281e |
| surface/warning/medium/default | `--surface-warning-medium-default` | #dba046 | #dba046 |
| surface/warning/medium/hover | `--surface-warning-medium-hover` | #bd862e | #f3bd6f |
| surface/warning/medium/pressed | `--surface-warning-medium-pressed` | #97660a | #ffdaaa |
| surface/warning/soft/hover | `--surface-warning-soft-hover` | #ffdaaa | #624000 |
| surface/info/medium/default | `--surface-info-medium-default` | #2563eb | #3b82f6 |
| surface/info/medium/hover | `--surface-info-medium-hover` | #1d4ed8 | #60a5fa |
| surface/info/medium/pressed | `--surface-info-medium-pressed` | #1e40af | #93c5fd |
| surface/info/soft/hover | `--surface-info-soft-hover` | #bfdbfe | #1e40af |
| surface/success/medium/default | `--surface-success-medium-default` | #477b4d | #689d6c |
| surface/success/medium/hover | `--surface-success-medium-hover` | #34673b | #82b885 |
| surface/success/medium/pressed | `--surface-success-medium-pressed` | #1d5128 | #a4d2a5 |
| surface/success/soft/hover | `--surface-success-soft-hover` | #cae8c8 | #1d5128 |
| surface/brand/medium/pressed | `--surface-brand-medium-pressed` | #3730a3 | #a5b4fc |
| surface/tertiary/pressed | `--surface-tertiary-pressed` | #9ca3af | #6b7280 |
| text/warning inverse | `--text-warning-inverse` | #311e00 | #311e00 |
| background/inverse | `--background-inverse` | #111827 | #f3f4f6 |
| text/tertiary | `--text-tertiary` | #6b7280 | #9ca3af |
| surface/disabled | `--surface-disabled` | #e5e7eb | #374151 |
| surface/brand/strong/default | `--surface-brand-strong-default` | #a5b4fc | #4f46e5 |
| surface/brand/soft/default | `--surface-brand-soft-default` | #eef2ff | #1e1b4b |

### 3.2 Spacing

| Token | CSS | px |
|---|---|---|
| padding/none | `--padding-none` | 0 |
| gap/2xs | `--gap-2xs` | 4 |
| gap/xs | `--gap-xs` | 6 |
| gap/sm | `--gap-sm` | 10 |
| gap/md | `--gap-md` | 12 |
| gap/lg | `--gap-lg` | 16 |
| gap/xl | `--gap-xl` | 24 |
| padding/xs | `--padding-xs` | 4 |
| padding/sm | `--padding-sm` | 8 |
| padding/md | `--padding-md` | 12 |
| padding/lg | `--padding-lg` | 16 |
| padding/xl | `--padding-xl` | 24 |
| layout/section gap | `--layout-section-gap` | 40 |

Global scale (`spacing/n` = n × 4px; only the steps in use are kept): 0=0, 0_5=2, 1=4, 1_5=6, 2=8, 2_5=10, 3=12, 4=16, 6=24, 7=28, 8=32, 10=40, 28=112, 36=144.

### 3.3 Radius

| Token | CSS | px (Default) | px (None radius) |
|---|---|---|---|
| radius/none | `--radius-none` | 0 | 0 |
| radius/xs | `--radius-xs` | 4 | 0 |
| radius/sm | `--radius-sm` | 8 | 0 |
| radius/md | `--radius-md` | 12 | 0 |
| radius/lg | `--radius-lg` | 16 | 0 |
| radius/full | `--radius-full` | 999 | 999 |

### 3.4 Typography

Family: `font/family` → Inter (mode `new font` → Roboto Mono). Sizes px: xs=12, sm=14, base=16, lg=18, xl=20, 2xl=24, 3xl=30, 4xl=36, 5xl=48, 6xl=60, 7xl=72, 8xl=96, 9xl=128.
Line heights px: 1=16, 2=20, 3=24, 4=28, 5=32, 6=36, 7=40, 8=48, 10=60, 11=72, 12=96, 13=128.
Weights: thin=100, extralight=200, light=300, normal=400, medium=500, semibold=600, bold=700, extrabold=800, black=900.
Styles used by components: 20/32 semibold (page title), 16/24 semibold (card/course title), 14/20 medium (labels, buttons, nav, tabs), 14/20 semibold (step and session titles), 14/20 regular (values, descriptions), 12/16 medium (badge, avatar), 12/16 regular (helper, meta). Text colour: titles text/primary, subtitles/labels/helper text/secondary, captions/meta/axis text/tertiary (white or card surfaces only).

## 4. Contrast facts (computed)

| Pair | Light | Dark |
|---|---|---|
| Button/filled/foreground on Button/filled/brand/default/background | 6.29 | 7.04 |
| Button/filled/neutral/foreground on Button/filled/neutral/default/background | 16.96 | 10.31 |
| Button/filled/foreground on Button/filled/danger/default/background | 4.98 | 6.61 |
| Button/filled/warning/foreground on Button/filled/warning/default/background | 6.94 | 6.94 |
| Button/filled/foreground on Button/filled/info/default/background | 5.17 | 5.71 |
| Button/filled/foreground on Button/filled/success/default/background | 4.99 | 6.63 |
| Button/subtle/brand/foreground on background/primary | 6.29 | 10.53 |
| Button/subtle/danger/foreground on background/primary | 9.37 | 12.35 |
| Button/disabled/foreground on Button/disabled/background | 2.05 | 2.13 |
| Badge/draft/text on Badge/draft/background | 8.03 | 7.26 |
| Badge/published/text on Badge/published/background | 8.0 | 7.22 |
| Badge/info/text on Badge/info/background | 5.1 | 5.73 |
| Badge/neutral/text on Badge/neutral/background | 6.87 | 9.96 |
| Avatar/text on Avatar/background | 5.1 | 5.73 |
| Icon button/icon on Icon button/default/background | 21.0 | 21.0 |
| Icon button/border on Icon button/default/background | 1.47 | 2.04 |
| Input/value/text on Input/default/background | 21.0 | 21.0 |
| Input/placeholder/text on Input/default/background | 4.83 | 8.27 |
| Input/error/text on background/primary | 9.37 | 12.35 |
| Input/default/border on Input/default/background | 1.47 | 2.04 |
| Toggle/thumb/background on Toggle/track/on/background | 6.29 | 7.04 |
| Toggle/track/off/background on background/primary | 1.47 | 2.78 |
| Checkbox/icon on Checkbox/checked/background | 6.29 | 7.04 |
| Checkbox/unchecked/border on Checkbox/unchecked/background | 1.47 | 2.04 |
| Tab/active/text on Tab/active/background | 6.29 | 10.53 |
| Tab/default/text on background/primary | 7.56 | 14.25 |
| Nav item/default/foreground on Sidebar/background | 6.76 | 10.85 |
| Nav item/active/foreground on Nav item/active/background | 6.29 | 8.9 |
| Step/indicator/icon on Step/indicator/completed/background | 6.29 | 7.04 |
| Step/indicator/current/text on Step/indicator/current/background | 5.1 | 5.73 |
| Step/indicator/upcoming/text on Step/indicator/upcoming/background | 6.87 | 9.96 |
| text/primary on surface/primary/default | 21.0 | 17.74 |
| text/secondary on surface/primary/default | 7.56 | 12.04 |
| Step/title/text on surface/primary/default | 21.0 | 17.74 |
| text/tertiary on surface/primary/default | 4.83 | 6.99 |
| Course card/cover/icon on background/primary | 6.29 | 10.53 |
| Session row/index/text on Session row/index/background | 5.1 | 5.73 |
| text/primary on surface/info/soft/default | 17.21 | 10.36 |
| text/secondary on surface/warning/soft/default | 6.51 | 8.39 |
| icon/error on surface/error/soft/default | 8.06 | 7.22 |
| text/primary on surface/success/soft/default | 18.08 | 12.29 |
| text/brand on surface/primary/default | 6.29 | 8.9 |
| icon/warning on surface/primary/default | 9.32 | 10.41 |
| text/primary on Table header/background | 17.04 | 11.42 |
| Heatmap cell/level 4/background on surface/primary/default | 4.47 | 5.95 |
| Heatmap cell/level 2/background on surface/primary/default | 1.49 | 1.79 |
| Gauge/indicator/background on Gauge/track/background | 3.61 | 3.46 |
| Spinner/foreground on background/primary | 21.0 | 21.0 |
| Chart column/tooltip/text on Chart column/tooltip/background | 17.74 | 19.08 |
| Chart column/primary/default/background on surface/primary/default | 4.47 | 5.95 |
| Progress bar/indicator/background on Progress bar/track/background | 3.61 | 3.46 |
| Radio/dot/background on Radio/checked/background | 6.29 | 7.04 |
| Radio/unchecked/border on Radio/unchecked/background | 1.47 | 2.04 |
| Chip/selected/foreground on Chip/selected/background | 5.1 | 5.73 |
| Chip/unselected/foreground on Chip/unselected/background | 21.0 | 21.0 |
| Menu item/default/foreground on background/primary | 21.0 | 21.0 |
| Menu item/danger/foreground on Menu item/danger/hover/background | 8.06 | 7.22 |
| Tooltip/foreground on Tooltip/background | 17.74 | 19.08 |
| Link/default/foreground on background/primary | 6.29 | 10.53 |
| Divider/label/text on background/primary | 4.83 | 8.27 |
| text/primary on background/primary | 21.0 | 21.0 |
| text/secondary on background/primary | 7.56 | 14.25 |
| File upload/title/text on File upload/background | 21.0 | 21.0 |
| File upload/error/text on File upload/background | 9.37 | 12.35 |
| Accordion/title/text on Accordion/background | 21.0 | 21.0 |
| Page item/active/foreground on Page item/active/background | 5.1 | 5.73 |
| Breadcrumb/default/foreground on background/primary | 7.56 | 14.25 |
| Breadcrumb/current/foreground on background/primary | 21.0 | 21.0 |
| Line chart/line/border on surface/primary/default | 1.99 | 8.9 |

## 5. Components

### Button (Core, Figma 246:1816, 216 variants)

Triggers an action. One Button = one action. Use for: Actions on a page, form or dialog (Save draft, Publish course, Add session, Delete). Not for: Navigation between pages (use Nav item or a link). Toggling a setting (use Toggle).

- **size**: md: height 44 · sm: height 32; hug width; outlined keeps a 1px border inside the same height
- **padding**: md: Button/md/padding/horizontal → padding/lg 16, vertical → padding/md 12 · sm: padding/md 12, spacing/1_5 6
- **gap**: gap/xs 6
- **radius**: Button/radius → radius/md = 12
- **type**: label/md: 16 / 20 Medium (Inter)
- **properties**: `Label` Text = Button (any string); `Leading icon` Boolean = false (true / false); `Leading icon swap` Instance swap = plus (any icon from Icons page); `Trailing icon` Boolean = false (true / false); `Trailing icon swap` Instance swap = arrow-right-01 (any icon from Icons page); `Appearance` Variant = filled (filled (primary) / outlined (secondary) / ghost (tertiary)); `Intent` Variant = brand (brand (Main) / neutral, danger, warning, info, success (Secondary)); `Size` Variant = md (md / sm); `State` Variant = default (default / hover / pressed / focus / loading / disabled)
- **anatomy**: Container → Button/{appearance}/{intent}/{state}/background, Button/{appearance}/{intent}/{state}/border; Leading Icon → Button/{appearance}/{intent}/foreground; Label → Button/{appearance}/{intent}/foreground; Trailing Icon → Button/{appearance}/{intent}/foreground; Spinner → Button/{appearance}/{intent}/foreground; Focus Ring → Button/{intent}/focus/border, Focus ring/opacity, Focus ring/radius, Focus ring/width
- **tokens** (light / dark): `--button-filled-brand-default-background` #4f46e5/#818cf8; `--button-filled-brand-hover-background` #4338ca/#818cf8; `--button-filled-foreground` #ffffff/#000000; `--button-filled-neutral-default-background` #e5e7eb/#374151; `--button-filled-neutral-hover-background` #d1d5db/#4b5563; `--button-radius` 12px; `--button-filled-neutral-foreground` #000000/#ffffff; `--button-subtle-brand-foreground` #4f46e5/#a5b4fc; `--button-outlined-brand-border` #a5b4fc/#a5b4fc; `--button-subtle-brand-hover-background` #e0e7ff/#312e81; `--button-outlined-neutral-default-border` #e5e7eb/#1f2937; `--button-outlined-neutral-hover-border` #9ca3af/#4b5563; `--button-subtle-neutral-foreground` #000000/#ffffff; `--button-outlined-neutral-hover-background` #f9fafb/#1f2937; `--button-disabled-background` #e5e7eb/#374151; `--button-disabled-foreground` #9ca3af/#6b7280; `--button-filled-brand-pressed-background` #3730a3/#a5b4fc; `--button-subtle-brand-pressed-background` #c7d2fe/#3730a3; `--button-filled-neutral-pressed-background` #9ca3af/#6b7280; `--button-subtle-neutral-pressed-background` #e5e7eb/#374151; `--button-filled-danger-default-background` #b65042/#e06f5f; `--button-filled-danger-hover-background` #9d3d30/#ff8a79; `--button-filled-danger-pressed-background` #80281e/#ffb4a8; `--button-subtle-danger-hover-background` #ffe9e6/#68160e; `--button-subtle-danger-pressed-background` #ffd6d0/#80281e; `--button-outlined-danger-border` #e06f5f/#ff8a79; `--button-subtle-danger-foreground` #80281e/#ffb4a8; `--button-filled-warning-default-background` #dba046/#dba046; `--button-filled-warning-hover-background` #bd862e/#f3bd6f; `--button-filled-warning-pressed-background` #97660a/#ffdaaa; `--button-filled-warning-foreground` #311e00/#311e00; `--button-subtle-warning-hover-background` #ffebd4/#4a2f00; `--button-subtle-warning-pressed-background` #ffdaaa/#624000; `--button-outlined-warning-border` #bd862e/#dba046; `--button-subtle-warning-foreground` #624000/#f3bd6f; `--button-filled-info-default-background` #2563eb/#3b82f6; `--button-filled-info-hover-background` #1d4ed8/#60a5fa; `--button-filled-info-pressed-background` #1e40af/#93c5fd; `--button-subtle-info-hover-background` #dbeafe/#1e3a8a; `--button-subtle-info-pressed-background` #bfdbfe/#1e40af; `--button-outlined-info-border` #3b82f6/#60a5fa; `--button-subtle-info-foreground` #1e40af/#93c5fd; `--button-filled-success-default-background` #477b4d/#689d6c; `--button-filled-success-hover-background` #34673b/#82b885; `--button-filled-success-pressed-background` #1d5128/#a4d2a5; `--button-subtle-success-hover-background` #e1f3de/#063e17; `--button-subtle-success-pressed-background` #cae8c8/#1d5128; `--button-outlined-success-border` #689d6c/#82b885; `--button-subtle-success-foreground` #1d5128/#a4d2a5; `--button-disabled-border` #e5e7eb/#1f2937; `--button-brand-focus-border` #4f46e5/#818cf8; `--button-md-padding-horizontal` 16px; `--button-md-padding-vertical` 12px; `--button-sm-padding-horizontal` 12px; `--button-sm-padding-vertical` 6px; `--button-neutral-focus-border` #4b5563/#d1d5db; `--button-danger-focus-border` #b65042/#e06f5f; `--button-warning-focus-border` #dba046/#dba046; `--button-info-focus-border` #2563eb/#3b82f6; `--button-success-focus-border` #477b4d/#689d6c; `--button-ghost-neutral-hover-background` #f3f4f6/#1f2937
- **must**: Use a native <button> element; type="button" unless it submits a form. Keyboard: Tab to focus, Enter and Space activate. Visible focus ring (State=focus): 2px ring in Button/focus/<intent>/border at Focus ring/opacity (50%), 2px gap, radius Focus ring/radius. In code: a ::after ring on :focus-visible using those variables. Loading: keep the button width, set aria-busy="true" and keep the label for screen readers (visually hidden). Disabled: use the disabled attribute and keep the label readable; explain why nearby if the reason is not obvious. md height 44 meets the 44×44 touch target; sm 32 is for desktop-dense areas only.
- **do**: Use exactly one filled brand Button per view (e.g. Publish course). Write labels as verb + object: "Add session". Pair a filled brand with an outlined neutral for Cancel/Back. Use Intent=danger for destructive actions (Delete course).
- **never**: Don't detach the Button to change its color. Pick another Intent instead. Don't use two filled brand Buttons side by side. Don't use warning/info/success Intents for the main action of a page; they are for contextual actions inside alerts and banners.
- **limits**: 2026-12-01 cleanup: removed 360 hidden, unbound Focus ring and Spinner layers from variants that never show them (984 nodes left in the set); layer renamed Focus Ring → Focus ring. The old backyard Button set (20:402, Type × appreance, 8 variants) was deleted after its 48 instances were swapped to this set (filled/outlined, primary→brand, secondary→neutral, md, default). Long labels: Button hugs its text; above ~24 characters rewrite the label rather than wrap it. Labels never wrap to two lines. Loading keeps the width of the label so the layout does not jump. Outlined brand keeps border/brand on hover and changes only the background.

### Badge (Core, Figma 246:1825, 4 variants)

Shows a short, read-only status such as Draft or Published. Use for: Course and session status, counts that do not need interaction. Not for: Anything clickable (use Tab or Button). Long text.

- **size**: height 24, hug width
- **padding**: padding/xs 4 · padding/sm 8
- **gap**: 0
- **radius**: Badge/radius → radius/full = 999
- **type**: 12 / 16 Medium
- **properties**: `Label` Text = Draft (any string); `Status` Variant = draft (draft / published / info / neutral)
- **anatomy**: Container → Badge/{status}/background; Label → Badge/{status}/text
- **tokens** (light / dark): `--badge-draft-background` #ffebd4/#4a2f00; `--badge-draft-text` #624000/#f3bd6f; `--badge-published-background` #e1f3de/#063e17; `--badge-published-text` #1d5128/#a4d2a5; `--badge-info-background` #e0e7ff/#312e81; `--badge-info-text` #4f46e5/#a5b4fc; `--badge-neutral-background` #f3f4f6/#1f2937; `--badge-neutral-text` #4b5563/#d1d5db; `--badge-radius` 999px
- **must**: Badge is not interactive: no tabindex, no hover. Color is never the only signal: the label always names the status. If the badge updates live, announce it with a polite live region in the parent.
- **do**: Use draft for unpublished courses and published for live ones. Keep the label to one word.
- **never**: Don't add icons by detaching. Request a property instead. Don't invent new colors per screen; map new statuses to the 4 existing ones first.
- **edge cases (Do / Don't, board `Badge · Edge cases`)**: Do: Long label (keep to 1–2 words); Short label; With a count; Next to a title; Dark mode; RTL. Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Badge · Documentation; edge cases board: Badge · Edge cases on the Edge case page (long label, all statuses, dark, RTL) and Badge · Usage examples. Max label length ~16 characters; beyond that, truncate in code with title attribute. Dark mode (since 1.1.0): status surfaces use the 900 step and text the 300 step, so badges stay above 5.2:1.

### Avatar (Core, Figma 246:1830, 3 variants)

Represents a person with their initials. Use for: Instructor and student identity in Topbar, Sidebar user row, lists. Not for: Course or brand images (use Course card cover).

- **size**: sm 32 (Avatar/sm/size → spacing/8) · md 40 (Avatar/md/size → spacing/10) · lg 46 (Avatar/lg/size, raw)
- **padding**: 0 (centered)
- **gap**: 0
- **radius**: Avatar/radius → radius/full
- **type**: 12 / 16 Medium
- **properties**: `Initials` Text = SK (1–2 letters); `Size` Variant = sm (sm / md / lg)
- **anatomy**: Container → Avatar/background; Initials → Avatar/text
- **tokens** (light / dark): `--avatar-background` #e0e7ff/#312e81; `--avatar-text` #4f46e5/#a5b4fc; `--avatar-radius` 999px; `--avatar-sm-size` 32px; `--avatar-md-size` 40px; `--avatar-lg-size` 46px
- **must**: Decorative next to a visible name: aria-hidden="true". Alone: role="img" with aria-label set to the full name.
- **do**: Show the full name next to the Avatar wherever space allows. Use lg (46) in the Topbar and md (40) in lists; keep one size per list.
- **never**: Don't put more than 2 letters. Don't use it as a button without wrapping it in Icon button behaviour.
- **edge cases (Do / Don't, board `Avatar · Edge cases`)**: Do: One-word name → 1 letter; Wide letters still fit; With name and email; Group of learners (+N); Dark mode; RTL / Persian initials. Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Avatar · Documentation; edge cases board: Avatar · Edge cases on the Edge case page (one-letter and non-Latin initials, sizes, dark, RTL) and Avatar · Usage examples. No photo variant yet. Adding one is a minor release (new boolean 'Photo' + image fill). Non-Latin names: use the first two grapheme clusters.

### Icon button (Core, Figma 246:1837, 4 variants)

An action shown only as an icon, such as notifications or more options. Use for: Toolbar actions where the icon is universally understood (bell, more, close). Not for: Primary actions; anything where an icon alone is ambiguous.

- **size**: 46×46 (20 icon + 2×12 padding + 1px border)
- **padding**: padding/md 12
- **gap**: 0
- **radius**: radius/md = 12 (semantic; Icon button/radius token removed 2026-12-01 as unused)
- **type**: —
- **properties**: `Icon` Instance swap = bell (any icon); `State` Variant = default (default / hover / pressed / disabled); `Focus ring` Boolean = false (true / false)
- **anatomy**: Container → Icon button/{state}/background, Icon button/{state}/border; Icon → Icon button/icon
- **tokens** (light / dark): `--icon-button-default-background` #ffffff/#000000; `--icon-button-hover-background` #f9fafb/#1f2937; `--icon-button-border` #d1d5db/#374151; `--icon-button-icon` #000000/#ffffff; `--icon-button-pressed-background` #e5e7eb/#374151; `--icon-button-disabled-background` #f3f4f6/#1f2937; `--icon-button-disabled-icon` #9ca3af/#6b7280; `--icon-button-focus-border` #4f46e5/#a5b4fc; `--icon-button-hover-border` #4b5563/#d1d5db; `--icon-button-disabled-border` #d1d5db/#374151
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. aria-label is required and describes the action ("Open notifications"). Keyboard: Tab, Enter, Space. 46×46 exceeds the 44×44 target.
- **do**: Add a tooltip with the same text as aria-label. Use an icon everyone knows (bell, more, close) and keep it 20 px.
- **never**: Don't use for destructive actions without confirmation. Don't use an Icon button without a tooltip and aria-label.
- **edge cases (Do / Don't, board `Icon button · Edge cases`)**: Do: With Tooltip (names the action); Toolbar group; Toggle-like (menu open = pressed); Disabled at list end; Dark mode; RTL: directional icons mirror; Mobile: 46×46 already ≥ 44. Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Icon button · Documentation; edge cases board: Icon button · Edge cases on the Edge case page (tooltip, toolbar group, pressed (menu open), disabled, dark, RTL mirroring) and Icon button · Usage examples. border/secondary on background/primary is below 3:1; the icon, not the border, carries meaning.

### Input (Core, Figma 247:1844, 14 variants)

Lets people enter or pick a single value. Also covers Textarea (Multiline) and Select (Trailing icon = chevron). Use for: Course title, description, price, search, and dropdown pickers. Not for: Yes/no choices (use Toggle or Checkbox).

- **size**: width 320 (fills parent); field 46 high (1px border), 48 in focus (2px border); multiline field 112
- **padding**: Field: 12 all sides
- **gap**: gap/xs 6 between Label, Field, Helper; 10 inside Field
- **radius**: Input/radius → radius/md = 12
- **type**: Label 14/20 Medium · Value 14/20 Regular · Helper 12/16 Regular
- **properties**: `Label` Text = Label (string); `Show label` Boolean = true; `Value` Text = Value (string); `Helper text` Text = Helper text (string); `Show helper` Boolean = false; `Leading icon` Boolean = false; `Leading icon swap` Instance swap = search (icon); `Trailing icon` Boolean = false; `Trailing icon swap` Instance swap = chevron-down (icon); `Multiline` Variant = false (false / true); `State` Variant = default (default / placeholder / focus / error / disabled / read-only)
- **anatomy**: Label → Input/label/text; Field (Container) → Input/{state}/background, Input/{state}/border; Leading icon → Input/icon; Value / Placeholder → Input/value/text, Input/placeholder/text; Trailing icon → Input/icon; Helper text → Input/helper/text, Input/error/text
- **tokens** (light / dark): `--input-default-background` #ffffff/#000000; `--input-disabled-background` #f3f4f6/#1f2937; `--input-default-border` #d1d5db/#374151; `--input-focus-border` #a5b4fc/#a5b4fc; `--input-error-border` #e06f5f/#ff8a79; `--input-label-text` #000000/#ffffff; `--input-value-text` #000000/#ffffff; `--input-placeholder-text` #6b7280/#9ca3af; `--input-helper-text` #4b5563/#d1d5db; `--input-error-text` #80281e/#ffb4a8; `--input-icon` #000000/#ffffff; `--input-radius` 12px; `--input-disabled-foreground` #9ca3af/#6b7280; `--input-hover-border` #4b5563/#d1d5db; `--input-read-only-background` #f3f4f6/#1f2937; `--input-read-only-border` #e5e7eb/#1f2937; `--input-disabled-border` #d1d5db/#374151
- **must**: Every field has a visible <label for>. Placeholder never replaces the label. Error: aria-invalid="true" and aria-describedby pointing to the helper text. Error is shown by text, not only by the red border. Focus: border becomes 2px border/brand (State=focus variant, as in Figma). Select: use native <select> or a combobox with listbox semantics.
- **do**: Keep labels short and specific: "Course title". Use helper text for format hints ("Max 60 characters").
- **never**: Don't make a new 'Login Input' or 'Search Input' component. Use properties. Don't put a slot inside Input.
- **edge cases (Do / Don't, board `Input · Edge cases`)**: Do: Leading icon (search); Trailing icon (Select); Long label wraps above; Long error wraps below; Long value truncates; Email / URL stay LTR; Narrow width (200); Very short value; Suffix (trailing icon as unit); Dark mode; RTL layout (labels and text align right); LTR email inside RTL form. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: 2026-12-01: disabled Leading/Trailing icons now use Input/disabled/foreground (→ text/disabled, shared with disabled text); before, they stayed Input/icon. Field border now border/primary/hover (neutral/400 | neutral/600) at Sani request, 2026-12-01. Long values: single line scrolls horizontally; Multiline grows to max 5 lines then scrolls.

### Toggle (Core, Figma 247:1849, 8 variants)

Turns a setting on or off immediately. Use for: Settings that take effect at once (Free preview, Allow comments). Not for: Choices that need a Save button (use Checkbox).

- **size**: 40×24 track, 16×16 thumb
- **padding**: padding/xs 4
- **gap**: 0
- **radius**: Toggle/radius → radius/full
- **type**: —
- **properties**: `Checked` Variant = true (true / false); `State` Variant = default (default / hover / pressed / disabled); `Focus ring` Boolean = false (true / false)
- **anatomy**: Track (Container) → Toggle/track/on, Toggle/track/off; Thumb → Toggle/thumb/background
- **tokens** (light / dark): `--toggle-track-on-background` #4f46e5/#818cf8; `--toggle-track-off-background` #d1d5db/#4b5563; `--toggle-thumb-background` #ffffff/#000000; `--toggle-radius` 999px; `--toggle-track-disabled-background` #e5e7eb/#374151; `--toggle-thumb-disabled-background` #f3f4f6/#1f2937; `--toggle-track-on-hover-background` #4338ca/#818cf8; `--toggle-track-on-pressed-background` #3730a3/#a5b4fc; `--toggle-track-off-hover-background` #9ca3af/#6b7280; `--toggle-track-off-pressed-background` #9ca3af/#6b7280
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. role="switch" with aria-checked. Keyboard: Space toggles. Always pair with a visible text label. Hit area must be at least 44×24 including label (track alone is 40×24).
- **do**: Put the label on the left and the Toggle on the right in settings rows. Apply the change at once and show the new state in the label if it is not obvious.
- **never**: Don't use a Toggle inside a form that has a Submit button. Don't use a Toggle for choices that need a Save button.
- **edge cases (Do / Don't, board `Toggle · Edge cases`)**: Do: Settings row: label start, toggle end; Long label wraps, toggle stays top; Label + description; Disabled with reason; Keyboard focus ring; Dark mode; RTL (label right, toggle left); Mobile: 44 tap height, no hover. Don't: Don't let long text overflow the component or push other parts out. Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Toggle · Documentation; edge cases board: Toggle · Edge cases on the Edge case page (settings row, long label, description, disabled with reason, focus, dark, RTL, 44 tap area) and Toggle · Usage examples. Off-track hover and pressed share surface/tertiary/pressed (no darker neutral surface yet). Off track (neutral/300) on white is ~1.5:1; the thumb position and label carry meaning.

### Checkbox (Core, Figma 247:1854, 12 variants)

Selects one or more options from a list. Use for: Multi-select lists, agreeing to terms, bulk selection. Not for: Instant on/off settings (use Toggle).

- **size**: 20×20
- **padding**: 0
- **gap**: 0
- **radius**: Checkbox/radius → radius/xs = 2
- **type**: —
- **properties**: `Checked` Variant = false (true / false / indeterminate); `State` Variant = default (default / hover / pressed / disabled); `Focus ring` Boolean = false (true / false)
- **anatomy**: Container → Checkbox/{checked}/{state}/background, Checkbox/{checked}/{state}/border; Check icon → Checkbox/icon
- **tokens** (light / dark): `--checkbox-checked-background` #4f46e5/#818cf8; `--checkbox-unchecked-background` #ffffff/#000000; `--checkbox-unchecked-border` #d1d5db/#374151; `--checkbox-icon` #ffffff/#000000; `--checkbox-radius` 4px; `--checkbox-checked-hover-background` #4338ca/#818cf8; `--checkbox-unchecked-hover-border` #9ca3af/#4b5563; `--checkbox-disabled-background` #e5e7eb/#374151; `--checkbox-disabled-border` #e5e7eb/#1f2937; `--checkbox-disabled-icon` #9ca3af/#6b7280; `--checkbox-checked-pressed-background` #3730a3/#a5b4fc; `--checkbox-unchecked-pressed-border` #a5b4fc/#a5b4fc; `--checkbox-unchecked-pressed-background` #f3f4f6/#1f2937
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. Indeterminate: set input.indeterminate = true (aria-checked="mixed"). Native <input type="checkbox"> with a <label>. 20×20 is below the 24×24 minimum (WCAG 2.5.8); the clickable label must extend the target. Keyboard: Space.
- **do**: Always render with a text label that is also clickable. Use an indeterminate parent for "Select all" when only some rows are checked.
- **never**: Don't use for a single instant setting. Don't use Checkboxes for options that exclude each other (use Radio).
- **edge cases (Do / Don't, board `Checkbox · Edge cases`)**: Do: With label (row is the hit area); Long label wraps, box stays top-aligned; Label + description; Indeterminate parent (select all); Disabled checked + disabled label; Keyboard focus ring; Dark mode; RTL (box on the right); Mobile: 44×44 tap area, no hover. Don't: Don't let long text overflow the component or push other parts out. Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Checkbox · Documentation; edge cases board: Checkbox · Edge cases on the Edge case page (label, long label wraps, description, indeterminate parent, disabled, focus, dark, RTL, 44 tap area) and Checkbox · Usage examples. No error state yet (required consent shows the error under the group).

### Tab (Core, Figma 247:1859, 5 variants)

Switches between views of the same content. Use for: Courses list filters (All, Draft, Published), course detail sections. Not for: Moving to another page (use Nav item).

- **size**: height 36, hug width
- **padding**: padding/sm 8 · padding/md 12
- **gap**: 0
- **radius**: Tab/radius → radius/md = 12
- **type**: 14 / 20 Medium
- **properties**: `Label` Text = Tab (string); `State` Variant = default (default / hover / pressed / active / disabled); `Focus ring` Boolean = false (true / false)
- **anatomy**: Container → Tab/active/background; Label → Tab/{state}/text
- **tokens** (light / dark): `--tab-default-text` #4b5563/#d1d5db; `--tab-active-text` #4f46e5/#a5b4fc; `--tab-active-background` #ffffff/#000000; `--tab-radius` 12px; `--tab-hover-background` #f9fafb/#1f2937; `--tab-hover-text` #000000/#ffffff; `--tab-pressed-background` #e5e7eb/#374151; `--tab-pressed-text` #000000/#ffffff; `--tab-disabled-text` #9ca3af/#6b7280
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. role="tablist" on the group, role="tab" with aria-selected on each, role="tabpanel" on content. Arrow keys move between tabs; Tab moves into the panel. Height 36 is below 44; keep 8px between tabs for touch.
- **do**: Keep 2–6 tabs. Show counts in the label when helpful: "Draft (3)". Keep the selected Tab visible when the list scrolls.
- **never**: Don't wrap tabs to two rows; scroll horizontally instead. Don't use Tabs to move to another page (use Nav item).
- **edge cases (Do / Don't, board `Tab · Edge cases`)**: Do: In a Tabs list (one active); Short labels; Long label truncates in fixed width; Too many tabs: list scrolls; Disabled tab in a list; Keyboard focus (arrow keys move); Dark mode; RTL: order starts on the right; Mobile: full width, equal tabs, no hover. Don't: Don't let long text overflow the component or push other parts out. Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Tab · Documentation; edge cases board: Tab · Edge cases on the Edge case page (tabs list, short labels, long label truncates, overflow scroll, disabled tab, focus, dark, RTL order, mobile full width) and Tab · Usage examples. Label is one line and truncates with ellipsis when the Tab has a fixed width. Use Tabs in a plain row (gap/xs); TabsList (segmented) is not used on screens anymore. Put counts in the label: Drafts (2).

### Nav item (Core, Figma 247:1881, 5 variants)

A link to a top-level page in the Sidebar. Use for: Dashboard, Courses, Students, Analytics. Not for: Actions (use Button).

- **size**: 232×36 (fills Sidebar)
- **padding**: padding/sm 8 · padding/md 12
- **gap**: gap/md 12
- **radius**: Nav item/radius → radius/md = 12
- **type**: 14 / 20 Medium
- **properties**: `Label` Text = Nav item (string); `Icon` Instance swap = home (icon); `State` Variant = default (default / hover / pressed / active / disabled); `Focus ring` Boolean = false (true / false)
- **anatomy**: Container → Nav item/{state}/background; Icon → Nav item/{state}/foreground; Label → Nav item/{state}/foreground
- **tokens** (light / dark): `--nav-item-hover-background` #f9fafb/#1f2937; `--nav-item-active-background` #ffffff/#111827; `--nav-item-default-foreground` #4b5563/#d1d5db; `--nav-item-active-foreground` #4f46e5/#a5b4fc; `--nav-item-radius` 12px; `--nav-item-pressed-background` #e5e7eb/#374151; `--nav-item-disabled-foreground` #9ca3af/#6b7280
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. Render as <a href>. The active item gets aria-current="page". Wrap the group in <nav aria-label="Main">.
- **do**: Use the same icon for a page everywhere it appears. Mark exactly one item as active: the current page.
- **never**: Don't nest Nav items more than one level. Don't use a Nav item for actions; it only moves between pages.
- **edge cases (Do / Don't, board `Nav item · Edge cases`)**: Do: Sidebar list (one active); Long label truncates on one line; Icon swap (Icon property); Disabled (feature locked); Keyboard focus ring; Dark mode; RTL: text aligns right, icon moves to the end in code; Mobile drawer: 44 tall rows, no hover. Don't: Don't let long text overflow the component or push other parts out. Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Nav item · Documentation; edge cases board: Nav item · Edge cases on the Edge case page (list, long label, icon swap, disabled, focus, dark, RTL, 44px mobile rows) and Nav item · Usage examples. Long labels truncate with ellipsis at 232px width (Label maxLines 1). RTL: icon moves to the end in code (Figma shows text alignment only). Collapsed (icon-only) Sidebar is not designed yet.

### Step (Core, Figma 247:1906, 3 variants)

One step of a multi-step flow, with its number and title. Use for: Inside Stepper only. Not for: Standalone progress or lists.

- **size**: hug, indicator 32×32
- **padding**: 0
- **gap**: gap/md 12
- **radius**: Step/radius → radius/full (indicator)
- **type**: Number & Title 14/20 Semi Bold · Description 12/16 Regular
- **properties**: `Number` Text = 1 (1–9); `Title` Text = Step title (string); `Description` Text = Description (string); `Show label` Boolean = true (true / false); `Show description` Boolean = true (true / false); `State` Variant = completed (completed / current / upcoming)
- **anatomy**: Indicator → Step/indicator/*; Title → Step/title/text; Description → Step/description/text
- **tokens** (light / dark): `--step-indicator-completed-background` #4f46e5/#818cf8; `--step-indicator-current-background` #e0e7ff/#312e81; `--step-indicator-upcoming-background` #f3f4f6/#1f2937; `--step-indicator-current-border` #a5b4fc/#a5b4fc; `--step-indicator-current-text` #4f46e5/#a5b4fc; `--step-indicator-upcoming-text` #4b5563/#d1d5db; `--step-indicator-icon` #ffffff/#000000; `--step-title-text` #000000/#ffffff; `--step-description-text` #4b5563/#d1d5db; `--step-radius` 999px
- **must**: Current step: aria-current="step". Completed state must also be announced in text (visually hidden "completed").
- **do**: Keep titles to 1–2 words. Show the number until the step is completed, then a check.
- **never**: Don't use Step outside Stepper. Don't write long titles; they truncate in the Stepper.
- **edge cases (Do / Don't, board `Step · Edge cases`)**: Do: Long title (wraps, max 2 lines); No description; Two-digit number; Vertical list; Dark mode; RTL: number on the right side. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Step · Documentation; edge cases board: Step · Edge cases on the Edge case page (long title wraps, no description, two-digit number, vertical list, dark, RTL) and Step · Usage examples. No error state for a step with problems (proposal for a later minor release). Responsive: desktop label + description, tablet label only (Show description=false), mobile indicator only (Show label=false).

### Card (Core, Figma 247:1907, 1 variant)

A structural container with optional header and a Content slot. Use for: Grouping form sections, stats, summaries. Not for: Making a new card component for each screen; put the layout in the Content slot.

- **size**: width 480 default (fills parent), hug height
- **padding**: padding/xl 24
- **gap**: gap/lg 16
- **radius**: Card/radius → radius/lg = 16
- **type**: Title 16/24 Semi Bold · Description 14/20 Regular
- **properties**: `Content` Slot = — (any instances); `Title` Text = Card title (string); `Description` Text = Supporting description (string); `Show header` Boolean = true; `Show description` Boolean = true
- **anatomy**: Container → surface/primary/default, border/secondary; Header → text/primary, text/secondary; Content (Slot) → —
- **tokens** (light / dark): `--card-radius` 16px
- **must**: If the card has a title, use a heading element at the right level. A clickable card is a single link wrapping the title, not nested buttons.
- **do**: Use the slot for any content; keep padding from the card. Give each Card one job and a short Title.
- **never**: Don't nest a Card inside a Card. Don't add a shadow; separate Cards with the border and gap.
- **edge cases (Do / Don't, board `Card · Edge cases`)**: Do: Long title wraps; Stat in the slot; Narrow (mobile 328); Dark mode; RTL: header aligns right. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Card · Documentation; edge cases board: Card · Edge cases on the Edge case page (no header, long title, slot content, dark, narrow, RTL) and Card · Usage examples. Slot content must use the same tokens; the Card does not restyle children.

### Sidebar (Composite, Figma 497:7995, 6 variants)

Main app navigation with logo, nav groups and the user row. Use for: Every app screen (left side). Not for: Inside modals or narrow widths below 1024px. Built from: Nav item, Avatar.

- **size**: 264×1024 (full height)
- **padding**: padding/xl 24 · padding/lg 16
- **gap**: gap/xl 24
- **radius**: 0
- **type**: Name 16/24 Semi Bold · Section 12/16 Medium · Nav 14/20
- **properties**: `User name` Text = Sanaz Kiani (string); `User role` Text = Instructor (string); `Active item` Variant = Dashboard (Dashboard / Courses / Students / Messages / Analytics / Earnings)
- **anatomy**: Logo → Sidebar/logo/*; Navigation → Nav item/*; Spacer → —; User → Sidebar/user/*
- **tokens** (light / dark): `--sidebar-background` #eef2ff/#1e1b4b; `--sidebar-logo-background` #4f46e5/#818cf8; `--sidebar-logo-icon` #ffffff/#000000
- **must**: <nav aria-label="Main"> landmark. Settings icon in user row needs aria-label.
- **do**: Pick the active page with the Active item variant. Keep the user block at the bottom and the logo at the top.
- **never**: Don't detach to reorder items; edit the main component. Don't add more than ~7 Nav items.
- **edge cases (Do / Don't, board `Sidebar · Edge cases`)**: Do: Long user name (one line, …); Dark mode; RTL: sidebar on the right, text right-aligned. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Sidebar · Documentation; edge cases board: Sidebar · Edge cases on the Edge case page (active items, long user name truncates, dark, RTL). Used on every app screen (meets the 3+ reuse rule). Sidebar background is surface/brand/soft/default; the active Nav item is white (surface/primary/default), the others have no fill. No collapsed/mobile variant yet.

### Topbar (Composite, Figma 248:1857, 1 variant)

App bar above the page content: optional heading, search, notifications and the user avatar. On tablet and mobile it also holds the menu button that opens the navigation drawer. Use for: Top of every app screen. Not for: Inside cards. Built from: Input, Icon button, Avatar.

- **size**: 1176×85 (fills content area)
- **padding**: padding/lg 16 · padding/xl 24
- **gap**: gap/lg 16
- **radius**: 0
- **type**: Title 20/32 Semi Bold · Subtitle 14/20 Regular
- **properties**: `Title` Text = Page title (string); `Subtitle` Text = Page subtitle (string); `Show heading` Boolean = true (true / false); `Show search` Boolean = true (true / false); `Show menu` Boolean = false (true / false); `Show search button` Boolean = false (true / false)
- **anatomy**: Heading → text/primary, text/secondary; Search → Input/*; Notifications → Icon button/*; Avatar → Avatar/*
- **must**: Title is the page <h1>. Search input has a label (visually hidden is fine) and role="search" on its form.
- **do**: Keep the subtitle to one line. Keep search on the left and account actions on the right.
- **never**: Don't add page actions into the Topbar; put them in the page header area. Don't put the page title in the Topbar; it lives in the Page header.
- **edge cases (Do / Don't, board `Topbar · Edge cases`)**: Do: Long title (one line, …); Tablet width (search hidden); Dark mode; RTL text. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Topbar · Documentation; edge cases board: Topbar · Edge cases on the Edge case page (long title, tablet width without search, dark, RTL). Used on 7 of 7 screens. Title truncates at one line. Responsive: ≥ 1280 Show menu=false + search field; 768–1279 Show menu=true (Sidebar becomes a drawer); < 768 Show menu=true, Show search=false, Show search button=true.

### Stepper (Composite, Figma 248:2023, 4 variants)

Shows progress through the 4-step Create course flow. Use for: Create course flow: Details, Sessions, Preview, Publish. Not for: Flows with more than 5 steps. Built from: Step.

- **size**: 1112×70
- **padding**: padding/lg 16 · padding/xl 24
- **gap**: gap/lg 16
- **radius**: Card/radius → radius/lg = 16 (no own tokens since 2.1.0)
- **type**: from Step
- **properties**: `State` Variant = Default (Default / basic info / course detail / sessions)
- **anatomy**: Container → surface/primary/default, border/secondary; Step ×4 → Step/*; Connector ×3 → border/brand · border/secondary (Step/connector/* tokens removed 2026-12-01 as unused)
- **must**: <ol> with each step as <li>; current gets aria-current="step".
- **do**: Change only the Current variant. Let learners go back to completed steps.
- **never**: Don't edit Step states inside the Stepper by hand. Don't use it for more than 4 steps.
- **edge cases (Do / Don't, board `Stepper · Edge cases`)**: Do: Long step title (one line, …); Dark mode; RTL: order runs right to left. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Stepper · Documentation; edge cases board: Stepper · Edge cases on the Edge case page (all 4 states, long step title, dark, RTL). Used on 4 screens (meets the 3+ rule). Fixed to 4 steps; a 3- or 5-step flow needs a new variant set (minor).

### Course card (Composite, Figma 144:160, 1 variant)

A course summary with cover, status, title and stats. Use for: Dashboard, Courses list, Publish confirmation. Not for: Session-level items (use Session row). Built from: Badge, Icon button.

- **size**: 320×282
- **padding**: Body: padding/lg 16
- **gap**: gap/md 12
- **radius**: Course card/radius → radius/lg = 16
- **type**: Title 16/24 Semi Bold · Meta 12/16 Regular
- **properties**: `Title` Text = Course title (string); `Category` Text = Design (string); `Sessions` Text = 8 sessions (string); `Duration` Text = 4h 30m (string); `Students` Text = 0 students (string); `Cover` Slot = Status badge + icon (Badge, icon or illustration)
- **anatomy**: Cover (slot) → Course card/cover/*; Category → Course card/category/text; Title → text/primary; Meta → Course card/meta/*; Footer → Course card/meta/*, Icon button/*
- **tokens** (light / dark): `--course-card-cover-icon` #4f46e5/#a5b4fc; `--course-card-radius` 16px; `--course-card-category-text` #4f46e5/#a5b4fc
- **must**: Whole card is one link (title is the link text). Cover icon is decorative (aria-hidden).
- **do**: Show real counts ("0 students" is fine for drafts). Keep cards in a grid with equal widths so titles line up.
- **never**: Don't put buttons inside the card. Don't show more than 2 lines of title.
- **edge cases (Do / Don't, board `Course card · Edge cases`)**: Do: Long title (max 2 lines, then …); Big numbers (compact: 12.4k); Dark mode; Narrow (2 per row on mobile); RTL text. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Course card · Documentation; edge cases board: Course card · Edge cases on the Edge case page (long title (2 lines), compact big numbers, dark, narrow, RTL) and Course card · Usage examples. Title over 2 lines truncates with ellipsis. No image cover yet.

### Session row (Composite, Figma 248:2052, 1 variant)

One session in a course outline, editable or read-only. Use for: Add sessions, Preview, Publish. Not for: Course-level lists. Built from: Badge, icons.

- **size**: 720×66 (fills parent)
- **padding**: padding/md 12 · padding/lg 16
- **gap**: gap/md 12
- **radius**: Session row/radius → radius/md = 12
- **type**: Title 14/20 Semi Bold · Meta 12/16 Regular
- **properties**: `Number` Text = 01 (2 digits); `Title` Text = Session title (string); `Meta` Text = Video · 12 min (type · duration); `Type icon` Instance swap = video (icon); `Show drag handle` Boolean = true; `Show actions` Boolean = true; `Show badge` Boolean = false
- **anatomy**: Drag handle → icon/primary; Index → Session row/index/*; Text → text/primary, text/tertiary; Free preview badge → Badge/info/*; Actions → icon/primary
- **tokens** (light / dark): `--session-row-index-background` #e0e7ff/#312e81; `--session-row-index-text` #4f46e5/#a5b4fc; `--session-row-radius` 12px
- **must**: Drag handle needs a keyboard alternative (Move up / Move down buttons). Action icons need aria-labels ("Edit session 1").
- **do**: Turn off drag handle and actions in Preview and Publish. Show the order number so drag and drop has a visible result.
- **never**: Don't detach to hide parts; use the booleans. Don't show drag handles where the order cannot change.
- **edge cases (Do / Don't, board `Session row · Edge cases`)**: Do: Long title (one line, …); Read-only (published, no drag, no actions); Two-digit number; Dark mode; RTL text. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Session row · Documentation; edge cases board: Session row · Edge cases on the Edge case page (long title truncates, read-only, two-digit number, dark, RTL) and Session row · Usage examples. Used on 3 screens (meets the 3+ rule). Title truncates at one line. Since 2026-12-02 the Title fills the row and wraps; Meta stays on one line with an ellipsis (mobile 375).

### Alert (Core, Figma 263:2027, 4 variants)

An inline message about the page or a section: saved, failed, needs attention. Use for: Autosave status, validation summaries, offline notice, publish blockers. Not for: Short confirmations after an action (use Toast). Errors that belong to one field (use Input error).

- **size**: fills its container, hug height
- **padding**: padding/lg 16 · padding/md 12
- **gap**: gap/md 12 (icon to text) · gap/2xs 4 (title to description)
- **radius**: radius/md = 12
- **type**: Title 14/20 Semi Bold · Description 14/20 Regular
- **properties**: `Tone` Variant = info (info / success / warning / error); `Title` Text = Draft saved automatically (string); `Description` Text = … (string); `Show action` Boolean = true; `Show close` Boolean = true
- **anatomy**: Container → surface/{tone}/soft/default, border/{tone}; Leading Icon → icon/{tone}; Title → text/primary; Description → text/secondary; Action → Button/outlined/neutral/*; Close → icon/secondary
- **must**: Errors and warnings use role="alert"; info and success use role="status". The icon is decorative; the title names the problem in words. Close has aria-label="Dismiss".
- **do**: Say what happened and what to do next. Place the Alert next to the content it is about.
- **never**: Don't stack more than one Alert per section. Don't use an Alert for success after an action (use Toast).
- **edge cases (Do / Don't, board `Alert · Edge cases`)**: Do: Title only (no description, no action); Long description (wraps); Not dismissible (Close=false); Narrow container (mobile); Dark mode; RTL text. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Alert · Documentation; edge cases board: Alert · Edge cases on the Edge case page (title only, long description, not dismissible, narrow/mobile, dark, RTL) and Alert · Usage examples. Status colours come from the coral (error), amber (warning) and jade (success) palettes since 2.1.0.

### Toast (Core, Figma 263:2057, 4 variants)

A short, temporary confirmation after an action, with an optional action. Use for: Course published, session deleted (with Undo), upload failed (with Retry). Not for: Messages people must read to continue (use Alert or Dialog).

- **size**: hug width, height 40
- **padding**: padding/md 12 · padding/sm 8
- **gap**: gap/sm 10
- **radius**: radius/md = 12
- **type**: Message 14/20 Medium · Action 14/20 Semi Bold
- **properties**: `Tone` Variant = success (success / error / warning / info); `Message` Text = Course published (string); `Show action` Boolean = false
- **anatomy**: Container → surface/primary/default, border/primary/default; Leading Icon → icon/{tone}; Message → text/primary; Action → text/brand; Close → icon/secondary
- **must**: Render in a polite live region (role="status"); errors use role="alert". Stay at least 5 s; pause on hover and focus. Never put the only path to an action in a Toast.
- **do**: One Toast at a time. Offer Undo for destructive actions such as Delete session.
- **never**: Don't use a Toast for errors that block the flow. Don't put long messages in a Toast (max 2 lines).
- **edge cases (Do / Don't, board `Toast · Edge cases`)**: Do: With action (Undo); Error with Retry, stays open; Long message (max 2 lines); Stack (newest on top, max 3); Dark mode; RTL text. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Toast · Documentation; edge cases board: Toast · Edge cases on the Edge case page (Undo action, error with Retry, long message (2 lines max), stack, dark, RTL) and Toast · Usage examples. On mobile the Toast sits above the sticky action bar.

### Activity table (Composite, Figma 659:6120, 1 variant)

Recent learner activity: who, which course, progress, last active and status. Use for: Dashboard (Recent activity) and any short activity list (up to 5 rows). Not for: Long, sortable or paginated data (needs a data table, not designed yet). Built from: Card, Table header, Table row, Avatar, Progress bar, Badge.

- **size**: fills its column
- **padding**: Card padding/xl 24 · rows padding/sm 8
- **gap**: gap/lg 16 between columns
- **radius**: Card/radius; Table header/radius → radius/sm = 8
- **type**: Header 12/16 Semi Bold · Name 14/20 Medium · Meta 12/16
- **properties**: `Title` Text = Recent activity (string); `Rows` Instances = 4 (1–5)
- **anatomy**: Card → Card/*; Table header → Table header/*; Table row ×4 → Table row/*, Progress bar/*, Badge/*
- **must**: Use a real <table> with <th scope="col">. Progress bar has role="progressbar" with aria-valuenow, or the % text next to it. Status is a Badge with a word, not colour only.
- **do**: Keep Table header and Table row column widths and gap identical. Keep it to 5 rows on the dashboard and link to the full list.
- **never**: Don't add a column to one row only. Don't let columns change width between rows.
- **limits**: Below 768px the table scrolls horizontally inside the card.

### Heatmap cell (Core, Figma 398:2026, 5 variants)

One square of activity intensity, from Level 0 (none) to Level 4 (highest). Use for: Building block for activity heatmaps and their Less → More scale. Not for: Showing exact numbers or more than five steps (use a chart with an axis).

- **size**: md 32×24 (fills its column in a heatmap) · sm 16×12 (scale swatch)
- **padding**: none
- **gap**: set by the parent (gap/2xs 4)
- **radius**: Heatmap cell/radius → radius/xs = 4
- **type**: none
- **properties**: `Level` Variant = 0 (0 / 1 / 2 / 3 / 4)
- **anatomy**: Container → Heatmap cell/level 0–4/background, Heatmap cell/radius
- **tokens** (light / dark): `--heatmap-cell-level-0-background` #f3f4f6/#1f2937; `--heatmap-cell-level-1-background` #e0e7ff/#312e81; `--heatmap-cell-level-2-background` #c7d2fe/#3730a3; `--heatmap-cell-level-3-background` #a5b4fc/#4f46e5; `--heatmap-cell-level-4-background` #6366f1/#818cf8; `--heatmap-cell-radius` 4px
- **must**: Colour alone carries no meaning for screen readers: the parent table gives each cell its level as text ("Monday 6 PM: High"). The cell itself is aria-hidden. Neighbouring levels must stay distinguishable; the Less → More scale explains the order.
- **do**: Always show the Less → More scale next to a heatmap. Give each cell a tooltip with the date and the count.
- **never**: Don't add a sixth level or a custom colour; use the five Level variants. Don't use colour alone; the tooltip gives the number.
- **limits**: Dark mode runs the other way: level 1 is darkest (brand/900) and level 4 brightest (brand/400), so More always means more contrast with the card.

### Activity heatmap (Composite, Figma 400:5995, 1 variant)

When learners study: 7 days × 6 times of day, built from Heatmap cell, with a Less → More scale. Use for: Dashboard, card 'Learner activity' (Figma Card/Learner activity 399:5686), next to Recent activity. Not for: Exact counts or trends over months (use the Enrollment bar chart). Built from: Heatmap cell.

- **size**: 312×244 inside a 360-wide Card (fills the card)
- **padding**: none (Card padding/xl 24 around it)
- **gap**: gap/2xs 4 between rows and cells · gap/lg 16 to the scale
- **radius**: cells: Heatmap cell/radius
- **type**: Day, time and scale labels 12/16 Regular, text/tertiary
- **properties**: `Levels` Instances = 7 × 6 (Level 0–4 per cell)
- **anatomy**: Rows ×7 → text/tertiary, Heatmap cell/*; X axis → text/tertiary; Scale → Heatmap cell/*, text/tertiary; Motion → 
- **must**: Use a real <table>: days are row headers, times are column headers, each cell has its level as text. Add a caption such as 'Learner activity by day and time of day, last 4 weeks'. Respect prefers-reduced-motion: no entrance animation.
- **do**: Keep day labels in one column of the same width so cells line up. Start weeks on the same weekday in every heatmap.
- **never**: Don't drop the scale or the axis labels. Don't use more than one colour family.
- **limits**: Below 1280 px the card stacks above Recent activity and cells stretch to the card width. Used in one place, so in code it lives in features/dashboard (agent.md rule 5).

### Gauge (Core, Figma 915:9516, 11 variants)

A segmented semi-circle that shows one percentage, with the value and a caption inside the arc. Use for: One headline rate on the dashboard, e.g. Course completion (Avg. completion rate). Not for: Comparing several values or showing a trend (use the bar chart).

- **size**: 280 × 144
- **padding**: none
- **gap**: label sits inside the arc
- **radius**: segment ends rounded
- **type**: Value 30/36 Bold · Caption 12/16 Regular
- **properties**: `Value` Text = 72% (0–100%); `Caption` Text = Avg. completion rate (string); `State` Variant = default (default / start / step 1 … step 9)
- **anatomy**: Track → Gauge/track/background, Gauge/segment/length, Gauge/segment/width; Indicator → Gauge/indicator/background; Value → text/primary; Caption → text/tertiary
- **tokens** (light / dark): `--gauge-track-background` #e5e7eb/#374151; `--gauge-indicator-background` #6366f1/#818cf8; `--gauge-segment-length` 24px; `--gauge-segment-width` 4px
- **must**: Expose the value as text (role="img" with aria-label "Average course completion rate: 72%"); the ring is decorative. The indicator needs 3:1 against the track and the card. Respect prefers-reduced-motion.
- **do**: Pair it with a dot legend that gives the counts behind the rate. Show the number in the middle; the arc is only a hint.
- **never**: Don't show more than one value in a ring. Don't animate the Gauge every time the page scrolls; play it once.
- **limits**: Values are clamped to 0–100 and rounded to whole percent. Inside the Course completion card next to Enrollment activity; stacks below it under 1280 px.

### Spinner (Core, Figma 471:2415, 1 variant)

Shows that something is loading when the wait time is unknown. Use for: Inside Button (loading, once that state is restored) and small areas that load for a short time. Not for: Waits with a known end (use Progress bar). Whole pages or cards (use Skeleton).

- **size**: 20×20 (fixed)
- **padding**: none
- **gap**: none
- **radius**: none (ring)
- **type**: none
- **properties**: 
- **anatomy**: Indicator → Spinner/foreground
- **tokens** (light / dark): `--spinner-foreground` #000000/#ffffff
- **must**: Give the busy region aria-busy="true" and a visually hidden text such as 'Loading'. Respect prefers-reduced-motion: slow the rotation or show a static ring.
- **do**: Inside a Button, recolour it with the Button foreground token. Add a short label when the wait is longer than 1 s ("Loading courses…").
- **never**: Don't show a Spinner for less than 300 ms; it only flickers. Don't use a Spinner when you can show a Skeleton of the content.
- **edge cases (Do / Don't, board `Spinner · Edge cases`)**: Do: Inside Button (State=loading); With a label; Centred in an empty area; Dark mode; Reduced motion: show text only. Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Spinner · Documentation; edge cases board: Spinner · Edge cases on the Edge case page (in Button loading, with label, centred area, dark, reduced motion) and Spinner · Usage examples. Inside a filled Button the spinner must take the label colour, not icon/primary.

### Skeleton (Core, Figma 263:1946, 3 variants)

Grey placeholder that shows the shape of content while it loads. Use for: Cards, tables, lists and avatars that take more than 300 ms to load. Not for: Actions in progress (use Spinner or Button loading). Errors or empty data (use Alert or Empty state).

- **size**: text 240×12 · block and circle resize freely
- **padding**: none
- **gap**: set by the parent layout
- **radius**: radius/xs (text, block) · full (circle)
- **type**: none
- **properties**: `Shape` Variant = text (text / block / circle)
- **anatomy**: Shape → surface/tertiary/default, radius/xs
- **must**: Mark the loading region aria-busy="true"; skeletons themselves are aria-hidden. No shimmer when prefers-reduced-motion is set.
- **do**: Match the real layout so nothing jumps when content arrives. Use the same radius and size as the real content.
- **never**: Don't keep skeletons for more than ~10 s; show an error state instead. Don't animate a shimmer when reduced motion is on.
- **edge cases (Do / Don't, board `Skeleton · Edge cases`)**: Do: Paragraph (last line shorter); Course card placeholder; List row with avatar; Dark mode; Reduced motion: no shimmer, static fill. Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Skeleton · Documentation; edge cases board: Skeleton · Edge cases on the Edge case page (paragraph, course card, list row with avatar, dark, reduced motion) and Skeleton · Usage examples. Shown only after 300 ms, so fast loads never flash grey.

### Empty state (Core, Figma 263:1947, 1 variant)

Explains why an area has no data and what to do next. Use for: Empty course list, no sessions yet, no search results, new instructor dashboard. Not for: Errors (use Alert) or loading (use Skeleton).

- **size**: 400 wide, hug height (234)
- **padding**: padding/xl 24
- **gap**: gap/lg 16
- **radius**: none (sits inside a Card)
- **type**: Title 18/28 Semibold · Description 14/20 Regular · Action label 14/20 Medium
- **properties**: `Title` Text = No courses yet (string); `Description` Text = … (string); `Action` Boolean = true (true / false); `Icon` Instance swap = — (any icon)
- **anatomy**: Icon container → surface/brand/subtle/default; Leading Icon → icon/brand; Title → text/primary; Description → text/secondary; Action → Button/*
- **must**: Title is a heading at the right level for the page. The action is a real Button with a clear label.
- **do**: Always say why it is empty and give one next step. Use one Button for the next step ("Create course").
- **never**: Don't show an empty state while data is still loading. Don't blame the user ("You have no courses" is fine, "Nothing here" is not helpful).
- **edge cases (Do / Don't, board `Empty state · Edge cases`)**: Do: Long description (wraps, centred); No action (search result); Error / no permission; Dark mode; RTL text. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Empty state · Documentation; edge cases board: Empty state · Edge cases on the Edge case page (long description, no action, no permission (lock icon), dark, RTL) and Empty state · Usage examples. Long description wraps to max 3 lines inside 400 px; rewrite if longer.

### Chart column (Core, Figma 457:2230, 3 variants)

One month of a stacked bar chart with a tooltip on hover. Use for: Inside Bar chart (Enrollment activity). Not for: Single-series bars without tooltip (use Chart bar).

- **size**: Chart column/width → spacing/8 = 32 wide; height = total × 144 / 250
- **padding**: top = secondary × 144 / 250
- **gap**: Chart column/tooltip/gap → gap/xs 6 inside the tooltip
- **radius**: Chart column/bar/radius → spacing/1 = 4
- **type**: Tooltip 12/16 Medium
- **properties**: `Primary value` Text = — (number); `Secondary value` Text = — (number); `State` Variant = default (default / hover / selected)
- **anatomy**: Container → Chart column/secondary/{state}/background; Primary → Chart column/primary/default/background; Tooltip → Chart column/tooltip/background, text, radius, padding/horizontal, padding/vertical, swatch/size, swatch/radius
- **tokens** (light / dark): `--chart-column-tooltip-background` #111827/#f3f4f6; `--chart-column-tooltip-text` #ffffff/#000000; `--chart-column-tooltip-radius` 8px; `--chart-column-tooltip-padding` 8px; `--chart-column-width` 32px; `--chart-column-primary-default-background` #6366f1/#818cf8; `--chart-column-secondary-default-background` #e0e7ff/#312e81; `--chart-column-secondary-hover-background` #c7d2fe/#3730a3; `--chart-column-bar-radius` 4px; `--chart-column-tooltip-gap` 6px; `--chart-column-tooltip-swatch-radius` 2px; `--chart-column-tooltip-swatch-size` 8px
- **must**: Columns are focusable buttons in code; focus shows the same tooltip as hover. The tooltip text is also in an accessible table.
- **do**: Keep only one column selected. Use the active state for the current period only.
- **never**: Don't resize the nested bar; resize the column itself. Don't add values on top of every column.
- **limits**: On touch devices there is no hover: tap selects and shows the tooltip.

### Legend item (Core, Figma 398:2010, 4 variants)

Swatch plus label that names a chart series. Use for: Next to Bar chart, Gauge and other charts. Not for: Interactive filters (use a Chip, not built yet).

- **size**: hug (≈45×16)
- **padding**: none
- **gap**: gap/xs 6
- **radius**: Legend item/swatch/radius → spacing/1 = 4 (square)
- **type**: Label 12/16 Regular
- **properties**: `Label` Text = — (string); `Tone` Variant = primary (primary / secondary); `Shape` Variant = dot (dot / square)
- **anatomy**: Swatch → Legend item/{tone}/swatch/background, Legend item/swatch/size, Legend item/swatch/radius; Label → text/secondary
- **tokens** (light / dark): `--legend-item-primary-swatch-background` #6366f1/#818cf8; `--legend-item-secondary-swatch-background` #e0e7ff/#312e81; `--legend-item-swatch-radius` 4px; `--legend-item-swatch-size` 12px
- **must**: Colour is never the only cue: label every series.
- **do**: Use the same order as the stacked series. Keep labels short and in the same words as the axis.
- **never**: Don't invent new tones per screen. Don't show a legend for a single series.
- **limits**: Long series names truncate after ~20 characters.

### Progress bar (Core, Figma 398:2011, 1 variant)

Linear progress with a known end, with an optional percentage label. Use for: Learner progress in tables, upload progress. Not for: Unknown wait times (use Spinner).

- **size**: 160×16 (track fills)
- **padding**: none
- **gap**: gap/sm 10 to the label
- **radius**: Progress bar/radius → radius/full
- **type**: Label 12/16 Medium
- **properties**: `Label` Text = 72% (0–100%); `Show label` Boolean = true (true / false)
- **anatomy**: Track → Progress bar/track/background, Progress bar/radius; Indicator → Progress bar/indicator/background; Label → text/secondary
- **tokens** (light / dark): `--progress-bar-track-background` #e5e7eb/#374151; `--progress-bar-indicator-background` #6366f1/#818cf8; `--progress-bar-radius` 999px
- **must**: role="progressbar" with aria-valuenow, aria-valuemin=0, aria-valuemax=100.
- **do**: Round to whole percent. Show the percent next to the bar when the exact value matters.
- **never**: Don't animate backwards. Don't use it for unknown waiting times (use Spinner).
- **edge cases (Do / Don't, board `Progress bar · Edge cases`)**: Do: 0% (not started, track only); 100% (completed); Wide (fills a card); Narrow table cell; Dark mode; RTL: fill starts on the right (mirror). Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Progress bar · Documentation; edge cases board: Progress bar · Edge cases on the Edge case page (0%, 25/64/100%, wide, narrow cell, dark, RTL fill from the right) and Progress bar · Usage examples. 0% shows only the track; 100% fills it fully.

### TabsList (Core, Figma 453:5299, 3 variants)

Segmented control that switches between 2–3 views of the same area. Use for: Courses page filter (All / Published / Draft). Not for: Page navigation (use Nav item) or more than 3 options (use Tab row).

- **size**: fills its container × 44
- **padding**: padding/none
- **gap**: gap/2xs 4
- **radius**: radius/sm 8
- **type**: 14/20 Medium
- **properties**: `Selected` Variant = 1 (1 / 2 / 3)
- **anatomy**: Container → radius/sm, gap/2xs; Trigger ×3 → see Tab tokens
- **must**: role="tablist"; triggers are role="tab" with aria-selected; arrow keys move between them.
- **do**: Keep labels to one or two words. Use 2–3 segments of equal width.
- **never**: Don't put actions in a TabsList. Don't use it to navigate to another page.
- **edge cases (Do / Don't, board `TabsList · Edge cases`)**: Do: Long label (truncates, full text in tooltip); Dark mode; RTL: first tab on the right. Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: TabsList · Documentation; edge cases board: TabsList · Edge cases on the Edge case page (all 3 selections, long label truncates, dark, RTL). Known issue: triggers are 'shadcn/TabsTrigger' instances, a library-style name that breaks the naming rules; and the set name should be 'Tabs list'. Backlog.

### Stat card (Composite, Figma 399:2001, 1 variant)

KPI tile with a label, a big value and a helper line. Use for: Dashboard stats row (Total learners, Active courses, …). Not for: Charts or lists (use Card with a slot). Built from: Icon button.

- **size**: 264×156 (fills the row)
- **padding**: padding/lg 16
- **gap**: gap/sm 10
- **radius**: Stat card/radius → radius/lg 16
- **type**: Label 14/20 Medium · Value 30/40 Bold · Helper 12/16 Regular
- **properties**: `Label` Text = Active courses (string); `Value` Text = 6 (string); `Helper text` Text = 4 published · 2 drafts (string); `Show helper` Boolean = true (true / false); `Show action` Boolean = true (true / false); `Show icon` Boolean = false (true / false); `Icon` Instance swap = book (any icon); `Show trend` Boolean = false (true / false); `Delta` Text = +2 (string); `Period` Text = vs. last 30 days (string)
- **anatomy**: Container → surface/primary/default, border/secondary, Stat card/radius; Header → text/secondary; Value → text/primary; Helper text → text/tertiary
- **tokens** (light / dark): `--stat-card-radius` 16px; `--stat-card-icon-background` #eef2ff/#1e1b4b; `--stat-card-delta-text` #1d5128/#a4d2a5; `--stat-card-icon-foreground` #4f46e5/#a5b4fc
- **must**: Label and value are read together (e.g. a <dl>).
- **do**: Keep values short (≤ 7 characters). Show the period ("vs. last 30 days") under the value.
- **never**: Don't colour the value to show good or bad; use the helper text. Don't show more than one number per card.
- **edge cases (Do / Don't, board `Stat card · Edge cases`)**: Do: Big number (compact); Empty value (no data yet); Long label (wraps); Dark mode; RTL (number stays LTR). Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Stat card · Documentation; edge cases board: Stat card · Edge cases on the Edge case page (compact big number, empty value, long label, dark, RTL (numbers stay LTR)) and Stat card · Usage examples. Long values: abbreviate (12.4k). Responsive: cards sit in 2-card 'Pair' wraps with min width layout/card min width (160). 4 cards → 4 in a row ≥ 1280, 2 × 2 below; never 3 + 1.

### Bar chart (Composite, Figma 399:2011, 1 variant)

Monthly stacked bar chart with summary, legend, axis and gridlines. Use for: Dashboard 'Enrollment activity' card. Not for: One headline rate (use Gauge) or activity by time of day (use Activity heatmap). Built from: Chart column, Legend item.

- **size**: 696×296 (fills the card)
- **padding**: none; Chart area Bar chart/container/padding → padding/md 12
- **gap**: gap/md 12
- **radius**: Bar chart/container/radius → radius/lg 16
- **type**: Value 24/36 Bold · Caption, ticks, months 12/16 Regular
- **properties**: `Value` Text = 1,386 (string); `Caption` Text = — (string); `Show legend` Boolean = true (true / false)
- **anatomy**: Summary → text/primary, text/tertiary; Chart area → border/secondary, radius, padding; Plot → Bar chart/grid/border, text/tertiary, Bar chart/axis/width
- **tokens** (light / dark): `--bar-chart-grid-border` #a5b4fc/#a5b4fc; `--bar-chart-axis-width` 28px; `--bar-chart-container-radius` 16px; `--bar-chart-container-padding` 12px; `--bar-chart-plot-height` 144px
- **must**: Provide the data as a table or an accessible summary. Columns are reachable by keyboard.
- **do**: Keep the 0–250 scale on the axis consistent with column heights. Highlight one bar (the current period) and keep the others neutral.
- **never**: Don't place it in a card narrower than 600 px. Don't start the axis above zero.
- **edge cases (Do / Don't, board `Bar chart · Edge cases`)**: Do: No data yet (value “—”); Big value (compact); Legend hidden (single series); Dark mode; RTL: caption right, numbers stay LTR. Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Docs board: Bar chart · Documentation; edge cases board: Bar chart · Edge cases on the Edge case page (no data (empty grid), compact value, legend hidden, dark, RTL caption). After restructuring the main component, nested instances in Card slots can stay stale; force a resize.

### Table header (Core, Figma 399:2099, 1 variant)

Column labels row for a data table. Use for: Top of Activity table. Not for: Section titles (use text styles).

- **size**: fills × 33
- **padding**: padding/sm 8
- **gap**: gap/lg 16
- **radius**: Table header/radius → radius/sm 8
- **type**: 12/16 Semibold
- **properties**: `Show course` Boolean = true (true / false); `Show progress` Boolean = true (true / false)
- **anatomy**: Container → Table header/background, border/secondary, Table header/radius; Column labels → text/primary
- **tokens** (light / dark): `--table-header-background` #e0e7ff/#312e81; `--table-header-radius` 8px
- **must**: Use <th scope="col">.
- **do**: Mirror the column widths and gap of Table row exactly. Use short column names (one or two words).
- **never**: Don't change one column width without changing Table row. Don't make header text bold and coloured at the same time.
- **limits**: Long labels truncate; never wrap. Mobile: Show course=false and Show progress=false, so only Learner, Last active and Status remain. Always set the same booleans on the Table rows.

### Table row (Composite, Figma 399:2105, 1 variant)

One learner row: avatar and name, course, progress, last active, status. Use for: Activity table on the dashboard. Not for: Course lists (use Course card) or session lists (use Session row). Built from: Avatar, Progress bar, Badge.

- **size**: fills × 49
- **padding**: padding/sm 8
- **gap**: gap/lg 16
- **radius**: none
- **type**: 12/16 Medium · Last active 12/16 Regular
- **properties**: `Name` Text = Sara Ahmadi (string); `Course` Text = Design Systems 101 (string); `Last active` Text = Nov 23 (string); `Show course` Boolean = true (true / false); `Show progress` Boolean = true (true / false)
- **anatomy**: Learner → text/primary; Course → text/tertiary; Progress → Progress bar/*; Last active → text/tertiary; Status → Badge/*; Divider → border/secondary
- **must**: Use a real <tr>; status Badge text is read as is.
- **do**: Expose nested Avatar, Progress and Badge instead of detaching. Keep row height equal so the table reads as one block.
- **never**: Don't add hover colour by hand. Don't wrap names to two lines; truncate them.
- **limits**: Long names and course titles truncate with ellipsis. Mobile: Show course=false, Show progress=false (Learner + Status stay).

### Radio (Core, Figma 808:6150, 8 variants)

Picks exactly one option from a short visible list. Use for: Course level, visibility (Public / Unlisted / Private), single-choice quiz answers. Not for: More than 6 options (use Select = Input + Menu) or on/off settings (use Toggle).

- **size**: 20×20, dot 8×8
- **padding**: 0
- **gap**: 0
- **radius**: Radio/radius → radius/full
- **type**: —
- **properties**: `Checked` Variant = false (true / false); `State` Variant = default (default / hover / pressed / disabled); `Focus ring` Boolean = false (true / false)
- **anatomy**: Container → Radio/{checked}/{state}/background, Radio/unchecked/{state}/border; Dot → Radio/dot/background, Radio/disabled/dot/background
- **tokens** (light / dark): `--radio-checked-background` #4f46e5/#818cf8; `--radio-checked-hover-background` #4338ca/#818cf8; `--radio-checked-pressed-background` #3730a3/#a5b4fc; `--radio-unchecked-background` #ffffff/#000000; `--radio-unchecked-border` #d1d5db/#374151; `--radio-unchecked-hover-border` #9ca3af/#4b5563; `--radio-unchecked-pressed-background` #f3f4f6/#1f2937; `--radio-unchecked-pressed-border` #a5b4fc/#a5b4fc; `--radio-dot-background` #ffffff/#000000; `--radio-disabled-background` #e5e7eb/#374151; `--radio-disabled-border` #e5e7eb/#1f2937; `--radio-disabled-dot-background` #9ca3af/#6b7280; `--radio-radius` 999px
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. Native <input type="radio"> in a <fieldset> with a <legend>. Arrow keys move and select inside the group; Tab enters/leaves the group. 20×20 is below 24×24; the label must be clickable.
- **do**: Always show a group label and pre-select a sensible default. List options in a logical order (small to large, or by frequency).
- **never**: Don't use a single Radio alone (use Checkbox). Don't use Radios for more than ~6 options (use a Select).
- **edge cases (Do / Don't, board `Radio · Edge cases`)**: Do: Group with label (one checked); Long label wraps, dot stays top; Label + description; Disabled option in a group; Keyboard focus (arrows move); Horizontal group (2–3 short options); Dark mode; RTL (dot on the right); Mobile: 44×44 tap area, no hover. Don't: Don't let long text overflow the component or push other parts out. Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Radio · Documentation (group, long label, description, disabled option, focus, horizontal group, dark, RTL, 44 tap area) and Radio · Usage examples.

### Chip (Core, Figma 808:6231, 8 variants)

Compact filter or removable tag. Use for: Catalog filters (Design, Free), course tags in Create course. Not for: Switching views (use Tab) or read-only status (use Badge).

- **size**: height 32, hug width
- **padding**: padding/md 12 · padding/xs 4
- **gap**: gap/xs 4
- **radius**: Chip/radius → radius/full
- **type**: 14 / 20 Medium
- **properties**: `Label` Text = Design (string); `Selected` Variant = false (true / false); `State` Variant = default (default / hover / pressed / disabled); `Leading icon` Boolean = false; `Leading icon swap` Instance swap = tag-01 (icon); `Remove` Boolean = false; `Focus ring` Boolean = false (true / false)
- **anatomy**: Container → Chip/{selected}/{state}/background, Chip/{selected}/border; Leading icon → Chip/{selected}/foreground; Label → Chip/{selected}/foreground; Remove icon → Chip/{selected}/foreground
- **tokens** (light / dark): `--chip-unselected-background` #ffffff/#000000; `--chip-unselected-border` #d1d5db/#374151; `--chip-unselected-foreground` #000000/#ffffff; `--chip-unselected-hover-background` #f9fafb/#1f2937; `--chip-unselected-pressed-background` #e5e7eb/#374151; `--chip-selected-background` #e0e7ff/#312e81; `--chip-selected-border` #a5b4fc/#a5b4fc; `--chip-selected-foreground` #4f46e5/#a5b4fc; `--chip-selected-hover-background` #c7d2fe/#3730a3; `--chip-selected-pressed-background` #c7d2fe/#3730a3; `--chip-disabled-background` #e5e7eb/#374151; `--chip-disabled-border` #e5e7eb/#1f2937; `--chip-disabled-foreground` #9ca3af/#6b7280; `--chip-radius` 999px
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. Filter chips: role="checkbox" or aria-pressed for Selected. Height 32 < 44: keep 8px gap between chips on touch.
- **do**: Let chips wrap to new lines; show “+N” when space runs out. Show the selected state with the Selected variant, not a custom colour.
- **never**: Don't use chips as primary actions. Don't mix filter and removable chips in one row.
- **edge cases (Do / Don't, board `Chip · Edge cases`)**: Do: Filter row (multi-select); Removable tags; Many chips wrap to new lines; Overflow: show “+3” chip; With leading icon; Disabled (no results); Keyboard focus; Dark mode; RTL: order starts on the right. Don't: Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Selected pressed = hover (no darker brand subtle surface yet). Docs board: Chip · Documentation and Chip · Usage examples.

### Menu item (Core, Figma 809:6268, 8 variants)

One row inside a Menu. Use for: ⋯ actions on Course card, Select options, user menu. Not for: Navigation in the Sidebar (use Nav item).

- **size**: 220 × 36 (fills Menu)
- **padding**: padding/md 12 · padding/sm 8
- **gap**: gap/md 12
- **radius**: Menu item/radius → radius/md
- **type**: 14 / 20 Regular
- **properties**: `Label` Text = Edit course (string); `Intent` Variant = default (default / danger); `State` Variant = default (default / hover / pressed / disabled); `Leading icon` Boolean = true; `Leading icon swap` Instance swap = pencil-edit-02 (icon); `Selected` Boolean = false; `Focus ring` Boolean = false (true / false)
- **anatomy**: Container → Menu item/{intent}/{state}/background; Leading icon → Menu item/{intent}/foreground; Label → Menu item/{intent}/foreground; Selected icon → Menu item/selected/icon
- **tokens** (light / dark): `--menu-item-default-foreground` #000000/#ffffff; `--menu-item-hover-background` #f9fafb/#1f2937; `--menu-item-pressed-background` #e5e7eb/#374151; `--menu-item-danger-foreground` #80281e/#ffb4a8; `--menu-item-danger-hover-background` #ffe9e6/#68160e; `--menu-item-danger-pressed-background` #ffd6d0/#80281e; `--menu-item-disabled-foreground` #9ca3af/#6b7280; `--menu-item-selected-icon` #4f46e5/#a5b4fc; `--menu-item-radius` 12px
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. role="menuitem" (or role="option" with aria-selected in a Select). Arrow keys move, Enter selects, Esc closes and returns focus to the trigger.
- **do**: Put the danger item last, after a Divider. Start labels with a verb ("Duplicate course").
- **never**: Don't put more than ~8 items; group with Dividers. Don't put two danger items in one Menu.
- **limits**: Swapping the leading icon in an instance drops the icon colour override; re-apply the foreground token.

### Menu (Composite, Figma 809:6369, 1 variant)

Dropdown panel of Menu items. Use for: ⋯ menu on Course card, Select dropdown, user menu in Topbar. Not for: Page navigation (use Sidebar). Built from: Menu item, Divider.

- **size**: 236 wide, hug height
- **padding**: padding/xs 4
- **gap**: gap/2xs
- **radius**: Menu/radius → radius/lg
- **type**: —
- **properties**: 
- **anatomy**: Container → background/primary, border/secondary; Items → —
- **tokens** (light / dark): `--menu-radius` 16px
- **must**: Trigger has aria-haspopup and aria-expanded; focus moves to the first item.
- **do**: Open below the trigger, aligned to its end. Close the Menu after a choice and return focus to the trigger.
- **never**: Don't nest menus more than one level. Don't open a Menu on hover.
- **edge cases (Do / Don't, board `Menu · Edge cases`)**: Do: Select options (Selected = check); Long label truncates; Disabled item + danger last; Keyboard: arrows move focus; Dark mode; RTL: text aligns right, icons move to the end in code. Don't: Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: No shadows by design (hard rule): the 1px border separates it from the page.

### Tooltip (Core, Figma 809:6362, 4 variants)

Short hint on hover and keyboard focus. Use for: Icon-only buttons, chart values, info icons. Not for: Important or long information (put it on the page).

- **size**: hug, max ~240
- **padding**: padding/sm 8 · padding/xs 4
- **gap**: 0
- **radius**: Tooltip/radius → radius/sm
- **type**: 12 / 16 Medium
- **properties**: `Label` Text = Completion rate this week (string); `Placement` Variant = top (top / bottom / start / end)
- **anatomy**: Body → Tooltip/background; Label → Tooltip/foreground; Arrow → Tooltip/background
- **tokens** (light / dark): `--tooltip-background` #111827/#f3f4f6; `--tooltip-foreground` #ffffff/#000000; `--tooltip-radius` 8px
- **must**: Show on hover AND focus; dismiss with Esc. Target gets aria-describedby; icon-only buttons still need aria-label. Touch has no hover: never hide required info in a tooltip.
- **do**: Keep it under ~80 characters. Show it on hover and on keyboard focus.
- **never**: Don't put links or buttons inside. Don't repeat the visible label in the Tooltip.
- **edge cases (Do / Don't, board `Tooltip · Edge cases`)**: Do: Long text wraps at 240; On an icon button (labels the icon); Keyboard focus shows it too; Near the screen edge: flip side; Dark mode (inverse colours flip); RTL: start/end swap sides; Mobile: no hover → use helper text. Don't: Don't let long text overflow the component or push other parts out. Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Chart column keeps its own Chart column/tooltip tokens (amber).

### Link (Core, Figma 809:6337, 8 variants)

Inline navigation in text or next to a heading. Use for: Forgot password?, View all, Learn more ↗. Not for: Actions that change data (use Button).

- **size**: hug
- **padding**: 0
- **gap**: gap/2xs
- **radius**: Link/radius → radius/xs (focus ring)
- **type**: md 14 / 20 Medium · sm 12 / 16 Medium
- **properties**: `Label` Text = View all courses (string); `Size` Variant = md (md / sm); `State` Variant = default (default / hover / pressed / disabled); `Trailing icon` Boolean = false; `Trailing icon swap` Instance swap = arrow-up-right (icon); `Focus ring` Boolean = false (true / false)
- **anatomy**: Label → Link/{state}/foreground; Trailing icon → Link/{state}/foreground
- **tokens** (light / dark): `--link-default-foreground` #4f46e5/#a5b4fc; `--link-hover-foreground` #4f46e5/#a5b4fc; `--link-pressed-foreground` #000000/#ffffff; `--link-disabled-foreground` #9ca3af/#6b7280; `--link-radius` 4px
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. Render as <a href>; external links add a visually hidden “(opens in new tab)”. Inside body text, links must not rely on colour alone: underline them.
- **do**: Use descriptive labels (not “click here”). Add the external icon when the link opens a new tab.
- **never**: Don't style a Button as a Link. Don't use "click here" or bare URLs as the label.
- **edge cases (Do / Don't, board `Link · Edge cases`)**: Do: Inline in a sentence; External (opens new tab); Next to a section heading; Long link truncates in tight space; Disabled (not available yet); Keyboard focus; Dark mode; RTL (arrow icons mirror); URL stays LTR. Don't: Don't let long text overflow the component or push other parts out. Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: URLs and emails stay LTR inside RTL text. Docs board: Link · Documentation and Link · Usage examples.

### Divider (Core, Figma 809:6291, 3 variants)

1px line between groups. Use for: Between card sections, menu groups, inline meta, “or” in sign in. Not for: Adding space (use gap tokens).

- **size**: horizontal 320×1 (fills) · vertical 1×24
- **padding**: 0
- **gap**: gap/md (label)
- **radius**: none
- **type**: Label 12 / 16 Medium
- **properties**: `Orientation` Variant = horizontal (horizontal / vertical); `Label` Variant = false (true / false); `Label text` Text = or (string)
- **anatomy**: Line → Divider/line/border; Label → Divider/label/text
- **tokens** (light / dark): `--divider-line-border` #e5e7eb/#1f2937; `--divider-label-text` #6b7280/#9ca3af
- **must**: Decorative by default (aria-hidden); use role="separator" only between real groups.
- **do**: Let horizontal dividers fill their container. Use the Label variant to name a group ("or").
- **never**: Don't stack dividers with borders. Don't use a Divider where gap or a Card border already separates.
- **edge cases (Do / Don't, board `Divider · Edge cases`)**: Do: Between sections (fills width); Vertical between inline meta; Label=true with longer text; Inset (narrow container); Dark mode; RTL: label stays centred. Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Replaces the old 1px rectangle pattern on Border/secondary.

### Modal (Composite, Figma 812:6514, 4 variants)

Dialog over the page for a decision or a short task. Use for: Delete course, Publish course, Add session. Not for: Long forms (use a page) or non-blocking messages (use Toast). Built from: Icon button, Button.

- **size**: sm 400 · md 560, hug height
- **padding**: padding/xl 24
- **gap**: gap/lg 16
- **radius**: Modal/radius → radius/lg
- **type**: Title 18 Semi Bold · Description 14 Regular
- **properties**: `Size` Variant = sm (sm / md); `Intent` Variant = default (default / danger); `Title` Text = Publish course (string); `Description` Text = … (string); `Show description` Boolean = true; `Show close` Boolean = true; `Content` Slot = — (any)
- **anatomy**: Overlay → Modal/overlay/background; Container → background/primary, border/secondary; Header → text/primary, text/secondary; Content (Slot) → —; Footer → Button/*
- **tokens** (light / dark): `--modal-radius` 16px; `--modal-overlay-background` #0f121a7a/#000000a3
- **must**: role="dialog" aria-modal="true" labelled by the title. Focus moves in, is trapped, and returns to the trigger on close; Esc closes. Danger confirm names the action (“Delete course”).
- **do**: Mobile: full width minus 16px. Put the main action on the right and Cancel next to it.
- **never**: Don't open a Modal from a Modal. Don't use a Modal for information that can sit on the page.
- **edge cases (Do / Don't, board `Modal · Edge cases`)**: Do: On the overlay scrim (page dimmed); Long title wraps; With a form in the Content slot; No description, no close (forced choice); Dark mode; RTL: text right, buttons mirror in code; Mobile 360: full width minus 16px, buttons stay. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Docs board: Modal · Documentation (overlay, long title, form in slot, forced choice, dark, RTL, mobile) and Modal · Usage examples.

### File upload (Core, Figma 811:6472, 6 variants)

Drop zone for one file. Use for: Course cover image, lesson video, handouts. Not for: Many files at once (not designed yet). Built from: Progress bar.

- **size**: 400 wide (fills), hug height
- **padding**: padding/xl 24
- **gap**: gap/sm 8
- **radius**: File upload/radius → radius/lg
- **type**: Title 14 Semi Bold · Helper 12 Medium
- **properties**: `State` Variant = default (default / hover / drag-over / uploading / error / disabled); `Title` Text = Click to upload or drag and drop (string); `Helper text` Text = PNG or JPG · 1600×900 · max 5 MB (string)
- **anatomy**: Container → File upload/{state}/background, File upload/{state}/border; Icon → File upload/icon, File upload/icon/background; Title → File upload/title/text; Helper text → File upload/helper/text, File upload/error/text; Progress → Progress bar/*
- **tokens** (light / dark): `--file-upload-background` #ffffff/#000000; `--file-upload-border` #d1d5db/#374151; `--file-upload-hover-background` #f9fafb/#1f2937; `--file-upload-hover-border` #9ca3af/#4b5563; `--file-upload-drag-over-background` #e0e7ff/#312e81; `--file-upload-drag-over-border` #a5b4fc/#a5b4fc; `--file-upload-error-border` #e06f5f/#ff8a79; `--file-upload-error-text` #80281e/#ffb4a8; `--file-upload-disabled-background` #e5e7eb/#374151; `--file-upload-disabled-foreground` #9ca3af/#6b7280; `--file-upload-icon-background` #f3f4f6/#1f2937; `--file-upload-icon` #000000/#ffffff; `--file-upload-title-text` #000000/#ffffff; `--file-upload-helper-text` #4b5563/#d1d5db; `--file-upload-radius` 16px
- **must**: A real <input type="file"> behind a <label>; keyboard Enter/Space opens the picker. Announce upload progress and errors with aria-live.
- **do**: Always state the type and size limit before upload. Show the file row with name and size after upload.
- **never**: Don't rely on drag and drop (mobile has none). Don't hide the error; say the type or size problem in the helper text.
- **edge cases (Do / Don't, board `File upload · Edge cases`)**: Do: After upload: file row replaces the zone; Long file name truncates; Wrong file type; Video: bigger limit in helper; Narrow (sidebar 280); Dark mode; RTL (centred text stays centred); Mobile: tap to choose (no drag). Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: After upload, a file row (thumbnail, name, size, delete) replaces the zone — composed, not a variant yet. After upload, a File item (1021:5358) replaces or follows the zone. Session content: MP4, MOV or PDF, up to 2 GB.

### Accordion (Core, Figma 811:6412, 6 variants)

Section that expands to show its content. Use for: Curriculum modules, FAQ. Not for: Hiding required form fields.

- **size**: 480 wide (fills), hug height
- **padding**: Header padding/lg 16 · padding/md 12
- **gap**: gap/md 12
- **radius**: Accordion/radius → radius/md
- **type**: Title 14 Semi Bold · Meta 12 Medium
- **properties**: `Expanded` Variant = false (true / false); `State` Variant = default (default / hover / disabled); `Title` Text = Module 1 · Research basics (string); `Meta` Text = 4 lessons · 32 min (string); `Show meta` Boolean = true; `Content` Slot = — (any); `Focus ring` Boolean = false (true / false)
- **anatomy**: Header → Accordion/title/text, Accordion/meta/text, Accordion/icon; Content (Slot) → —; Divider → Accordion/border
- **tokens** (light / dark): `--accordion-background` #ffffff/#000000; `--accordion-hover-background` #f9fafb/#1f2937; `--accordion-border` #e5e7eb/#1f2937; `--accordion-title-text` #000000/#ffffff; `--accordion-meta-text` #4b5563/#d1d5db; `--accordion-icon` #000000/#ffffff; `--accordion-disabled-foreground` #9ca3af/#6b7280; `--accordion-radius` 12px
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. Header is a <button aria-expanded> controlling the content region.
- **do**: Allow several open at once in curriculum. Show lesson count and time in the meta line.
- **never**: Don't nest accordions. Don't hide content that most users need; show it open.
- **edge cases (Do / Don't, board `Accordion · Edge cases`)**: Do: Curriculum list (one open); Long title wraps to 2 lines, then truncates; No meta line; Dark mode; RTL: text right, chevron moves to the start in code; Mobile 360: full width, 44+ header. Don't: Don't let long text overflow the component or push other parts out. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens. Don't keep left-aligned text in a right-to-left layout.
- **limits**: Title wraps to 2 lines then truncates. RTL: chevron moves to the start in code.

### Page item (Core, Figma 811:6496, 5 variants)

One page number in Pagination. Use for: Inside Pagination only. Not for: Standalone buttons.

- **size**: min 36×36
- **padding**: padding/sm 8
- **gap**: 0
- **radius**: Page item/radius → radius/md
- **type**: 14 / 20 Medium
- **properties**: `Label` Text = 2 (string); `State` Variant = default (default / hover / pressed / active / disabled); `Focus ring` Boolean = false (true / false)
- **anatomy**: Container → Page item/{state}/background; Label → Page item/{state}/foreground
- **tokens** (light / dark): `--page-item-default-foreground` #4b5563/#d1d5db; `--page-item-hover-background` #f9fafb/#1f2937; `--page-item-pressed-background` #e5e7eb/#374151; `--page-item-active-background` #e0e7ff/#312e81; `--page-item-active-foreground` #4f46e5/#a5b4fc; `--page-item-disabled-foreground` #9ca3af/#6b7280; `--page-item-radius` 12px
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. Active page: aria-current="page"; “…” is not focusable.
- **do**: Keep min width 36 for 2–3 digit numbers. Mark the current page with the active state.
- **never**: Don't show more than 7 items. Don't use Page items outside Pagination.
- **limits**: 

### Pagination (Composite, Figma 812:6338, 1 variant)

Moves through pages of a long list. Use for: Courses list, learners table, activity. Not for: Short lists (show all) or feeds (use Load more). Built from: Icon button, Page item.

- **size**: 640 wide (fills)
- **padding**: 0
- **gap**: gap/md 12 · items gap/2xs
- **radius**: —
- **type**: Summary 12 / 16 Medium
- **properties**: `Show summary` Boolean = true
- **anatomy**: Summary → text/secondary; Previous / Next → Icon button/*; Pages → Page item/*
- **must**: Wrap in <nav aria-label="Pagination">; Previous/Next have aria-labels.
- **do**: Mobile: “Page 2 of 5” with arrows only. Show the total ("1–10 of 248") next to the pages.
- **never**: Don't hide Previous/Next; disable them. Don't use Pagination for fewer than 2 pages.
- **edge cases (Do / Don't, board `Pagination · Edge cases`)**: Do: Last page: Next disabled; Few pages: no ellipsis; Many pages: ellipsis both sides; Big numbers keep min width 36; Keyboard focus; Mobile: “Page 2 of 5” + arrows; Dark mode; RTL: order and arrows mirror. Don't: Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: RTL: order and arrows mirror.

### Breadcrumb item (Core, Figma 812:6308, 3 variants)

One level of a Breadcrumb. Use for: Inside Breadcrumb only. Not for: Tabs or nav.

- **size**: hug
- **padding**: 0
- **gap**: gap/xs
- **radius**: Breadcrumb/radius → radius/xs (focus ring)
- **type**: 14 / 20 Regular · current Medium
- **properties**: `Label` Text = Courses (string); `State` Variant = default (default / hover / current); `Leading icon` Boolean = false; `Focus ring` Boolean = false (true / false)
- **anatomy**: Leading icon → Breadcrumb/{state}/foreground; Label → Breadcrumb/{state}/foreground
- **must**: Keyboard focus shows the Focus ring (2px border/focus, 2px outside); in code use :focus-visible. Current item: aria-current="page", not a link.
- **do**: Make every item a link except the current page.
- **never**: Don't make the current page a link.
- **limits**: 

### Breadcrumb (Composite, Figma 812:6314, 1 variant)

Shows where the page sits (Home › Courses › New course). The last item is the current page. Use for: Lesson editor, course settings, deep pages. Not for: Top-level pages (Sidebar shows them). Built from: Breadcrumb item.

- **size**: fills its container and wraps (since 2026-12-02)
- **padding**: 0
- **gap**: gap/xs
- **radius**: —
- **type**: sm / medium
- **properties**: 
- **anatomy**: Items → Breadcrumb/*; Separator → Breadcrumb/separator
- **tokens** (light / dark): `--breadcrumb-default-foreground` #4b5563/#d1d5db; `--breadcrumb-hover-foreground` #000000/#ffffff; `--breadcrumb-current-foreground` #000000/#ffffff; `--breadcrumb-separator` #374151/#9ca3af; `--breadcrumb-radius` 4px
- **must**: <nav aria-label="Breadcrumb"> with an ordered list; separators aria-hidden.
- **do**: Collapse the middle to “…” when deeper than 4. Start with the top-level section, not "Home", when the Sidebar already shows it.
- **never**: Don't repeat the page title twice in a row. Don't use it on top-level pages.
- **edge cases (Do / Don't, board `Breadcrumb · Edge cases`)**: Do: Long current page truncates; Deep path collapses the middle; One level only; Keyboard focus; Mobile: back to parent only; Dark mode; RTL: order and separator mirror. Don't: Don't remove the focus ring; keyboard users lose their place. Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: Mobile: show only “‹ Parent”. Lives inside Page header (Show breadcrumb=true) on every screen. The composite has 3 items (Home icon + 2), so the deepest path is 3 levels. Inside the course-creation steps the links open the leave-confirmation Modal first.

### Page header (Composite, Figma 1098:8707, 2 variants)

Top of a page's content: optional breadcrumb, title, optional subtitle and up to two actions. Every screen uses this one component. Use for: Dashboard, Dashboard v2, Your courses and any page whose title is not in the Topbar. Not for: Card titles (use Card) or section titles inside a card. Built from: Button.

- **size**: fill × hug
- **padding**: breadcrumb → title: padding/sm
- **gap**: heading gap/xs · actions gap/sm · stacked: gap/lg
- **radius**: —
- **type**: Title 24 / 32 Semibold (xl/semibold) · Subtitle 14 / 20 Regular (sm/normal)
- **properties**: `Title` Text = Dashboard (string); `Subtitle` Text = Welcome back, Sanaz. Here’s how your courses are doing. (string); `Show subtitle` Boolean = true (true / false); `Show actions` Boolean = true (true / false); `Secondary action` Boolean = false (true / false); `Primary action` Boolean = true (true / false); `Show breadcrumb` Boolean = false (true / false); `Layout` Variant = inline (inline / stacked)
- **anatomy**: Breadcrumb → Breadcrumb/*; Title → text/primary; Subtitle → text/secondary; Actions → Button/*
- **must**: Title is the page <h1>; only one per page.
- **do**: Keep at most one primary action. Keep the title the same as the Nav item label.
- **never**: Don't detach to change text; use the Title/Subtitle properties. Don't put more than one primary Button in it.
- **limits**: Long title: wraps inside the heading; actions keep their size. Mobile (< 768): use Layout=stacked so the subtitle is never squeezed next to the button. Do not detach to change the text or hide parts; use the properties.

### File item (Core, Figma 1021:5358, 1 variant)

One uploaded file attached to a form: icon, name, meta, status and a remove action. Use for: After File upload, to show each attached file (session video, PDF, course cover). Not for: Picking a file (use File upload) or listing course content for learners (use Session row).

- **size**: 400 × 60 (fills its parent)
- **padding**: padding/md 12
- **gap**: gap/md 12
- **radius**: radius/md
- **type**: Name 14/20 Medium · Meta 12/16 Regular
- **properties**: `Name` Text = lesson-01-intro.mp4 (string); `Meta` Text = MP4 · 182 MB · Uploaded (string); `File icon` Instance swap = video (any icon); `Show status` Boolean = true (true / false); `Show remove` Boolean = true (true / false)
- **anatomy**: Container → surface/primary/default, border/secondary; Icon container → File upload/icon/background, File upload/icon; Name → text/primary; Meta → text/secondary; Status → icon/success; Remove → Icon button/*
- **must**: The remove button has aria-label "Remove <file name>". Upload progress and errors are announced in a polite live region.
- **do**: Show the real file name and size. Use one File item per file, under the File upload zone.
- **never**: Don't hide the remove action while the form is still editable. Don't put several files in one row.
- **limits**: Long file names truncate on one line; the full name is in a Tooltip. Upload failed: File upload shows State=error with a retry; the File item is not shown. Mobile: fills the width, remove stays 44×44.

### Line chart (Composite, Figma 875:11196, 2 variants)

A daily trend for one metric: thin brand line, soft fading area, faint gridlines and a hover guide. Use for: Change over time, e.g. Enrollment activity per day on the dashboard. Not for: Comparing categories (use Bar chart) or a single rate (use Gauge). Built from: Input (period select), Tooltip.

- **size**: fills the card; plot 236 high on the dashboard
- **padding**: 0 (inside Card)
- **gap**: summary → plot gap/lg
- **radius**: —
- **type**: Value 24/32 Semibold · Caption 12/16 Regular · Axis 12/16 Regular
- **properties**: `Value` Text = 1,124 (string); `Caption` Text = New enrollments · last 30 days (string); `State` Variant = default (default / hover)
- **anatomy**: Summary → text/primary, text/tertiary; Grid → border/secondary; Y axis → Line chart/axis/width, text/tertiary; Area → Line chart/area/background; Line → Line chart/line/border, Line chart/line/width; Guide + Point → Line chart/guide/border, Line chart/point/background, Line chart/point/size
- **tokens** (light / dark): `--line-chart-line-border` #a5b4fc/#a5b4fc; `--line-chart-line-width` 2px; `--line-chart-area-background` #e0e7ff/#312e81; `--line-chart-axis-width` 28px; `--line-chart-guide-border` #d1d5db/#374151; `--line-chart-point-background` #6366f1/#818cf8; `--line-chart-point-size` 8px
- **must**: Give the chart a text summary (role="img" + aria-label with the total and the trend). Offer the data as a table for screen readers. The line needs 3:1 against the card.
- **do**: Show one metric per chart. Label the x axis sparsely (every 5 days on desktop, every other label on mobile). Use it for change over time with at least 5 points. Show the hover value with the guide line and point.
- **never**: Don't use it for categories without an order (use Bar chart). Don't draw more than 2 lines in one chart.
- **edge cases (Do / Don't, board `Line chart · Edge cases`)**: Do: No data yet (value “—”); Big value (compact); Dark mode; RTL: caption right, numbers stay LTR. Don't: Don't pin light-mode colours on a dark surface; let the variable mode switch the tokens.
- **limits**: No data yet: show the Empty state inside the card instead of a flat line. Mobile: X labels every other tick; the period select moves under the value. Hover is not available on touch: tap a point to show the Tooltip.

### Segment (usage only; spec, tokens and anatomy not documented here yet: see the `Segment · Documentation` board)

Use for: Inside TabsList only (Courses filter: All / Published / Draft). Not for: Standalone buttons or page navigation.

- **do**: Use 2–3 short labels of similar length. Keep one Segment selected at all times.
- **never**: Don't use a Segment outside TabsList. Don't put icons only; keep a text label.

### 3.5 Stroke, opacity, layout

Stroke: `--border-width-default` 1px, `--border-width-thick` 2px. Opacity: `--opacity-50` 0.5. Layout: `--layout-section-gap` 40px, `--layout-card-min-width` 160px, `--layout-course-card-min-width` 280px.

## 6. Known issues (do not copy these patterns into new work)

1. **Text contrast below 4.5:1** (medium). text/tertiary on background/secondary (light) = 4.39:1. Use text/tertiary only on white or card surfaces (background/primary, surface/primary/default). Fix proposed: Keep captions on white/card surfaces, or use text/secondary on gray and brand-soft surfaces.
2. **Control borders below 3:1** (medium). border/primary/default on background/primary (light) = 1.47:1; border/primary/default on background/primary (dark) = 2.04:1. WCAG 1.4.11 asks 3:1 for the boundary of form controls. Fix proposed: Point border/primary/default one step darker (neutral/400 light, neutral/600 dark). Minor release.
3. **Missing states (checked against the shared state matrix, section 1b)** (medium). Done in 3.0.0: Button loading, Input read-only, Checkbox pressed + indeterminate, Toggle hover + pressed, Tab and Nav item pressed + disabled (focus is a Boolean ring on all four). Still missing: Badge status names (draft/published → warning/success) and the Stepper axis ('state' = Default | basic info …) are pending API renames. Fix proposed: Add as variants one component at a time, each with its own state tokens (Component/type/priority/state/property).
4. **Core families: what is still missing** (low). Built in 3.0.0 (2026-12-01): Radio, Chip, Menu item + Menu, Tooltip, Link, Divider, Modal, File upload, Accordion, Page item + Pagination, Breadcrumb item + Breadcrumb — each with a Documentation and a Usage examples board. Still not built: Slider (not needed yet), Date picker, multi-file upload, collapsed Sidebar. No shadows by design (owner decision 2026-12-01): Menu and Modal use a 1px border and surface tokens; not on the backlog. Fix proposed: Build only what the product needs, following the 8-step path in section 1c.
5. **Naming leftovers** (low). TabsList uses nested instances named 'shadcn/TabsTrigger' and a camel-case set name; semantic icon/border (neutral/300 | neutral/100) mixes two categories in one name. Fix proposed: Rename to 'Tabs list' / 'Tab trigger'; rename icon/border to a border/* or icon/* role. Next minor.

## 7. Change process and versioning

- Version format MAJOR.MINOR.PATCH, shared by Figma library and git tag.
- PATCH: fix with no visual or API change (typo in token name inside Figma only, wrong binding). MINOR: backward-compatible addition (new variant, state, component, token). MAJOR: breaking change (rename/remove a CSS variable, remove a variant, change a public property such as Disabled, redesign).
- Each release lists renames in `design-system/changes/<version>-*.md` (old name → new name, old CSS → new CSS).
- Steps: 1 Request (problem, proposal, affected tokens/components) → 2 Impact & risk analysis (list dependents, choose version type, check contrast in both themes and brands) → 3 Change design and code together → 4 Owner review → 5 Changelog entry per component and system → 6 Publish Figma library + git tag + regenerate tokens.css, agent.md, docs site.
- Current version: 3.0.0.
- 2026-12-02 component-token slim: 362 → 297 component tokens; pass-through tokens on composites removed (bind the semantic token), Focus ring/* shared by Button and Icon button; see `design-system/changes/3.0.0-component-token-slim.md`.
- 2026-12-01 cleanup (Figma only): 41 unused variables, the old backyard Button set and 362 hidden unused layers removed; see `design-system/changes/3.0.0-cleanup.md`. Never re-add a removed token without a use; never delete a token that is bound to a layer (also on backyard or inside instances of deleted mains) or aliased by another token.
