// Automated Daily RSS Sync & Static GitHub Pages Data Builder
// Runs via GitHub Actions (7:00 AM & 10:00 PM BD Time) or manually with `node scripts/daily-sync.js`

const fs = require('node:fs');
const path = require('node:path');
const { NEWSPAPER_SOURCES, CURRENT_AFFAIRS_SOURCES, BCS_CATEGORIES } = require('../lib/sources');
const { BUILTIN_DICTIONARY } = require('../lib/dictionary');
const { BCS_SPELLING_BANK } = require('../lib/spelling-data');
const { SEED_ARCHIVES, BCS_NEWSPAPER_BLUEPRINT } = require('../lib/seed-data');
const {
  ARCHIVE_DIR,
  DATA_ROOT,
  getTodayDateString,
  loadDayArchive,
  saveDayArchive,
  listAvailableDates,
  syncAllLiveSources,
  syncCurrentAffairsLive
} = require('../lib/fetcher');
const { translateToBanglaFree, generateDeepNotesWithGemini } = require('../lib/study-engine');

const MAX_ARCHIVE_DAYS = 90;

function ensureSeedArchives() {
  if (!fs.existsSync(ARCHIVE_DIR)) fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
  const existing = listAvailableDates();
  if (existing.length === 0) {
    for (const [dateStr, items] of Object.entries(SEED_ARCHIVES)) {
      saveDayArchive(dateStr, items);
    }
  }
}

async function enrichNewArticles(maxTranslateArticles = 12, maxAiArticles = 5) {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const dates = listAvailableDates().slice(0, 3); // enrich recent 3 days
  let translatedCount = 0;
  let aiCount = 0;

  for (const dateStr of dates) {
    const items = loadDayArchive(dateStr);
    let dirty = false;

    for (let i = 0; i < items.length; i++) {
      const article = items[i];

      // 1. Optional Deep AI Notes via Free Gemini Secret if provided
      if (geminiKey && !article.isDeepAiAnalyzed && aiCount < maxAiArticles) {
        try {
          const ai = await generateDeepNotesWithGemini(article, geminiKey);
          if (Array.isArray(ai.bcsTags) && ai.bcsTags.length) article.bcsTags = ai.bcsTags;
          if (Array.isArray(ai.summaryBn) && ai.summaryBn.length) article.summaryBn = ai.summaryBn;
          if (Array.isArray(ai.summaryEn) && ai.summaryEn.length) article.summaryEn = ai.summaryEn;
          if (Array.isArray(ai.vocabulary) && ai.vocabulary.length) article.vocabulary = ai.vocabulary;
          if (Array.isArray(ai.dataFacts) && ai.dataFacts.length) article.dataFacts = ai.dataFacts;
          if (Array.isArray(ai.writtenTopics) && ai.writtenTopics.length) article.writtenTopics = ai.writtenTopics;
          if (Array.isArray(ai.paragraphTranslationsBn)) {
            article.paragraphs = (article.paragraphs || []).map((p, idx) => ({
              original: p.original,
              bn: ai.paragraphTranslationsBn[idx] || p.bn || ''
            }));
          }
          article.isDeepAiAnalyzed = true;
          dirty = true;
          aiCount++;
        } catch (err) {
          console.warn(`  [AI skip] ${article.id}: ${err.message}`);
        }
      }

      // 2. Free Bangla paragraph translation for freshly fetched English editorials
      if (article.language === 'en' && translatedCount < maxTranslateArticles) {
        const needsBn = (article.paragraphs || []).some(p => !p.bn || p.bn.startsWith('[Offline'));
        if (needsBn) {
          const updatedParas = [];
          for (const p of (article.paragraphs || []).slice(0, 4)) {
            if (p.bn && !p.bn.startsWith('[Offline')) {
              updatedParas.push(p);
            } else {
              const bn = await translateToBanglaFree(p.original);
              updatedParas.push({ original: p.original, bn });
            }
          }
          if (updatedParas.length > 0) {
            article.paragraphs = updatedParas;
            dirty = true;
            translatedCount++;
          }
        }
      }
    }

    if (dirty) saveDayArchive(dateStr, items);
  }

  return { translatedCount, aiCount };
}

function pruneOldArchives() {
  const dates = listAvailableDates();
  if (dates.length <= MAX_ARCHIVE_DAYS) return;
  for (const oldDate of dates.slice(MAX_ARCHIVE_DAYS)) {
    const fp = path.join(ARCHIVE_DIR, `${oldDate}.json`);
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
  }
}

function writeStaticBundleFiles(syncReport, currentAffairsData) {
  if (!fs.existsSync(DATA_ROOT)) fs.mkdirSync(DATA_ROOT, { recursive: true });
  const dates = listAvailableDates().map(date => ({
    date,
    count: loadDayArchive(date).length
  }));

  const manifest = {
    generatedAt: new Date().toISOString(),
    today: getTodayDateString(),
    dates,
    categories: BCS_CATEGORIES,
    sources: NEWSPAPER_SOURCES,
    currentAffairsSources: CURRENT_AFFAIRS_SOURCES,
    lastSyncReport: syncReport
      ? {
          syncedAt: syncReport.syncedAt,
          totalSources: syncReport.totalSources,
          succeeded: syncReport.succeeded,
          totalAdded: syncReport.totalAdded
        }
      : null
  };

  fs.writeFileSync(path.join(DATA_ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_ROOT, 'blueprint.json'), JSON.stringify(BCS_NEWSPAPER_BLUEPRINT, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_ROOT, 'dictionary.json'), JSON.stringify(BUILTIN_DICTIONARY, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_ROOT, 'spelling.json'), JSON.stringify(BCS_SPELLING_BANK, null, 2), 'utf8');
  if (currentAffairsData) {
    fs.writeFileSync(path.join(DATA_ROOT, 'current-affairs.json'), JSON.stringify(currentAffairsData, null, 2), 'utf8');
  }
}

async function main() {
  console.log('=== BCS Editorial Hub: Daily Sync Starting ===');
  ensureSeedArchives();

  const report = await syncAllLiveSources();
  console.log(`Live RSS Sync: ${report.succeeded}/${report.totalSources} feeds succeeded, +${report.totalAdded} new articles added.`);
  for (const r of report.results) {
    console.log(`  - ${r.name}: ${r.ok ? `OK (+${r.added} new / ${r.found} found)` : `SKIP (${r.error})`}`);
  }

  const caData = await syncCurrentAffairsLive(8);
  console.log(`Live Current Affairs Sync: ${caData.count} BD & World items collected.`);

  const enriched = await enrichNewArticles(18, 5);
  console.log(`Enriched: ${enriched.translatedCount} Bangla translations, ${enriched.aiCount} Gemini AI analyses.`);

  pruneOldArchives();
  writeStaticBundleFiles(report, caData);
  console.log('Static GitHub Pages data bundle updated in docs/data/.');
}

main().catch(err => {
  console.error('Daily sync failed:', err);
  process.exit(1);
});
