#!/usr/bin/env node
// Documentation checker (zero dependencies). Run from the repo root:
//   node tooling/docs-check/check-docs.mjs
// Checks: relative links and #anchors, ID references vs definitions, required header lines,
// Mermaid fence sanity. Exits 1 on errors. It validates structure, not factual accuracy.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';

const root = process.cwd();
const errors = [];
const warnings = [];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules') continue;
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) walk(p, out);
    else if (name.endsWith('.md')) out.push(p);
  }
  return out;
}

const files = walk(root);
const rel = (p) => relative(root, p).split(sep).join('/');
const text = new Map(files.map((f) => [f, readFileSync(f, 'utf8')]));

const slug = (h) =>
  h
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s/g, '-');

function anchorsOf(content) {
  const set = new Set();
  const seen = new Map();
  let fence = false;
  for (const line of content.split('\n')) {
    if (/^\s*```/.test(line)) {
      fence = !fence;
      continue;
    }
    if (fence) continue;
    const m = /^#{1,6}\s+(.*)$/.exec(line);
    if (!m) continue;
    let s = slug(m[1]);
    const n = seen.get(s) ?? 0;
    seen.set(s, n + 1);
    set.add(n ? `${s}-${n}` : s);
  }
  return set;
}
const anchors = new Map(files.map((f) => [f, anchorsOf(text.get(f))]));

// 1. Links ---------------------------------------------------------------
const linkRe = /\[[^\]]*\]\(([^)\s]+)\)/g;
for (const f of files) {
  let fence = false;
  text
    .get(f)
    .split('\n')
    .forEach((line, i) => {
      if (/^\s*```/.test(line)) {
        fence = !fence;
        return;
      }
      if (fence) return;
      for (const m of line.matchAll(linkRe)) {
        const href = m[1];
        if (/^(https?:|mailto:|tel:)/.test(href)) continue;
        const [pathPart, hash] = href.split('#');
        const target = pathPart ? resolve(dirname(f), decodeURIComponent(pathPart)) : f;
        if (!existsSync(target)) {
          errors.push(`${rel(f)}:${i + 1} broken link → ${href}`);
          continue;
        }
        if (hash && target.endsWith('.md')) {
          if (!anchors.get(target)?.has(hash))
            errors.push(`${rel(f)}:${i + 1} missing anchor → ${href}`);
        }
      }
    });
}

// 2. IDs -----------------------------------------------------------------
const prefixes = [
  'F-[A-Z]{3}-\\d{2}',
  'FR-[A-Z]{3}-\\d{3}',
  'NFR-[A-Z0-9]+-\\d{3}',
  'BR-[A-Z]{3}-\\d{3}',
  'US-[A-Z]{3}-\\d{3}',
  'UC-\\d{2}',
  'PG-A?\\d{2}',
  'TC-[A-Z]{3}-\\d{3}',
  'AC-[A-Z]{3}-\\d{2}',
  'SEC-\\d{3}',
  'RISK-\\d{2}',
  'Q-\\d{3}',
  'A-\\d{3}',
  'C-\\d{3}',
  'P-\\d{2}',
  'B-\\d{2}',
  'O-\\d{2}',
  'M-\\d{2}',
  'AB-\\d{2}',
  'KI-\\d{2}',
  'TD-\\d{2}',
  'J-[CO]\\d{2}',
  'S\\d{2}',
];
const idRe = new RegExp(`(?<![A-Za-z0-9-])(${prefixes.join('|')})(?![A-Za-z0-9])`, 'g');
const defRe = new RegExp(`^(?:\\|\\s*\\**|#{2,4}\\s+)(${prefixes.join('|')})\\b`);
const defined = new Set();
const referenced = new Map();
for (const f of files) {
  for (const line of text.get(f).split('\n')) {
    const d = defRe.exec(line);
    if (d) defined.add(d[1]);
    for (const m of line.matchAll(idRe)) {
      if (!referenced.has(m[1])) referenced.set(m[1], new Set());
      referenced.get(m[1]).add(rel(f));
    }
  }
}
// ADR ids come from files; UC ids also from "UC-nn" headings (handled above).
const adrFiles = files.map(rel).filter((p) => /docs\/05-architecture\/adr\/\d{4}-/.test(p));
const adrIds = new Set(adrFiles.map((p) => `ADR-${/adr\/(\d{4})-/.exec(p)[1]}`));
for (const [id, where] of referenced) {
  if (!defined.has(id))
    errors.push(`undefined ID ${id} referenced in: ${[...where].slice(0, 3).join(', ')}`);
}
const adrRef = /\bADR-(\d{4})\b/g;
for (const f of files) {
  for (const m of text.get(f).matchAll(adrRef)) {
    if (!adrIds.has(`ADR-${m[1]}`)) errors.push(`${rel(f)} references missing ADR-${m[1]}`);
  }
}

