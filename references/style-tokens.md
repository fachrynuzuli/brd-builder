# BRD Style Tokens

Colors below were sampled from a real BRD document (pixel-picked from actual
rendered pages, not eyeballed), giving them a grounded visual identity. They
land almost exactly on Microsoft Office's default "Blue" theme palette, which
means Word renders them natively without any custom theme file — good for
portability.

> **Customizing for your brand:** All colors live in the `COLORS` object at
> the top of `scripts/brd_engine.js`. A single-object change recolors the
> entire document since every component references those tokens.

## Colors

| Token | Hex | Use for |
|---|---|---|
| `navy` | `#1F3864` | Primary header bands, page-level section titles, DB-series ID badges |
| `accentBlue` | `#2E74B5` | Secondary headings, DA-series ID badges, hyperlink-style emphasis |
| `zebraLight` | `#DEEAF6` | Even-row table shading — apply to every other data row in any multi-row table |
| `highlightCream` | `#FFF2CC` | Single-row callout highlight inside a storyCard — use sparingly, one flagged row per card max, for "pay attention to this" fields (e.g. retroactive-allowed, manual-override, hardcoded-constant) |
| `criticalRed` | `#C00000` | Priority/severity text when value is Critical or High-severity risk |
| `borderGrey` | `#BFBFBF` | Default table border color — thin (4pt/0.5px equivalent) |
| `textBody` | `#1C1C1C` | Default paragraph text — not pure black, slightly softer |
| `white` | `#FFFFFF` | Label columns, odd rows |

Derived tints (standard "Lighter 80%" derivations of the two primary colors —
use these if a third tint is needed, e.g. for Section B's appendix banner background):
- `navyTint80` → `#D9E2F3`
- `accentBlueTint80` → `#DEEBF7`

## Typography

- Font family: **Calibri** throughout (if the output environment can't guarantee
  Calibri is installed, fall back to Arial — never mix the two in one document).
- Document title (cover): 20pt bold, navy.
- Subtitle (cover, under title): 13pt regular, accentBlue.
- H1 (numbered section headings): 14pt bold, navy, with a thin navy bottom
  border/rule directly under the paragraph (not a table — never use tables as
  dividers).
- H2 (sub-headings): 12pt bold, accentBlue.
- Table header row text: 10pt bold, white, on navy or accentBlue fill (navy
  for top-level Document Control/Sign-Off/section-overview tables; accentBlue
  is reserved for the small ID-badge cell only, see below).
- Body text: 10.5pt regular, textBody.
- Table body text: 10pt regular, textBody.

## Component recipes

These map 1:1 to functions in `scripts/brd_engine.js`.

### `pageHeaderTable()`
A 3-row table repeated on every page: row 1 = organization name + "Business
Requirement Document" + project line; row 2 = Revision No. | Revision Date |
Page X of Y; row 3 = Prepared by | Reviewed by | Approved by. Plain white
background, thin grey borders, bold labels. "Internal" or "Confidential" tag
right-aligned just below the table, outside it, bold.

### `coverPage()`
Centered title block: H1-style title (20pt), subtitle line in accentBlue,
italic context line, then "Version X.X | Month Year | CONFIDENTIAL" centered,
small, grey.

### `docControlTable()`
A 4-column table (Field | Detail | Field | Detail) letting two short fields
sit side by side per row — this makes Document Control compact instead of one
field per row. Header row navy/white. Body white, no zebra (it's short enough
not to need it).

### `signOffTable()`
4 columns: Name | Role | Signature (blank) | Date (blank). Header row
navy/white. Body rows zebra-striped (`zebraLight` / white alternating) since
this table can run long.

### `twoColScopeTable()`
2 columns, header row navy/white ("In Scope" | "Out of Scope"), single body
row per column containing a bulleted list (use `LevelFormat.BULLET` numbering
per docx library rules, never a typed bullet character).

### `storyCard()`
The hero component — a 2-column table. Row 1: left cell = ID badge — solid
fill (navy for B2-style cards, accentBlue for B1-style cards), bold white
text, vertically centered; right cell = title, white background, bold black
text. Every subsequent row: left cell = field label, bold, white background,
~22% column width; right cell = field value, body text, ~78% width. Apply
`zebraLight` fill to every other *value-row pair* (not literally alternating
rows — alternate by logical row across the whole card so it reads as banding).
If a specific row needs to be flagged (e.g. "Retroactive Entry: Yes",
"Priority: Critical"), override that row's value-cell fill to `highlightCream`
and/or set the text color to `criticalRed` — don't combine both unless the
source row actually had both (Priority used red text on plain white;
Retroactive used cream fill with normal text — keep that distinction so each
visual cue means one specific thing).

### `riskTable()`
Columns: Category | Risk Description | Impact | Severity | Mitigation Strategy.
Header navy/white, body zebra-striped.

### `processFlowTable()`
Columns: Step | Actor | Description. Two separate instances per use: one
headed "Current Process", one headed "Future Process", same column shape.

### `approvalGrid()`
A borderless grid of name/role/date blocks under "Prepared by" / "Reviewed
by" / "Approved by" column headers (bold, underlined) — laid out as
tab-stopped text columns, not a bordered table (per docx library guidance:
never use a table as a layout/divider device when borderless columns will do).

### `glossaryTable()`
2 columns: Term | Definition. Header navy/white, body zebra-striped, sorted
alphabetically.

### `sectionBanner()` (for the Technical Appendix divider)
A full-width single-cell table, `navyTint80` background, navy left border
(thick, 4pt), containing the one-paragraph disclaimer from content-schema.md's
Section B intro. Visually distinct from a normal H1 so a reader flips past
Section A's last page and immediately registers "this part is different."

## Page setup

- US Letter, 1" margins (12240 × 15840 DXA) — ask once if the user's
  organization uses A4 instead, then keep consistent across all BRDs.
- Footer: breadcrumb line, small grey text, format `{Project} | {System}
  | Internal Use Only`.
- "Internal" / "Confidential" tag: bold, right-aligned, sits between the
  header table and the page title, on every page.
