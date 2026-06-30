/**
 * brd_engine.js — reusable docx component library for the brd-builder skill.
 *
 * Implements the recipes documented in references/style-tokens.md. Every
 * function here maps to a named component in that file — keep them in sync
 * if either changes.
 *
 * Usage: const engine = require('./brd_engine');
 *        const { Document, Packer } = require('docx');
 *        const doc = new Document({ sections: [{ children: [...] }] });
 *        Packer.toBuffer(doc).then(buf => fs.writeFileSync('out.docx', buf));
 */

const {
  Paragraph, TextRun, Table, TableRow, TableCell, Header, Footer,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageNumber, LevelFormat, TabStopType, TabStopPosition,
} = require('docx');

// ---------------------------------------------------------------------------
// Tokens (mirrors references/style-tokens.md — sampled from the real BRD)
// ---------------------------------------------------------------------------
const COLORS = {
  navy: '1F3864',
  accentBlue: '2E74B5',
  zebraLight: 'DEEAF6',
  highlightCream: 'FFF2CC',
  criticalRed: 'C00000',
  borderGrey: 'BFBFBF',
  textBody: '1C1C1C',
  white: 'FFFFFF',
  navyTint80: 'D9E2F3',
};

const FONT = 'Calibri';
const PAGE_CONTENT_WIDTH = 9360; // DXA, US Letter, 1" margins

function pt(n) { return n * 2; } // half-points

const THIN_BORDER = { style: BorderStyle.SINGLE, size: 4, color: COLORS.borderGrey };
const ALL_BORDERS = { top: THIN_BORDER, bottom: THIN_BORDER, left: THIN_BORDER, right: THIN_BORDER };
const CELL_MARGINS = { top: 80, bottom: 80, left: 120, right: 120 };

// ---------------------------------------------------------------------------
// Numbering state — encapsulated per engine instance to avoid cross-document
// counter leakage when the module is used across multiple documents.
// ---------------------------------------------------------------------------

/**
 * createEngine() returns a fresh engine instance with an isolated numbering
 * counter. Use when building multiple documents in the same Node.js process.
 *
 * For single-document scripts the default export below is a pre-created
 * instance, so existing usage (require('./brd_engine').heading1()) is unchanged.
 */
function createEngine() {
  let _counter = 0;
  const _configs = [];

  function nextNumberingRef(prefix) { _counter += 1; return `${prefix}-${_counter}`; }

  function registerList(reference, format) {
    _configs.push({
      reference,
      levels: [{
        level: 0,
        format,
        text: format === LevelFormat.BULLET ? '•' : '%1.',
        alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } },
      }],
    });
  }

  function getNumberingConfig() { return _configs; }


  // -------------------------------------------------------------------------
  // List primitives (counter-dependent — inside createEngine closure)
  // -------------------------------------------------------------------------

  function bulletList(items) {
    const reference = nextNumberingRef('bullets');
    registerList(reference, LevelFormat.BULLET);
    return items.map(text => new Paragraph({
      numbering: { reference, level: 0 },
      spacing: { after: 60 },
      children: [run(text)],
    }));
  }

  function numberedList(items) {
    const reference = nextNumberingRef('numbers');
    registerList(reference, LevelFormat.DECIMAL);
    return items.map(text => new Paragraph({
      numbering: { reference, level: 0 },
      spacing: { after: 60 },
      children: [run(text)],
    }));
  }

  return {
    COLORS, FONT, PAGE_CONTENT_WIDTH, pt,
    run, bodyPara, bulletList, numberedList,
    heading1, heading2,
    coverPage, buildHeader, buildFooter,
    docControlTable, signOffTable, twoColScopeTable,
    storyCard, riskTable, processFlowTable, glossaryTable,
    approvalGrid, sectionBanner,
    getNumberingConfig,
  };
} // end createEngine()

// ---------------------------------------------------------------------------
// Stateless text primitives (no counter dependency — module scope is fine)
// ---------------------------------------------------------------------------
function run(text, opts = {}) {
  return new TextRun({ text, font: FONT, size: pt(10.5), color: COLORS.textBody, ...opts });
}

