// BCS Editorial & Exam Hub — Smart Universal Search, Unlimited Live Dictionary (EN <-> BN),
// Voice Search, Spelling Auto-Suggest, Ctrl+K Command Palette & Clean URL Manager

(function () {
  const RECENT_KEY = 'bcs_hub_recent_searches_v1';
  const LIVE_CACHE_KEY = 'bcs_hub_live_dict_cache_v1';
  const ASSET_VER = '20261226v23';

  // 1. Clean URL immediately: strip any ?v=... query param so address bar stays spotless!
  (function cleanAddressBar() {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('v')) {
        url.searchParams.delete('v');
        const cleanSearch = url.searchParams.toString();
        const nextUrl = url.pathname + (cleanSearch ? '?' + cleanSearch : '') + url.hash;
        history.replaceState(null, '', nextUrl);
      }
    } catch {}
  })();

  const sState = {
    catalog: null,
    banks: null,
    subjectTopicsIndex: null,
    indexingPromise: null,
    liveCache: loadLiveCache(),
    recent: loadRecent(),
    debounceTimer: null,
    dropdownOpen: false,
    activeLiveWord: null,
    voiceActive: false
  };

  function esc(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadLiveCache() {
    try { return JSON.parse(localStorage.getItem(LIVE_CACHE_KEY) || '{}'); } catch { return {}; }
  }
  function saveLiveCache() {
    try {
      const entries = Object.entries(sState.liveCache);
      if (entries.length > 120) {
        sState.liveCache = Object.fromEntries(entries.slice(-100));
      }
      localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(sState.liveCache));
    } catch {}
  }

  function loadRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').slice(0, 6); } catch { return []; }
  }
  function pushRecent(term) {
    const clean = String(term || '').trim();
    if (clean.length < 2) return;
    sState.recent = [clean, ...sState.recent.filter(x => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(sState.recent)); } catch {}
  }

  function isBanglaText(str) {
    return /[\u0980-\u09FF]/.test(String(str || ''));
  }

  function speakText(word) {
    if (window.BCSApp?.speakWord) {
      window.BCSApp.speakWord(word);
      return;
    }
    if (!word || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-GB';
    u.rate = 0.88;
    window.speechSynthesis.speak(u);
  }

  // ==================== FREE TRANSLATE & LIVE UNLIMITED DICTIONARY ====================
  async function googleTranslate(text, sl, tl) {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`;
      const res = await fetch(url);
      if (!res.ok) return '';
      const data = await res.json();
      return (data?.[0] || []).map(x => x[0]).join('').trim();
    } catch { return ''; }
  }

  async function fetchDatamuse(param, word, max = 8) {
    try {
      const res = await fetch(`https://api.datamuse.com/words?${param}=${encodeURIComponent(word)}&max=${max}`);
      if (!res.ok) return [];
      const arr = await res.json();
      return Array.isArray(arr) ? arr.map(x => x.word).filter(Boolean) : [];
    } catch { return []; }
  }

  async function fetchSpellingSuggestions(word) {
    const out = [];
    const lower = String(word || '').toLowerCase().trim();
    // 1. Check local 60 BCS Spelling Master wrong variants first!
    const spBank = window.BCSApp?.getState?.()?.spellingBank || [];
    for (const item of spBank) {
      const wrongs = (item.wrong || []).map(w => w.toLowerCase());
      if (wrongs.includes(lower) || item.correct.toLowerCase() === lower) {
        out.push({ word: item.correct, note: `${item.bn} • ${item.trick}`, fromBcs: true });
      }
    }
    // 2. Datamuse fuzzy spell suggestion
    try {
      const res = await fetch(`https://api.datamuse.com/sug?s=${encodeURIComponent(lower)}&max=5`);
      if (res.ok) {
        const arr = await res.json();
        (arr || []).forEach(x => {
          if (x.word && x.word.toLowerCase() !== lower && !out.some(o => o.word.toLowerCase() === x.word.toLowerCase())) {
            out.push({ word: x.word, note: '', fromBcs: false });
          }
        });
      }
    } catch {}
    return out.slice(0, 5);
  }

  async function lookupUnlimitedWord(rawQuery) {
    const clean = String(rawQuery || '').trim();
    if (!clean) return null;
    const cacheKey = clean.toLowerCase();
    if (sState.liveCache[cacheKey]) return sState.liveCache[cacheKey];

    const appState = window.BCSApp?.getState?.();
    const localDict = appState?.dictionary || {};

    // Case A: Bangla query -> translate to English first, then enrich!
    let targetEn = clean.toLowerCase();
    let originalBn = '';
    if (isBanglaText(clean)) {
      originalBn = clean;
      const enTr = await googleTranslate(clean, 'bn', 'en');
      if (!enTr) {
        return { word: clean, bn: clean, en: 'Could not translate right now. Check internet connection.', pos: 'word', synonyms: [], antonyms: [], suggestions: [], source: 'Live' };
      }
      targetEn = enTr.replace(/^(to |a |an |the )/i, '').trim().toLowerCase();
    }

    // Check curated local BCS/Oxford/IELTS dictionary first
    if (localDict[targetEn]) {
      const local = localDict[targetEn];
      const enriched = {
        ...local,
        bn: originalBn ? `${originalBn} / ${local.bn}` : local.bn,
        source: local.bcsRef || 'Curated BCS & Oxford Vault',
        suggestions: []
      };
      sState.liveCache[cacheKey] = enriched;
      saveLiveCache();
      return enriched;
    }

    // Live parallel fetch: DictionaryAPI + Datamuse Synonyms + Datamuse Antonyms + Bangla Translation
    const singleToken = targetEn.split(/\s+/)[0].replace(/[^a-zA-Z'-]/g, '');
    const lookupKey = singleToken || targetEn;

    const [dictRes, synList, antList, bnMeaning] = await Promise.all([
      fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lookupKey)}`)
        .then(r => (r.ok ? r.json() : null))
        .catch(() => null),
      fetchDatamuse('rel_syn', lookupKey, 8),
      fetchDatamuse('rel_ant', lookupKey, 6),
      originalBn ? Promise.resolve(originalBn) : googleTranslate(clean, 'en', 'bn')
    ]);

    let pos = 'word';
    let phonetic = '';
    let definition = '';
    let example = '';
    let dictSyns = [];
    let dictAnts = [];
    let foundInDict = false;

    if (Array.isArray(dictRes) && dictRes[0]) {
      foundInDict = true;
      const entry = dictRes[0];
      phonetic = entry.phonetic || (entry.phonetics || []).find(p => p.text)?.text || '';
      const meaning = entry.meanings?.[0];
      if (meaning) {
        pos = meaning.partOfSpeech || 'word';
        const defObj = meaning.definitions?.[0];
        definition = defObj?.definition || '';
        example = defObj?.example || (meaning.definitions || []).find(d => d.example)?.example || '';
        (entry.meanings || []).forEach(m => {
          (m.synonyms || []).forEach(s => dictSyns.push(s));
          (m.antonyms || []).forEach(a => dictAnts.push(a));
          (m.definitions || []).forEach(d => {
            (d.synonyms || []).forEach(s => dictSyns.push(s));
            (d.antonyms || []).forEach(a => dictAnts.push(a));
          });
        });
      }
    }

    const mergedSyns = [...new Set([...dictSyns, ...synList])].slice(0, 8);
    const mergedAnts = [...new Set([...dictAnts, ...antList])].slice(0, 6);

    // If not found in dictionary, get spelling suggestions ("Did you mean...?")
    let suggestions = [];
    if (!foundInDict && !isBanglaText(clean)) {
      suggestions = await fetchSpellingSuggestions(lookupKey);
    }

    // If Bangla meaning is identical to English input (word misspelled), try translating first suggestion or show helpful hint
    let finalBn = bnMeaning || '';
    if (!foundInDict && !finalBn && suggestions.length > 0) {
      finalBn = 'বানানটি সম্ভবত ভুল — নিচের সঠিক বানানগুলোতে ক্লিক করুন!';
    }

    const result = {
      word: foundInDict ? (dictRes[0].word || targetEn) : targetEn,
      uccharon: phonetic ? `${phonetic}` : '',
      pos,
      bn: finalBn || 'বাংলা অর্থ পাওয়া যায়নি',
      en: definition || (originalBn ? `English equivalent of "${originalBn}"` : 'Live translation & thesaurus match.'),
      synonyms: mergedSyns,
      antonyms: mergedAnts,
      example: example || '',
      bcsRef: foundInDict ? 'Live English Dictionary + Datamuse' : 'Live Translate & Spell Check',
      suggestions,
      foundInDict
    };

    if (foundInDict || mergedSyns.length > 0 || (finalBn && finalBn.toLowerCase() !== clean.toLowerCase())) {
      sState.liveCache[cacheKey] = result;
      saveLiveCache();
    }
    return result;
  }

  function renderLiveDictCardHtml(entry, containerPrefix = 'ss') {
    if (!entry) return '';
    const savedList = window.BCSApp?.getState?.()?.userState?.vocabBank || [];
    const isSaved = savedList.some(v => v.word.toLowerCase() === entry.word.toLowerCase());

    return `
      <div class="live-dict-card">
        <div class="live-dict-top">
          <div>
            <span class="live-dict-word">${esc(entry.word)}</span>
            <span class="vocab-pos">${esc(entry.pos || 'word')}</span>
            <button type="button" class="speak-btn btn-ld-speak" data-speak="${esc(entry.word)}" title="Listen pronunciation">🔊 Listen</button>
          </div>
          <span class="bcs-ref-pill">🌐 ${esc(entry.bcsRef || 'Live Dictionary')}</span>
        </div>

        ${entry.uccharon ? `<div class="uccharon-line">উচ্চারণ / Phonetic: <strong>${esc(entry.uccharon)}</strong></div>` : ''}
        <div class="vocab-bn" style="font-size:17px;margin:4px 0;">বাংলা অর্থ: ${esc(entry.bn)}</div>
        <div class="vocab-en">${esc(entry.en)}</div>

        ${entry.synonyms?.length ? `
          <div style="margin-top:6px;">
            <strong class="small">Synonyms:</strong>
            ${entry.synonyms.map(s => `<button type="button" class="syn-pill btn-ld-jump" data-jump="${esc(s)}" style="border:none;cursor:pointer;">${esc(s)}</button>`).join('')}
          </div>
        ` : ''}

        ${entry.antonyms?.length ? `
          <div style="margin-top:4px;">
            <strong class="small">Antonyms:</strong>
            ${entry.antonyms.map(a => `<button type="button" class="ant-pill btn-ld-jump" data-jump="${esc(a)}" style="border:none;cursor:pointer;">${esc(a)}</button>`).join('')}
          </div>
        ` : ''}

        ${entry.example ? `<div class="vocab-example" style="margin-top:6px;">“${esc(entry.example)}”</div>` : ''}

        ${entry.suggestions?.length ? `
          <div class="spell-suggest-box">
            <strong>💡 Did you mean?</strong>
            <div class="row-gap" style="margin-top:6px;">
              ${entry.suggestions.map(sg => `
                <button type="button" class="chip btn-ld-jump" data-jump="${esc(sg.word)}">
                  ${sg.fromBcs ? '✅ ' : ''}${esc(sg.word)}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="row-gap" style="margin-top:10px;justify-content:space-between;">
          <button type="button" class="btn btn-sm ${isSaved ? 'btn-outline' : 'btn-primary'} btn-ld-save" data-prefix="${containerPrefix}">
            ${isSaved ? '✓ Saved in Word Bank' : '⭐ + Save to My Word Bank'}
          </button>
          <span class="small muted">যেকোনো Synonym/Antonym-এ ক্লিক করেও অর্থ দেখতে পারবেন!</span>
        </div>
      </div>
    `;
  }

  function wireLiveDictCardEvents(rootEl, entry, onJumpWord) {
    rootEl.querySelectorAll('.btn-ld-speak').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        speakText(btn.dataset.speak);
      });
    });
    rootEl.querySelectorAll('.btn-ld-jump').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof onJumpWord === 'function') onJumpWord(btn.dataset.jump);
      });
    });
    rootEl.querySelectorAll('.btn-ld-save').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (window.BCSApp?.saveVocabEntry) {
          await window.BCSApp.saveVocabEntry({
            word: entry.word,
            uccharon: entry.uccharon || '',
            pos: entry.pos || 'word',
            bn: entry.bn || '',
            en: entry.en || '',
            synonyms: entry.synonyms || [],
            antonyms: entry.antonyms || [],
            bcsRef: entry.bcsRef || 'Live Dictionary',
            example: entry.example || ''
          });
          btn.textContent = '✓ Saved in Word Bank';
          btn.classList.remove('btn-primary');
          btn.classList.add('btn-outline');
        }
      });
    });
  }

  // ==================== BUILD FULL-SITE SEARCH INDEX (SUBJECTS + CHAPTERS + MCQS) ====================
  async function ensureSiteIndex() {
    if (sState.subjectTopicsIndex) return sState.subjectTopicsIndex;
    if (sState.indexingPromise) return sState.indexingPromise;

    sState.indexingPromise = (async () => {
      try {
        const [catRes, bankRes] = await Promise.all([
          fetch(`./data/study/catalog.json?v=${ASSET_VER}`, { cache: 'no-cache' }).then(r => r.json()),
          fetch(`./data/study/job-solution-banks.json?v=${ASSET_VER}`, { cache: 'no-cache' }).then(r => r.json())
        ]);
        sState.catalog = catRes;
        sState.banks = bankRes;

        const chapters = [];
        await Promise.all((catRes.subjects || []).map(async (s) => {
          try {
            const d = await fetch(`./data/study/${s.file}?v=${ASSET_VER}`, { cache: 'no-cache' }).then(r => r.json());
            (d.topics || []).forEach((t, ti) => {
              const secHeadings = (t.sections || []).map(sec => sec.heading || '').join(' ');
              chapters.push({
                subjectId: s.id,
                subjectName: s.name,
                subjectIcon: s.icon,
                topicIdx: ti,
                topicTitle: t.title,
                searchBlob: `${s.name} ${t.title} ${t.basicsBn || ''} ${secHeadings}`.toLowerCase()
              });
            });
          } catch {}
        }));

        // Unique MCQ index from Job Solution Banks
        const mcqs = [];
        const seenQ = new Set();
        (bankRes.banks || []).forEach(b => {
          (b.questions || []).forEach(q => {
            const key = String(q.q || '').slice(0, 80).toLowerCase();
            if (!seenQ.has(key)) {
              seenQ.add(key);
              mcqs.push({
                ...q,
                bankName: b.name,
                searchBlob: `${q.q} ${(q.options || []).join(' ')} ${q.tag || ''} ${q.exp || ''}`.toLowerCase()
              });
            }
          });
        });

        sState.subjectTopicsIndex = { chapters, mcqs };
        return sState.subjectTopicsIndex;
      } catch {
        return { chapters: [], mcqs: [] };
      }
    })();
    return sState.indexingPromise;
  }

  // ==================== UNIVERSAL SEARCH DROPDOWN UI ====================
  function openMcqQuickModal(qObj) {
    const modal = document.getElementById('examReviewModal');
    const body = document.getElementById('examReviewBody');
    if (!modal || !body) return;
    const letters = ['A', 'B', 'C', 'D'];
    modal.classList.remove('hidden');
    body.innerHTML = `
      <div class="mcq-card" style="margin:0;">
        <div class="card-meta-top">
          <span class="bcs-tag">${esc(qObj.bankName || qObj.tag || 'Verified MCQ')}</span>
          <span class="small muted">✓ Instant Search Result</span>
        </div>
        <div class="mcq-question">${esc(qObj.q)}</div>
        <div class="mcq-options">
          ${(qObj.options || []).map((opt, oi) => `
            <div class="mcq-opt ${oi === qObj.ans ? 'is-correct' : ''}" style="cursor:default;">
              <strong>${letters[oi]}.</strong> ${esc(opt)} ${oi === qObj.ans ? ' ✓' : ''}
            </div>
          `).join('')}
        </div>
        ${qObj.exp ? `<div class="mcq-exp"><strong>ব্যাখ্যা / Solution:</strong> ${esc(qObj.exp)}</div>` : ''}
      </div>
    `;
  }

  function closeDropdown() {
    sState.dropdownOpen = false;
    document.getElementById('universalSearchDropdown')?.classList.add('hidden');
  }

  async function renderUniversalDropdown(rawQuery, autoTriggerLive = false) {
    const drop = document.getElementById('universalSearchDropdown');
    if (!drop) return;
    const q = String(rawQuery || '').trim();
    drop.classList.remove('hidden');
    sState.dropdownOpen = true;

    // Empty input -> Recent Searches + Quick Suggestions
    if (!q) {
      const quickExamples = ['pragmatic', 'সংবিধান', 'Shakespeare', 'bureaucracy', 'অনুচ্ছেদ ১০২', 'অদ্ভুত'];
      drop.innerHTML = `
        <div class="usd-section">
          <div class="usd-heading">⚡ স্মার্ট ইউনিভার্সাল সার্চ (পুরো সাইট + আনলিমিটেড ডিকশনারি)</div>
          <p class="small muted bn-text" style="margin-bottom:10px;">
            যেকোনো <strong>ইংরেজি বা বাংলা শব্দ</strong>, <strong>অধ্যায়</strong>, <strong>সংবিধানের অনুচ্ছেদ</strong>, <strong>MCQ</strong> বা <strong>পত্রিকা</strong> খুঁজুন — শব্দটি ওয়েবসাইটে না থাকলেও সাথে সাথে লাইভ অর্থ, Synonym, Antonym ও উচ্চারণ দেখাবে!
          </p>
          ${sState.recent.length ? `
            <div class="usd-sublabel">🕒 সাম্প্রতিক সার্চ (Recent)</div>
            <div class="row-gap" style="margin-bottom:10px;">
              ${sState.recent.map(r => `<button type="button" class="chip btn-usd-fill" data-fill="${esc(r)}">${esc(r)}</button>`).join('')}
            </div>
          ` : ''}
          <div class="usd-sublabel">💡 উদাহরণ ট্রাই করুন</div>
          <div class="row-gap">
            ${quickExamples.map(ex => `<button type="button" class="chip btn-usd-fill" data-fill="${esc(ex)}">${esc(ex)}</button>`).join('')}
          </div>
        </div>
      `;
      drop.querySelectorAll('.btn-usd-fill').forEach(btn => {
        btn.addEventListener('click', () => {
          const inp = document.getElementById('globalSearch');
          if (inp) {
            inp.removeAttribute('readonly');
            inp.value = btn.dataset.fill;
            renderUniversalDropdown(btn.dataset.fill, true);
          }
        });
      });
      return;
    }

    const ql = q.toLowerCase();
    const appState = window.BCSApp?.getState?.() || {};
    const dict = appState.dictionary || {};
    const spellingBank = appState.spellingBank || [];
    const articles = appState.articles || [];
    const caItems = appState.currentAffairs?.items || [];

    // 1. Local Dictionary matches
    const localVocabMatches = Object.values(dict).filter(v =>
      v.word.toLowerCase() === ql ||
      v.word.toLowerCase().startsWith(ql) ||
      (v.bn || '').toLowerCase().includes(ql)
    ).slice(0, 3);

    // 2. Spelling Master matches (including common misspellings!)
    const spellMatches = spellingBank.filter(s =>
      s.correct.toLowerCase().includes(ql) ||
      (s.wrong || []).some(w => w.toLowerCase().includes(ql)) ||
      (s.bn || '').toLowerCase().includes(ql)
    ).slice(0, 3);

    // 3. Chapters & MCQs index
    const idxData = await ensureSiteIndex();
    const chapterMatches = (idxData.chapters || []).filter(c => c.searchBlob.includes(ql)).slice(0, 5);
    const mcqMatches = (idxData.mcqs || []).filter(m => m.searchBlob.includes(ql)).slice(0, 4);

    // 4. Editorials & Current Affairs
    const editorialMatches = articles.filter(a => `${a.title} ${a.newspaper} ${(a.bcsTags || []).join(' ')}`.toLowerCase().includes(ql)).slice(0, 3);
    const caMatches = caItems.filter(c => `${c.title} ${c.source} ${c.scope}`.toLowerCase().includes(ql)).slice(0, 3);

    const exactLocal = dict[ql];
    const looksLikeSingleWordOrPhrase = q.split(/\s+/).length <= 3 && q.length >= 2;

    drop.innerHTML = `
      <div class="usd-section" id="usdLiveDictSlot">
        ${exactLocal ? renderLiveDictCardHtml({ ...exactLocal, source: exactLocal.bcsRef || 'Curated BCS Vault' }, 'usd') : `
          <div class="usd-live-trigger">
            <div>
              <strong>🌐 "${esc(q)}" — Live Unlimited Dictionary</strong>
              <div class="small muted bn-text">বাংলা অর্থ, উচ্চারণ (🔊), Synonyms, Antonyms ও Example দেখতে ক্লিক করুন (বা Enter চাপুন)</div>
            </div>
            <button type="button" class="btn btn-sm btn-primary" id="btnUsdFetchLive">🔍 অর্থ ও Synonym দেখুন</button>
          </div>
        `}
      </div>

      ${spellMatches.length ? `
        <div class="usd-section">
          <div class="usd-heading">✅ BCS Spelling Master (${spellMatches.length})</div>
          ${spellMatches.map(s => `
            <div class="usd-item btn-usd-spell" data-word="${esc(s.correct)}">
              <div>
                <strong style="color:var(--primary);">${esc(s.correct)}</strong>
                <span class="small muted">(${esc(s.uccharon)}) — ${esc(s.bn)}</span>
                <div class="small muted">💡 ${esc(s.trick)}</div>
              </div>
              <span class="bcs-tag">Spelling</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${chapterMatches.length ? `
        <div class="usd-section">
          <div class="usd-heading">📖 Subject Care অধ্যায় (${chapterMatches.length})</div>
          ${chapterMatches.map(c => `
            <div class="usd-item btn-usd-chapter" data-subjid="${esc(c.subjectId)}" data-tidx="${c.topicIdx}">
              <div>
                <strong>${esc(c.subjectIcon)} ${esc(c.topicTitle)}</strong>
                <div class="small muted">${esc(c.subjectName)}</div>
              </div>
              <span class="bcs-tag">Open Chapter →</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${mcqMatches.length ? `
        <div class="usd-section">
          <div class="usd-heading">✅ Verified MCQ ম্যাচ (${mcqMatches.length})</div>
          ${mcqMatches.map((m, mi) => `
            <div class="usd-item btn-usd-mcq" data-midx="${mi}">
              <div>
                <strong>${esc(m.q)}</strong>
                <div class="small muted">${esc(m.bankName)} • উত্তর: <strong style="color:var(--primary);">${esc((m.options || [])[m.ans] || '')}</strong></div>
              </div>
              <span class="bcs-tag">ব্যাখ্যা →</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${localVocabMatches.length && !exactLocal ? `
        <div class="usd-section">
          <div class="usd-heading">📚 Curated Word Master (${localVocabMatches.length})</div>
          ${localVocabMatches.map(v => `
            <div class="usd-item btn-usd-vocab" data-word="${esc(v.word)}">
              <div>
                <strong>${esc(v.word)}</strong> <span class="vocab-pos">${esc(v.pos || '')}</span> — <span style="color:var(--primary);font-weight:600;">${esc(v.bn)}</span>
                <div class="small muted">Syn: ${(v.synonyms || []).slice(0, 4).join(', ')}</div>
              </div>
              <span class="bcs-tag">View →</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${(editorialMatches.length || caMatches.length) ? `
        <div class="usd-section">
          <div class="usd-heading">📰 Daily Editorials &amp; Current Affairs</div>
          ${editorialMatches.map(a => `
            <div class="usd-item btn-usd-ed" data-aid="${esc(a.id)}">
              <div><strong>${esc(a.title)}</strong><div class="small muted">${esc(a.newspaper)}</div></div>
              <span class="bcs-tag">Editorial</span>
            </div>
          `).join('')}
          ${caMatches.map(c => `
            <div class="usd-item btn-usd-ca">
              <div><strong>${esc(c.title)}</strong><div class="small muted">${esc(c.source)} • ${esc(c.scope)}</div></div>
              <span class="bcs-tag">Current Affairs</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;

    const liveSlot = drop.querySelector('#usdLiveDictSlot');
    if (exactLocal && liveSlot) {
      wireLiveDictCardEvents(liveSlot, exactLocal, (w) => {
        const inp = document.getElementById('globalSearch');
        if (inp) inp.value = w;
        renderUniversalDropdown(w, true);
      });
    }

    const triggerLiveLookup = async () => {
      if (!liveSlot) return;
      pushRecent(q);
      liveSlot.innerHTML = `<div class="small muted" style="padding:10px;">⏳ লাইভ ডিকশনারি ও Synonym/Antonym খোঁজা হচ্ছে...</div>`;
      const entry = await lookupUnlimitedWord(q);
      if (!entry) return;
      liveSlot.innerHTML = renderLiveDictCardHtml(entry, 'usd');
      wireLiveDictCardEvents(liveSlot, entry, (w) => {
        const inp = document.getElementById('globalSearch');
        if (inp) inp.value = w;
        renderUniversalDropdown(w, true);
      });
    };

    drop.querySelector('#btnUsdFetchLive')?.addEventListener('click', triggerLiveLookup);
    if (!exactLocal && autoTriggerLive && looksLikeSingleWordOrPhrase) {
      triggerLiveLookup();
    } else if (!exactLocal && looksLikeSingleWordOrPhrase && chapterMatches.length === 0 && mcqMatches.length === 0 && localVocabMatches.length === 0 && editorialMatches.length === 0) {
      // Zero local matches anywhere on site -> automatically trigger Live Unlimited Dictionary!
      triggerLiveLookup();
    }

    drop.querySelectorAll('.btn-usd-chapter').forEach(row => {
      row.addEventListener('click', () => {
        pushRecent(q);
        closeDropdown();
        if (window.openStudySubjectTopic) {
          window.openStudySubjectTopic(row.dataset.subjid, Number(row.dataset.tidx));
        }
      });
    });

    drop.querySelectorAll('.btn-usd-mcq').forEach(row => {
      row.addEventListener('click', () => {
        pushRecent(q);
        closeDropdown();
        openMcqQuickModal(mcqMatches[Number(row.dataset.midx)]);
      });
    });

    drop.querySelectorAll('.btn-usd-vocab, .btn-usd-spell').forEach(row => {
      row.addEventListener('click', () => {
        const w = row.dataset.word;
        const inp = document.getElementById('globalSearch');
        if (inp) inp.value = w;
        renderUniversalDropdown(w, true);
      });
    });

    drop.querySelectorAll('.btn-usd-ed').forEach(row => {
      row.addEventListener('click', () => {
        pushRecent(q);
        closeDropdown();
        window.BCSApp?.openArticleById?.(row.dataset.aid);
      });
    });

    drop.querySelectorAll('.btn-usd-ca').forEach(row => {
      row.addEventListener('click', () => {
        pushRecent(q);
        closeDropdown();
        window.BCSApp?.switchView?.('current-affairs');
      });
    });
  }

  // ==================== VOICE SEARCH (WEB SPEECH API — 100% FREE) ====================
  function startVoiceSearch() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      window.showToast?.('আপনার ব্রাউজারে Voice Search সাপোর্ট করছে না (Chrome / Edge ব্যবহার করুন)।');
      return;
    }
    const btn = document.getElementById('btnVoiceSearch');
    const inp = document.getElementById('globalSearch');
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    sState.voiceActive = true;
    if (btn) btn.classList.add('voice-listening');
    window.showToast?.('🎤 শুনছি... যেকোনো ইংরেজি শব্দ বলুন!');

    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || '';
      if (spoken && inp) {
        inp.removeAttribute('readonly');
        inp.value = spoken.trim();
        renderUniversalDropdown(spoken.trim(), true);
      }
    };
    rec.onerror = () => {
      window.showToast?.('ভয়েস শোনা যায়নি — আবার চেষ্টা করুন।');
    };
    rec.onend = () => {
      sState.voiceActive = false;
      if (btn) btn.classList.remove('voice-listening');
    };
    rec.start();
  }

  // ==================== WIRE VOCAB MASTER LIVE FALLBACK & TOPBAR ====================
  async function renderLiveVocabInGrid(query, gridEl) {
    const clean = String(query || '').trim();
    if (!clean || !gridEl) return;
    gridEl.innerHTML = `<div class="live-dict-card" style="grid-column:1/-1;">⏳ <strong>"${esc(clean)}"</strong> — লাইভ ডিকশনারি থেকে বাংলা অর্থ, উচ্চারণ, Synonym ও Antonym খোঁজা হচ্ছে...</div>`;
    const entry = await lookupUnlimitedWord(clean);
    if (!entry) return;
    gridEl.innerHTML = `<div style="grid-column:1/-1;">${renderLiveDictCardHtml(entry, 'vm')}</div>`;
    wireLiveDictCardEvents(gridEl, entry, (jumpW) => {
      const vInp = document.getElementById('vocabSearchInput');
      if (vInp) {
        vInp.value = jumpW;
        vInp.dispatchEvent(new Event('input'));
      }
    });
  }

  function initSmartSearch() {
    const searchWrap = document.querySelector('.topbar-search');
    const inp = document.getElementById('globalSearch');
    if (!searchWrap || !inp) return;

    // Enhance search bar with Voice button, Ctrl+K hint, and Dropdown container
    searchWrap.classList.add('smart-search-wrap');
    inp.placeholder = 'Search any English/বাংলা word, chapter, MCQ, or editorial... (Ctrl+K)';

    const tools = document.createElement('div');
    tools.className = 'search-inline-tools';
    tools.innerHTML = `
      <button type="button" class="voice-btn" id="btnVoiceSearch" title="Voice Search (মুখে বলে খুঁজুন)">🎤</button>
      <kbd class="kbd-hint">Ctrl K</kbd>
    `;
    searchWrap.appendChild(tools);

    const drop = document.createElement('div');
    drop.id = 'universalSearchDropdown';
    drop.className = 'universal-search-dropdown hidden';
    searchWrap.appendChild(drop);

    inp.addEventListener('focus', () => {
      inp.removeAttribute('readonly');
      renderUniversalDropdown(inp.value, false);
    });

    inp.addEventListener('input', () => {
      clearTimeout(sState.debounceTimer);
      sState.debounceTimer = setTimeout(() => {
        renderUniversalDropdown(inp.value, false);
      }, 220);
    });

    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (inp.value.trim()) {
          pushRecent(inp.value.trim());
          renderUniversalDropdown(inp.value.trim(), true);
        }
      } else if (e.key === 'Escape') {
        closeDropdown();
        inp.blur();
      }
    });

    document.getElementById('btnVoiceSearch')?.addEventListener('click', (e) => {
      e.stopPropagation();
      startVoiceSearch();
    });

    // Global keyboard shortcut: Ctrl+K or '/' focuses universal search
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inp.removeAttribute('readonly');
        inp.focus();
        inp.select();
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        inp.removeAttribute('readonly');
        inp.focus();
      } else if (e.key === 'Escape' && sState.dropdownOpen) {
        closeDropdown();
      }
    });

    // Click outside closes dropdown
    document.addEventListener('click', (e) => {
      if (sState.dropdownOpen && !searchWrap.contains(e.target)) {
        closeDropdown();
      }
    });

    // Background-preload search index cleanly after 1.5s so first search is instant
    setTimeout(() => { ensureSiteIndex().catch(() => {}); }, 1500);
  }

  window.BCSLiveDict = {
    lookup: lookupUnlimitedWord,
    renderLiveVocabInGrid
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSmartSearch);
  } else {
    initSmartSearch();
  }
})();
