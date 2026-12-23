// BCS Editorial Hub — Dual-Mode Frontend (Works 24/7 on GitHub Pages Static AND Local Node Server!)

const STORAGE_KEY = 'bcs_editorial_hub_user_v1';
const CACHE_ARTICLES_KEY = 'bcs_editorial_hub_ai_cache_v1';

const DEFAULT_USER_STATE = {
  bookmarks: ['seed-ds-ldc-2026', 'seed-guardian-climate-2026'],
  notes: {
    'seed-ds-ldc-2026': 'BCS Written Key Point: RMG > 80% share. Post-LDC DFQF ends -> need FTAs/EPAs + Pharma/Leather/IT diversification.'
  },
  vocabBank: [
    {
      word: 'pragmatic',
      pos: 'adjective',
      bn: 'বাস্তববাদী / প্রায়োগিক',
      en: 'Dealing with things sensibly and realistically rather than theoretically.',
      synonyms: ['practical', 'realistic', 'sensible'],
      antonyms: ['idealistic', 'impractical', 'utopian'],
      example: 'Bangladesh needs a pragmatic trade strategy post-LDC graduation.',
      savedAt: '2026-12-23T00:00:00Z'
    },
    {
      word: 'exacerbate',
      pos: 'verb',
      bn: 'আরও তীব্র বা অবনতি করা',
      en: 'To make a problem or negative situation worse.',
      synonyms: ['aggravate', 'intensify', 'compound'],
      antonyms: ['alleviate', 'mitigate', 'ameliorate'],
      example: 'Debt-heavy climate loans exacerbate fiscal stress in developing countries.',
      savedAt: '2026-12-23T00:00:00Z'
    },
    {
      word: 'resilience',
      pos: 'noun',
      bn: 'সহনশীলতা / ঘুরে দাঁড়ানোর সক্ষমতা',
      en: 'The capacity to withstand or recover quickly from difficulties.',
      synonyms: ['adaptability', 'toughness', 'buoyancy'],
      antonyms: ['fragility', 'vulnerability'],
      example: 'Institutional resilience is crucial for economic stability.',
      savedAt: '2026-12-23T00:00:00Z'
    }
  ],
  geminiApiKey: '',
  lastSync: null
};

const state = {
  isStaticMode: false,
  today: '',
  activeDate: '',
  dates: [],
  articles: [],
  sources: [],
  categories: [],
  blueprint: null,
  dictionary: {},
  userState: { ...DEFAULT_USER_STATE, hasGeminiKey: false },
  activeView: 'editorials',
  selectedArticleId: null,
  activeStudyTab: 'summary',
  bilingualMode: true,
  regionFilter: 'all',
  categoryFilter: 'all',
  searchQuery: '',
  currentPopWord: null,
  quizIndex: 0,
  quizRevealed: false
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 3600);
}

// LocalStorage helpers for Static GitHub Pages Mode
function loadBrowserState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_USER_STATE);
    const parsed = JSON.parse(raw);
    return {
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : DEFAULT_USER_STATE.bookmarks,
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : DEFAULT_USER_STATE.notes,
      vocabBank: Array.isArray(parsed.vocabBank) ? parsed.vocabBank : DEFAULT_USER_STATE.vocabBank,
      geminiApiKey: parsed.geminiApiKey || '',
      lastSync: parsed.lastSync || null
    };
  } catch {
    return structuredClone(DEFAULT_USER_STATE);
  }
}

function saveBrowserState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      bookmarks: state.userState.bookmarks,
      notes: state.userState.notes,
      vocabBank: state.userState.vocabBank,
      geminiApiKey: state.userState.geminiApiKey || '',
      lastSync: state.userState.lastSync || null
    }));
  } catch {
    // ignore storage quota errors
  }
}