function bodyPara(text, opts = {}) {
  return new Paragraph({ spacing: { after: 120 }, children: [run(text, opts)] });
}

// ---------------------------------------------------------------------------
// Headings
// ---------------------------------------------------------------------------
function heading1(numberAndTitle) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 280, after: 160 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: COLORS.navy, space: 4 } },
    children: [new TextRun({ text: numberAndTitle, font: FONT, size: pt(14), bold: true, color: COLORS.navy })],
  });
}

function heading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 120 },
    children: [new TextRun({ text, font: FONT, size: pt(12), bold: true, color: COLORS.accentBlue })],
  });
}

// ---------------------------------------------------------------------------
// Generic table cell helpers
// ---------------------------------------------------------------------------
function cell(children, { width, fill, valign = VerticalAlign.CENTER } = {}) {
  return new TableCell({
    borders: ALL_BORDERS,
    width: { size: width, type: WidthType.DXA },
    margins: CELL_MARGINS,
    verticalAlign: valign,
    shading: fill ? { fill, type: ShadingType.CLEAR } : undefined,
    children: Array.isArray(children) ? children : [children],
  });
}

function headerCell(text, width, fill = COLORS.navy) {
  return cell(new Paragraph({ children: [new TextRun({ text, font: FONT, size: pt(10), bold: true, color: COLORS.white })] }), { width, fill });
}

// ---------------------------------------------------------------------------
// Cover page
// ---------------------------------------------------------------------------
function coverPage({ title, subtitle, contextLine, version, month, year, confidentiality = 'CONFIDENTIAL' }) {
  return [
    new Paragraph({ spacing: { before: 600, after: 200 }, alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: title, font: FONT, size: pt(20), bold: true, color: COLORS.navy })] }),
    new Paragraph({ spacing: { after: 120 }, alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: subtitle, font: FONT, size: pt(13), bold: true, color: COLORS.accentBlue })] }),
    new Paragraph({ spacing: { after: 240 }, alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: contextLine, font: FONT, size: pt(10.5), italics: true, color: COLORS.textBody })] }),
    new Paragraph({ alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: `Version ${version} | ${month} ${year} | ${confidentiality}`, font: FONT, size: pt(9.5), color: '595959' })] }),
  ];
}

// ---------------------------------------------------------------------------
// Repeating page header / footer
// ---------------------------------------------------------------------------
function buildHeader({ orgName, docTypeLine, projectLine, revisionNo, revisionDate, preparedBy, reviewedBy, approvedBy }) {
  const labelW = Math.round(PAGE_CONTENT_WIDTH * 0.22);
  const valueW = PAGE_CONTENT_WIDTH - labelW;
  const thirdW = Math.round(PAGE_CONTENT_WIDTH / 3);

  const table = new Table({
    width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [labelW, valueW],
    rows: [
      new TableRow({ cantSplit: true, children: [
        cell(new Paragraph({ children: [run(orgName, { bold: true })] }), { width: labelW }),
        cell(new Paragraph({ children: [run(docTypeLine, { bold: true })] }), { width: valueW }),
      ] }),
      new TableRow({ cantSplit: true, children: [
        cell(new Paragraph({ children: [run('')] }), { width: labelW }),
        cell(new Paragraph({ children: [run(projectLine)] }), { width: valueW }),
      ] }),
      new TableRow({ cantSplit: true, children: [
        cell(new Paragraph({ children: [run(`Revision No.: ${revisionNo}`)] }), { width: labelW }),
        cell(new Paragraph({ children: [
          run(`Revision Date: ${revisionDate}    `),
          new TextRun({ text: 'Page ', font: FONT, size: pt(10.5) }),
          new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: pt(10.5) }),
          new TextRun({ text: ' of ', font: FONT, size: pt(10.5) }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: pt(10.5) }),
        ] }), { width: valueW }),
      ] }),
      new TableRow({ cantSplit: true, children: [
        cell(new Paragraph({ children: [run(`Prepared by: ${preparedBy}`)] }), { width: thirdW }),
        cell(new Paragraph({ children: [run(`Reviewed by: ${reviewedBy}`)] }), { width: thirdW }),
        cell(new Paragraph({ children: [run(`Approved by: ${approvedBy}`)] }), { width: PAGE_CONTENT_WIDTH - 2 * thirdW }),
      ] }),
    ],
  });

  const tag = new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 80 },
    children: [new TextRun({ text: 'Internal', font: FONT, size: pt(10), bold: true })] });

  return new Header({ children: [table, tag] });
}

