// Assembles and audits docs/data/study/bcs-ict.json from ict-part1, ict-part2, ict-part3
const fs = require('node:fs');
const path = require('node:path');

const p1 = require('./ict-part1');
const p2 = require('./ict-part2');
const p3 = require('./ict-part3');

const topics = [...p1, ...p2, ...p3];

const book = {
  id: 'bcs-ict',
  name: 'কম্পিউটার ও তথ্যপ্রযুক্তি (পূর্ণাঙ্গ ১০ অধ্যায় • ২০০ MCQ)',
  group: 'BCS Subjects',
  textbookRef: 'NCTB তথ্য ও যোগাযোগ প্রযুক্তি (৯ম–১০ম) • উচ্চ মাধ্যমিক ICT (প্রকৌশলী মুজিবুর রহমান) • Digital Design (Morris Mano) • MS Office • ১০ম–৫০তম বিসিএস ও ব্যাংক প্রশ্নব্যাংক',
  examWeight: 'BCS Preli: ১৫ (কম্পিউটার ১০ + তথ্যপ্রযুক্তি ৫) • Written: ৪০ (ICT ২৫ + ইলেকট্রিক্যাল/ইলেকট্রনিক্স ১৫) • Bank Preli/IT • ১১–১৭তম কম্পিউটার অপারেটর',
  topics
};

// Strict cross-chapter audit
let sections = 0, tables = 0, tableRows = 0, formulas = 0, worked = 0, mcqs = 0, written = 0;
const seenIds = new Set();
const seenQ = new Map();
const errors = [];

for (const ch of topics) {
  if (!ch.id || seenIds.has(ch.id)) errors.push(`Duplicate/missing chapter id: ${ch.id}`);
  seenIds.add(ch.id);
  sections += (ch.sections || []).length;
  tables += (ch.tables || []).length;
  for (const tb of (ch.tables || [])) {
    tableRows += (tb.rows || []).length;
    for (const r of (tb.rows || [])) {
      if (r.length !== tb.headers.length) errors.push(`Table column mismatch in ${ch.id} -> ${tb.title}`);
    }
  }
  formulas += (ch.formulas || []).length;
  worked += (ch.workedExamples || []).length;
  written += (ch.written || []).length;

  for (const m of (ch.mcqs || [])) {
    mcqs++;
    const tag = m.examTag || m.tag || 'BCS / Bank ICT';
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
// Check for raw LaTeX tokens (excluding valid Excel cell refs like $A$1, $B$1, $A1, A$1)
const latexRe = /\\frac|\\overline|\\sqrt|\\times|\\div|\$\$|\\text\{/;
if (latexRe.test(outStr)) {
  errors.push('Found raw LaTeX command in output JSON!');
}

if (errors.length) {
  console.error('AUDIT FAILED:\n' + errors.join('\n'));
  process.exit(1);
}

const outPath = path.join(__dirname, '..', 'docs', 'data', 'study', 'bcs-ict.json');
fs.writeFileSync(outPath, outStr, 'utf8');
console.log(`ICT BUILT -> SIZE: ${Buffer.byteLength(outStr, 'utf8')} CHAPTERS: ${topics.length} SECTIONS: ${sections} TABLES: ${tables} TABLE_ROWS: ${tableRows} FORMULAS: ${formulas} WORKED: ${worked} MCQS: ${mcqs} WRITTEN: ${written}`);
