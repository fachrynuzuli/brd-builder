/**
 * build_sample.js — exercises every brd_engine component end-to-end.
 *
 * Deliberately uses a project NOT seen in the reference samples (Tyre
 * Replacement Request system, pulled from the Maintenance Data domain in
 * the Ent. Data Structures vision doc) so this proves the engine is
 * reusable across departments/features, not just hardcoded to FLS.
 */
const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, HeadingLevel } = require('docx');
const e = require('./brd_engine');

const children = [];

// ---- Cover ----
children.push(...e.coverPage({
  title: 'BUSINESS REQUIREMENTS DOCUMENT',
  subtitle: 'Tyre Replacement Request & Tracking — New Module',
  contextLine: 'Fleet Maintenance Digitalization Project | [Your Organization]',
  version: '0.1', month: 'June', year: '2026',
}));
children.push(new Paragraph({ children: [], pageBreakBefore: true }));

// ---- 1. Document Control ----
children.push(e.heading1('1. Document Control'));
children.push(e.docControlTable([
  { field: 'Document Title', detail: 'Tyre Replacement Request & Tracking — BRD' },
  { field: 'Version', detail: '0.1 — Draft' },
  { field: 'Parent Document', detail: 'None (new module)' },
  { field: 'Status', detail: 'Draft' },
  { field: 'Project', detail: 'Fleet Maintenance Digitalization' },
  { field: 'Date', detail: 'June 2026' },
  { field: 'Prepared By', detail: 'Fachry Nuzuli' },
  { field: 'Reviewed By', detail: 'TBD' },
]));
children.push(e.heading2('1.1 Sign-Off'));
children.push(e.signOffTable([
  { name: 'Fachry Nuzuli', role: 'Product Owner' },
  { name: 'TBD', role: 'Fleet Maintenance Lead' },
  { name: 'TBD', role: 'IT BP / Project Manager' },
]));

// ---- 2. Business Objective ----
children.push(e.heading1('2. Business Objective'));
children.push(e.bodyPara(
  'Reduce unplanned downtime caused by tyre failures by giving the Fleet ' +
  'Maintenance team a single digital system to request, approve, and track ' +
  'tyre replacements across all trucks and Material Handlers, replacing the ' +
  'current paper-based request slips.'
));

// ---- 3. Problem Statement ----
children.push(e.heading1('3. Problem Statement'));
children.push(e.bodyPara(
  'Today, a Driver or Operator who notices worn or damaged tyres fills out a ' +
  'paper request slip and hands it to the Shift Leader, who walks it to the ' +
  'Tyre Store. Requests are frequently lost or delayed in this handoff, and ' +
  'there is no visibility into how many requests are pending fleet-wide, ' +
  'which causes trucks to keep running on unsafe tyres for days before a ' +
  'replacement is actually issued.'
));

// ---- 4. Scope ----
children.push(e.heading1('4. Scope'));
children.push(e.twoColScopeTable(
  [
    'Digital tyre replacement request form (Driver/Operator-facing)',
    'Shift Leader approval queue',
    'Tyre Store fulfillment tracking',
    'Fleet-wide pending-request dashboard',
  ],
  [
    'Tyre purchasing / vendor management',
    'Tyre wear analytics or predictive replacement scheduling',
    'Integration with the Max-C weighbridge system',
  ],
));

// ---- 6. User Story & Acceptance Criteria ----
children.push(e.heading1('6. User Story & Acceptance Criteria'));
children.push(e.heading2('Driver / Operator'));
children.push(e.bodyPara(
  'Drivers and Operators inspect their assigned vehicle at the start of each ' +
  'shift. When a tyre looks worn, cracked, or damaged, they currently have no ' +
  'fast way to flag it other than verbally telling the Shift Leader, which is ' +
  'easy to forget once the shift gets busy.'
));
children.push(e.bodyPara('User Stories', { bold: true }));
children.push(...e.numberedList([
  'Drivers must be able to submit a tyre replacement request from a mobile device, specifying unit ID, tyre position, and a damage photo.',
  'The system must timestamp every request automatically at submission.',
  'Drivers must be able to see the status of their own past requests (Pending / Approved / Fulfilled).',
]));
children.push(e.bodyPara('Acceptance Criteria', { bold: true }));
children.push(...e.numberedList([
  'A request cannot be submitted without a unit ID and tyre position selected.',
  'A submitted request appears in the Shift Leader queue within 5 seconds.',
  'Drivers can filter their request history by status.',
]));

