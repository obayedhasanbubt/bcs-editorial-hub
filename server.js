// BCS Editorial Study Hub — Zero-Dependency Personal Full-Stack Server (Node.js 24+)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const { NEWSPAPER_SOURCES, BCS_CATEGORIES } = require('./lib/sources');
const { BUILTIN_DICTIONARY } = require('./lib/dictionary');
const { BCS_SPELLING_BANK } = require('./lib/spelling-data');
const {
  ARCHIVE_DIR,
  getTodayDateString,
  loadDayArchive,
  saveDayArchive,
  listAvailableDates,
  syncAllLiveSources
} = require('./lib/fetcher');
const {
  translateToBanglaFree,
  lookupWordFree,
  generateDeepNotesWithGemini
} = require('./lib/study-engine');
const { SEED_ARCHIVES, BCS_NEWSPAPER_BLUEPRINT } = require('./lib/seed-data');

const PORT = Number(process.env.PORT || 3456);
const PUBLIC_DIR = path.join(__dirname, 'docs');
const DATA_DIR = path.join(__dirname, 'data');
const USER_STATE_FILE = path.join(DATA_DIR, 'user-state.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function ensureInitialSeed() {
  if (!fs.existsSync(ARCHIVE_DIR)) fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
  const existingDates = listAvailableDates();
  if (existingDates.length === 0) {
    for (const [dateStr, items] of Object.entries(SEED_ARCHIVES)) {
      saveDayArchive(dateStr, items);
    }
    // Also make sure today's date has seed items if system date differs from seed date
    const today = getTodayDateString();
    if (!SEED_ARCHIVES[today]) {
      const cloned = SEED_ARCHIVES['2026-12-23'].map(a => ({ ...a, date: today }));
      saveDayArchive(today, cloned);
    }
  }
  if (!fs.existsSync(USER_STATE_FILE)) {
    const initialVocab = [
      {
        word: 'pragmatic',
        pos: 'adjective',
        bn: 'বাস্তববাদী / প্রায়োগিক',
        en: 'Dealing with things sensibly and realistically rather than theoretically.',
        synonyms: ['practical', 'realistic', 'sensible'],
        antonyms: ['idealistic', 'impractical', 'utopian'],
        example: 'Bangladesh needs a pragmatic trade strategy post-LDC graduation.',
        savedAt: new Date().toISOString()
      },
      {
        word: 'exacerbate',
        pos: 'verb',
        bn: 'আরও তীব্র বা অবনতি করা',
        en: 'To make a problem or negative situation worse.',
        synonyms: ['aggravate', 'intensify', 'compound'],
        antonyms: ['alleviate', 'mitigate', 'ameliorate'],
        example: 'Debt-heavy climate loans exacerbate fiscal stress in developing countries.',
        savedAt: new Date().toISOString()
      },
      {
        word: 'resilience',
        pos: 'noun',
        bn: 'সহনশীলতা / ঘুরে দাঁড়ানোর সক্ষমতা',
        en: 'The capacity to withstand or recover quickly from difficulties.',
        synonyms: ['adaptability', 'toughness', 'buoyancy'],
        antonyms: ['fragility', 'vulnerability'],
        example: 'Institutional resilience is crucial for economic stability.',
        savedAt: new Date().toISOString()
      }
    ];
    saveUserState({
      bookmarks: ['seed-ds-ldc-2026', 'seed-guardian-climate-2026'],
      notes: {
        'seed-ds-ldc-2026': 'BCS Written Key Point: RMG > 80% share. Post-LDC DFQF ends -> need FTAs/EPAs + Pharma/Leather/IT diversification.'
      },
      vocabBank: initialVocab,
      geminiApiKey: '',
      lastSync: null
    });
  }
}

function loadUserState() {
  try {
    return JSON.parse(fs.readFileSync(USER_STATE_FILE, 'utf8'));
  } catch {
    return { bookmarks: [], notes: {}, vocabBank: [], geminiApiKey: '', lastSync: null };
  }
}

