# BRD Builder — Coding Agent Skill

An interview-driven skill for coding agents (such as Antigravity IDE, Cursor, or other agents supporting standard skill format) that conducts a structured requirements-gathering interview and generates a fully styled **Business Requirement Document (`.docx`)** — with enforced BRD/PRD content separation, a reusable design system, and consistent document components.

## What it does

The skill runs in **two phases**:

1. **Phase 1 — Interview.** The agent grills you one question at a time using a 16-section interview guide (`references/content-schema.md`). It keeps BRD-level content (User Stories, Acceptance Criteria, Scope) separate from PRD-level content (field specs, formulas, data sources) — capturing both without dropping either.

2. **Phase 2 — Generate.** The agent uses `scripts/brd_engine.js` — a reusable component library built on the [`docx`](https://docx.js.org/) npm package — to produce a styled `.docx` with:
   - Cover page, page header/footer (repeating on every page)
   - Document Control + Sign-Off tables
   - Scope table (In Scope | Out of Scope, two-column)
   - Narrative paragraphs + numbered User Story / Acceptance Criteria lists
   - Risk & Mitigation table with severity color-coding
   - Process Flow tables (Current → Future), optional
   - Story Cards (DA-/DB-style feature cards with ID badges, field specs, and highlights)
   - Glossary table, Approval grid
   - Section B Technical Appendix banner (clearly marks the BRD/PRD boundary)

## Why it exists

Without a locked structure, every BRD ends up reinventing its own section list — and without BRD/PRD separation, technical detail bleeds into what should be a business-level approval document. This skill fixes both by encoding the structure and the interview into the agent's behavior, so the only real work per project is answering the questions.

---

## Installation (Standard Skill Format)

To install this skill, place the repository folder directly inside your agent's customization `skills/` directory.

### 1. Global Installation (Antigravity IDE)

Clone the repository directly into your global configuration directory as `brd-builder`:

```bash
git clone https://github.com/fachrynuzuli/brd-builder.git ~/.gemini/config/skills/brd-builder
```

Alternatively, download the `.zip` from the Releases page, extract it, rename the folder to `brd-builder`, and move it to `~/.gemini/config/skills/`.

### 2. Workspace Installation (Local Project)

To use this skill only within a specific project, clone it into your workspace `.agents/skills/` directory:

```bash
git clone https://github.com/fachrynuzuli/brd-builder.git .agents/skills/brd-builder
```

### 3. Install dependencies

Run `npm install` in the skill folder to install dependencies for the generation engine:

```bash
cd ~/.gemini/config/skills/brd-builder
npm install
```

---

## Verifying the scripts work

After installing dependencies, you can run the sample generator to verify the docx generation:

```bash
npm run sample
```

This generates a Tyre Replacement Request BRD covering every document component at `sample_output.docx` in the root of the skill folder.

A pre-built copy is also available at `assets/example-output/tyre-replacement-brd-sample.docx` for reference.

---

## Customizing the design system

All colors and typography live in the `COLORS` object at the top of `scripts/brd_engine.js`. The default palette is a blue-navy scheme that maps to Microsoft Office's standard "Blue" theme — so Word renders it natively without a custom theme file.

To match your organization's brand:

```javascript
// scripts/brd_engine.js — top of file
const COLORS = {
  navy: '1F3864',       // ← Replace with your primary brand color
  accentBlue: '2E74B5', // ← Replace with your secondary brand color
  // ... other tokens
};
```

All components reference these tokens, so a single-object change recolors the entire document.

---

## File structure

```
brd-builder/
├── SKILL.md                             ← Skill instructions (trigger + phase guide)
├── LICENSE                              ← MIT License
├── README.md                            ← This file
├── package.json                         ← NPM dependencies configuration
├── agents/
│   └── openai.yaml                      ← OpenAI platform assistant configuration
├── references/
│   ├── content-schema.md                ← 16-section BRD skeleton + interview question map
│   └── style-tokens.md                  ← Color/typography tokens + component recipes
├── scripts/
│   ├── brd_engine.js                    ← Reusable docx component library
│   └── build_sample.js                  ← Worked example (Tyre Replacement BRD)
└── assets/
    └── example-output/
        └── tyre-replacement-brd-sample.docx   ← Pre-built sample output
```

---

## Requirements

- **Antigravity IDE** or any compatible coding agent with skill support
- **Node.js** ≥ 18
- **npm**

---

## Known limitations

- **No logo embed yet** — the page header renders an `[ORG]` placeholder. Supply a logo image file and extend `buildHeader()` in `brd_engine.js` to embed it (see the `docx` library's Images API).
- **Long table splits** — very long tables can occasionally leave an orphaned header row at the bottom of a page. This is a known trade-off with `cantSplit: true` (which prevents the worse problem of text splitting mid-row).

---

## License

MIT — see [LICENSE](LICENSE).