// ---- 7. Assumption & Dependency ----
children.push(e.heading1('7. Assumption & Dependency'));
children.push(e.heading2('Assumptions'));
children.push(...e.bulletList([
  'All Drivers/Operators already have a tablet or mobile device with the Digifleet app installed.',
  'Tyre Store inventory counts remain managed outside this system for v1.',
]));
children.push(e.heading2('Dependencies'));
children.push(...e.bulletList([
  'Depends on the existing Unit Master list (trucks, Material Handlers) being accurate and up to date.',
  'Depends on Fleet Maintenance confirming the approval workflow (single approver vs. tiered) before development starts.',
]));

// ---- 9. Risk & Mitigation ----
children.push(e.heading1('9. Risk & Mitigation'));
children.push(e.riskTable([
  { category: 'Adoption', risk: 'Drivers continue using verbal requests out of habit', impact: 'Low system usage, requests still lost', severity: 'High', mitigation: 'Mandate digital requests during shift briefing rollout; disable paper slips' },
  { category: 'Data Quality', risk: 'Tyre position selected incorrectly', impact: 'Wrong tyre replaced, repeat downtime', severity: 'Medium', mitigation: 'Use a visual tyre-position picker instead of free text' },
]));

// ---- 11. Approvals ----
children.push(e.heading1('11. Approvals'));
children.push(...e.approvalGrid([
  { label: 'Prepared by', name: 'Fachry Nuzuli', role: 'Product Owner' },
  { label: 'Reviewed by', name: 'TBD', role: 'Fleet Maintenance Lead' },
  { label: 'Approved by', name: 'TBD', role: '[Business Unit Head]' },
]));

// ---- Section B divider ----
children.push(new Paragraph({ children: [], pageBreakBefore: true }));
children.push(e.heading1('12. Technical Specification Appendix'));
children.push(e.sectionBanner(
  'This appendix contains forward-looking technical detail prepared ahead of ' +
  'the SA\u2019s formal PRD to accelerate SDLC step 6. It is not part of the BRD ' +
  'approval gate above and does not require User/PM sign-off.'
));

children.push(e.heading2('13. Data Capture Specifications'));
children.push(e.storyCard({
  id: 'DC-001',
  title: 'Tyre Replacement Request Form',
  badgeColor: e.COLORS.accentBlue,
  rows: [
    { label: 'Module / Location', value: 'Digifleet — Driver/Operator mobile view' },
    { label: 'Priority', value: '1 \u2014 Critical', highlight: 'red' },
    { label: 'Description', value: 'Captures a new tyre replacement request at point of inspection, including a required damage photo.' },
    { label: 'New Fields Required', value: [
      'Unit ID \u2014 selected from Unit Master dropdown',
      'Tyre Position \u2014 visual picker (front-left, front-right, rear x N)',
      'Damage Photo \u2014 required upload, camera or gallery',
      'Request Timestamp \u2014 system-captured',
      'Status \u2014 enum: Pending | Approved | Fulfilled (system-managed)',
    ] },
    { label: 'Retroactive Entry', value: 'No \u2014 requests are always logged at time of inspection.', highlight: 'cream' },
    { label: 'Impacts Dashboards', value: 'DB-001 (Fleet-Wide Pending Requests)' },
    { label: 'Acceptance Criteria', value: [
      'Form cannot submit without Unit ID, Tyre Position, and a photo.',
      'Submission appears in the Shift Leader queue within 5 seconds.',
    ] },
  ],
}));

children.push(e.heading2('15. Glossary'));
children.push(e.glossaryTable([
  { term: 'Tyre Position', definition: 'The specific wheel location on a unit (e.g. front-left) being flagged for replacement.' },
  { term: 'Unit Master', definition: 'The master list of all trucks and Material Handlers and their identifying codes.' },
  { term: 'Shift Leader', definition: 'The on-shift supervisor who approves replacement requests before they reach the Tyre Store.' },
]));

const doc = new Document({
  numbering: { config: e.getNumberingConfig() },
  styles: {
    default: { document: { run: { font: e.FONT, size: e.pt(10.5) } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: e.pt(14), bold: true, font: e.FONT, color: e.COLORS.navy },
        paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: e.pt(12), bold: true, font: e.FONT, color: e.COLORS.accentBlue },
        paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 1 } },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    headers: {
      default: e.buildHeader({
        orgName: '[ORG]', docTypeLine: 'Business Requirement Document',
        projectLine: 'Project: Tyre Replacement Request & Tracking',
        revisionNo: '0', revisionDate: 'June 2026',
        preparedBy: 'Fachry Nuzuli', reviewedBy: 'TBD', approvedBy: 'TBD',
      }),
    },
    footers: {
      default: e.buildFooter({ breadcrumb: 'Fleet Maintenance Digitalization | Tyre Replacement Module | Internal Use Only' }),
    },
    children,
  }],
});

const outPath = path.join(__dirname, '..', 'sample_output.docx');
Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(outPath, buf);
  console.log('Wrote', outPath);
});