function saveUserState(state) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(USER_STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

function sendJson(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 2_000_000) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function findArticleById(articleId) {
  const dates = listAvailableDates();
  for (const dateStr of dates) {
    const items = loadDayArchive(dateStr);
    const idx = items.findIndex(a => a.id === articleId);
    if (idx !== -1) {
      return { dateStr, items, idx, article: items[idx] };
    }
  }
  return null;
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;

  // GET /api/bootstrap — Everything needed on page load
  if (req.method === 'GET' && pathname === '/api/bootstrap') {
    const dates = listAvailableDates();
    const dateCounts = dates.map(d => ({ date: d, count: loadDayArchive(d).length }));
    const activeDate = urlObj.searchParams.get('date') || dates[0] || getTodayDateString();
    const articles = loadDayArchive(activeDate);
    const state = loadUserState();
    let currentAffairs = { updatedAt: null, count: 0, items: [] };
    const caFile = path.join(__dirname, 'docs', 'data', 'current-affairs.json');
    if (fs.existsSync(caFile)) {
      try { currentAffairs = JSON.parse(fs.readFileSync(caFile, 'utf8')); } catch {}
    }
    return sendJson(res, 200, {
      today: getTodayDateString(),
      activeDate,
      dates: dateCounts,
      articles,
      sources: NEWSPAPER_SOURCES,
      categories: BCS_CATEGORIES,
      blueprint: BCS_NEWSPAPER_BLUEPRINT,
      dictionary: BUILTIN_DICTIONARY,
      spellingBank: BCS_SPELLING_BANK,
      currentAffairs,
      userState: {
        bookmarks: state.bookmarks || [],
        notes: state.notes || {},
        vocabBank: state.vocabBank || [],
        hasGeminiKey: Boolean(state.geminiApiKey),
        lastSync: state.lastSync
      }
    });
  }

  // GET /api/articles?date=YYYY-MM-DD (or date=all)
  if (req.method === 'GET' && pathname === '/api/articles') {
    const dateParam = urlObj.searchParams.get('date') || listAvailableDates()[0] || getTodayDateString();
    if (dateParam === 'all') {
      const all = [];
      for (const d of listAvailableDates()) {
        all.push(...loadDayArchive(d));
      }
      return sendJson(res, 200, { date: 'all', articles: all });
    }
    return sendJson(res, 200, { date: dateParam, articles: loadDayArchive(dateParam) });
  }

  // POST /api/sync — Fetch live RSS feeds & archive day-wise
  if (req.method === 'POST' && pathname === '/api/sync') {
    const body = await readBody(req);
    const report = await syncAllLiveSources(body.sourceIds || null);
    const state = loadUserState();
    state.lastSync = report.syncedAt;
    saveUserState(state);
    const dates = listAvailableDates().map(d => ({ date: d, count: loadDayArchive(d).length }));
    return sendJson(res, 200, { ...report, dates });
  }

  // GET /api/word?w=pragmatic — Instant click-any-word lookup (100% Free)
  if (req.method === 'GET' && pathname === '/api/word') {
    const w = urlObj.searchParams.get('w') || '';
    const result = await lookupWordFree(w);
    return sendJson(res, 200, result);
  }

  // POST /api/translate — Translate English paragraph(s) to Bangla for free & cache on disk
  if (req.method === 'POST' && pathname === '/api/translate') {
    const body = await readBody(req);
    if (body.articleId) {
      const found = findArticleById(body.articleId);
      if (!found) return sendJson(res, 404, { error: 'Article not found' });

      const updatedParagraphs = [];
      for (const p of found.article.paragraphs || []) {
        if (p.bn && p.bn.trim().length > 5 && !p.bn.startsWith('[Offline')) {
          updatedParagraphs.push(p);
        } else {
          const translated = await translateToBanglaFree(p.original);
          updatedParagraphs.push({ original: p.original, bn: translated });
        }
      }
      found.article.paragraphs = updatedParagraphs;
      found.items[found.idx] = found.article;
      saveDayArchive(found.dateStr, found.items);
      return sendJson(res, 200, { article: found.article });
    }

    const translated = await translateToBanglaFree(body.text || '');
    return sendJson(res, 200, { translated });
  }

  // POST /api/ai-analyze — Generate deep study notes using user's optional Free Gemini API key
  if (req.method === 'POST' && pathname === '/api/ai-analyze') {
    const body = await readBody(req);
    const found = findArticleById(body.articleId);
    if (!found) return sendJson(res, 404, { error: 'Article not found' });

    const state = loadUserState();
    const key = body.apiKey || state.geminiApiKey;
    if (!key) {
      return sendJson(res, 400, {
        error: 'Free Gemini API key needed for Deep AI Analysis. Open Settings (top right) to add your free key from aistudio.google.com.'
      });
    }

    try {
      const ai = await generateDeepNotesWithGemini(found.article, key);
      if (Array.isArray(ai.bcsTags) && ai.bcsTags.length) found.article.bcsTags = ai.bcsTags;
      if (Array.isArray(ai.summaryBn) && ai.summaryBn.length) found.article.summaryBn = ai.summaryBn;
      if (Array.isArray(ai.summaryEn) && ai.summaryEn.length) found.article.summaryEn = ai.summaryEn;
      if (Array.isArray(ai.vocabulary) && ai.vocabulary.length) found.article.vocabulary = ai.vocabulary;
      if (Array.isArray(ai.dataFacts) && ai.dataFacts.length) found.article.dataFacts = ai.dataFacts;
      if (Array.isArray(ai.writtenTopics) && ai.writtenTopics.length) found.article.writtenTopics = ai.writtenTopics;
      if (Array.isArray(ai.paragraphTranslationsBn)) {
        found.article.paragraphs = found.article.paragraphs.map((p, i) => ({
          original: p.original,
          bn: ai.paragraphTranslationsBn[i] || p.bn || ''
        }));
      }
      found.article.isDeepAiAnalyzed = true;
      found.items[found.idx] = found.article;
      saveDayArchive(found.dateStr, found.items);
      return sendJson(res, 200, { article: found.article });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  // POST /api/user/bookmark — Toggle bookmark
  if (req.method === 'POST' && pathname === '/api/user/bookmark') {
    const { articleId } = await readBody(req);
    const state = loadUserState();
    const set = new Set(state.bookmarks || []);
    if (set.has(articleId)) set.delete(articleId);
    else set.add(articleId);
    state.bookmarks = [...set];
    saveUserState(state);
    return sendJson(res, 200, { bookmarks: state.bookmarks });
  }

  // POST /api/user/note — Save personal revision note per article
  if (req.method === 'POST' && pathname === '/api/user/note') {
    const { articleId, note } = await readBody(req);
    const state = loadUserState();
    state.notes = state.notes || {};
    state.notes[articleId] = note || '';
    saveUserState(state);
    return sendJson(res, 200, { notes: state.notes });
  }

  // POST /api/user/vocab — Save or remove word from Personal Word Bank
  if (req.method === 'POST' && pathname === '/api/user/vocab') {
    const body = await readBody(req);
    const state = loadUserState();
    state.vocabBank = state.vocabBank || [];
    if (body.action === 'remove') {
      state.vocabBank = state.vocabBank.filter(v => v.word.toLowerCase() !== String(body.word || '').toLowerCase());
    } else if (body.entry && body.entry.word) {
      const exists = state.vocabBank.some(v => v.word.toLowerCase() === body.entry.word.toLowerCase());
      if (!exists) {
        state.vocabBank.unshift({
          ...body.entry,
          savedAt: new Date().toISOString()
        });
      }
    }
    saveUserState(state);
    return sendJson(res, 200, { vocabBank: state.vocabBank });
  }

  // POST /api/user/settings — Save free Gemini API key locally
  if (req.method === 'POST' && pathname === '/api/user/settings') {
    const { geminiApiKey } = await readBody(req);
    const state = loadUserState();
    state.geminiApiKey = (geminiApiKey || '').trim();
    saveUserState(state);
    return sendJson(res, 200, { hasGeminiKey: Boolean(state.geminiApiKey) });
  }

  return sendJson(res, 404, { error: 'API route not found' });
}

function serveStatic(req, res, urlObj) {
  let reqPath = urlObj.pathname === '/' ? '/index.html' : urlObj.pathname;
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, safePath);

  if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    const fallback = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(fallback)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(fallback).pipe(res);
      return;
    }
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(fullPath).pipe(res);
}

ensureInitialSeed();

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (urlObj.pathname.startsWith('/api/')) {
      await handleApi(req, res, urlObj);
    } else {
      serveStatic(req, res, urlObj);
    }
  } catch (err) {
    sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

// Automatic daily sync timer (runs every 6 hours while server is open)
setInterval(() => {
  syncAllLiveSources().catch(() => {});
}, 6 * 60 * 60 * 1000);

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n  BCS Editorial Study Hub is running!`);
  console.log(`  Open in browser: http://localhost:${PORT}`);
  console.log(`  Local daily archive folder: ${ARCHIVE_DIR}\n`);
});
