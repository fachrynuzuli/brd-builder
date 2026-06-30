# BRD Content Schema & Interview Guide

This is the canonical structure for every BRD this skill produces, and the question
map used to populate it through a grilling-style interview. It exists because two
real failure modes kept recurring before this skill existed:

1. **Structural drift.** Without a locked skeleton, each BRD reinvents its own
   section list, and IT/SA reviewers — who are trained on a specific 14-step
   SDLC — have to re-orient every time instead of reviewing content.
2. **BRD/PRD bleed.** Technical detail (formulas, field types, data sources, API
   specs) is genuinely valuable and often known at BRD-drafting time, but
   putting it directly in the BRD body confuses the review gate: the User and
   PM are reviewing business intent (SDLC step 4), not validating technical
   design (that's SA/Developer's job at step 6). Mixing them makes the BRD feel
   bloated in some places and thin in others, even when the total content is
   excellent.

The fix encoded here: **one document, two clearly labeled layers.** Section A is
the actual BRD — what gets reviewed and approved by the User and PM. Section B
is a Technical Specification Appendix — forward-looking SA/PRD-grade content
that's clearly marked as "ahead of schedule" input for the SA, not a part of the
BRD approval gate. Nothing gets thrown away; it just gets correctly labeled.

If a project genuinely has no technical appendix content yet (early-stage,
business-only BRD), Section B is simply omitted — don't pad it.

---

## SDLC anchor (for reference — do not put this diagram in the output doc)

```
PM gathers requirements → PM drafts BRD → User reviews/approves →
SA & Developer review (technical validation, risk, integration) → SA drafts PRD →
PRD review → Mockup → Mockup review → Estimation → Development → SIT → UAT → Release
```

Canonical BRD fields per this SDLC (step 3): Business Objective, Problem
Statement, In Scope, Out of Scope, User Story, Acceptance Criteria, Assumption &
Dependency. Canonical PRD fields (step 6): Functional Requirement, Data Flow,
Process Flow, API Requirement, Database Impact, Error Handling, Technical
Specification. Every section below maps to one side of that line — the mapping
is noted per section so it's never ambiguous which gate a piece of content
belongs to.

---

## SECTION A — Business Requirements (the BRD proper)

### A1. Document Control
**Maps to:** governance, not an SDLC content field, but required by company
convention (both reference samples have it).
**Fields:** Document Title, Parent Document (if this is an addendum/extension —
state what it extends and that it doesn't replace any of the parent's
sections), Version, Status (Draft/Review/Approved), Project, Date, Prepared
By, Reviewed By, Approved By.
**Sign-off table:** Name, Role, Signature, Date — one row per stakeholder who
must sign.
**Ask:** "What's the project/module name? Is this a standalone BRD or does it
extend an existing one? Who are the prepared/reviewed/approved-by people for
the header — and separately, who's on the full sign-off list?"

### A2. Business Objective
**Maps to:** Business Objective (BRD field 1).
**Fields:** A short paragraph stating *why this project exists in business
terms* — not what it does technically. Optionally a bullet list of concrete
business goals (Own Gang's "Business Goals" bullets are the right level: each
one a measurable-ish outcome, not a feature).
**Ask:** "If you had to justify this project to someone who'll never read past
this paragraph, what's the business reason? What 3-5 outcomes does the
business actually want?"
**Guardrail:** keep this paragraph free of feature/field-level detail — that
belongs in Section B. If the draft answer reads like a feature list, ask "why
does the business want that" one level up.

