# BRD Builder

A coding-agent skill for interviewing stakeholders and generating structured, styled Business Requirement Documents (BRDs).

BRD Builder helps an agent move from a loose project idea to a usable BRD by asking focused questions, separating business requirements from technical appendix detail, and producing a Word document with a consistent visual system.

## What This Does

BRD Builder is designed for teams that need repeatable BRDs without re-inventing the interview, section structure, and document styling every time.

It helps the agent:

- Interview one focused question at a time instead of dumping a giant questionnaire.
- Keep the BRD proper focused on business intent, user stories, acceptance criteria, assumptions, dependencies, scope, risks, and approvals.
- Capture technical details without polluting the approval-facing BRD by placing them in an optional Technical Specification Appendix.
- Run a coverage audit before generation so requirements are not silently dropped or invented.
- Generate a styled `.docx` using reusable components from `scripts/brd_engine.js`.

## Repository Layout

```text
.
├── SKILL.md
├── agents/openai.yaml
├── references/
│   ├── content-schema.md
│   └── style-tokens.md
├── scripts/
│   ├── brd_engine.js
│   └── build_sample.js
├── assets/example-output/
│   └── tyre-replacement-brd-sample.docx
└── package.json
```

`SKILL.md` is the entry point. The agent should read it first, then load the referenced files only when needed.

## Installation

### Download ZIP

Use GitHub's **Code -> Download ZIP** button, then extract the archive. The extracted folder is the skill folder because `SKILL.md` lives at the repository root.

### Clone Into a Local Skills Directory

For Codex or another local coding agent, clone the repository into that agent's skills directory:

```bash
git clone https://github.com/fachrynuzuli/brd-builder.git ~/.codex/skills/brd-builder
```

If your agent uses a different skills directory, clone it there instead.

### Use Directly From the Repository

You can also point a coding agent at this repository and ask it to use BRD Builder:

```text
Use the BRD Builder skill from https://github.com/fachrynuzuli/brd-builder to interview me for a new BRD.
```

## Usage

Start with a prompt like:

```text
Use $brd-builder to interview me for a Business Requirement Document for a new maintenance request system.
```

Or:

```text
Use $brd-builder to update this existing BRD with a new addendum.
```

The skill will guide the agent through:

1. Project identity and document control.
2. Business objective and current-state problem.
3. In-scope and out-of-scope boundaries.
4. Stakeholders, user stories, and acceptance criteria.
5. Assumptions, dependencies, non-functional requirements, risks, process flow, and approvals.
6. Optional technical appendix content if field names, formulas, data sources, filters, or technical risks are already known.
7. Coverage audit before generating the final document.

## Generating the Sample Document

The bundled sample exercises the document engine end to end.

```bash
npm install
npm run sample
```

This writes `sample_output.docx` locally. That generated file is ignored by git.

## Notes For Agents

- Keep Section A business-facing and approval-ready.
- Put PRD-grade details in Section B only when the user actually has technical detail to provide.
- Do not invent requirements, stakeholders, dependencies, or scope items.
- Run the coverage audit before generating the document.
- Use `scripts/brd_engine.js` instead of hand-rolling Word XML.

## License

No open-source license has been selected yet. Public visibility allows downloading the repository, but reuse rights are not granted beyond what GitHub's terms allow unless a license is added.
