// Assembles and audits docs/data/study/geo-environment.json from geo-part1, geo-part2, geo-part3
const fs = require('node:fs');
const path = require('node:path');

const p1 = require('./geo-part1');
const p2 = require('./geo-part2');
const p3 = require('./geo-part3');

const topics = [...p1, ...p2, ...p3];

const book = {
  id: 'geo-environment',
  name: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা (পূর্ণাঙ্গ ১০ অধ্যায় • ২০০ MCQ)',
  group: 'BCS Subjects',
  textbookRef: 'NCTB ভূগোল ও পরিবেশ (৯ম–১০ম) • উচ্চ মাধ্যমিক ভূগোল ১ম পত্র • দুর্যোগ ব্যবস্থাপনা আইন ২০১২ ও SOD ২০১৯ • সেন্দাই ফ্রেমওয়ার্ক • ১০ম–৫০তম বিসিএস',
  examWeight: 'BCS Preli: ১০ নম্বর (অবস্থান ২, ভৌত পরিবেশ ২, বাংলাদেশের পরিবেশ ২, জলবায়ু পরিবর্তন ২, দুর্যোগ ব্যবস্থাপনা ২) • BCS Written',
  topics
};

let sections = 0, tables = 0, tableRows = 0, formulas = 0, worked = 0, mcqs = 0, written = 0;
const seenIds = new Set();
const seenQ = new Map();
const errors = [];

if (topics.length !== 10) errors.push(`Expected 10 chapters, got ${topics.length}`);

for (const ch of topics) {
  if (!ch.id || seenIds.has(ch.id)) errors.push(`Duplicate/missing chapter id: ${ch.id}`);
  seenIds.add(ch.id);
  const sc = (ch.sections || []).length;
  const tc = (ch.tables || []).length;
  const mc = (ch.mcqs || []).length;
  const wc = (ch.written || []).length;
  if (sc !== 6) errors.push(`Chapter ${ch.id} has ${sc} sections (expected 6)`);
  if (tc !== 3) errors.push(`Chapter ${ch.id} has ${tc} tables (expected 3)`);
  if (mc !== 20) errors.push(`Chapter ${ch.id} has ${mc} MCQs (expected 20)`);
  if (wc !== 3) errors.push(`Chapter ${ch.id} has ${wc} written (expected 3)`);

  sections += sc;
  tables += tc;
  for (const tb of (ch.tables || [])) {
    tableRows += (tb.rows || []).length;
    for (const r of (tb.rows || [])) {
      if (r.length !== tb.headers.length) errors.push(`Table column mismatch in ${ch.id} -> ${tb.title}`);
    }
  }
  formulas += (ch.formulas || []).length;
  worked += (ch.workedExamples || []).length;
  written += wc;

  for (const m of (ch.mcqs || [])) {
    mcqs++;
    const tag = m.examTag || m.tag || 'BCS Geography & Environment';
    m.examTag = tag;
    m.tag = tag;
    if (!m.q || !Array.isArray(m.options) || m.options.length !== 4 || m.ans < 0 || m.ans > 3 || !m.exp) {
      errors.push(`Invalid MCQ in ${ch.id}: ${m.q}`);
    }
    const key = m.q.trim().toLowerCase().replace(/\s+/g, ' ');
    if (seenQ.has(key)) {
      errors.push(`Duplicate MCQ across chapters (${seenQ.get(key)} & ${ch.id}): ${m.q}`);
    }
    seenQ.set(key, ch.id);
    const optSet = new Set(m.options.map(o => String(o).trim().toLowerCase()));
    if (optSet.size !== 4) errors.push(`Duplicate options in ${ch.id}: ${m.q}`);
  }
}

const outStr = JSON.stringify(book, null, 2);
if (/\\frac|\\overline|\\sqrt|\\times|\\div|\$|\$\$|\\text\{/.test(outStr)) {
  errors.push('Found raw LaTeX or $ token in output JSON!');
}

if (errors.length) {
  console.error('AUDIT FAILED:\n' + errors.join('\n'));
  process.exit(1);
}

const outPath = path.join(__dirname, '..', 'docs', 'data', 'study', 'geo-environment.json');
fs.writeFileSync(outPath, outStr, 'utf8');
console.log(`GEOGRAPHY BUILT -> SIZE: ${Buffer.byteLength(outStr, 'utf8')} CHAPTERS: ${topics.length} SECTIONS: ${sections} TABLES: ${tables} TABLE_ROWS: ${tableRows} FORMULAS: ${formulas} WORKED: ${worked} MCQS: ${mcqs} WRITTEN: ${written}`);