### A3. Problem Statement / Background
**Maps to:** Problem Statement (BRD field 2).
**Fields:** Narrative description of the current pain — what's broken, slow,
manual, or error-prone today, and why it matters. This is the section both
reference samples do well (Own Gang's "manual paper timesheet" narrative,
Addendum's "manually maintained Excel spreadsheets" narrative) — match that
voice: plain, concrete, grounded in a specific current-state process, not
abstract.
**Ask:** "Walk me through what happens today, step by step, without this
system. Who does what, by hand, and where does it go wrong or get slow?"

### A4. Scope
**Maps to:** In Scope / Out of Scope (BRD fields 3-4).
**Format:** two-column table (In Scope | Out of Scope), bullet list per
column — the Addendum's format, it's cleaner than Own Gang's stacked numbered
tables.
**Ask:** "List everything this project WILL do." Then explicitly: "Now list
things people might *assume* are included but aren't — that's usually more
valuable than the in-scope list, because it's what prevents scope-creep
arguments later." Don't let Out of Scope come back empty — if the person can't
think of any, push: "what's a related thing someone will ask for in month 2
that you want to head off now?"

### A5. Stakeholders & Roles
**Maps to:** supporting context for User Story authorship; not a named SDLC
field but required for any multi-role system.
**Fields:** ID, Role, Name, Responsibility. If the project introduces new
roles or permission tiers (like `SYSTEM_ADMIN`), add a Role
Definition sub-table: Role | Permissions | Notes.
**Ask:** "Who are the people/roles touching this system? For each, what's
their one-line responsibility? Does this project introduce any brand-new role
or access tier that doesn't exist today?"

### A6. User Story & Acceptance Criteria
**Maps to:** User Story + Acceptance Criteria (BRD fields 5-6). **This is the
section the Addendum dropped and Own Gang nails — it is the single highest-
priority gap to close.**
**Format, per role/persona:**
- A short narrative paragraph: a day-in-the-life of this role interacting with
  the relevant process (Own Gang's "Operators gather at a designated
  location..." style). This is what makes a BRD readable by a non-technical
  User — it's the connective tissue between "here's the problem" and "here's
  the field list."
- A numbered list of user stories. Each one should be phrasable as "the system
  must [do X] so that [persona] can [outcome]" even if not literally written
  in "As a... I want... so that..." form — Own Gang's phrasing
  ("Operators must be able to input all required timesheet data...") is fine
  and matches house style.
- Acceptance Criteria as a separate numbered list, one criterion per story or
  grouped logically — observable, testable statements, not restatements of the
  story.
**Ask, per role:** "Talk me through a typical shift/task/day for [role] —
what do they actually do, in order?" Then: "Now turn that into a numbered list
of things the system must let them do." Then: "For each, how would someone
*test* that it's working — what would they observe?"
**Guardrail:** if an answer comes back as a field spec ("there's a dropdown
for Operator Name, a date field...") instead of a story, that content is real
and valuable — it just belongs in Section B (A13/A14), not here. Capture it,
tag it for the appendix, and ask the story-level question again.

### A7. Assumption & Dependency
**Maps to:** Assumption & Dependency (BRD field 7). **Present in neither
reference sample — this is a section to build cleanly from scratch, not
adapt.**
**Fields:** two short lists.
- *Assumptions*: things being taken as true that, if wrong, would change the
  requirements (e.g. "assumes all tablets are already on Android 7+",
  "assumes the source-system integration remains read-only").
- *Dependencies*: other systems, teams, master data, or decisions this project
  needs before it can proceed or complete (e.g. "depends on Barge Master data
  being populated", "depends on the admin role being provisioned by IT
  before go-live").
**Ask:** "What are you assuming is already true or already in place that this
whole BRD depends on? Separately — what does this project need *from someone
else* (another team, another system, a master data table, a decision not yet
made) before it can ship?"
**Don't skip this section even if short** — two or three honest bullets each
is enough; the previous documents' habit of folding this into "Open Questions"
or "Risks" elsewhere is exactly the gap that confuses SA reviewers about what's
a true blocker vs. a nice-to-resolve question.

### A8. Non-Functional Requirements
**Maps to:** supporting BRD context (sits alongside Functional Requirement on
the PRD side, but the *expectation-setting* belongs at BRD level so Users
know what "done" feels like).
**Format:** table or category-grouped prose, one row/block per category —
Performance, Reliability, Usability, Compatibility, Security, Maintainability
(Own Gang's category list — reuse it as a checklist, drop categories that
genuinely don't apply rather than forcing all six).
**Ask, per category that applies:** "How fast does it need to be? What
happens if it crashes or loses power? Who has minimal technical experience and
needs the UI dumbed down? What devices/browsers must it run on? What security
expectations exist? How will it be kept maintained?"

### A9. Risk & Mitigation
**Maps to:** Identifikasi risiko (SDLC step 5, technical-validation risk
identification) — owned jointly by PM/BA at draft time, validated by SA/Dev at
review.
**Format:** table — Category | Risk Description | Impact | Severity |
Mitigation Strategy (Own Gang's column set, it's the more complete of the two
samples).
**Ask:** "What could go wrong with adoption, data quality, integration,
timeline, or environment? For each, how bad would it be, and what's the plan
if it happens?" Push for at least one risk per major scope item — a one-row
risk register is a sign the interview was rushed, not that the project is
risk-free.

### A10. Process Flow — Current vs Future (CONDITIONAL)
**Maps to:** supporting BRD context; only include when this project replaces
or changes a human workflow (digitizing a manual process, changing who does
what step). Skip entirely for pure feature-addition/dashboard projects where
there's no "before" process to contrast — don't force this section to exist
where it doesn't apply.
**Format:** two tables, Step | Actor | Description, one for Current Process,
one for Future Process.
**Ask:** "Is there a real before/after here — was a human doing this a
different way before? If yes, walk me through the current steps in order,
then the steps after this ships."

### A11. Approvals
**Fields:** signature grid — Prepared by / Reviewed by / Approved by, with
named roles underneath each (match the company convention exactly: Project
Manager, IT BP/IT Project Manager, Project Owner, Steering Committee, etc. —
ask who actually needs to be on this grid for this specific project rather
than reusing Own Gang's names).

---

## SECTION B — Technical Specification Appendix (optional; PRD-equivalent content)

Only build this section if technical detail is genuinely already known —
don't invent filler. Open with a one-paragraph banner stating plainly: *this
appendix contains forward-looking technical detail prepared ahead of the SA's
formal PRD to accelerate step 6; it is not part of the BRD approval gate and
does not require User/PM sign-off.* This single sentence is what fixes the
"IT guys don't know what they're approving" complaint — it tells every reader
exactly which parts are binding now and which are advance input.

### B1. Data Capture / Functional Requirement Cards
**Maps to:** Functional Requirement + Data Flow (PRD fields).
**Format:** the `storyCard` table (see style-tokens.md) — ID badge, Module/
Location, Priority, Description, New Fields Required, special-handling notes
(e.g. retroactive entry, validation rules), Impacts (which downstream
feature/dashboard depends on this), Acceptance Criteria. This is the
Addendum's DA-card format almost unchanged — it was already good, keep it.
**Numbering convention:** prefix by project, not literally "DA-" unless the
project is FLS — e.g. `DC-001` for a generic "Data Capture" series, or let the
user pick a 2-letter prefix matching their feature family.

### B2. Feature / Module Specification Cards
**Maps to:** Technical Specification + Database Impact (PRD fields).
**Format:** the `storyCard` table variant with Purpose, Formula (if
calculation-based), Data Sources, Required Filters, Dependencies, Display
Notes / UI behavior. This is the Addendum's DB-card format — also keep as is.
Embed real mockup screenshots here if available; this is the correct place
for them (not Section A).

### B3. Glossary
**Format:** Term | Definition table. Always worth including once the doc
uses any abbreviation more than twice (Own Gang and Addendum both do this
well) — ask the user to flag any term a new reader wouldn't know.

### B4. Open Questions & (Technical) Risks
**Format:** Open Questions table (ID | Question | Owner | Status/Answer) and
a second Technical Risk table if there are risks specific to the technical
build (separate from Section A9's business/operational risk register — keep
these distinct, that separation is exactly what the Addendum blurred).

---

## Interview flow (order of operations)

Run the grilling one focused question at a time, in this order, because each
section's answer tends to surface raw material for the next one:

1. Project/module name, parent-doc relationship, prepared/reviewed/approved by → **A1**
2. Business objective + business goals → **A2**
3. Current-state pain narrative → **A3**
4. In scope / out of scope → **A4**
5. Stakeholders & roles (+ new role definitions if any) → **A5**
6. Per-role day-in-the-life → user stories → acceptance criteria → **A6**
7. Assumptions + dependencies → **A7**
8. NFR categories that apply → **A8**
9. Risks & mitigations → **A9**
10. Current vs future process — ask first whether this even applies → **A10**
11. Approval signatories → **A11**
12. "Is there technical detail you already know — field names, formulas, data
    sources, filters?" If yes → **B1/B2**. Capture everything volunteered
    during A6 that got deferred here (don't make the user repeat it).
13. Glossary terms, open questions → **B3/B4**

Whenever an answer mixes BRD-level and technical-level content in the same
breath (this will happen constantly — it's how people actually think), split
it live: confirm the business-facing version goes in A6, and flag the
technical detail to land in B1/B2, rather than silently dropping one side.

---

## Coverage audit (run before generating the document, every time)

This exists because past drafts have silently dropped requirements, invented
unrequested items, or merged distinct items into one. Before generating:

1. List every distinct requirement/feature/story the user mentioned anywhere
   in the interview, each with a short ID.
2. Walk the drafted section-by-section content and check off each ID against
   where it landed.
3. Anything unchecked: either it was deliberately descoped (confirm with the
   user) or it was dropped by mistake (fix before generating).
4. Anything in the draft that does NOT trace back to something the user said:
   flag it — don't silently include invented requirements, scope items, or
   stakeholder names, even if they'd be "reasonable."
5. State the result to the user in one line, e.g. "12 of 12 requirements
   accounted for, 0 invented" — make the audit visible, not just performed.

## Content-provenance guardrail

When this skill is given a reference document from a *different* project or
department (as style/structure inspiration), lift only structural and
formatting conventions — section order, table shapes, voice, header/footer
layout. Never carry over domain content (feature names, field values, role
names, numbers) from the reference into the new BRD. If unsure whether
something is "structure" or "content," err toward leaving it out and asking
the user.