function buildFooter({ breadcrumb }) {
  return new Footer({
    children: [
      new Paragraph({ border: { top: { style: BorderStyle.SINGLE, size: 4, color: COLORS.borderGrey, space: 4 } }, children: [] }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: breadcrumb, font: FONT, size: pt(8.5), color: '595959' })],
      }),
    ],
  });
}

// ---------------------------------------------------------------------------
// Document Control + Sign-Off
// ---------------------------------------------------------------------------
function docControlTable(fields) {
  // fields: [{field, detail}, ...] rendered 2-per-row (4 cols)
  const colW = Math.round(PAGE_CONTENT_WIDTH / 4);
  const widths = [colW, PAGE_CONTENT_WIDTH - 3 * colW, colW, colW];
  const rows = [
    new TableRow({ cantSplit: true, children: [
      headerCell('Field', widths[0]), headerCell('Detail', widths[1]),
      headerCell('Field', widths[2]), headerCell('Detail', widths[3]),
    ] }),
  ];
  for (let i = 0; i < fields.length; i += 2) {
    const left = fields[i];
    const right = fields[i + 1] || { field: '', detail: '' };
    rows.push(new TableRow({ cantSplit: true, children: [
      cell(new Paragraph({ children: [run(left.field, { bold: true })] }), { width: widths[0] }),
      cell(new Paragraph({ children: [run(left.detail)] }), { width: widths[1] }),
      cell(new Paragraph({ children: [run(right.field, { bold: true })] }), { width: widths[2] }),
      cell(new Paragraph({ children: [run(right.detail)] }), { width: widths[3] }),
    ] }));
  }
  return new Table({ width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA }, columnWidths: widths, rows });
}

function signOffTable(people) {
  // people: [{name, role}]
  const widths = [
    Math.round(PAGE_CONTENT_WIDTH * 0.28),
    Math.round(PAGE_CONTENT_WIDTH * 0.32),
    Math.round(PAGE_CONTENT_WIDTH * 0.20),
    Math.round(PAGE_CONTENT_WIDTH * 0.20),
  ];
  const rows = [
    new TableRow({ cantSplit: true, children: [
      headerCell('Name', widths[0]), headerCell('Role', widths[1]),
      headerCell('Signature', widths[2]), headerCell('Date', widths[3]),
    ] }),
  ];
  people.forEach((p, i) => {
    const fill = i % 2 === 0 ? undefined : COLORS.zebraLight;
    rows.push(new TableRow({ cantSplit: true, children: [
      cell(new Paragraph({ children: [run(p.name)] }), { width: widths[0], fill }),
      cell(new Paragraph({ children: [run(p.role)] }), { width: widths[1], fill }),
      cell(new Paragraph({ children: [run('')] }), { width: widths[2], fill }),
      cell(new Paragraph({ children: [run('')] }), { width: widths[3], fill }),
    ] }));
  });
  return new Table({ width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA }, columnWidths: widths, rows });
}

// ---------------------------------------------------------------------------
// Scope (two-column, In Scope | Out of Scope)
// ---------------------------------------------------------------------------
function twoColScopeTable(inScope, outScope) {
  const colW = Math.round(PAGE_CONTENT_WIDTH / 2);
  const widths = [colW, PAGE_CONTENT_WIDTH - colW];
  return new Table({
    width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({ cantSplit: true, children: [headerCell('In Scope', widths[0]), headerCell('Out of Scope', widths[1])] }),
      new TableRow({ cantSplit: true, children: [
        cell(bulletList(inScope), { width: widths[0], valign: VerticalAlign.TOP }),
        cell(bulletList(outScope), { width: widths[1], valign: VerticalAlign.TOP }),
      ] }),
    ],
  });
}

