// Master Job Prep Hub — Exam Tracks, 4-in-1 Subject Care (EEE + IT + BCS), Job Solution Banks (Read Mode + OMR Exam), & Mistake Bank

(function () {
  const PROGRESS_KEY = 'bcs_hub_study_progress_v1';
  const NAV_STATE_KEY = 'bcs_hub_study_nav_v1';

  function loadNavState() {
    try { return JSON.parse(sessionStorage.getItem(NAV_STATE_KEY) || '{}'); } catch { return {}; }
  }
  function saveNavState() {
    try {
      sessionStorage.setItem(NAV_STATE_KEY, JSON.stringify({
        activeGroup: hub.activeGroup,
        activeSubjectId: hub.activeSubjectId,
        activeTopicIdx: hub.activeTopicIdx,
        activeTopicTab: hub.activeTopicTab,
        activeBankId: hub.activeBankId
      }));
    } catch {}
  }

  const savedNav = loadNavState();
  const hub = {
    catalog: null,
    banksData: null,
    loadedSubjects: {},
    activeGroup: savedNav.activeGroup || 'all',
    activeSubjectId: savedNav.activeSubjectId || null,
    activeTopicIdx: Number(savedNav.activeTopicIdx || 0),
    activeTopicTab: savedNav.activeTopicTab || 'guide',
    topicMcqMode: 'read', // 'read' (option-ei answer!) or 'practice'
    topicPracticeAnswers: {},
    activeBankId: savedNav.activeBankId || 'eee-power-tech',
    bankMode: 'read', // 'read' or 'omr'
    bankSearch: '',
    omrAnswers: {},
    omrSubmitted: false,
    omrTimerSec: 0,
    omrInterval: null,
    progress: loadProgress()
  };

  function esc(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHex(c) {
    return /^#[0-9a-fA-F]{3,8}$/.test(String(c || '')) ? c : '#0f766e';
  }

  function loadProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
      return {
        masteredTopics: Array.isArray(parsed.masteredTopics) ? parsed.masteredTopics : [],
        mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : []
      };
    } catch {
      return { masteredTopics: [], mistakes: [] };
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(hub.progress));
    } catch {}
    updateBadges();
  }

  function addMistake(qObj, sourceLabel) {
    const key = qObj.q.slice(0, 90);
    if (!hub.progress.mistakes.some(m => m.q.slice(0, 90) === key)) {
      hub.progress.mistakes.unshift({ ...qObj, sourceLabel, savedAt: new Date().toISOString() });
      if (hub.progress.mistakes.length > 300) hub.progress.mistakes.pop();
      saveProgress();
    }
  }

  function updateBadges() {
    const mEl = document.getElementById('navMistakeCount');
    if (mEl) mEl.textContent = hub.progress.mistakes.length;
    const sEl = document.getElementById('navSubjectCount');
    if (sEl && hub.catalog) {
      sEl.textContent = hub.catalog.subjects.filter(s => s.status === 'live').length;
    }
    const bEl = document.getElementById('navBankCount');
    if (bEl && hub.banksData) {
      bEl.textContent = hub.banksData.banks.length;
    }
  }

  async function ensureCatalogLoaded() {
    if (hub.catalog) return hub.catalog;
    const res = await fetch('./data/study/catalog.json?v=20261226v26', { cache: 'no-cache' });
    hub.catalog = await res.json();
    updateBadges();
    return hub.catalog;
  }

  async function ensureBanksLoaded() {
    if (hub.banksData) return hub.banksData;
    const res = await fetch('./data/study/job-solution-banks.json?v=20261226v26', { cache: 'no-cache' });
    hub.banksData = await res.json();
    updateBadges();
    return hub.banksData;
  }

  async function loadSubjectData(subjectObj) {
    if (hub.loadedSubjects[subjectObj.id]) return hub.loadedSubjects[subjectObj.id];
    const res = await fetch(`./data/study/${subjectObj.file}?v=20261226v26`, { cache: 'no-cache' });
    const data = await res.json();
    hub.loadedSubjects[subjectObj.id] = data;
    return data;
  }

  // ==================== VIEW 7: EXAM TRACKS & PATTERN DECODER ====================
  async function renderExamTracks() {
    const el = document.getElementById('examTracksContainer');
    const cat = await ensureCatalogLoaded();

    el.innerHTML = `
      <div class="hero-banner bn-text">
        <h2>🏛 7 Exam Tracks — Question Setter, Syllabus &amp; Smart Strategy Decoder</h2>
        <p>পরীক্ষা শুরু করার আগে জানুন প্রশ্ন কারা করে (BUET, BIBM, IBA, BPSC, DU), কোন ভাষায় পরীক্ষা হয় (BB/Bank = English, BCS = Bangla), এবং কোন স্ট্যান্ডার্ড টেক্সটবুক থেকে প্রশ্ন আসে।</p>
      </div>

      <div class="track-grid">
        ${cat.examTracks.map(t => `
          <div class="track-card" style="border-top-color:${safeHex(t.accent)}">
            <div class="track-head">
              <div class="track-title">${esc(t.icon)} ${esc(t.name)}</div>
              <span class="bcs-tag">${esc(t.badge)}</span>
            </div>
            <div class="track-kv"><strong>🎯 Target Exams:</strong> ${t.targetExams.map(esc).join(' • ')}</div>
            <div class="track-kv"><strong>✍️ Question Setters:</strong> ${esc(t.questionSetters)}</div>
            <div class="track-kv"><strong>📍 Exam Centers:</strong> ${esc(t.examCenters)}</div>
            <div class="track-kv"><strong>🗣 Exam Language:</strong> ${esc(t.examLanguage)}</div>
            <div class="track-kv"><strong>✅ MCQ Pattern:</strong> ${esc(t.mcqPattern)}</div>
            <div class="track-kv"><strong>📝 Written Pattern:</strong> ${esc(t.writtenPattern)}</div>
            <div class="track-kv"><strong>📚 Reference Textbooks:</strong> ${t.textbooks.map(esc).join('; ')}</div>
            <div class="trick-box">💡 <strong>Smart Strategy:</strong> ${esc(t.smartStrategy)}</div>
          </div>
        `).join('')}
      </div>

      <h3 class="bn-text" style="margin:24px 0 10px;color:var(--navy);">⚖️ গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধান — সুপার হাই-ইল্ড অনুচ্ছেদ কুইক শিট (BCS, NSI, Bank &amp; 9th–20th)</h3>
      <table class="blueprint-table bn-text">
        <thead>
          <tr><th>অনুচ্ছেদ</th><th>মূল বিষয়বস্তু (মুখস্থ রাখুন)</th><th>গুরুত্ব / পরীক্ষা</th></tr>
        </thead>
        <tbody>
          ${cat.constitutionQuickSheet.map(c => `
            <tr>
              <td><strong>${esc(c.article)}</strong></td>
              <td>${esc(c.title)}</td>
              <td><span class="bcs-tag">${esc(c.exam)}</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  // ==================== VIEW 8: SUBJECT CARE (4-IN-1 TOPIC CAPSULE) ====================
  async function renderSubjectCare() {
    const el = document.getElementById('subjectCareContainer');
    const cat = await ensureCatalogLoaded();

    if (hub.activeSubjectId) {
      const subjMeta = cat.subjects.find(s => s.id === hub.activeSubjectId);
      if (subjMeta && subjMeta.status === 'live') {
        const subjData = await loadSubjectData(subjMeta);
        renderSingleSubjectWorkspace(el, subjMeta, subjData);
        return;
      }
      hub.activeSubjectId = null;
    }

    const groups = ['all', 'BCS Subjects', 'EEE Technical', 'IT & CSE', 'Bank & IBA'];
    const filtered = cat.subjects.filter(s => hub.activeGroup === 'all' || s.group === hub.activeGroup);

    el.innerHTML = `
      <div class="page-header-row">
        <div>
          <h2>📖 Subject Care — BCS, EEE Technical, IT &amp; Bank Full Syllabus</h2>
          <p class="muted bn-text">অফিশিয়াল ২০০ নম্বরের বিসিএস সিলেবাস (১২টি আলাদা সাবজেক্ট), EEE Technical (৫টি), IT/CSE (৪টি) ও Bank/IBA (৩টি) — প্রতিটি অধ্যায়ে পূর্ণাঙ্গ টেক্সটবুক গাইড, টেবিল, MCQ ও লিখিত সমাধান!</p>
        </div>
      </div>

      <div class="chip-group" id="subjGroupChips">
        ${groups.map(g => {
          const cnt = g === 'all' ? cat.subjects.length : cat.subjects.filter(x => x.group === g).length;
          const label = g === 'all' ? `All Subjects (${cnt})` : `${g} (${cnt})`;
          return `<button class="chip ${hub.activeGroup === g ? 'active' : ''}" data-grp="${esc(g)}">${esc(label)}</button>`;
        }).join('')}
      </div>

      <div class="subject-grid">
        ${filtered.map(s => {
          const isLive = s.status === 'live';
          const masteredCount = hub.progress.masteredTopics.filter(k => k.startsWith(s.id + ':')).length;
          const chMatch = String(s.marks || '').match(/(\d+)\s*Ch/i);
          const estTotal = hub.loadedSubjects[s.id]?.topics?.length || (chMatch ? Number(chMatch[1]) : 1);
          const pct = Math.min(100, Math.round((masteredCount / Math.max(1, estTotal)) * 100));
          return `
            <div class="subject-card ${isLive ? '' : 'upcoming'}" data-subjid="${esc(s.id)}" data-live="${isLive ? '1' : '0'}">
              <div class="track-head">
                <span class="region-pill">${esc(s.group)}</span>
                <span class="bcs-tag">${esc(s.marks || '✓ Live')} ${masteredCount ? '• ' + masteredCount + ' Done' : ''}</span>
              </div>
              <div class="track-title bn-text">${esc(s.icon)} ${esc(s.name)}</div>
              <div class="small muted bn-text">📚 ${esc(s.textbook)}</div>
              <div class="tag-row">${s.exams.map(ex => `<span class="bcs-tag">${esc(ex)}</span>`).join('')}</div>
              ${masteredCount > 0 ? `
                <div class="subj-progress-mini">
                  <div class="subj-progress-meta"><span>সম্পন্ন: ${masteredCount}/${estTotal} অধ্যায়</span><span>${pct}%</span></div>
                  <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    el.querySelectorAll('#subjGroupChips .chip').forEach(ch => {
      ch.addEventListener('click', () => {
        hub.activeGroup = ch.dataset.grp;
        saveNavState();
        renderSubjectCare();
      });
    });

    el.querySelectorAll('.subject-card[data-live="1"]').forEach(card => {
      card.addEventListener('click', () => {
        hub.activeSubjectId = card.dataset.subjid;
        hub.activeTopicIdx = 0;
        hub.activeTopicTab = 'guide';
        hub.topicPracticeAnswers = {};
        saveNavState();
        renderSubjectCare();
      });
    });
  }

  function renderSingleSubjectWorkspace(el, subjMeta, subjData) {
    const topic = subjData.topics[hub.activeTopicIdx] || subjData.topics[0];
    const topicKey = `${subjMeta.id}:${topic.id}`;
    const isMastered = hub.progress.masteredTopics.includes(topicKey);
    const totalTopics = subjData.topics.length;
    const doneTopics = subjData.topics.filter(t => hub.progress.masteredTopics.includes(`${subjMeta.id}:${t.id}`)).length;

    el.innerHTML = `
      <div class="row-gap" style="justify-content:space-between;margin-bottom:14px;">
        <button class="btn btn-outline btn-sm" id="btnBackSubjects">← All Subjects</button>
        <div class="row-gap">
          <span class="bcs-tag">Progress: ${doneTopics}/${totalTopics} Topics Revised</span>
          <button class="btn btn-sm ${isMastered ? 'btn-primary' : 'btn-outline'}" id="btnMarkMastered">
            ${isMastered ? '✓ পড়া শেষ (Mastered)' : '☐ পড়া শেষ টিক দিন'}
          </button>
          <button class="btn btn-sm btn-outline" id="btnChapterZen" title="Focus / Zen Reading Mode">🧘 Focus</button>
        </div>
      </div>

      <div class="hero-banner" style="padding:20px 24px;margin-bottom:16px;">
        <h2 style="font-size:22px;">${esc(subjMeta.icon)} ${esc(subjData.name)}</h2>
        <p style="font-size:13.5px;margin-top:4px;">📚 Textbooks: ${esc(subjData.textbookRef)}<br/>🎯 Exam Weight: ${esc(subjData.examWeight)}</p>
      </div>

      <div class="topic-pills-row">
        ${subjData.topics.map((t, i) => {
          const done = hub.progress.masteredTopics.includes(`${subjMeta.id}:${t.id}`);
          return `<button class="topic-pill-btn ${i === hub.activeTopicIdx ? 'active' : ''}" data-tidx="${i}">${done ? '✓ ' : ''}${esc(t.title)}</button>`;
        }).join('')}
      </div>

      <div class="study-companion" style="margin-top:0;">
        <div class="study-tabs">
          <button class="study-tab ${hub.activeTopicTab === 'guide' ? 'active' : ''}" data-ttab="guide">📖 Textbook Basics &amp; Formulas</button>
          <button class="study-tab ${hub.activeTopicTab === 'mcq' ? 'active' : ''}" data-ttab="mcq">✅ Topic MCQ Bank (${(topic.mcqs || []).length})</button>
          <button class="study-tab ${hub.activeTopicTab === 'written' ? 'active' : ''}" data-ttab="written">✍️ Detailed Written &amp; Numericals (${(topic.written || []).length})</button>
        </div>
        <div class="study-panel" id="topicStudyPanel">
          ${renderTopicTabBody(topic, subjData.name)}
          <div class="chapter-note-box">
            <div class="row-gap" style="justify-content:space-between;">
              <strong style="font-size:13.5px;color:var(--navy);">📝 এই অধ্যায়ের ব্যক্তিগত নোট (Personal Revision Note)</strong>
              <button class="btn btn-sm btn-primary" id="btnSaveChapterNote">💾 Save Note</button>
            </div>
            <textarea id="chapterPersonalNote" class="chapter-note-textarea" placeholder="এই অধ্যায়ের গুরুত্বপূর্ণ সূত্র, শর্টকাট বা মনে রাখার ট্রিক এখানে লিখে Save করুন (Study Tools → Quick Revision Notes-এও পাবেন)...">${esc(window.StudyTools ? window.StudyTools.getChapterNote(topicKey) : '')}</textarea>
          </div>
        </div>
      </div>
    `;

    el.querySelector('#btnBackSubjects').addEventListener('click', () => {
      hub.activeSubjectId = null;
      saveNavState();
      renderSubjectCare();
    });

    el.querySelector('#btnChapterZen')?.addEventListener('click', () => {
      if (window.StudyTools) window.StudyTools.setZenMode(!document.body.classList.contains('zen-mode'));
    });

    el.querySelector('#btnSaveChapterNote')?.addEventListener('click', () => {
      const txt = el.querySelector('#chapterPersonalNote')?.value || '';
      if (window.StudyTools) {
        window.StudyTools.setChapterNote(topicKey, txt, {
          subjectId: subjMeta.id,
          subjectName: subjData.name,
          topicIdx: hub.activeTopicIdx,
          topicTitle: topic.title
        });
      }
      const toast = document.getElementById('toast');
      if (toast) {
        toast.textContent = txt.trim() ? '✅ এই অধ্যায়ের নোট সেভ হয়েছে!' : 'নোট খালি করা হয়েছে।';
        toast.classList.remove('hidden');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => toast.classList.add('hidden'), 2400);
      }
    });

    el.querySelector('#btnMarkMastered').addEventListener('click', () => {
      const set = new Set(hub.progress.masteredTopics);
      if (set.has(topicKey)) set.delete(topicKey);
      else set.add(topicKey);
      hub.progress.masteredTopics = [...set];
      saveProgress();
      if (window.StudyTools?.updateSidebarProgressBadge) window.StudyTools.updateSidebarProgressBadge();
      if (window.BCSCloud?.isLoggedIn()) window.BCSCloud.syncMasteredTopics(hub.progress.masteredTopics);
      renderSubjectCare();
    });

    el.querySelectorAll('.topic-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        hub.activeTopicIdx = Number(btn.dataset.tidx);
        hub.topicPracticeAnswers = {};
        saveNavState();
        renderSubjectCare();
      });
    });

    el.querySelectorAll('.study-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        hub.activeTopicTab = tab.dataset.ttab;
        saveNavState();
        renderSubjectCare();
      });
    });

    bindTopicTabEvents(el, topic, subjData.name);
  }

  function renderTopicTabBody(topic) {
    if (hub.activeTopicTab === 'guide') {
      const sectionsHtml = Array.isArray(topic.sections) && topic.sections.length > 0
        ? topic.sections.map((sec, si) => `
            <div class="textbook-section">
              <h4 class="tb-sec-heading">📘 ${si + 1}. ${esc(sec.heading)}</h4>
              ${sec.body ? `<p class="tb-sec-body bn-text">${esc(sec.body)}</p>` : ''}
              ${Array.isArray(sec.bullets) && sec.bullets.length > 0 ? `
                <ul class="tb-bullets bn-text">
                  ${sec.bullets.map(b => `<li>${esc(b)}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
          `).join('')
        : '';

      const tablesHtml = Array.isArray(topic.tables) && topic.tables.length > 0
        ? topic.tables.map(tbl => `
            <div class="tb-table-block">
              <h4 class="tb-sub-title">📊 ${esc(tbl.title)}</h4>
              <div style="overflow-x:auto;">
                <table class="formula-table bn-text">
                  <thead><tr>${(tbl.headers || []).map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
                  <tbody>
                    ${(tbl.rows || []).map(row => `<tr>${row.map(cell => `<td style="white-space:pre-line;">${esc(cell)}</td>`).join('')}</tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `).join('')
        : '';

      const workedHtml = Array.isArray(topic.workedExamples) && topic.workedExamples.length > 0
        ? `
            <h4 class="tb-sub-title">🧪 Worked Textbook Examples (ধাপে ধাপে উদাহরণ)</h4>
            ${topic.workedExamples.map((ex, ei) => `
              <div class="worked-example-card">
                <div class="written-type">Example ${ei + 1}: ${esc(ex.title)}</div>
                <div class="written-prompt bn-text" style="margin-bottom:6px;">${esc(ex.problem)}</div>
                <pre class="written-solution-pre">${esc(ex.steps)}</pre>
                ${ex.shortcut ? `<div class="worked-shortcut-box bn-text"><strong>⚡ শর্টকাট / কৌশল:</strong> ${esc(ex.shortcut)}</div>` : ''}
              </div>
            `).join('')}
          `
        : '';

      const formulasList = Array.isArray(topic.formulas) ? topic.formulas : [];
      const formulasHtml = formulasList.length > 0
        ? (typeof formulasList[0] === 'string'
            ? `
                <h4 class="tb-sub-title">📐 Must-Know Textbook Formulas &amp; Key Rules</h4>
                <table class="formula-table bn-text">
                  <thead><tr><th style="width:52px;">#</th><th>গুরুত্বপূর্ণ সূত্র / ফ্রেমওয়ার্ক / নিয়ম</th></tr></thead>
                  <tbody>
                    ${formulasList.map((f, fi) => `
                      <tr>
                        <td><strong>${fi + 1}</strong></td>
                        <td><span class="formula-code" style="white-space:pre-line;">${esc(typeof f === 'string' ? f : (f.name + ': ' + f.eq))}</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              `
            : `
                <h4 class="tb-sub-title">📐 Must-Know Textbook Formulas &amp; Key Rules</h4>
                <table class="formula-table bn-text">
                  <thead><tr><th>Concept / Law</th><th>Formula / Key Condition</th></tr></thead>
                  <tbody>
                    ${formulasList.map(f => `
                      <tr>
                        <td><strong>${esc(f.name)}</strong></td>
                        <td><span class="formula-code" style="white-space:pre-line;">${esc(f.eq)}</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              `)
        : '';

      const trapsHtml = Array.isArray(topic.setterTraps) && topic.setterTraps.length > 0
        ? `
            <h4 style="color:var(--red);margin:18px 0 8px;">🔥 BUET / BIBM / BPSC Question Setter's Favorite Traps</h4>
            ${topic.setterTraps.map(tr => `<div class="trap-card">${esc(tr)}</div>`).join('')}
          `
        : '';

      const fwHtml = topic.uncommonFramework
        ? `
            <div class="framework-card">
              <strong>🧠 কমন না পড়লেও বেসিক থেকে লেখার কৌশল (Uncommon Question Attack Formula):</strong><br/>
              ${esc(topic.uncommonFramework)}
            </div>
          `
        : '';

      return `
        <div class="small muted" style="margin-bottom:10px;">📚 Reference Textbook: <strong>${esc(topic.textbook)}</strong></div>
        <div class="para-bn" style="margin:0 0 16px;font-size:15.5px;">
          <span class="para-bn-label">💡 Chapter Overview (মূল সারসংক্ষেপ)</span>
          ${esc(topic.basicsBn)}
        </div>

        ${sectionsHtml}
        ${tablesHtml}
        ${formulasHtml}
        ${workedHtml}
        ${trapsHtml}
        ${fwHtml}
      `;
    }

    if (hub.activeTopicTab === 'mcq') {
      const letters = ['A', 'B', 'C', 'D'];
      return `
        <div class="row-gap" style="justify-content:space-between;margin-bottom:14px;">
          <div class="chip-group">
            <button class="chip ${hub.topicMcqMode === 'read' ? 'active' : ''}" id="btnTopicMcqRead">📖 Read Mode (Option-ei Answer)</button>
            <button class="chip ${hub.topicMcqMode === 'practice' ? 'active' : ''}" id="btnTopicMcqPractice">⏱ Practice Mode (Test Yourself)</button>
          </div>
          ${hub.topicMcqMode === 'practice' ? `<button class="btn btn-sm btn-outline" id="btnResetTopicPractice">↺ Reset Answers</button>` : ''}
        </div>

        ${(topic.mcqs || []).map((m, i) => {
          const chosen = hub.topicPracticeAnswers[i];
          const showAns = hub.topicMcqMode === 'read' || chosen !== undefined;
          return `
            <div class="mcq-card">
              <div class="card-meta-top">
                <span class="bcs-tag">Q${i + 1} • ${esc(m.examTag || m.tag || 'BCS / Exam')}</span>
                <div class="row-gap">
                  ${showAns ? '<span class="small muted">✓ Verified Solution</span>' : '<span class="small muted">Click an option</span>'}
                  <button class="report-btn-inline btn-report-topic-mcq" data-ridx="${i}" title="Report issue">🚩</button>
                </div>
              </div>
              <div class="mcq-question">${esc(m.q)}</div>
              <div class="mcq-options">
                ${m.options.map((opt, oi) => {
                  let cls = 'mcq-opt';
                  if (showAns) {
                    if (oi === m.ans) cls += ' is-correct';
                    else if (chosen === oi) cls += ' is-wrong';
                  }
                  return `<button class="${cls}" data-qidx="${i}" data-oidx="${oi}" ${hub.topicMcqMode === 'read' || chosen !== undefined ? 'disabled' : ''}>
                    <strong>${letters[oi]}.</strong> ${esc(opt)} ${showAns && oi === m.ans ? ' ✓' : ''}
                  </button>`;
                }).join('')}
              </div>
              ${showAns ? `<div class="mcq-exp"><strong>ব্যাখ্যা / Solution:</strong> ${esc(m.exp)}</div>` : ''}
            </div>
          `;
        }).join('')}
      `;
    }

    // Written tab
    return `
      ${topic.uncommonFramework ? `
        <div class="framework-card" style="margin-top:0;">
          <strong>🧠 Uncommon Written Question Attack Framework (কমন না পড়লেও নম্বর পাওয়ার নিয়ম):</strong><br/>
          ${esc(topic.uncommonFramework)}
        </div>
      ` : ''}
      ${(topic.written || []).map((w, i) => {
        const wTitle = w.title || (w.marks ? `BCS Written • ${w.marks} নম্বর` : 'BCS Written / Analytical');
        const wPrompt = w.question || w.q || '';
        const wSol = w.solution || w.modelAnswer || '';
        return `
          <div class="written-card">
            <div class="written-type">✍️ Written Problem ${i + 1} — ${esc(wTitle)}</div>
            <div class="written-prompt bn-text" style="margin-bottom:8px;">${esc(wPrompt)}</div>
            ${w.framework ? `<div class="small muted bn-text" style="margin-bottom:8px;"><strong>📐 উত্তর কাঠামো:</strong> ${esc(w.framework)}</div>` : ''}
            <button class="btn btn-sm btn-primary btn-toggle-sol" data-widx="${i}">👁 Show / Hide Step-by-Step Textbook Solution</button>
            <pre class="written-solution-pre" id="wsol-${i}">${esc(wSol)}</pre>
          </div>
        `;
      }).join('')}
    `;
  }

  function bindTopicTabEvents(el, topic, subjName) {
    const rBtn = el.querySelector('#btnTopicMcqRead');
    const pBtn = el.querySelector('#btnTopicMcqPractice');
    if (rBtn) rBtn.addEventListener('click', () => { hub.topicMcqMode = 'read'; renderSubjectCare(); });
    if (pBtn) pBtn.addEventListener('click', () => {
      if (window.BCSCloud && !window.BCSCloud.requireAuth(() => { hub.topicMcqMode = 'practice'; hub.topicPracticeAnswers = {}; renderSubjectCare(); }, 'টপিক প্র্যাকটিস টেস্ট ও ভুল প্রশ্ন সেভ করতে অনুগ্রহ করে ফ্রি লগইন করুন!')) {
        return;
      }
      hub.topicMcqMode = 'practice';
      hub.topicPracticeAnswers = {};
      renderSubjectCare();
    });
    const resetBtn = el.querySelector('#btnResetTopicPractice');
    if (resetBtn) resetBtn.addEventListener('click', () => { hub.topicPracticeAnswers = {}; renderSubjectCare(); });

    el.querySelectorAll('#topicStudyPanel .mcq-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.qidx);
        const oi = Number(btn.dataset.oidx);
        hub.topicPracticeAnswers[qi] = oi;
        const qObj = topic.mcqs[qi];
        if (oi !== qObj.ans) {
          addMistake(qObj, `${subjName} — ${topic.title}`);
          if (window.BCSCloud?.isLoggedIn()) {
            window.BCSCloud.saveSingleMistake(qObj, subjName, oi);
          }
        }
        renderSubjectCare();
      });
    });

    el.querySelectorAll('.btn-report-topic-mcq').forEach(btn => {
      btn.addEventListener('click', () => {
        const qObj = topic.mcqs[Number(btn.dataset.ridx)];
        if (qObj && window.BCSCloud) window.BCSCloud.reportQuestion(`${subjName} — ${topic.title}`, qObj.q);
      });
    });

    el.querySelectorAll('.btn-toggle-sol').forEach(btn => {
      btn.addEventListener('click', () => {
        const box = el.querySelector(`#wsol-${btn.dataset.widx}`);
        if (box) box.classList.toggle('hidden');
      });
    });
  }

  // ==================== VIEW 9: MULTI-EXAM JOB SOLUTION BANKS ====================
  async function renderJobSolution() {
    const el = document.getElementById('jobSolutionContainer');
    const data = await ensureBanksLoaded();
    const bank = data.banks.find(b => b.id === hub.activeBankId) || data.banks[0];

    const filteredQs = bank.questions.filter(q => {
      if (!hub.bankSearch) return true;
      return `${q.q} ${q.exp} ${q.tag} ${q.options.join(' ')}`.toLowerCase().includes(hub.bankSearch.toLowerCase());
    });

    const letters = ['A', 'B', 'C', 'D'];
    let scoreHtml = '';
    if (hub.bankMode === 'omr' && hub.omrSubmitted) {
      let right = 0, wrong = 0, skipped = 0;
      filteredQs.forEach((q, idx) => {
        const ans = hub.omrAnswers[idx];
        if (ans === undefined) skipped++;
        else if (ans === q.ans) right++;
        else wrong++;
      });
      const negCut = wrong * (bank.negMark || 0.25);
      const netScore = Math.max(0, right - negCut).toFixed(2);
      scoreHtml = `
        <div class="score-banner">
          <h3 style="margin-bottom:6px;">📊 OMR Exam Result — ${esc(bank.name)}</h3>
          <div style="font-size:15px;">
            ✅ Right: <strong>${right}</strong> &nbsp;|&nbsp;
            ❌ Wrong: <strong>${wrong}</strong> &nbsp;|&nbsp;
            ⏭ Skipped: <strong>${skipped}</strong> &nbsp;|&nbsp;
            ➖ Negative Cut (-${bank.negMark}): <strong>-${negCut.toFixed(2)}</strong> &nbsp;|&nbsp;
            🏆 Net Score: <strong>${netScore} / ${filteredQs.length}</strong>
          </div>
          <div class="small" style="opacity:0.9;margin-top:6px;">All wrong answers have been auto-saved to your ❌ Mistake Bank for rapid re-test!</div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="page-header-row">
        <div>
          <h2>💼 Multi-Exam Job Solution Question Banks</h2>
          <p class="muted bn-text">EEE Power Sector, BCS + সংবিধান, Bangladesh Bank (English Medium), NSI/IBA, Bank IT ও ৯ম–২০তম গ্রেডের প্রশ্নব্যাংক — Read মোডে অপশনেই উত্তর অথবা OMR Timed Exam!</p>
        </div>
      </div>

      <div class="topic-pills-row" style="margin-top:4px;">
        ${data.banks.map(b => `
          <button class="topic-pill-btn ${b.id === bank.id ? 'active' : ''}" data-bankid="${esc(b.id)}">
            ${esc(b.name)} (${b.questions.length})
          </button>
        `).join('')}
      </div>

      <div class="reader-toolbar" style="justify-content:space-between;">
        <div class="row-gap">
          <button class="btn btn-sm ${hub.bankMode === 'read' ? 'btn-primary' : 'btn-outline'}" id="btnBankReadMode">📖 Read Mode (Option-ei Answer)</button>
          <button class="btn btn-sm ${hub.bankMode === 'omr' ? 'btn-primary' : 'btn-outline'}" id="btnBankOmrMode">⏱ Start OMR Timed Exam (-${bank.negMark} Neg)</button>
        </div>
        <input type="text" id="bankSearchInput" class="text-input" style="max-width:260px;" value="${esc(hub.bankSearch)}" placeholder="Search questions in this bank..." />
      </div>

      <div class="info-callout" style="margin-bottom:14px;">
        <strong>${esc(bank.name)}</strong> — <span class="bcs-tag">${esc(bank.language)}</span><br/>
        <span class="small bn-text">${esc(bank.desc)}</span>
      </div>

      ${hub.bankMode === 'omr' && !hub.omrSubmitted ? `
        <div class="omr-bar">
          <div>⏱ <strong>OMR Live Exam Mode</strong> • Negative Marking: <strong>-${bank.negMark}</strong> • Answered: <strong>${Object.keys(hub.omrAnswers).length}/${filteredQs.length}</strong></div>
          <div class="row-gap">
            <span id="omrTimerDisplay" style="font-weight:800;font-size:15px;">⏱ ${formatTime(hub.omrTimerSec)}</span>
            <button class="btn btn-sm btn-primary" id="btnSubmitOmr">✓ Submit Exam</button>
          </div>
        </div>
      ` : ''}

      ${scoreHtml}

      <div>
        ${filteredQs.map((q, idx) => {
          const chosen = hub.omrAnswers[idx];
          const reveal = hub.bankMode === 'read' || hub.omrSubmitted;
          return `
            <div class="mcq-card">
              <div class="card-meta-top">
                <span class="bcs-tag">Q${idx + 1} • ${esc(q.tag)}</span>
                <div class="row-gap">
                  ${hub.bankMode === 'omr' && !hub.omrSubmitted && chosen !== undefined ? '<span class="small" style="color:var(--blue);font-weight:700;">Bubble Filled</span>' : ''}
                  <button class="report-btn-inline btn-report-bank-mcq" data-bridx="${idx}" title="Report issue">🚩</button>
                </div>
              </div>
              <div class="mcq-question">${esc(q.q)}</div>
              <div class="mcq-options">
                ${q.options.map((opt, oi) => {
                  let cls = 'mcq-opt';
                  if (reveal) {
                    if (oi === q.ans) cls += ' is-correct';
                    else if (chosen === oi) cls += ' is-wrong';
                  } else if (chosen === oi) {
                    cls += ' is-selected';
                  }
                  return `<button class="${cls}" data-bqi="${idx}" data-boi="${oi}" ${reveal ? 'disabled' : ''}>
                    <strong>${letters[oi]}.</strong> ${esc(opt)} ${reveal && oi === q.ans ? ' ✓' : ''}
                  </button>`;
                }).join('')}
              </div>
              ${reveal ? `<div class="mcq-exp"><strong>ব্যাখ্যা / Explanation:</strong> ${esc(q.exp)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    el.querySelectorAll('.topic-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        stopOmrTimer();
        hub.activeBankId = btn.dataset.bankid;
        hub.bankMode = 'read';
        hub.omrAnswers = {};
        hub.omrSubmitted = false;
        saveNavState();
        renderJobSolution();
      });
    });

    el.querySelector('#btnBankReadMode').addEventListener('click', () => {
      stopOmrTimer();
      hub.bankMode = 'read';
      renderJobSolution();
    });

    el.querySelector('#btnBankOmrMode').addEventListener('click', () => {
      const startFn = () => {
        hub.bankMode = 'omr';
        hub.omrAnswers = {};
        hub.omrSubmitted = false;
        hub.omrStartTs = Date.now();
        hub.omrTimerSec = Math.max(300, Math.min(7200, filteredQs.length * 45));
        startOmrTimer(bank, filteredQs);
        renderJobSolution();
      };
      if (window.BCSCloud && !window.BCSCloud.requireAuth(startFn, 'লাইভ OMR পরীক্ষা দিতে, রেজাল্ট পাবলিশ করতে ও লিডারবোর্ডে যুক্ত হতে ফ্রি লগইন করুন!')) {
        return;
      }
      startFn();
    });

    el.querySelectorAll('.btn-report-bank-mcq').forEach(btn => {
      btn.addEventListener('click', () => {
        const qObj = filteredQs[Number(btn.dataset.bridx)];
        if (qObj && window.BCSCloud) window.BCSCloud.reportQuestion(bank.name, qObj.q);
      });
    });

    el.querySelector('#bankSearchInput').addEventListener('input', (e) => {
      hub.bankSearch = e.target.value;
      renderJobSolution();
    });

    el.querySelectorAll('.mcq-opt[data-bqi]').forEach(btn => {
      btn.addEventListener('click', () => {
        hub.omrAnswers[Number(btn.dataset.bqi)] = Number(btn.dataset.boi);
        renderJobSolution();
      });
    });

    const subBtn = el.querySelector('#btnSubmitOmr');
    if (subBtn) {
      subBtn.addEventListener('click', () => submitOmrExam(bank, filteredQs));
    }
  }

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function stopOmrTimer() {
    if (hub.omrInterval) {
      clearInterval(hub.omrInterval);
      hub.omrInterval = null;
    }
  }

  function startOmrTimer(bank, qs) {
    stopOmrTimer();
    hub.omrInterval = setInterval(() => {
      hub.omrTimerSec--;
      const disp = document.getElementById('omrTimerDisplay');
      if (disp) disp.textContent = '⏱ ' + formatTime(Math.max(0, hub.omrTimerSec));
      if (hub.omrTimerSec <= 0) {
        submitOmrExam(bank, qs);
      }
    }, 1000);
  }

  async function submitOmrExam(bank, qs) {
    stopOmrTimer();
    hub.omrSubmitted = true;
    qs.forEach((q, idx) => {
      const chosen = hub.omrAnswers[idx];
      if (chosen !== undefined && chosen !== q.ans) {
        addMistake(q, bank.name);
      }
    });
    if (window.BCSCloud?.isLoggedIn()) {
      const durationSec = Math.round((Date.now() - (hub.omrStartTs || Date.now())) / 1000);
      window.BCSCloud.saveExamAttempt({
        category: bank.id,
        title: bank.name,
        questions: qs.map(q => ({ ...q, subjectName: q.tag || bank.name })),
        answers: hub.omrAnswers,
        negMark: bank.negMark || 0.25,
        durationSec
      }).catch(() => {});
    }
    renderJobSolution();
  }

  // ==================== VIEW 10: MISTAKE BANK ====================
  function renderMistakeBank() {
    if (window.BCSCloud?.renderCloudMistakeBank) {
      window.BCSCloud.renderCloudMistakeBank();
      return;
    }
    const el = document.getElementById('mistakeBankContainer');
    const list = hub.progress.mistakes || [];
    const letters = ['A', 'B', 'C', 'D'];

    el.innerHTML = `
      <div class="page-header-row">
        <div>
          <h2>❌ Mistake Bank (ভুল প্রশ্ন ব্যাংক — Rapid Revision)</h2>
          <p class="muted bn-text">Subject Care বা Job Solution OMR পরীক্ষায় যে প্রশ্নগুলো ভুল করবেন, সেগুলো স্বয়ংক্রিয়ভাবে এখানে জমা হবে।</p>
        </div>
        ${list.length > 0 ? `<button class="btn btn-outline btn-sm" id="btnClearMistakes">🗑 Clear All Mistakes</button>` : ''}
      </div>

      ${list.length === 0 ? `<div class="empty-state">🎉 এখনো কোনো ভুল প্রশ্ন জমা হয়নি! <strong>Subject Care (Practice Mode)</strong> বা <strong>Job Solution (OMR Mode)</strong>-এ প্র্যাকটিস করলে ভুল প্রশ্নগুলো এখানে সেভ হবে।</div>` : list.map((m, i) => `
        <div class="mcq-card">
          <div class="card-meta-top">
            <span class="bcs-tag">${esc(m.sourceLabel || m.tag || 'Exam')}</span>
            <button class="close-btn btn-del-mistake" data-midx="${i}" title="Remove once mastered">✓ Mastered (Remove)</button>
          </div>
          <div class="mcq-question">${esc(m.q)}</div>
          <div class="mcq-options">
            ${(m.options || []).map((opt, oi) => `
              <div class="mcq-opt ${oi === m.ans ? 'is-correct' : ''}" style="cursor:default;">
                <strong>${letters[oi]}.</strong> ${esc(opt)} ${oi === m.ans ? ' ✓' : ''}
              </div>
            `).join('')}
          </div>
          <div class="mcq-exp"><strong>ব্যাখ্যা:</strong> ${esc(m.exp)}</div>
        </div>
      `).join('')}
    `;

    const clearBtn = el.querySelector('#btnClearMistakes');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        hub.progress.mistakes = [];
        saveProgress();
        renderMistakeBank();
      });
    }
    el.querySelectorAll('.btn-del-mistake').forEach(btn => {
      btn.addEventListener('click', () => {
        hub.progress.mistakes.splice(Number(btn.dataset.midx), 1);
        saveProgress();
        renderMistakeBank();
      });
    });
  }

  // Hook into existing navigation clicks seamlessly
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.view;
      if (v === 'exam-tracks') renderExamTracks();
      if (v === 'subject-care') renderSubjectCare();
      if (v === 'job-solution') renderJobSolution();
      if (v === 'mistake-bank') renderMistakeBank();
    });
  });

  window.StudyHub = {
    refreshProgressFromStorage: () => {
      hub.progress = loadProgress();
      updateBadges();
      const scView = document.getElementById('view-subject-care');
      if (scView && scView.classList.contains('active')) renderSubjectCare();
    }
  };

  window.openStudySubjectTopic = (subjectId, topicIdx = 0) => {
    hub.activeSubjectId = subjectId;
    hub.activeTopicIdx = Number(topicIdx || 0);
    hub.activeTopicTab = 'guide';
    hub.topicPracticeAnswers = {};
    saveNavState();
    const btn = document.querySelector('.nav-item[data-view="subject-care"]');
    if (btn) btn.click();
    else renderSubjectCare();
  };

  // Preload badge counts and render default landing view (Subject Care) immediately
  updateBadges();
  ensureCatalogLoaded().then(() => {
    const scView = document.getElementById('view-subject-care');
    if (scView && scView.classList.contains('active')) {
      renderSubjectCare();
    }
  }).catch(() => {});
  ensureBanksLoaded().catch(() => {});
})();