// 3. Headers and Mermaid -------------------------------------------------
for (const f of files) {
  const r = rel(f);
  const c = text.get(f);
  if (
    r.startsWith('docs/') &&
    !r.endsWith('adr/README.md') &&
    !/> \*\*Purpose:\*\*/.test(c) &&
    !/adr\/\d{4}-/.test(r)
  )
    warnings.push(`${r} lacks a "Purpose" header line`);
  const fences = c.match(/^```/gm) ?? [];
  if (fences.length % 2) errors.push(`${r} has an unbalanced code fence`);
  const re = /```mermaid\n([\s\S]*?)```/g;
  for (const m of c.matchAll(re)) {
    const first = m[1].trim().split('\n')[0].trim();
    if (
      !/^(flowchart|graph|sequenceDiagram|stateDiagram-v2|erDiagram|gantt|journey|classDiagram|pie)\b/.test(
        first,
      )
    )
      errors.push(`${r} has a Mermaid block with an unknown first line: ${first}`);
  }
}

// 4. Traceability: feature -> FR -> (story, AC, TC) --------------------------
function tableRows(file, prefixRe) {
  const rows = new Map();
  const c = text.get(resolve(root, file)) ?? '';
  for (const line of c.split('\n')) {
    const m = new RegExp(`^\\|\\s*(${prefixRe})\\s*\\|(.*)$`).exec(line);
    if (m) rows.set(m[1], m[2]);
  }
  return rows;
}
const FEAT = tableRows('docs/01-product/feature-list.md', 'F-[A-Z]{3}-\\d{2}');
const FR = tableRows('docs/02-requirements/functional-requirements.md', 'FR-[A-Z]{3}-\\d{3}');
const AC = tableRows('docs/02-requirements/acceptance-criteria.md', 'AC-[A-Z]{3}-\\d{2}');
const TC = tableRows('docs/09-testing-and-quality/test-cases.md', 'TC-[A-Z]{3}-\\d{3}');
const US = tableRows('docs/03-users-and-experience/user-stories.md', 'US-[A-Z]{3}-\\d{3}');
const has = (rows, id) =>
  [...rows]
    .filter(([, t]) => new RegExp(`(?<![A-Za-z0-9-])${id}(?![A-Za-z0-9])`).test(t))
    .map(([k]) => k);
const cols = (t) => t.split('|').map((x) => x.trim());
const trace = [];
for (const [id, rest] of FR) {
  const c = cols(rest); // requirement | feature | priority | release | ''
  const rel = c[c.length - 2] ?? '';
  const pri = c[c.length - 3] ?? '';
  const acs = has(AC, id);
  const tcs = [...new Set([...has(TC, id), ...acs.flatMap((a) => has(TC, a))])].sort();
  const uss = has(US, id);
  trace.push({ id, feature: c[c.length - 4] ?? '', pri, rel, acs, tcs, uss });
}
if (process.argv.includes('--matrix')) {
  const out = [];
  out.push(
    '# Traceability Matrix',
    '',
    '> **Purpose:** Show, for every functional requirement, the feature it implements, the stories that motivate it, the acceptance criteria that define it and the test cases that verify it.',
    '> **Status:** Generated snapshot · regenerate with `node tooling/docs-check/check-docs.mjs --matrix > docs/02-requirements/traceability-matrix.md`',
    '> **Related:** [Functional requirements](functional-requirements.md) · [Acceptance criteria](acceptance-criteria.md) · [Test cases](../09-testing-and-quality/test-cases.md) · [Quality gates](../09-testing-and-quality/quality-gates.md)',
    '',
    'Coverage rule (gate **G-TRACE**): every **R1** requirement has at least one acceptance criterion and one test case (directly or through its criterion); every **R1 Must** requirement also has a user story. R2 rows are shown as they stand and are completed at R2 start (`—` means not yet specified).',
    '',
    '| FR | Feature | P | Rel | Stories | Acceptance criteria | Test cases |',
    '|---|---|---|---|---|---|---|',
  );
  for (const t of trace)
    out.push(
      `| ${t.id} | ${t.feature} | ${t.pri} | ${t.rel} | ${t.uss.join(', ') || '—'} | ${t.acs.join(', ') || '—'} | ${t.tcs.join(', ') || '—'} |`,
    );
  console.log(out.join('\n'));
  process.exit(0);
}
for (const t of trace) {
  if (!t.rel.includes('R1')) continue;
  if (!t.acs.length) errors.push(`trace: ${t.id} (R1) has no acceptance criterion`);
  if (!t.tcs.length) errors.push(`trace: ${t.id} (R1) has no test case`);
  if (t.pri.startsWith('M') && !t.uss.length)
    errors.push(`trace: ${t.id} (R1 Must) has no user story`);
}
const frText = text.get(resolve(root, 'docs/02-requirements/functional-requirements.md')) ?? '';
for (const [id, rest] of FEAT) {
  const c = cols(rest); // name | release | priority | solves | notes
  const rel = c[c.length - 4] ?? '';
  const pri = c[c.length - 3] ?? '';
  const notes = c[c.length - 1] ?? '';
  if (
    rel.startsWith('R1') &&
    pri.startsWith('M') &&
    !frText.includes(id) &&
    !/process/i.test(notes)
  )
    errors.push(`trace: feature ${id} (R1 Must) is not referenced by any functional requirement`);
}
for (const [id] of AC) if (!has(TC, id).length) errors.push(`trace: ${id} has no test case`);

// Report -----------------------------------------------------------------
const unreferenced = [...defined].filter(
  (id) => !referenced.has(id) || referenced.get(id).size < 1,
);
console.log(
  `Checked ${files.length} Markdown files, ${defined.size} defined IDs, ${referenced.size} referenced IDs.`,
);
for (const w of warnings) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`${errors.length} error(s), ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