// ---------------------------------------------------------------------------
// storyCard — the hero component (DA-/DB- card format)
// ---------------------------------------------------------------------------
/**
 * card = {
 *   id: 'DA-001', title: 'TC Dashboard — Home Module',
 *   badgeColor: COLORS.accentBlue | COLORS.navy,
 *   rows: [{ label: 'Module / Location', value: '...', highlight: 'cream'|'red'|null }],
 * }
 */
function storyCard(card) {
  const labelW = Math.round(PAGE_CONTENT_WIDTH * 0.22);
  const valueW = PAGE_CONTENT_WIDTH - labelW;
  const badgeColor = card.badgeColor || COLORS.accentBlue;

  const rows = [
    new TableRow({ cantSplit: true, children: [
      cell(new Paragraph({ children: [new TextRun({ text: card.id, font: FONT, size: pt(10), bold: true, color: COLORS.white })] }),
        { width: labelW, fill: badgeColor }),
      cell(new Paragraph({ children: [new TextRun({ text: card.title, font: FONT, size: pt(10.5), bold: true, color: COLORS.textBody })] }),
        { width: valueW }),
    ] }),
  ];

  card.rows.forEach((r, i) => {
    let fill = i % 2 === 1 ? COLORS.zebraLight : undefined;
    let valueColor = COLORS.textBody;
    if (r.highlight === 'cream') fill = COLORS.highlightCream;
    if (r.highlight === 'red') valueColor = COLORS.criticalRed;

    const valueChildren = Array.isArray(r.value)
      ? r.value.map(line => new Paragraph({ spacing: { after: 40 }, children: [run(line, { color: valueColor, bold: r.highlight === 'red' })] }))
      : [new Paragraph({ children: [run(r.value, { color: valueColor, bold: r.highlight === 'red' })] })];

    rows.push(new TableRow({ cantSplit: true, children: [
      cell(new Paragraph({ children: [run(r.label, { bold: true })] }), { width: labelW, valign: VerticalAlign.TOP }),
      cell(valueChildren, { width: valueW, fill, valign: VerticalAlign.TOP }),
    ] }));
  });

  return new Table({ width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA }, columnWidths: [labelW, valueW], rows });
}

// ---------------------------------------------------------------------------
// Risk & Mitigation
// ---------------------------------------------------------------------------
function riskTable(risks) {
  // risks: [{category, risk, impact, severity, mitigation}]
  const widths = [
    Math.round(PAGE_CONTENT_WIDTH * 0.14),
    Math.round(PAGE_CONTENT_WIDTH * 0.28),
    Math.round(PAGE_CONTENT_WIDTH * 0.20),
    Math.round(PAGE_CONTENT_WIDTH * 0.12),
  ];
  widths.push(PAGE_CONTENT_WIDTH - widths.reduce((a, b) => a + b, 0));
  const rows = [
    new TableRow({ cantSplit: true, children: [
      headerCell('Category', widths[0]), headerCell('Risk Description', widths[1]),
      headerCell('Impact', widths[2]), headerCell('Severity', widths[3]), headerCell('Mitigation Strategy', widths[4]),
    ] }),
  ];
  risks.forEach((r, i) => {
    const fill = i % 2 === 1 ? COLORS.zebraLight : undefined;
    const sevColor = /high|critical/i.test(r.severity) ? COLORS.criticalRed : COLORS.textBody;
    rows.push(new TableRow({ cantSplit: true, children: [
      cell(new Paragraph({ children: [run(r.category)] }), { width: widths[0], fill }),
      cell(new Paragraph({ children: [run(r.risk)] }), { width: widths[1], fill }),
      cell(new Paragraph({ children: [run(r.impact)] }), { width: widths[2], fill }),
      cell(new Paragraph({ children: [run(r.severity, { color: sevColor, bold: sevColor === COLORS.criticalRed })] }), { width: widths[3], fill }),
      cell(new Paragraph({ children: [run(r.mitigation)] }), { width: widths[4], fill }),
    ] }));
  });
  return new Table({ width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA }, columnWidths: widths, rows });
}