function loadAiOverrides() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_ARTICLES_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveAiOverride(article) {
  try {
    const map = loadAiOverrides();
    map[article.id] = article;
    localStorage.setItem(CACHE_ARTICLES_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

function applyArticleOverrides(list) {
  const overrides = loadAiOverrides();
  return list.map(a => overrides[a.id] ? { ...a, ...overrides[a.id] } : a);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// Browser-direct 100% Free Bangla Translator (CORS-friendly)
async function translateToBanglaBrowser(text) {
  if (!text || !text.trim()) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=bn&dt=t&q=${encodeURIComponent(text.slice(0, 2200))}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      return data[0].map(c => c[0]).join('');
    }
    return '';
  } catch (err) {
    return `[Translation unavailable: ${err.message}]`;
  }
}

// Browser-direct 100% Free Word Lookup (Built-in BCS Dict -> Free Dictionary API + Free Bangla)
async function lookupWordBrowser(rawWord) {
  const cleaned = String(rawWord || '').toLowerCase().replace(/[^a-z'-]/g, '').trim();
  if (!cleaned) return { error: 'Invalid word' };

  if (state.dictionary[cleaned]) {
    return { word: cleaned, source: 'Curated BCS Dictionary', ...state.dictionary[cleaned] };
  }

  const stems = [
    cleaned.replace(/ies$/, 'y'),
    cleaned.replace(/es$/, ''),
    cleaned.replace(/s$/, ''),
    cleaned.replace(/ed$/, ''),
    cleaned.replace(/ed$/, 'e'),
    cleaned.replace(/ing$/, ''),
    cleaned.replace(/ing$/, 'e')
  ];
  for (const st of stems) {
    if (st.length >= 4 && state.dictionary[st]) {
      return { word: cleaned, rootWord: st, source: 'Curated BCS Dictionary (Root)', ...state.dictionary[st] };
    }
  }

  let pos = 'word';
  let en = '';
  let phonetic = '';
  let synonyms = [];
  let antonyms = [];
  let example = '';

  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleaned)}`);
    if (res.ok) {
      const json = await res.json();
      const entry = json[0];
      phonetic = entry.phonetic || (entry.phonetics && entry.phonetics.find(p => p.text)?.text) || '';
      const firstM = entry.meanings?.[0];
      if (firstM) {
        pos = firstM.partOfSpeech || 'word';
        en = firstM.definitions?.[0]?.definition || '';
        example = firstM.definitions?.[0]?.example || '';
        const synSet = new Set();
        const antSet = new Set();
        for (const m of entry.meanings || []) {
          (m.synonyms || []).forEach(s => synSet.add(s));
          (m.antonyms || []).forEach(a => antSet.add(a));
          for (const d of m.definitions || []) {
            (d.synonyms || []).forEach(s => synSet.add(s));
            (d.antonyms || []).forEach(a => antSet.add(a));
          }
        }
        synonyms = [...synSet].slice(0, 5);
        antonyms = [...antSet].slice(0, 4);
      }
    }
  } catch {
    // ignore and fallback
  }

  const bn = await translateToBanglaBrowser(cleaned);
  return {
    word: cleaned,
    phonetic,
    pos,
    bn: bn || 'অনুবাদ পাওয়া যায়নি',
    en: en || 'Meaning fetched via free translator.',
    synonyms: synonyms.length ? synonyms : ['(Check context)'],
    antonyms: antonyms.length ? antonyms : ['—'],
    example: example || `Use "${cleaned}" in a formal BCS editorial sentence.`,
    source: en ? 'Free Dictionary API + Bangla Translate' : 'Free Bangla Translate'
  };
}

// Browser-direct Optional Free Gemini Deep Study Notes
async function generateDeepNotesBrowser(article, apiKey) {
  const text = (article.paragraphs || []).map(p => p.original).join('\n\n').slice(0, 6000);
  const prompt = `You are an expert Bangladesh Civil Service (BCS) & Job Preparation tutor.
Analyze this newspaper editorial and return ONLY valid JSON:
{
  "bcsTags": ["1 to 3 tags from: Bangladesh Affairs, International Affairs, Economy & Banking, Environment & Climate, Governance & Law, Science & ICT, Society & Education"],
  "summaryBn": ["3 to 4 crisp bullet points in standard Bangla"],
  "summaryEn": ["3 to 4 crisp bullet points in formal English"],
  "vocabulary": [{"word":"...","pos":"...","bn":"...","en":"...","synonyms":["..."],"antonyms":["..."],"example":"..."}],
  "dataFacts": [{"label":"...","value":"..."}],
  "writtenTopics": [{"type":"Focus Writing / Essay (50 Marks)","prompt":"..."},{"type":"Letter to the Editor (20 Marks)","prompt":"..."},{"type":"Viva Question","prompt":"..."}],
  "paragraphTranslationsBn": ["Bangla translation for each paragraph in order"]
}
Title: ${article.title}
Newspaper: ${article.newspaper}
Paragraphs (${(article.paragraphs || []).length}):
${text}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.3, responseMimeType: 'application/json' }
    })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API (${res.status}): ${errText.slice(0, 180)}`);
  }
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return JSON.parse(raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
}

// Fetch articles for a date (dual-mode)
async function loadArticlesForDate(dateParam) {
  if (!state.isStaticMode) {
    const res = await api(`/api/articles?date=${encodeURIComponent(dateParam)}`);
    return res.articles;
  }

  if (dateParam === 'all') {
    const all = [];
    for (const d of state.dates) {
      try {
        const res = await fetch(`./data/archive/${d.date}.json`);
        if (res.ok) all.push(...(await res.json()));
      } catch {
        // skip
      }
    }
    return applyArticleOverrides(all);
  }

  const res = await fetch(`./data/archive/${dateParam}.json`);
  if (!res.ok) return [];
  return applyArticleOverrides(await res.json());
}

function renderClickableParagraph(text, language) {
  if (language === 'bn') return escapeHtml(text);
  const tokens = String(text || '').split(/(\b[A-Za-z][A-Za-z'-]{2,}\b)/g);
  return tokens.map(tok => {
    if (/^[A-Za-z][A-Za-z'-]{2,}$/.test(tok)) {
      return `<span class="clickable-word" data-word="${escapeHtml(tok.toLowerCase())}">${escapeHtml(tok)}</span>`;
    }
    return escapeHtml(tok);
  }).join('');
}

// Bootstrap (Auto-detects Local Node Server vs Static GitHub Pages!)
async function init() {
  try {
    // Try local API first only if running on localhost
    const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    let loadedViaApi = false;

    if (isLocalhost) {
      try {
        const data = await api('/api/bootstrap');
        state.isStaticMode = false;
        state.today = data.today;
        state.activeDate = data.activeDate;
        state.dates = data.dates;
        state.articles = data.articles;
        state.sources = data.sources;
        state.categories = data.categories;
        state.blueprint = data.blueprint;
        state.userState = data.userState;
        loadedViaApi = true;
      } catch {
        loadedViaApi = false;
      }
    }

    if (!loadedViaApi) {
      state.isStaticMode = true;
      const [manifestRes, bpRes, dictRes] = await Promise.all([
        fetch('./data/manifest.json'),
        fetch('./data/blueprint.json'),
        fetch('./data/dictionary.json')
      ]);
      const manifest = await manifestRes.json();
      state.blueprint = await bpRes.json();
      state.dictionary = await dictRes.json();
      state.today = manifest.today;
      state.dates = manifest.dates || [];
      state.activeDate = state.dates[0]?.date || manifest.today;
      state.sources = manifest.sources || [];
      state.categories = manifest.categories || [];

      const localSaved = loadBrowserState();
      state.userState = {
        ...localSaved,
        hasGeminiKey: Boolean(localSaved.geminiApiKey),
        lastSync: manifest.lastSyncReport?.syncedAt || manifest.generatedAt
      };
      state.articles = await loadArticlesForDate(state.activeDate);

      // Update UI badge for 24/7 GitHub Pages mode
      $('#syncLabel').textContent = 'Auto-Sync Status';
      if (state.userState.lastSync) {
        const dt = new Date(state.userState.lastSync).toLocaleString();
        $('#syncStatusBox').textContent = `24/7 GitHub Live • Last auto-sync: ${dt}`;
      }
    }

    populateCategorySelect();
    renderDates();
    renderNavCounts();
    renderBlueprint();
    renderSourcesModalTable();

    if (state.articles.length > 0) {
      state.selectedArticleId = state.articles[0].id;
    }
    renderFeed();
    renderReader();
    renderVocabBank();
  } catch (err) {
    showToast('Failed to load hub: ' + err.message);
  }
}

function populateCategorySelect() {
  const sel = $('#categoryFilter');
  sel.innerHTML = '<option value="all">All BCS Categories</option>' +
    state.categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
}

function renderNavCounts() {
  $('#navVocabCount').textContent = state.userState.vocabBank.length;
  $('#navBookmarkCount').textContent = state.userState.bookmarks.length;
}

function renderDates() {
  const totalCount = state.dates.reduce((s, d) => s + d.count, 0);
  const list = $('#dateList');
  list.innerHTML = `
    <button class="date-btn ${state.activeDate === 'all' ? 'active' : ''}" data-date="all">
      <span>All Archived Dates</span>
      <span class="badge">${totalCount}</span>
    </button>
    ${state.dates.map(d => `
      <button class="date-btn ${state.activeDate === d.date ? 'active' : ''}" data-date="${d.date}">
        <span>${d.date === state.today ? 'Today (' + d.date + ')' : d.date}</span>
        <span class="badge">${d.count}</span>
      </button>
    `).join('')}
  `;

  $$('.date-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const targetDate = btn.dataset.date;
      state.activeDate = targetDate;
      state.articles = await loadArticlesForDate(targetDate);
      state.selectedArticleId = state.articles[0]?.id || null;
      switchView('editorials');
      renderDates();
      renderFeed();
      renderReader();
    });
  });
}

function getFilteredArticles() {
  return state.articles.filter(a => {
    if (state.regionFilter !== 'all' && a.region !== state.regionFilter) return false;
    if (state.categoryFilter !== 'all' && !(a.bcsTags || []).includes(state.categoryFilter)) return false;
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      const hay = `${a.title} ${a.newspaper} ${(a.bcsTags || []).join(' ')} ${(a.summaryBn || []).join(' ')} ${(a.summaryEn || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderFeed() {
  const filtered = getFilteredArticles();
  $('#feedHeading').textContent = state.activeDate === 'all' ? 'All Archived Editorials' : `Editorials — ${state.activeDate}`;
  $('#feedSubheading').textContent = `${filtered.length} editorial(s) matching current filters`;

  const container = $('#articleList');
  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">No editorials match this filter. Try switching date or clearing filters.</div>`;
    return;
  }

  if (!filtered.some(a => a.id === state.selectedArticleId)) {
    state.selectedArticleId = filtered[0].id;
  }

  container.innerHTML = filtered.map(a => {
    const isBookmarked = state.userState.bookmarks.includes(a.id);
    return `
      <div class="article-card ${a.id === state.selectedArticleId ? 'active' : ''}" data-id="${a.id}" style="border-left-color:${a.accent || '#0f766e'}">
        <div class="card-meta-top">
          <span class="paper-name">${escapeHtml(a.shortName || a.newspaper)}</span>
          <div style="display:flex;gap:4px;align-items:center;">
            ${a.paywall ? '<span class="paywall-pill">Digest</span>' : ''}
            <span class="region-pill">${escapeHtml(a.region)}</span>
            ${isBookmarked ? '<span>🔖</span>' : ''}
          </div>
        </div>
        <div class="card-title">${escapeHtml(a.title)}</div>
        <div class="tag-row">
          ${(a.bcsTags || []).map(t => `<span class="bcs-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    `;
  }).join('');

  $$('.article-card').forEach(card => {
    card.addEventListener('click', () => {
      state.selectedArticleId = card.dataset.id;
      renderFeed();
      renderReader();
    });
  });
}

function renderReader() {
  const reader = $('#readerColumn');
  const article = state.articles.find(a => a.id === state.selectedArticleId);
  if (!article) {
    reader.innerHTML = `<div class="empty-state">Select an editorial from the left list to read &amp; study.</div>`;
    return;
  }

  const isBookmarked = state.userState.bookmarks.includes(article.id);
  const hasAllBn = (article.paragraphs || []).every(p => p.bn && p.bn.trim().length > 5 && !p.bn.startsWith('['));

  reader.innerHTML = `
    <div class="reader-top-meta">
      <span class="reader-paper-badge" style="background:${article.accent || '#0f766e'}">${escapeHtml(article.newspaper)}</span>
      <span>• ${escapeHtml(article.section || 'Editorial')}</span>
      <span>• 📅 ${escapeHtml(article.date)}</span>
      <span>• ⏱ ${article.readingMinutes || 3} min study</span>
      ${article.isLiveFetched ? '<span class="bcs-tag">Live RSS Synced</span>' : '<span class="bcs-tag">Curated Study Sample</span>'}
    </div>

    <h1 class="reader-title">${escapeHtml(article.title)}</h1>

    <div class="tag-row" style="margin-bottom:14px;">
      ${(article.bcsTags || []).map(t => `<span class="bcs-tag">🎯 ${escapeHtml(t)}</span>`).join('')}
    </div>

    <div class="reader-toolbar">
      ${article.language === 'en' ? `
        <button class="btn btn-sm btn-outline ${state.bilingualMode ? 'active' : ''}" id="btnToggleBilingual">
          🌐 Bilingual Mode (EN + বাংলা)
        </button>
        <button class="btn btn-sm btn-outline" id="btnTranslateArticle">
          ${hasAllBn ? '✓ বাংলা অনুবাদ প্রস্তুত' : '🔁 Translate Paragraphs to বাংলা (Free)'}
        </button>
      ` : ''}
      <button class="btn btn-sm btn-primary" id="btnDeepAiNotes">
        ✨ ${article.isDeepAiAnalyzed ? 'Refresh AI Study Notes' : 'Generate Deep AI Notes'}
      </button>
      <button class="btn btn-sm btn-outline ${isBookmarked ? 'active' : ''}" id="btnToggleBookmark">
        ${isBookmarked ? '🔖 Saved' : '🔖 Bookmark'}
      </button>
      <a class="btn btn-sm btn-outline" href="${escapeHtml(article.sourceUrl)}" target="_blank" rel="noopener noreferrer">
        ↗ Read Original Source
      </a>
    </div>

    ${article.language === 'en' ? `
      <div class="word-tip-banner">
        <span>💡 <strong>Interactive Study Tip:</strong> Click <em>any English word</em> below for instant Bangla meaning, Synonyms, Antonyms &amp; 1-click Save!</span>
      </div>
    ` : ''}

    <div class="article-body" id="articleBody">
      ${(article.paragraphs || []).map((p, idx) => `
        <div class="paragraph-block">
          <div class="para-original">${renderClickableParagraph(p.original, article.language)}</div>
          ${article.language === 'en' && state.bilingualMode ? `
            <div class="para-bn">
              <span class="para-bn-label">বাংলা অনুবাদ (Paragraph ${idx + 1})</span>
              ${p.bn && !p.bn.startsWith('[Offline') ? escapeHtml(p.bn) : '<span class="muted">Click "Translate Paragraphs to বাংলা (Free)" above to translate instantly!</span>'}
            </div>
          ` : ''}
        </div>
      `).join('')}
    </div>

    <!-- AI Study Companion Section -->
    <div class="study-companion">
      <div class="study-tabs">
        <button class="study-tab ${state.activeStudyTab === 'summary' ? 'active' : ''}" data-tab="summary">📌 Key Summary (BN + EN)</button>
        <button class="study-tab ${state.activeStudyTab === 'vocab' ? 'active' : ''}" data-tab="vocab">📚 Vocabulary &amp; Idioms (${(article.vocabulary || []).length})</button>
        <button class="study-tab ${state.activeStudyTab === 'facts' ? 'active' : ''}" data-tab="facts">📊 Data &amp; Facts (${(article.dataFacts || []).length})</button>
        <button class="study-tab ${state.activeStudyTab === 'written' ? 'active' : ''}" data-tab="written">✍️ BCS Written &amp; Viva</button>
        <button class="study-tab ${state.activeStudyTab === 'notes' ? 'active' : ''}" data-tab="notes">📝 My Notes</button>
      </div>
      <div class="study-panel" id="studyPanel">
        ${renderStudyPanelContent(article)}
      </div>
    </div>
  `;

  bindReaderEvents(article);
}

function renderStudyPanelContent(article) {
  if (state.activeStudyTab === 'summary') {
    return `
      <div class="two-col-summary">
        <div class="summary-box bn-text">
          <h4>🇧🇩 মূল পয়েন্টসমূহ (২ মিনিটে বাংলায় সারসংক্ষেপ)</h4>
          <ul>
            ${(article.summaryBn || []).map(s => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
        </div>
        <div class="summary-box">
          <h4>🇬🇧 Key Takeaways (English Bullet Summary)</h4>
          <ul>
            ${(article.summaryEn || []).map(s => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  if (state.activeStudyTab === 'vocab') {
    const list = article.vocabulary || [];
    if (list.length === 0) {
      return `<div class="empty-state">No pre-extracted vocabulary yet. Click any word in the English text above, or run <strong>Generate Deep AI Notes</strong>.</div>`;
    }
    return `
      <div class="vocab-grid">
        ${list.map((v, i) => {
          const saved = state.userState.vocabBank.some(x => x.word.toLowerCase() === v.word.toLowerCase());
          return `
            <div class="vocab-card">
              <div class="vocab-head">
                <div>
                  <span class="vocab-word">${escapeHtml(v.word)}</span>
                  <span class="vocab-pos">${escapeHtml(v.pos || 'word')}</span>
                </div>
                <button class="btn btn-sm ${saved ? 'btn-outline' : 'btn-primary'} btn-save-vocab" data-vidx="${i}">
                  ${saved ? '✓ Saved' : '+ Save'}
                </button>
              </div>
              <div class="vocab-bn">${escapeHtml(v.bn)}</div>
              <div class="vocab-en">${escapeHtml(v.en)}</div>
              <div class="syn-ant-row">
                <div><strong>Synonyms:</strong> ${(v.synonyms || []).map(s => `<span class="syn-pill">${escapeHtml(s)}</span>`).join('')}</div>
                <div><strong>Antonyms:</strong> ${(v.antonyms || []).map(a => `<span class="ant-pill">${escapeHtml(a)}</span>`).join('')}</div>
              </div>
              <div class="vocab-example">“${escapeHtml(v.example || '')}”</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  if (state.activeStudyTab === 'facts') {
    return `
      <div class="facts-grid">
        ${(article.dataFacts || []).map(f => `
          <div class="fact-card">
            <div class="fact-label">${escapeHtml(f.label)}</div>
            <div class="fact-value bn-text">${escapeHtml(f.value)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (state.activeStudyTab === 'written') {
    const tp = article.translationPractice;
    return `
      <div>
        ${(article.writtenTopics || []).map(w => `
          <div class="written-card">
            <div class="written-type">${escapeHtml(w.type)}</div>
            <div class="written-prompt bn-text">${escapeHtml(w.prompt)}</div>
          </div>
        `).join('')}

        ${tp ? `
          <div class="translation-practice-box">
            <div class="written-type" style="color:var(--primary)">🔄 Daily BCS Translation Practice (25 Marks Skill)</div>
            <p style="margin:8px 0;font-weight:600;">${escapeHtml(tp.source)}</p>
            <textarea class="note-textarea" style="min-height:75px;margin-bottom:8px;" placeholder="Try writing your own translation here before checking the model answer..."></textarea>
            <button class="btn btn-sm btn-primary" id="btnToggleModelTrans">Show / Hide Model Translation</button>
            <div id="modelTransBox" class="para-bn hidden" style="margin-top:10px;">
              <span class="para-bn-label">Model Translation</span>
              ${escapeHtml(tp.modelBn)}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  const currentNote = state.userState.notes[article.id] || '';
  return `
    <div>
      <p class="muted" style="margin-bottom:8px;">Write your own BCS key data, quotes, or revision points for this editorial:</p>
      <textarea id="personalNoteArea" class="note-textarea" placeholder="Example: Important stat for 47th BCS Written...">${escapeHtml(currentNote)}</textarea>
      <div style="margin-top:10px;">
        <button class="btn btn-primary" id="btnSaveNote">💾 Save Note</button>
      </div>
    </div>
  `;
}

function bindReaderEvents(article) {
  $$('#articleBody .clickable-word').forEach(span => {
    span.addEventListener('click', (e) => {
      e.stopPropagation();
      openWordPopover(span.dataset.word, e.clientX, e.clientY);
    });
  });

  const btnBi = $('#btnToggleBilingual');
  if (btnBi) {
    btnBi.addEventListener('click', () => {
      state.bilingualMode = !state.bilingualMode;
      renderReader();
    });
  }

  const btnTrans = $('#btnTranslateArticle');
  if (btnTrans) {
    btnTrans.addEventListener('click', async () => {
      btnTrans.disabled = true;
      btnTrans.textContent = 'Translating to বাংলা...';
      try {
        if (!state.isStaticMode) {
          const res = await api('/api/translate', {
            method: 'POST',
            body: JSON.stringify({ articleId: article.id })
          });
          replaceArticleInState(res.article);
        } else {
          const updatedParas = [];
          for (const p of article.paragraphs || []) {
            if (p.bn && p.bn.trim().length > 5 && !p.bn.startsWith('[')) {
              updatedParas.push(p);
            } else {
              const bn = await translateToBanglaBrowser(p.original);
              updatedParas.push({ original: p.original, bn });
            }
          }
          const updated = { ...article, paragraphs: updatedParas };
          replaceArticleInState(updated);
          saveAiOverride(updated);
        }
        state.bilingualMode = true;
        renderReader();
        showToast('Paragraph-by-paragraph Bangla translation ready!');
      } catch (err) {
        showToast('Translation error: ' + err.message);
        renderReader();
      }
    });
  }

  const btnAi = $('#btnDeepAiNotes');
  if (btnAi) {
    btnAi.addEventListener('click', async () => {
      if (!state.userState.hasGeminiKey) {
        openSettingsModal();
        showToast('Paste a 100% Free Gemini API key from aistudio.google.com to enable Deep AI Notes!');
        return;
      }
      btnAi.disabled = true;
      btnAi.textContent = '✨ Analyzing with Free Gemini AI...';
      try {
        if (!state.isStaticMode) {
          const res = await api('/api/ai-analyze', {
            method: 'POST',
            body: JSON.stringify({ articleId: article.id })
          });
          replaceArticleInState(res.article);
        } else {
          const ai = await generateDeepNotesBrowser(article, state.userState.geminiApiKey);
          const updated = { ...article, isDeepAiAnalyzed: true };
          if (Array.isArray(ai.bcsTags) && ai.bcsTags.length) updated.bcsTags = ai.bcsTags;
          if (Array.isArray(ai.summaryBn) && ai.summaryBn.length) updated.summaryBn = ai.summaryBn;
          if (Array.isArray(ai.summaryEn) && ai.summaryEn.length) updated.summaryEn = ai.summaryEn;
          if (Array.isArray(ai.vocabulary) && ai.vocabulary.length) updated.vocabulary = ai.vocabulary;
          if (Array.isArray(ai.dataFacts) && ai.dataFacts.length) updated.dataFacts = ai.dataFacts;
          if (Array.isArray(ai.writtenTopics) && ai.writtenTopics.length) updated.writtenTopics = ai.writtenTopics;
          if (Array.isArray(ai.paragraphTranslationsBn)) {
            updated.paragraphs = (updated.paragraphs || []).map((p, i) => ({
              original: p.original,
              bn: ai.paragraphTranslationsBn[i] || p.bn || ''
            }));
          }
          replaceArticleInState(updated);
          saveAiOverride(updated);
        }
        renderReader();
        showToast('Deep BCS AI Study Notes generated!');
      } catch (err) {
        showToast('AI Note Error: ' + err.message);
        renderReader();
      }
    });
  }

  const btnBm = $('#btnToggleBookmark');
  if (btnBm) {
    btnBm.addEventListener('click', async () => {
      if (!state.isStaticMode) {
        const res = await api('/api/user/bookmark', {
          method: 'POST',
          body: JSON.stringify({ articleId: article.id })
        });
        state.userState.bookmarks = res.bookmarks;
      } else {
        const set = new Set(state.userState.bookmarks || []);
        if (set.has(article.id)) set.delete(article.id);
        else set.add(article.id);
        state.userState.bookmarks = [...set];
        saveBrowserState();
      }
      renderNavCounts();
      renderFeed();
      renderReader();
      showToast(state.userState.bookmarks.includes(article.id) ? 'Saved to Revision Bookmarks!' : 'Removed from Bookmarks.');
    });
  }

  $$('.study-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      state.activeStudyTab = tab.dataset.tab;
      renderReader();
    });
  });

  $$('.btn-save-vocab').forEach(btn => {
    btn.addEventListener('click', async () => {
      const entry = article.vocabulary[Number(btn.dataset.vidx)];
      if (!entry) return;
      await saveVocabEntry(entry);
      renderReader();
    });
  });

  const btnMod = $('#btnToggleModelTrans');
  if (btnMod) {
    btnMod.addEventListener('click', () => $('#modelTransBox').classList.toggle('hidden'));
  }

  const btnNote = $('#btnSaveNote');
  if (btnNote) {
    btnNote.addEventListener('click', async () => {
      const note = $('#personalNoteArea').value;
      if (!state.isStaticMode) {
        const res = await api('/api/user/note', {
          method: 'POST',
          body: JSON.stringify({ articleId: article.id, note })
        });
        state.userState.notes = res.notes;
      } else {
        state.userState.notes[article.id] = note;
        saveBrowserState();
      }
      showToast('Personal revision note saved!');
    });
  }
}

function replaceArticleInState(updated) {
  const idx = state.articles.findIndex(a => a.id === updated.id);
  if (idx !== -1) state.articles[idx] = updated;
}

async function openWordPopover(word, clientX, clientY) {
  const pop = $('#wordPopover');
  pop.classList.remove('hidden');

  const left = Math.min(Math.max(12, clientX - 40), window.innerWidth - 360);
  const top = Math.min(Math.max(72, clientY + 14), window.innerHeight - 310);
  pop.style.left = left + 'px';
  pop.style.top = top + 'px';

  $('#popWord').textContent = word;
  $('#popPos').textContent = '...';
  $('#popPhonetic').textContent = '';
  $('#popBody').innerHTML = '<div class="muted">Looking up Bangla meaning, Synonyms &amp; Antonyms...</div>';
  $('#popSource').textContent = '';
  state.currentPopWord = null;

  try {
    const info = state.isStaticMode
      ? await lookupWordBrowser(word)
      : await api(`/api/word?w=${encodeURIComponent(word)}`);

    state.currentPopWord = info;
    $('#popWord').textContent = info.word || word;
    $('#popPos').textContent = info.pos || 'word';
    $('#popPhonetic').textContent = info.phonetic || '';
    $('#popSource').textContent = info.source || '';
    $('#popBody').innerHTML = `
      <div class="vocab-bn">${escapeHtml(info.bn || '')}</div>
      <div class="vocab-en">${escapeHtml(info.en || '')}</div>
      <div class="syn-ant-row">
        <div><strong>Synonyms:</strong> ${(info.synonyms || []).map(s => `<span class="syn-pill">${escapeHtml(s)}</span>`).join('')}</div>
        <div><strong>Antonyms:</strong> ${(info.antonyms || []).map(a => `<span class="ant-pill">${escapeHtml(a)}</span>`).join('')}</div>
      </div>
      ${info.example ? `<div class="vocab-example">“${escapeHtml(info.example)}”</div>` : ''}
    `;
  } catch (err) {
    $('#popBody').innerHTML = `<div class="muted">Lookup error: ${escapeHtml(err.message)}</div>`;
  }
}

async function saveVocabEntry(entry) {
  if (!state.isStaticMode) {
    const res = await api('/api/user/vocab', {
      method: 'POST',
      body: JSON.stringify({ action: 'add', entry })
    });
    state.userState.vocabBank = res.vocabBank;
  } else {
    const exists = state.userState.vocabBank.some(v => v.word.toLowerCase() === entry.word.toLowerCase());
    if (!exists) {
      state.userState.vocabBank.unshift({ ...entry, savedAt: new Date().toISOString() });
      saveBrowserState();
    }
  }
  renderNavCounts();
  renderVocabBank();
  showToast(`"${entry.word}" saved to your BCS Word Bank!`);
}

function renderVocabBank() {
  const grid = $('#vocabBankGrid');
  const bank = state.userState.vocabBank || [];
  if (bank.length === 0) {
    grid.innerHTML = `<div class="empty-state">No words saved yet. Click any English word in an editorial to save it!</div>`;
    return;
  }

  grid.innerHTML = bank.map(v => `
    <div class="vocab-card">
      <div class="vocab-head">
        <div>
          <span class="vocab-word">${escapeHtml(v.word)}</span>
          <span class="vocab-pos">${escapeHtml(v.pos || 'word')}</span>
        </div>
        <button class="close-btn btn-remove-vocab" data-word="${escapeHtml(v.word)}" title="Remove word">✕</button>
      </div>
      <div class="vocab-bn">${escapeHtml(v.bn)}</div>
      <div class="vocab-en">${escapeHtml(v.en)}</div>
      <div class="syn-ant-row">
        <div><strong>Synonyms:</strong> ${(v.synonyms || []).map(s => `<span class="syn-pill">${escapeHtml(s)}</span>`).join('')}</div>
        <div><strong>Antonyms:</strong> ${(v.antonyms || []).map(a => `<span class="ant-pill">${escapeHtml(a)}</span>`).join('')}</div>
      </div>
      <div class="vocab-example">“${escapeHtml(v.example || '')}”</div>
    </div>
  `).join('');

  $$('.btn-remove-vocab').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!state.isStaticMode) {
        const res = await api('/api/user/vocab', {
          method: 'POST',
          body: JSON.stringify({ action: 'remove', word: btn.dataset.word })
        });
        state.userState.vocabBank = res.vocabBank;
      } else {
        state.userState.vocabBank = state.userState.vocabBank.filter(v => v.word.toLowerCase() !== btn.dataset.word.toLowerCase());
        saveBrowserState();
      }
      renderNavCounts();
      renderVocabBank();
    });
  });
}

function renderFlashcard() {
  const stage = $('#flashcardStage');
  const bank = state.userState.vocabBank || [];
  if (bank.length === 0) {
    showToast('Save at least 1 word first to practice flashcards!');
    return;
  }
  stage.classList.remove('hidden');
  const item = bank[state.quizIndex % bank.length];
  stage.innerHTML = `
    <div class="muted">Flashcard ${(state.quizIndex % bank.length) + 1} of ${bank.length} — Test Bangla Meaning, Synonym &amp; Antonym</div>
    <div class="flashcard-word">${escapeHtml(item.word)} <span class="vocab-pos">${escapeHtml(item.pos || '')}</span></div>
    ${state.quizRevealed ? `
      <div class="flashcard-answer">
        <div class="vocab-bn" style="font-size:18px;margin-bottom:6px;">${escapeHtml(item.bn)}</div>
        <div style="margin-bottom:8px;">${escapeHtml(item.en)}</div>
        <div><strong>Synonyms:</strong> ${(item.synonyms || []).map(s => `<span class="syn-pill">${escapeHtml(s)}</span>`).join('')}</div>
        <div style="margin-top:4px;"><strong>Antonyms:</strong> ${(item.antonyms || []).map(a => `<span class="ant-pill">${escapeHtml(a)}</span>`).join('')}</div>
        <div class="vocab-example" style="margin-top:8px;">“${escapeHtml(item.example || '')}”</div>
      </div>
    ` : '<p class="muted" style="margin:14px 0;">Think of the Bangla meaning, 2 Synonyms &amp; 1 Antonym, then reveal!</p>'}
    <div class="row-gap" style="justify-content:center;margin-top:14px;">
      <button class="btn btn-primary" id="btnRevealCard">${state.quizRevealed ? 'Hide Answer' : '👁 Reveal Meaning'}</button>
      <button class="btn btn-outline" id="btnNextCard">Next Word →</button>
      <button class="btn btn-outline" id="btnCloseQuiz">Close Practice</button>
    </div>
  `;

  $('#btnRevealCard').addEventListener('click', () => {
    state.quizRevealed = !state.quizRevealed;
    renderFlashcard();
  });
  $('#btnNextCard').addEventListener('click', () => {
    state.quizIndex = (state.quizIndex + 1) % bank.length;
    state.quizRevealed = false;
    renderFlashcard();
  });
  $('#btnCloseQuiz').addEventListener('click', () => stage.classList.add('hidden'));
}

function renderBlueprint() {
  const bp = state.blueprint;
  if (!bp) return;
  const el = $('#blueprintContainer');

  el.innerHTML = `
    <div class="hero-banner bn-text">
      <h2>🎯 ${escapeHtml(bp.overview.headline)}</h2>
      <p>${escapeHtml(bp.overview.subtitle)}</p>
    </div>

    <div class="stats-4-grid">
      ${bp.overview.directImpactStats.map(s => `
        <div class="stat-card">
          <div class="stat-stage">${escapeHtml(s.stage)}</div>
          <div class="stat-marks">${escapeHtml(s.newspaperShare)}</div>
          <div class="stat-desc bn-text">${escapeHtml(s.details)}</div>
        </div>
      `).join('')}
    </div>

    <h3 class="bn-text" style="margin-bottom:12px;color:var(--navy);">📈 ১০ম থেকে সাম্প্রতিক (৪৫তম–৪৭তম+) বিসিএস: পত্রিকা থেকে প্রশ্ন আসার বিবর্তন</h3>
    ${bp.eras.map(e => `
      <div class="era-card bn-text">
        <div class="era-title">${escapeHtml(e.era)}</div>
        <div class="era-trend">${escapeHtml(e.trend)}</div>
        <ul>
          ${e.howQuestionsCame.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
        <div class="tag-row" style="margin-top:10px;">
          ${e.recurringTopics.map(t => `<span class="bcs-tag">🔥 ${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    `).join('')}

    <h3 class="bn-text" style="margin:22px 0 10px;color:var(--navy);">🗺 কোন পত্রিকার কোন অংশ থেকে বিসিএস-এ কীভাবে কমন আসে?</h3>
    <table class="blueprint-table bn-text">
      <thead>
        <tr>
          <th>বিসিএস পরীক্ষার অংশ</th>
          <th>কোন পত্রিকা পড়বেন</th>
          <th>কীভাবে কমন আসে / কাজে লাগে</th>
        </tr>
      </thead>
      <tbody>
        ${bp.exactMappingExamples.map(m => `
          <tr>
            <td><strong>${escapeHtml(m.examArea)}</strong></td>
            <td><span class="bcs-tag">${escapeHtml(m.newspaperSource)}</span></td>
            <td>${escapeHtml(m.examplePattern)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <h3 class="bn-text" style="margin:22px 0 10px;color:var(--navy);">⏱ সেরা ৬০ মিনিটের দৈনিক পত্রিকা স্টাডি রুটিন (বিসিএস ও ব্যাংক জব)</h3>
    <div class="stats-4-grid bn-text">
      ${bp.dailyRoutine60Min.map(r => `
        <div class="stat-card" style="border-top:3px solid var(--primary);">
          <div class="stat-stage">${escapeHtml(r.time)}</div>
          <div style="font-weight:700;color:var(--navy);margin:6px 0;">${escapeHtml(r.task)}</div>
          <div class="stat-desc">${escapeHtml(r.goal)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

async function renderBookmarksView() {
  const grid = $('#bookmarksGrid');
  const all = await loadArticlesForDate('all');
  const savedIds = new Set(state.userState.bookmarks || []);
  const items = all.filter(a => savedIds.has(a.id));

  if (items.length === 0) {
    grid.innerHTML = `<div class="empty-state">No bookmarked editorials yet. Open any editorial and click <strong>🔖 Bookmark</strong>.</div>`;
    return;
  }

  grid.innerHTML = items.map(a => `
    <div class="article-card" style="border-left-color:${a.accent || '#0f766e'}" data-open-id="${a.id}" data-open-date="${a.date}">
      <div class="card-meta-top">
        <span class="paper-name">${escapeHtml(a.newspaper)}</span>
        <span class="region-pill">${escapeHtml(a.date)}</span>
      </div>
      <div class="card-title">${escapeHtml(a.title)}</div>
      ${state.userState.notes[a.id] ? `<div class="para-bn" style="margin:8px 0;font-size:13px;"><strong>My Note:</strong> ${escapeHtml(state.userState.notes[a.id])}</div>` : ''}
      <div class="tag-row">
        ${(a.bcsTags || []).map(t => `<span class="bcs-tag">${escapeHtml(t)}</span>`).join('')}
      </div>
    </div>
  `).join('');

  $$('#bookmarksGrid .article-card').forEach(card => {
    card.addEventListener('click', async () => {
      const targetDate = card.dataset.openDate;
      const targetId = card.dataset.openId;
      state.activeDate = targetDate;
      state.articles = await loadArticlesForDate(targetDate);
      state.selectedArticleId = targetId;
      switchView('editorials');
      renderDates();
      renderFeed();
      renderReader();
    });
  });
}

function renderSourcesModalTable() {
  const wrap = $('#sourcesListContainer');
  wrap.innerHTML = `
    <table class="blueprint-table" style="margin:0;border:none;">
      <thead>
        <tr>
          <th>Newspaper</th>
          <th>Edition</th>
          <th>Access</th>
          <th>BCS Utility</th>
        </tr>
      </thead>
      <tbody>
        ${state.sources.map(s => `
          <tr>
            <td><strong>${escapeHtml(s.name)}</strong></td>
            <td>${escapeHtml(s.region)}</td>
            <td>${s.paywall ? '<span class="paywall-pill">Digest / Paywall</span>' : '<span class="bcs-tag">Free RSS</span>'}</td>
            <td class="small bn-text">${escapeHtml(s.bcsWeight)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function openSettingsModal() {
  $('#settingsModal').classList.remove('hidden');
  $('#settingsStatus').textContent = state.userState.hasGeminiKey
    ? '✓ Free Gemini API key is active (stored privately).'
    : 'No Gemini key set yet (free Bangla translator & dictionary still active).';
}

function switchView(viewName) {
  state.activeView = viewName;
  $$('.view-section').forEach(s => s.classList.remove('active'));
  $(`#view-${viewName}`).classList.add('active');
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === viewName));

  const showSidebarFilters = viewName === 'editorials';
  $('#sidebarDateSection').classList.toggle('hidden', !showSidebarFilters);
  $('#sidebarFilterSection').classList.toggle('hidden', !showSidebarFilters);

  if (viewName === 'bookmarks') renderBookmarksView();
}

// Wire Global Events
$$('.nav-item').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));

$$('#regionFilter .chip').forEach(chip => {
  chip.addEventListener('click', () => {
    $$('#regionFilter .chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    state.regionFilter = chip.dataset.region;
    renderFeed();
    renderReader();
  });
});

$('#categoryFilter').addEventListener('change', (e) => {
  state.categoryFilter = e.target.value;
  renderFeed();
  renderReader();
});

$('#globalSearch').addEventListener('input', (e) => {
  state.searchQuery = e.target.value.trim();
  if (state.activeView !== 'editorials') switchView('editorials');
  renderFeed();
  renderReader();
});

$('#btnSyncLive').addEventListener('click', async () => {
  if (state.isStaticMode) {
    showToast('24/7 GitHub Auto-Bot syncs daily at 7:00 AM & 10:00 PM BD Time! Reloading latest archive...');
    window.location.reload();
    return;
  }

  const btn = $('#btnSyncLive');
  btn.disabled = true;
  $('#syncLabel').textContent = 'Syncing Feeds...';
  try {
    const report = await api('/api/sync', { method: 'POST', body: JSON.stringify({}) });
    state.dates = report.dates;
    state.activeDate = state.dates[0]?.date || state.activeDate;
    state.articles = await loadArticlesForDate(state.activeDate);
    state.selectedArticleId = state.articles[0]?.id || null;
    renderDates();
    renderFeed();
    renderReader();
    showToast(`Live Sync Done! ${report.succeeded}/${report.totalSources} feeds reached, +${report.totalAdded} new editorials archived.`);
  } catch (err) {
    showToast('Sync failed: ' + err.message);
  } finally {
    btn.disabled = false;
    $('#syncLabel').textContent = 'Sync Live RSS';
  }
});

$('#btnThemeToggle').addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  $('#btnThemeToggle').textContent = next === 'dark' ? '☀️' : '🌙';
});

$('#btnOpenSettings').addEventListener('click', openSettingsModal);
$('#btnCloseSettings').addEventListener('click', () => $('#settingsModal').classList.add('hidden'));
$('#settingsModal').addEventListener('click', (e) => {
  if (e.target.id === 'settingsModal') $('#settingsModal').classList.add('hidden');
});

$('#btnSaveSettings').addEventListener('click', async () => {
  const key = $('#geminiKeyInput').value.trim();
  if (!state.isStaticMode) {
    const res = await api('/api/user/settings', {
      method: 'POST',
      body: JSON.stringify({ geminiApiKey: key })
    });
    state.userState.hasGeminiKey = res.hasGeminiKey;
  } else {
    state.userState.geminiApiKey = key;
    state.userState.hasGeminiKey = Boolean(key);
    saveBrowserState();
  }
  $('#geminiKeyInput').value = '';
  $('#settingsStatus').textContent = state.userState.hasGeminiKey ? '✓ Free Gemini API key saved privately!' : 'Key cleared.';
  showToast('Settings saved!');
});

// Export / Import Backup
$('#btnExportBackup').addEventListener('click', () => {
  const payload = {
    exportedAt: new Date().toISOString(),
    bookmarks: state.userState.bookmarks,
    notes: state.userState.notes,
    vocabBank: state.userState.vocabBank
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `bcs-editorial-study-backup-${state.today || 'export'}.json`;
  a.click();
  showToast('Study backup downloaded!');
});

$('#importBackupInput').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    if (Array.isArray(imported.bookmarks)) state.userState.bookmarks = imported.bookmarks;
    if (imported.notes && typeof imported.notes === 'object') state.userState.notes = imported.notes;
    if (Array.isArray(imported.vocabBank)) state.userState.vocabBank = imported.vocabBank;
    saveBrowserState();
    renderNavCounts();
    renderVocabBank();
    renderFeed();
    renderReader();
    showToast('Backup restored successfully!');
  } catch {
    showToast('Invalid backup JSON file.');
  }
});

$('#btnClosePopover').addEventListener('click', () => $('#wordPopover').classList.add('hidden'));
document.addEventListener('click', (e) => {
  const pop = $('#wordPopover');
  if (!pop.classList.contains('hidden') && !pop.contains(e.target) && !e.target.classList.contains('clickable-word')) {
    pop.classList.add('hidden');
  }
});

$('#btnSavePopWord').addEventListener('click', async () => {
  if (!state.currentPopWord) return;
  await saveVocabEntry(state.currentPopWord);
  $('#wordPopover').classList.add('hidden');
});

$('#btnStartQuiz').addEventListener('click', () => {
  state.quizRevealed = false;
  renderFlashcard();
});

$('#btnQuickLookup').addEventListener('click', () => {
  const w = $('#quickWordInput').value.trim();
  if (!w) return;
  openWordPopover(w, window.innerWidth / 2 - 150, 140);
});

$('#quickWordInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('#btnQuickLookup').click();
});

init();
