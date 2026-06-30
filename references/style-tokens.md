# BRD Style Tokens

Colors below were sampled from an established BRD reference document
(pixel-picked from rendered pages, not eyeballed), so reusing them reproduces
that visual identity consistently rather than approximating it.
They land almost exactly on Microsoft Office's default "Blue" theme palette,
which means Word itself will render these natively without any custom theme
file — good for portability if anyone opens the doc outside this pipeline.

## Colors

| Token | Hex | Sampled from | Use for |
|---|---|---|---|
| `navy` | `#1F3864` | Document Control table header, Sign-Off table header, all major H1 section banners | Primary header bands, page-level section titles, DB-series ID badges |
| `accentBlue` | `#2E74B5` | DA-series ID badge fill, "1.1 Sign-Off" subheading | Secondary headings, DA-series ID badges, hyperlink-style emphasis |
| `zebraLight` | `#DEEAF6` | Alternating table rows (Sign-Off table, storyCard value rows) | Even-row table shading — apply to every other data row in any multi-row table |
| `highlightCream` | `#FFF2CC` | "Retroactive Entry: Yes" flag row | Single-row callout highlight inside a storyCard — use sparingly, one flagged row per card max, for "pay attention to this" fields (e.g. retroactive-allowed, manual-override, hardcoded-constant) |
| `criticalRed` | `#C00000` | "1 — Critical" priority text | Priority/severity text when value is Critical or High-severity risk |
| `borderGrey` | `#BFBFBF` | All table borders | Default table border color — thin (4pt/0.5px equivalent) |
| `textBody` | `#1C1C1C` | Body text | Default paragraph text — not pure black, slightly softer |
| `white` | `#FFFFFF` | Label columns, odd rows | Default cell background |

Derived tints (not independently sampled, but standard Office "Lighter 80%"
derivations of the two primary colors — use these if a third tint is needed,
e.g. for Section B's appendix banner background):
- `navyTint80` → `#D9E2F3`
- `accentBlueTint80` → `#DEEBF7`

## Typography

- Font family: **Calibri** throughout (matches both reference samples; if the
  output environment can't guarantee Calibri is installed, fall back to
  Arial — never mix the two in one document).
- Document title (cover): 20pt bold, navy.
- Subtitle (cover, under title): 13pt regular, accentBlue.
- H1 (numbered section headings, "1. Document Control"): 14pt bold, navy,
  with a thin navy bottom border/rule directly under the paragraph (not a
  table — see docx skill note on never using tables as dividers).
- H2 (sub-headings, "1.1 Sign-Off"): 12pt bold, accentBlue.
- Table header row text: 10pt bold, white, on navy or accentBlue fill
  (navy for top-level Document Control/Sign-Off/section-overview tables;
  accentBlue is reserved for the small ID-badge cell only, see below).
- Body text: 10.5pt regular, textBody.
- Table body text: 10pt regular, textBody.

## Component recipes

These map 1:1 to functions in `scripts/brd_engine.js`. Each was reverse-
engineered from a specific page of the Addendum (cited) so the "why this
looks like this" is traceable.

### `pageHeaderTable()`
Source: every page, top header block. A 3-row table: row 1 = organization
name/logo cell + "Business Requirement Document" +
project line + "Project:" line, in a 2-column layout (label col ~25%, value
col ~75%); row 2 = Revision No. | Revision Date | Page X of Y; row 3 =
Prepared by | Reviewed by | Approved by. Plain white background, thin grey
borders, bold labels. "Internal" or "Confidential" tag right-aligned just
below the table, outside it, bold.

### `coverPage()`
Source: Addendum page 1. Centered title block: H1-style title (bigger, 20pt),
subtitle line in accentBlue, italic context line, then "Version X.X | Month
Year | CONFIDENTIAL" centered, small, grey.

### `docControlTable()`
Source: Addendum page 1, "1. Document Control". A 4-column table (Field |
Detail | Field | Detail) letting two short fields sit side by side per row —
this is what makes Document Control compact instead of one field per row.
Header row navy/white. Body white, no zebra (it's short enough not to need
it).

### `signOffTable()`
Source: Addendum page 1, "1.1 Sign-Off". 4 columns: Name | Role | Signature
(blank) | Date (blank). Header row navy/white. Body rows zebra-striped
(`zebraLight` / white alternating) since this table can run long.

### `twoColScopeTable()`
Source: Addendum page 3, "4. Scope". 2 columns, header row navy/white ("In
Scope" | "Out of Scope"), single body row per column containing a bulleted
list (use `LevelFormat.BULLET` numbering per docx skill rules, never a typed
bullet character).

### `storyCard()`
Source: Addendum pages 7 & 23, the DA-/DB- cards — the single most
distinctive and most reusable component in the whole system. Structure: a
2-column table. Row 1: left cell = ID badge — solid fill (navy for B2-style
cards, accentBlue for B1-style cards), bold white text, vertically centered;
right cell = title, white background, bold black text. Every subsequent row:
left cell = field label, bold, white background, ~22% column width; right
cell = field value, body text, ~78% width. Apply `zebraLight` fill to every
other *value-row pair* (not literally alternating rows 1/2/3 — alternate by
logical row across the whole card so it reads as banding, matching the
sampled pattern). If a specific row needs to be flagged (e.g. "Retroactive
Entry: Yes", "Priority: Critical"), override that row's value-cell fill to
`highlightCream` and/or set the text color to `criticalRed` — don't combine
both unless the source row actually had both (Priority used red text on
plain white in the sample; Retroactive used cream fill with normal text —
keep that distinction, it's what makes each visual cue mean one specific
thing instead of "this row matters" generically).

### `riskTable()`
Source: Own Gang BRD, "3.1.6 Risk and Mitigation". Columns: Category | Risk
Description | Impact | Risk Mitigation Strategy (add a Severity column if
the project wants High/Medium/Low called out separately from Impact — the
Addendum's Open-Questions-style risk table does this and it's worth keeping).
Header navy/white, body zebra-striped.

### `processFlowTable()`
Source: Own Gang BRD, "3.1.5 Process Flow Design". Columns: Step | Actor |
Description. Two separate tables/instances per use: one headed "Current
Process", one headed "Future Process", same column shape.

### `approvalGrid()`
Source: Own Gang BRD, page 19, "4. Approvals". A borderless grid of
name/role/date blocks under "Prepared by" / "Reviewed by" / "Approved by"
column headers (bold, underlined) — this is laid out as tab-stopped text
columns, not a bordered table (per docx skill guidance: never use a table as
a layout/divider device when borderless columns will do).

### `glossaryTable()`
Source: Addendum, "11. Glossary". 2 columns: Term | Definition. Header navy/
white, body zebra-striped, sorted alphabetically.

### `sectionBanner()` (for the Technical Appendix divider)
New component, not present in either sample — needed to mark the BRD/PRD
boundary inside one document. A full-width single-cell table or shaded
paragraph block, `navyTint80` background, navy left border (thick, 4pt),
containing the one-paragraph disclaimer from content-schema.md's Section B
intro. Visually distinct from a normal H1 so a reader flips past Section A's
last page and immediately registers "this part is different."

## Page setup

- US Letter, 1" margins (12240 × 15840 DXA) — match docx skill defaults
  unless the user's printer/viewer convention requires A4 (ask once, then
  keep consistent across all BRDs).
- Footer: breadcrumb line, small grey text, format `{Project} | {System}
  | Internal Use Only` — matches Addendum footer exactly.
- "Internal" / "Confidential" tag: bold, right-aligned, sits between the
  header table and the page title, on every page.