// ---------------------------------------------------------------------------
// Process Flow (Current / Future)
// ---------------------------------------------------------------------------
function processFlowTable(steps) {
  // steps: [{step, actor, description}]
  const widths = [
    Math.round(PAGE_CONTENT_WIDTH * 0.08),
    Math.round(PAGE_CONTENT_WIDTH * 0.20),
  ];
  widths.push(PAGE_CONTENT_WIDTH - widths[0] - widths[1]);
  const rows = [
    new TableRow({ cantSplit: true, children: [headerCell('Step', widths[0]), headerCell('Actor', widths[1]), headerCell('Description', widths[2])] }),
  ];
  steps.forEach((s, i) => {
    const fill = i % 2 === 1 ? COLORS.zebraLight : undefined;
    rows.push(new TableRow({ cantSplit: true, children: [
      cell(new Paragraph({ alignment: AlignmentType.CENTER, children: [run(String(s.step))] }), { width: widths[0], fill }),
      cell(new Paragraph({ children: [run(s.actor)] }), { width: widths[1], fill }),
      cell(new Paragraph({ children: [run(s.description)] }), { width: widths[2], fill }),
    ] }));
  });
  return new Table({ width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA }, columnWidths: widths, rows });
}

// ---------------------------------------------------------------------------
// Glossary
// ---------------------------------------------------------------------------
function glossaryTable(terms) {
  // terms: [{term, definition}], sort alphabetically by convention
  const sorted = [...terms].sort((a, b) => a.term.localeCompare(b.term));
  const widths = [Math.round(PAGE_CONTENT_WIDTH * 0.18), PAGE_CONTENT_WIDTH - Math.round(PAGE_CONTENT_WIDTH * 0.18)];
  const rows = [new TableRow({ cantSplit: true, children: [headerCell('Term', widths[0]), headerCell('Definition', widths[1])] })];
  sorted.forEach((t, i) => {
    const fill = i % 2 === 1 ? COLORS.zebraLight : undefined;
    rows.push(new TableRow({ cantSplit: true, children: [
      cell(new Paragraph({ children: [run(t.term, { bold: true })] }), { width: widths[0], fill }),
      cell(new Paragraph({ children: [run(t.definition)] }), { width: widths[1], fill }),
    ] }));
  });
  return new Table({ width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA }, columnWidths: widths, rows });
}

// ---------------------------------------------------------------------------
// Approval grid (borderless, tab-stopped columns — NOT a bordered table)
// ---------------------------------------------------------------------------
function approvalGrid(columns) {
  // columns: [{label, name, role}]
  const colWidth = Math.round(PAGE_CONTENT_WIDTH / columns.length);
  const tabStops = columns.map((_, i) => ({ type: TabStopType.LEFT, position: colWidth * i }));

  function tabbedLine(values, opts = {}) {
    const children = [];
    values.forEach((v, i) => {
      if (i > 0) children.push(new TextRun({ text: '\t' }));
      children.push(new TextRun({ text: v, font: FONT, size: pt(10), ...opts }));
    });
    return new Paragraph({ tabStops, spacing: { after: 60 }, children });
  }

  return [
    tabbedLine(columns.map(c => c.label), { bold: true, color: COLORS.navy }),
    tabbedLine(columns.map(c => `Name: ${c.name}`)),
    tabbedLine(columns.map(c => c.role), { italics: true }),
    tabbedLine(columns.map(() => 'Date: ____________')),
  ];
}

// ---------------------------------------------------------------------------
// Section banner (BRD/PRD boundary divider for the Technical Appendix)
// ---------------------------------------------------------------------------
function sectionBanner(text) {
  return new Table({
    width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: [PAGE_CONTENT_WIDTH],
    rows: [new TableRow({ cantSplit: true, children: [
      new TableCell({
        width: { size: PAGE_CONTENT_WIDTH, type: WidthType.DXA },
        margins: { top: 160, bottom: 160, left: 200, right: 200 },
        shading: { fill: COLORS.navyTint80, type: ShadingType.CLEAR },
        borders: { ...ALL_BORDERS, left: { style: BorderStyle.SINGLE, size: 24, color: COLORS.navy } },
        children: [new Paragraph({ children: [run(text, { italics: true })] })],
      }),
    ] })],
  });
}

// Default instance — backwards-compatible single-document usage.
// For multi-document builds: const e = require('./brd_engine').createEngine();
const _default = createEngine();
module.exports = { ..._default, createEngine };

