// BCS Editorial & Exam Hub — Cloud Auth, Profile Analytics, Custom Exam Builder,
// Cloud Mistake Bank, Live Leaderboard, Notice Board, Question Reports & Admin Panel
// Connects directly to Supabase (Singapore ap-southeast-1) via pure fetch() — zero third-party CDN scripts!

(function () {
  const SUPABASE_URL = 'https://alatbwgudcdzoboutbqy.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_AFP0MRdi7nO59PPOtBa1ZQ_7x2qLBx5';
  const SESSION_KEY = 'bcs_hub_supabase_session_v1';
  const DISMISSED_NOTICE_KEY = 'bcs_hub_dismissed_notice_v1';

  const cloud = {
    session: null,
    user: null,
    profile: null,
    notices: [],
    attempts: [],
    mistakes: [],
    leaderboard: [],
    leaderboardCat: 'all',
    authMode: 'login', // 'login' | 'signup' | 'forgot'
    pendingAfterAuth: null,
    // Custom Exam State
    allCatalog: null,
    allBanks: null,
    customExam: {
      selectedSubjects: ['bn-grammar', 'bn-literature', 'en-grammar', 'gk-bd-constitution'],
      count: 20,
      difficulty: 'all', // 'all' | 'easy' | 'medium' | 'hard'
      negMark: 0.5,
      timeMin: 15,
      active: false,
      submitted: false,
      title: '',
      category: 'custom-model-test',
      questions: [],
      answers: {},
      timerSec: 0,
      startTs: 0,
      interval: null,
      lastAttemptId: null
    },
    // Admin State
    adminTab: 'users', // 'users' | 'attempts' | 'notices' | 'reports'
    adminUsers: [],
    adminAttempts: [],
    adminReports: [],
    adminNotices: [],
    adminSearch: '',
    // Mistake Retest State
    mistakeRetest: { active: false, submitted: false, questions: [], answers: {} }
  };

  function esc(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(msg) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg);
      return;
    }
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 3800);
  }

  function hashQuestion(text) {
    let h = 2166136261;
    const s = String(text || '').trim().toLowerCase();
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'q_' + (h >>> 0).toString(36);
  }

  function normalizePhone(raw) {
    let d = String(raw || '').replace(/[^0-9]/g, '');
    if (d.startsWith('880') && d.length === 13) d = d.slice(2);
    return d;
  }

  function formatDateBn(iso) {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch { return iso; }
  }

  function formatTimeMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function getInitials(name) {
    const parts = String(name || 'U').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'U';
  }

  function getShortDisplayName(name) {
    const parts = String(name || 'User').trim().split(/\s+/);
    if (parts.length > 1 && /^(md\.?|mohammad|muhammad|dr\.?|engr\.?|mr\.?|ms\.?|mrs\.?)$/i.test(parts[0])) {
      return parts[1];
    }
    return parts[0] || 'User';
  }

  function classifyDifficulty(m, idxInTopic, totalInTopic) {
    if (m.difficulty && ['easy', 'medium', 'hard'].includes(String(m.difficulty).toLowerCase())) {
      return String(m.difficulty).toLowerCase();
    }
    const qText = String(m.q || '');
    const tag = String(m.examTag || m.tag || '');
    let score = 0;

    const ratio = totalInTopic > 1 ? idxInTopic / (totalInTopic - 1) : 0.5;
    if (ratio >= 0.68) score += 2;
    else if (ratio <= 0.30) score -= 2;

    if (qText.length >= 105) score += 2;
    else if (qText.length <= 55) score -= 1;

    if (/নয়|নয়|ব্যতিক্রম|অশুদ্ধ|ভুল|কোনটি সঠিক|কোনটি অশুদ্ধ|except|not\b|incorrect|trap|tricky|calculate|determine|find the|output|complexity/i.test(qText)) {
      score += 2;
    }
    if (/BUET|IBA|GRE|Hard|Trap|Written|45th|46th|44th|BB AD|BB AP/i.test(tag)) {
      score += 1;
    }
    if (/Basic|NCTB|Primary|14th|16th|17th|9th–20th/i.test(tag)) {
      score -= 1;
    }

    if (score >= 2) return 'hard';
    if (score <= -1) return 'easy';
    return 'medium';
  }

  function diffBadgeHtml(diff) {
    if (diff === 'easy') return '<span class="diff-pill diff-easy">🟢 Easy</span>';
    if (diff === 'hard') return '<span class="diff-pill diff-hard">🔴 Hard</span>';
    return '<span class="diff-pill diff-medium">🟡 Medium</span>';
  }

  // ==================== LOW-LEVEL SUPABASE REST & AUTH CLIENT ====================
  function saveSession(sess) {
    cloud.session = sess;
    cloud.user = sess?.user || null;
    try {
      if (sess) localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      else localStorage.removeItem(SESSION_KEY);
    } catch {}
  }

  function loadSavedSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  }

  async function refreshSessionIfNeeded() {
    if (!cloud.session?.refresh_token) return false;
    const nowSec = Math.floor(Date.now() / 1000);
    if (cloud.session.expires_at && cloud.session.expires_at > nowSec + 90) {
      return true;
    }
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refresh_token: cloud.session.refresh_token })
      });
      if (!res.ok) {
        saveSession(null);
        cloud.profile = null;
        return false;
      }
      const data = await res.json();
      saveSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
        user: data.user
      });
      return true;
    } catch {
      return false;
    }
  }

  async function sbFetch(path, options = {}) {
    if (cloud.session) {
      await refreshSessionIfNeeded();
    }
    const headers = {
      'apikey': SUPABASE_KEY,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (cloud.session?.access_token && !options.skipAuth) {
      headers['Authorization'] = `Bearer ${cloud.session.access_token}`;
    }
    const res = await fetch(`${SUPABASE_URL}${path}`, {
      ...options,
      headers
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch { json = { message: text }; }
    if (!res.ok) {
      const msg = json?.msg || json?.error_description || json?.message || json?.hint || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return json;
  }

  // ==================== AUTH ACTIONS ====================
  async function signUp({ fullName, email, phone, targetExam, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = normalizePhone(phone);
    if (!fullName || fullName.trim().length < 2) throw new Error('অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।');
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('সঠিক Gmail / Email ঠিকানা লিখুন।');
    if (cleanPhone && (cleanPhone.length !== 11 || !cleanPhone.startsWith('01'))) {
      throw new Error('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।');
    }
    if (!password || password.length < 6) throw new Error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');

    const data = await sbFetch('/auth/v1/signup', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({
        email: cleanEmail,
        password,
        data: {
          full_name: fullName.trim(),
          phone: cleanPhone || null,
          target_exam: targetExam || 'BCS Cadre'
        }
      })
    });

    if (data?.access_token) {
      saveSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
        user: data.user
      });
      await loadProfileAndData();
      return { needsConfirmation: false };
    }
    return { needsConfirmation: true };
  }

  async function signIn({ identifier, password }) {
    const idClean = String(identifier || '').trim();
    if (!idClean) throw new Error('আপনার Gmail অথবা মোবাইল নম্বর লিখুন।');
    if (!password) throw new Error('পাসওয়ার্ড লিখুন।');

    let emailToUse = idClean.toLowerCase();
    if (!idClean.includes('@')) {
      const resolved = await sbFetch('/rest/v1/rpc/resolve_login_email', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ p_identifier: idClean })
      });
      if (!resolved) {
        throw new Error('এই মোবাইল নম্বরে কোনো অ্যাকাউন্ট খুঁজে পাওয়া যায়নি। Gmail দিয়ে চেষ্টা করুন অথবা নতুন অ্যাকাউন্ট খুলুন।');
      }
      emailToUse = resolved;
    }

    const data = await sbFetch('/auth/v1/token?grant_type=password', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email: emailToUse, password })
    });

    saveSession({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
      user: data.user
    });
    await loadProfileAndData();
  }

  async function sendPasswordReset(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('সঠিক Gmail ঠিকানা লিখুন।');
    await sbFetch('/auth/v1/recover', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email: cleanEmail })
    });
  }

  async function signOut() {
    try {
      if (cloud.session?.access_token) {
        await sbFetch('/auth/v1/logout', { method: 'POST' });
      }
    } catch {}
    saveSession(null);
    cloud.profile = null;
    cloud.attempts = [];
    cloud.mistakes = [];
    updateAuthUI();
    toast('সফলভাবে লগআউট হয়েছে।');
    const active = document.querySelector('.view-section.active')?.id;
    if (active === 'view-admin') switchToView('editorials');
    else if (active === 'view-profile') renderProfileView();
    else if (active === 'view-leaderboard') renderLeaderboardView();
    else if (active === 'view-mistake-bank') renderCloudMistakeBank();
  }

  // ==================== LOAD PROFILE, ATTEMPTS, MISTAKES, NOTICES ====================
  async function loadProfileAndData() {
    if (!cloud.user?.id) return;
    try {
      const rows = await sbFetch(`/rest/v1/profiles?id=eq.${encodeURIComponent(cloud.user.id)}&select=*`);
      cloud.profile = Array.isArray(rows) && rows[0] ? rows[0] : null;
      if (!cloud.profile) {
        // Fallback insert if trigger didn't run
        const inserted = await sbFetch('/rest/v1/profiles', {
          method: 'POST',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify({
            id: cloud.user.id,
            email: (cloud.user.email || '').toLowerCase(),
            full_name: cloud.user.user_metadata?.full_name || (cloud.user.email || 'User').split('@')[0],
            phone: normalizePhone(cloud.user.user_metadata?.phone) || null,
            target_exam: cloud.user.user_metadata?.target_exam || 'BCS Cadre'
          })
        });
        cloud.profile = Array.isArray(inserted) ? inserted[0] : inserted;
      }

      const [attempts, mistakes] = await Promise.all([
        sbFetch(`/rest/v1/exam_attempts?user_id=eq.${encodeURIComponent(cloud.user.id)}&order=created_at.desc&limit=100`),
        sbFetch(`/rest/v1/mistake_bank?user_id=eq.${encodeURIComponent(cloud.user.id)}&mastered=eq.false&order=updated_at.desc&limit=200`)
      ]);
      cloud.attempts = Array.isArray(attempts) ? attempts : [];
      cloud.mistakes = Array.isArray(mistakes) ? mistakes : [];

      // Hydrate local mastered topics from cloud
      if (cloud.profile?.mastered_topics && Array.isArray(cloud.profile.mastered_topics)) {
        try {
          const pKey = 'bcs_hub_study_progress_v1';
          const local = JSON.parse(localStorage.getItem(pKey) || '{}');
          const merged = [...new Set([...(local.masteredTopics || []), ...cloud.profile.mastered_topics])];
          local.masteredTopics = merged;
          localStorage.setItem(pKey, JSON.stringify(local));
        } catch {}
      }
    } catch (err) {
      console.warn('Cloud profile sync warning:', err.message);
    }
    updateAuthUI();
  }

  async function loadPublicNotices() {
    try {
      const rows = await sbFetch('/rest/v1/notices?is_active=eq.true&order=created_at.desc&limit=5', { skipAuth: !cloud.session });
      cloud.notices = Array.isArray(rows) ? rows : [];
      renderNoticeBanner();
    } catch {}
  }

  function renderNoticeBanner() {
    const host = document.getElementById('globalNoticeBanner');
    if (!host) return;
    if (!cloud.notices.length) {
      host.classList.add('hidden');
      return;
    }
    const latest = cloud.notices[0];
    const dismissedId = localStorage.getItem(DISMISSED_NOTICE_KEY);
    if (dismissedId === latest.id) {
      host.classList.add('hidden');
      return;
    }
    host.classList.remove('hidden');
    host.innerHTML = `
      <div class="notice-strip-inner">
        <span class="notice-badge">📢 ${esc(latest.badge || 'Notice')}</span>
        <div class="notice-copy bn-text">
          <strong>${esc(latest.title)}</strong> — ${esc(latest.body)}
        </div>
        ${!cloud.user ? `<button class="btn btn-sm btn-primary" id="btnNoticeSignup">ফ্রি অ্যাকাউন্ট খুলুন</button>` : ''}
        <button class="close-btn" id="btnDismissNotice" title="Hide notice">✕</button>
      </div>
    `;
    const btnS = host.querySelector('#btnNoticeSignup');
    if (btnS) btnS.addEventListener('click', () => openAuthModal('signup'));
    host.querySelector('#btnDismissNotice')?.addEventListener('click', () => {
      localStorage.setItem(DISMISSED_NOTICE_KEY, latest.id);
      host.classList.add('hidden');
    });
  }

  // ==================== CLOUD SAVE: EXAM ATTEMPTS, MISTAKES, STREAK, REPORTS ====================
  async function saveExamAttempt({ category, title, questions, answers, negMark, durationSec }) {
    if (!cloud.user?.id) return null;
    if (cloud.profile?.is_blocked) {
      toast('আপনার অ্যাকাউন্টটি বর্তমানে স্থগিত রয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন।');
      return null;
    }

    let correct = 0, wrong = 0, skipped = 0;
    const subjectBreakdown = {};
    const detail = [];
    const wrongItems = [];

    questions.forEach((q, idx) => {
      const chosen = answers[idx];
      const subj = q.subjectName || q.tag || category || 'General';
      if (!subjectBreakdown[subj]) subjectBreakdown[subj] = { total: 0, right: 0, wrong: 0 };
      subjectBreakdown[subj].total++;

      if (chosen === undefined || chosen === null) {
        skipped++;
      } else if (chosen === q.ans) {
        correct++;
        subjectBreakdown[subj].right++;
      } else {
        wrong++;
        subjectBreakdown[subj].wrong++;
        wrongItems.push({ q, chosen, subj });
      }

      detail.push({
        q: q.q,
        options: q.options,
        ans: q.ans,
        chosen: chosen === undefined ? null : chosen,
        exp: q.exp || '',
        tag: q.tag || q.examTag || subj
      });
    });

    const netScore = Math.max(0, Number((correct - wrong * (negMark || 0)).toFixed(2)));
    const attempted = correct + wrong;
    const accuracyPct = attempted > 0 ? Number(((correct / attempted) * 100).toFixed(1)) : 0;

    const savedRows = await sbFetch('/rest/v1/exam_attempts', {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' },
      body: JSON.stringify({
        user_id: cloud.user.id,
        exam_category: category || 'general',
        exam_title: title || 'Model Test',
        total_questions: questions.length,
        correct_count: correct,
        wrong_count: wrong,
        skipped_count: skipped,
        neg_mark_per_wrong: negMark || 0,
        net_score: netScore,
        accuracy_pct: accuracyPct,
        duration_seconds: Math.max(1, Math.round(durationSec || 0)),
        subject_breakdown: subjectBreakdown,
        answers_detail: detail
      })
    });

    const saved = Array.isArray(savedRows) ? savedRows[0] : savedRows;
    if (saved) cloud.attempts.unshift(saved);

    // Save wrong answers to Cloud Mistake Bank
    if (wrongItems.length > 0) {
      await upsertMistakes(wrongItems);
    }

    // Update daily study streak
    try {
      const streak = await sbFetch('/rest/v1/rpc/touch_study_streak', { method: 'POST', body: '{}' });
      if (cloud.profile && typeof streak === 'number') {
        cloud.profile.study_streak = streak;
      }
    } catch {}

    updateAuthUI();
    toast(`✅ রেজাল্ট ক্লাউডে সেভ হয়েছে! Net Score: ${netScore}/${questions.length} (${accuracyPct}%)`);
    return saved;
  }

  async function upsertMistakes(wrongItems) {
    if (!cloud.user?.id || !wrongItems.length) return;
    const dedupMap = new Map();
    wrongItems.forEach(({ q, chosen, subj }) => {
      const qHash = hashQuestion(q.q);
      if (!dedupMap.has(qHash)) {
        dedupMap.set(qHash, {
          user_id: cloud.user.id,
          question_hash: qHash,
          question_text: q.q,
          options: q.options || [],
          correct_ans: q.ans,
          chosen_ans: chosen ?? null,
          explanation: q.exp || '',
          source_tag: q.tag || q.examTag || subj || 'Exam',
          subject_name: subj || 'General',
          mastered: false,
          updated_at: new Date().toISOString()
        });
      }
    });
    const payload = [...dedupMap.values()];
    try {
      await sbFetch('/rest/v1/mistake_bank?on_conflict=user_id,question_hash', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(payload)
      });
      const fresh = await sbFetch(`/rest/v1/mistake_bank?user_id=eq.${encodeURIComponent(cloud.user.id)}&mastered=eq.false&order=updated_at.desc&limit=200`);
      cloud.mistakes = Array.isArray(fresh) ? fresh : cloud.mistakes;
      updateAuthUI();
    } catch (err) {
      console.warn('Mistake sync warning:', err.message);
    }
  }

  async function saveSingleMistake(qObj, sourceLabel, chosenAns = null) {
    if (!cloud.user?.id) return;
    await upsertMistakes([{ q: qObj, chosen: chosenAns, subj: sourceLabel || qObj.tag || 'Practice' }]);
  }

  async function syncMasteredTopics(topicsArr) {
    if (!cloud.user?.id) return;
    try {
      await sbFetch(`/rest/v1/profiles?id=eq.${encodeURIComponent(cloud.user.id)}`, {
        method: 'PATCH',
        headers: { 'Prefer': 'return=minimal' },
        body: JSON.stringify({ mastered_topics: topicsArr })
      });
      if (cloud.profile) cloud.profile.mastered_topics = topicsArr;
    } catch {}
  }

  async function reportQuestion(sourceLabel, questionText) {
    if (!requireAuth(() => reportQuestion(sourceLabel, questionText), 'ভুল প্রশ্ন রিপোর্ট করতে অনুগ্রহ করে লগইন করুন।')) return;
    const note = window.prompt('এই প্রশ্নে কী সমস্যা বা ভুল আছে তা সংক্ষেপে লিখুন (যেমন: সঠিক উত্তর B হবে / বানান ভুল):');
    if (!note || !note.trim()) return;
    try {
      await sbFetch('/rest/v1/question_reports', {
        method: 'POST',
        headers: { 'Prefer': 'return=minimal' },
        body: JSON.stringify({
          user_id: cloud.user.id,
          source_label: String(sourceLabel || 'MCQ').slice(0, 120),
          question_text: String(questionText || '').slice(0, 600),
          issue_note: note.trim().slice(0, 600)
        })
      });
      toast('🚩 ধন্যবাদ! আপনার রিপোর্ট অ্যাডমিনের কাছে পাঠানো হয়েছে।');
    } catch (err) {
      toast('রিপোর্ট পাঠাতে সমস্যা হয়েছে: ' + err.message);
    }
  }

  // ==================== AUTH GATE & MODAL ====================
  function requireAuth(onSuccess, customMsg) {
    if (cloud.user) return true;
    cloud.pendingAfterAuth = typeof onSuccess === 'function' ? onSuccess : null;
    openAuthModal('login', customMsg);
    return false;
  }

  function openAuthModal(mode = 'login', reasonMsg = '') {
    cloud.authMode = mode;
    const modal = document.getElementById('authModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    renderAuthModalBody(reasonMsg);
  }

  function closeAuthModal() {
    document.getElementById('authModal')?.classList.add('hidden');
  }

  function renderAuthModalBody(reasonMsg = '') {
    const body = document.getElementById('authModalBody');
    if (!body) return;
    const m = cloud.authMode;
    body.innerHTML = `
      ${reasonMsg ? `<div class="auth-reason-banner bn-text">🔐 ${esc(reasonMsg)}</div>` : ''}
      <div class="auth-tabs">
        <button class="auth-tab ${m === 'login' ? 'active' : ''}" data-amode="login">🔑 লগইন (Login)</button>
        <button class="auth-tab ${m === 'signup' ? 'active' : ''}" data-amode="signup">✨ নতুন অ্যাকাউন্ট (Sign Up)</button>
        <button class="auth-tab ${m === 'forgot' ? 'active' : ''}" data-amode="forgot">🔄 পাসওয়ার্ড রিসেট</button>
      </div>

      <div id="authErrorBox" class="auth-error hidden"></div>
      <div id="authSuccessBox" class="auth-success hidden"></div>

      ${m === 'login' ? `
        <form id="authLoginForm" class="auth-form">
          <div class="form-group">
            <label class="form-label">Gmail অথবা মোবাইল নম্বর</label>
            <input type="text" id="loginIdentifier" class="text-input" placeholder="name@gmail.com অথবা 017XXXXXXXX" required autocomplete="username" />
          </div>
          <div class="form-group">
            <label class="form-label">পাসওয়ার্ড</label>
            <input type="password" id="loginPassword" class="text-input" placeholder="আপনার পাসওয়ার্ড দিন" required autocomplete="current-password" />
          </div>
          <button type="submit" class="btn btn-primary btn-full" id="btnAuthSubmit">লগইন করুন →</button>
          <p class="small muted bn-text" style="text-align:center;margin-top:10px;">
            অ্যাকাউন্ট নেই? <button type="button" class="link-btn" data-amode="signup">ফ্রি নতুন অ্যাকাউন্ট খুলুন</button>
          </p>
        </form>
      ` : m === 'signup' ? `
        <form id="authSignupForm" class="auth-form">
          <div class="form-group">
            <label class="form-label">পূর্ণ নাম (Full Name) *</label>
            <input type="text" id="suName" class="text-input" placeholder="যেমন: Obayed Hasan" required />
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Gmail / Email *</label>
              <input type="email" id="suEmail" class="text-input" placeholder="yourname@gmail.com" required autocomplete="email" />
            </div>
            <div class="form-group">
              <label class="form-label">মোবাইল নম্বর (বাংলাদেশ) *</label>
              <input type="tel" id="suPhone" class="text-input" placeholder="017XXXXXXXX" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *</label>
            <input type="password" id="suPassword" class="text-input" placeholder="••••••••" minlength="6" required autocomplete="new-password" />
          </div>
          <button type="submit" class="btn btn-primary btn-full" id="btnAuthSubmit">ফ্রি অ্যাকাউন্ট তৈরি করুন →</button>
          <p class="small muted bn-text" style="text-align:center;margin-top:8px;">
            ১০০% ফ্রি! আপনার অ্যাকাউন্টে BCS, Bank, EEE, IT, NSI ও ৯ম–২০তম গ্রেডের সব পরীক্ষা উন্মুক্ত থাকবে।
          </p>
        </form>
      ` : `
        <form id="authForgotForm" class="auth-form">
          <p class="small muted bn-text" style="margin-bottom:10px;">আপনার রেজিস্টার্ড Gmail ঠিকানা দিন — পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হবে।</p>
          <div class="form-group">
            <label class="form-label">Gmail ঠিকানা</label>
            <input type="email" id="fgEmail" class="text-input" placeholder="yourname@gmail.com" required />
          </div>
          <button type="submit" class="btn btn-primary btn-full" id="btnAuthSubmit">রিসেট লিংক পাঠান</button>
        </form>
      `}
    `;

    body.querySelectorAll('[data-amode]').forEach(btn => {
      btn.addEventListener('click', () => {
        cloud.authMode = btn.dataset.amode;
        renderAuthModalBody(reasonMsg);
      });
    });

    const errBox = body.querySelector('#authErrorBox');
    const okBox = body.querySelector('#authSuccessBox');
    const showErr = (msg) => { errBox.textContent = msg; errBox.classList.remove('hidden'); okBox.classList.add('hidden'); };
    const showOk = (msg) => { okBox.textContent = msg; okBox.classList.remove('hidden'); errBox.classList.add('hidden'); };

    const loginForm = body.querySelector('#authLoginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = body.querySelector('#btnAuthSubmit');
        btn.disabled = true; btn.textContent = 'যাচাই হচ্ছে...';
        try {
          await signIn({
            identifier: body.querySelector('#loginIdentifier').value,
            password: body.querySelector('#loginPassword').value
          });
          closeAuthModal();
          toast(`স্বাগতম, ${cloud.profile?.full_name || 'User'}! 🎉`);
          if (cloud.pendingAfterAuth) {
            const fn = cloud.pendingAfterAuth;
            cloud.pendingAfterAuth = null;
            fn();
          } else {
            refreshCurrentView();
          }
        } catch (err) {
          showErr(err.message);
        } finally {
          btn.disabled = false; btn.textContent = 'লগইন করুন →';
        }
      });
    }

    const signupForm = body.querySelector('#authSignupForm');
    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = body.querySelector('#btnAuthSubmit');
        btn.disabled = true; btn.textContent = 'অ্যাকাউন্ট তৈরি হচ্ছে...';
        try {
          const res = await signUp({
            fullName: body.querySelector('#suName').value,
            email: body.querySelector('#suEmail').value,
            phone: body.querySelector('#suPhone').value,
            targetExam: 'All Govt & Job Exams',
            password: body.querySelector('#suPassword').value
          });
          if (res.needsConfirmation) {
            showOk('✅ অ্যাকাউন্ট তৈরি হয়েছে! আপনার Gmail-এ পাঠানো কনফার্মেশন লিংকে ক্লিক করে লগইন করুন।');
          } else {
            closeAuthModal();
            toast(`🎉 স্বাগতম ${cloud.profile?.full_name || ''}! আপনার ফ্রি অ্যাকাউন্ট চালু হয়েছে।`);
            if (cloud.pendingAfterAuth) {
              const fn = cloud.pendingAfterAuth;
              cloud.pendingAfterAuth = null;
              fn();
            } else {
              switchToView('profile');
            }
          }
        } catch (err) {
          showErr(err.message);
        } finally {
          btn.disabled = false; btn.textContent = 'ফ্রি অ্যাকাউন্ট তৈরি করুন →';
        }
      });
    }

    const forgotForm = body.querySelector('#authForgotForm');
    if (forgotForm) {
      forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = body.querySelector('#btnAuthSubmit');
        btn.disabled = true; btn.textContent = 'পাঠানো হচ্ছে...';
        try {
          await sendPasswordReset(body.querySelector('#fgEmail').value);
          showOk('✅ পাসওয়ার্ড রিসেট লিংক আপনার Gmail-এ পাঠানো হয়েছে (ইনবক্স ও স্প্যাম ফোল্ডার চেক করুন)।');
        } catch (err) {
          showErr(err.message);
        } finally {
          btn.disabled = false; btn.textContent = 'রিসেট লিংক পাঠান';
        }
      });
    }
  }

  function updateAuthUI() {
    const slot = document.getElementById('topbarAccountSlot');
    const adminNav = document.getElementById('navAdminBtn');
    const mistakeBadge = document.getElementById('navMistakeCount');

    if (cloud.user && cloud.profile) {
      if (slot) {
        slot.innerHTML = `
          <button class="account-pill" id="btnTopbarProfile" title="My Profile & Exam Dashboard">
            <span class="avatar-dot">${esc(getInitials(cloud.profile.full_name))}</span>
            <span class="account-pill-name">${esc(getShortDisplayName(cloud.profile.full_name))}</span>
            ${cloud.profile.study_streak > 0 ? `<span class="streak-mini">🔥${cloud.profile.study_streak}</span>` : ''}
          </button>
        `;
        slot.querySelector('#btnTopbarProfile')?.addEventListener('click', () => switchToView('profile'));
      }
      if (adminNav) {
        adminNav.classList.toggle('hidden', cloud.profile.role !== 'admin');
      }
      if (mistakeBadge) {
        mistakeBadge.textContent = String(cloud.mistakes.length);
      }
    } else {
      if (slot) {
        slot.innerHTML = `
          <button class="btn btn-primary btn-sm" id="btnTopbarLogin">🔐 Sign In / Sign Up</button>
        `;
        slot.querySelector('#btnTopbarLogin')?.addEventListener('click', () => openAuthModal('login'));
      }
      if (adminNav) adminNav.classList.add('hidden');
    }
    renderNoticeBanner();
  }

  function switchToView(viewName) {
    const btn = document.querySelector(`.nav-item[data-view="${viewName}"]`);
    if (btn) btn.click();
  }

  function refreshCurrentView() {
    const active = document.querySelector('.view-section.active')?.id;
    if (active === 'view-profile') renderProfileView();
    if (active === 'view-custom-exam') renderCustomExamView();
    if (active === 'view-leaderboard') renderLeaderboardView();
    if (active === 'view-mistake-bank') renderCloudMistakeBank();
    if (active === 'view-admin') renderAdminView();
  }

  // ==================== VIEW 11: USER PROFILE & ANALYTICS DASHBOARD ====================
  function renderProfileView() {
    const el = document.getElementById('profileContainer');
    if (!el) return;

    if (!cloud.user || !cloud.profile) {
      el.innerHTML = `
        <div class="guest-wall-card">
          <div class="guest-wall-icon">🎓</div>
          <h2 class="bn-text">অধ্যবসায় — আপনার ব্যক্তিগত স্টাডি ও এক্সাম ড্যাশবোর্ড</h2>
          <p class="bn-text muted" style="max-width:580px;margin:10px auto 20px;">
            ফ্রি অ্যাকাউন্ট খুললে পাবেন: সব ক্যাটাগরির লাইভ OMR ও কাস্টম মডেল টেস্ট, তাৎক্ষণিক রেজাল্ট, কোন সাবজেক্টে দুর্বল তার অ্যানালাইসিস, ক্লাউড Mistake Bank, Daily Streak ও লাইভ Leaderboard!
          </p>
          <div class="row-gap" style="justify-content:center;">
            <button class="btn btn-primary" id="btnProfileGuestSignup">✨ ফ্রি নতুন অ্যাকাউন্ট খুলুন</button>
            <button class="btn btn-outline" id="btnProfileGuestLogin">🔑 লগইন করুন</button>
          </div>
        </div>
      `;
      el.querySelector('#btnProfileGuestSignup')?.addEventListener('click', () => openAuthModal('signup'));
      el.querySelector('#btnProfileGuestLogin')?.addEventListener('click', () => openAuthModal('login'));
      return;
    }

    const p = cloud.profile;
    const attempts = cloud.attempts || [];
    const totalExams = attempts.length;
    const totalQs = attempts.reduce((s, a) => s + (a.total_questions || 0), 0);
    const totalRight = attempts.reduce((s, a) => s + (a.correct_count || 0), 0);
    const totalWrong = attempts.reduce((s, a) => s + (a.wrong_count || 0), 0);
    const totalAttempted = totalRight + totalWrong;
    const overallAcc = totalAttempted > 0 ? ((totalRight / totalAttempted) * 100).toFixed(1) : '0.0';
    const bestScore = attempts.reduce((m, a) => Math.max(m, Number(a.net_score || 0)), 0).toFixed(2);

    // Aggregate Weak-Subject Analyzer
    const subjMap = {};
    attempts.forEach(a => {
      const br = a.subject_breakdown || {};
      Object.entries(br).forEach(([k, v]) => {
        if (!subjMap[k]) subjMap[k] = { right: 0, wrong: 0, total: 0 };
        subjMap[k].right += Number(v.right || 0);
        subjMap[k].wrong += Number(v.wrong || 0);
        subjMap[k].total += Number(v.total || 0);
      });
    });
    const subjStats = Object.entries(subjMap)
      .map(([name, s]) => {
        const att = s.right + s.wrong;
        const pct = att > 0 ? Math.round((s.right / att) * 100) : 0;
        return { name, ...s, pct };
      })
      .sort((a, b) => a.pct - b.pct);

    el.innerHTML = `
      ${p.is_blocked ? `<div class="trap-card">🚫 আপনার অ্যাকাউন্টটি অ্যাডমিন কর্তৃক সাময়িকভাবে স্থগিত করা হয়েছে।</div>` : ''}

      <div class="profile-hero">
        <div class="profile-hero-left">
          <div class="profile-avatar-lg">${esc(getInitials(p.full_name))}</div>
          <div>
            <div class="row-gap">
              <h2 style="margin:0;color:#fff;">${esc(p.full_name)}</h2>
              ${p.role === 'admin' ? `<span class="admin-crown-pill">👑 Admin</span>` : `<span class="student-role-pill">🎓 Student</span>`}
              <span class="streak-pill">🔥 ${p.study_streak || 0} Day Streak</span>
            </div>
            <div class="profile-meta-line">
              <span>📧 ${esc(p.email)}</span>
              ${p.phone ? `<span>📱 ${esc(p.phone)}</span>` : ''}
              <span>🎯 ${esc(p.target_exam)}</span>
              <span>📅 Joined ${esc(formatDateBn(p.created_at).split(',')[0])}</span>
            </div>
          </div>
        </div>
        <div class="row-gap">
          <button class="btn btn-sm btn-light-ghost" id="btnToggleEditProfile">✏️ Edit Profile</button>
          <button class="btn btn-sm btn-danger-ghost" id="btnProfileLogout">🚪 Logout</button>
        </div>
      </div>

      <div id="editProfilePanel" class="card-panel hidden" style="margin-bottom:18px;">
        <h4 style="margin-bottom:10px;">✏️ প্রোফাইল আপডেট করুন</h4>
        <form id="editProfileForm" class="form-grid-3">
          <div>
            <label class="form-label">পূর্ণ নাম</label>
            <input type="text" id="epName" class="text-input" value="${esc(p.full_name)}" required />
          </div>
          <div>
            <label class="form-label">মোবাইল নম্বর</label>
            <input type="tel" id="epPhone" class="text-input" value="${esc(p.phone || '')}" placeholder="017XXXXXXXX" />
          </div>
          <div>
            <label class="form-label">Target Exam</label>
            <select id="epTarget" class="select-input">
              ${['BCS Cadre', 'EEE Power & BCS Tech', 'Bangladesh Bank & Bank', 'IT & CSE Govt/Bank', 'NSI & IBA Faculty', '9th-20th Grade Govt']
                .map(opt => `<option value="${esc(opt)}" ${p.target_exam === opt ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
            </select>
          </div>
          <div style="grid-column:1/-1;" class="row-gap">
            <button type="submit" class="btn btn-primary btn-sm">✓ Save Changes</button>
            <button type="button" class="btn btn-outline btn-sm" id="btnCancelEditProfile">Cancel</button>
          </div>
        </form>
      </div>

      <div class="kpi-6-grid">
        <div class="kpi-card"><div class="kpi-label">মোট পরীক্ষা</div><div class="kpi-val">${totalExams}</div></div>
        <div class="kpi-card"><div class="kpi-label">মোট প্রশ্ন</div><div class="kpi-val">${totalQs}</div></div>
        <div class="kpi-card kpi-green"><div class="kpi-label">সঠিক উত্তর ✅</div><div class="kpi-val">${totalRight}</div></div>
        <div class="kpi-card kpi-red"><div class="kpi-label">ভুল উত্তর ❌</div><div class="kpi-val">${totalWrong}</div></div>
        <div class="kpi-card kpi-blue"><div class="kpi-label">গড় অ্যাকুরেসি</div><div class="kpi-val">${overallAcc}%</div></div>
        <div class="kpi-card kpi-amber"><div class="kpi-label">সর্বোচ্চ স্কোর 🏆</div><div class="kpi-val">${bestScore}</div></div>
      </div>

      <div class="row-gap" style="margin:18px 0;">
        <button class="btn btn-primary" id="btnGoCustomExam">🎯 নতুন কাস্টম মডেল টেস্ট দিন</button>
        <button class="btn btn-accent" id="btnGoMistakes">❌ ভুল প্রশ্ন রিভিশন (${cloud.mistakes.length})</button>
        <button class="btn btn-outline" id="btnGoLeaderboard">🏆 Live Leaderboard দেখুন</button>
        ${p.role === 'admin' ? `<button class="btn btn-outline" id="btnGoAdmin">👑 Admin Panel</button>` : ''}
      </div>

      <div class="card-panel" style="margin-bottom:20px;">
        <h3 class="panel-title">📊 Weak-Subject Analyzer (কোন সাবজেক্টে রিভিশন দরকার)</h3>
        ${subjStats.length === 0 ? `<p class="muted bn-text">পরীক্ষা দেওয়া শুরু করলেই এখানে আপনার সাবজেক্টভিত্তিক শক্তি ও দুর্বলতার গ্রাফ দেখাবে!</p>` : `
          <div class="analyzer-grid">
            ${subjStats.slice(0, 12).map(s => {
              const lvl = s.pct >= 75 ? 'strong' : s.pct >= 50 ? 'mid' : 'weak';
              const tag = s.pct >= 75 ? 'Strong ✅' : s.pct >= 50 ? 'Improving ⚡' : 'Needs Revision ⚠️';
              return `
                <div class="analyzer-row">
                  <div class="analyzer-top">
                    <strong class="bn-text">${esc(s.name)}</strong>
                    <span class="small muted">✅ ${s.right} • ❌ ${s.wrong} • <strong>${s.pct}%</strong> (${tag})</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill ${lvl}" style="width:${s.pct}%"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <div class="card-panel">
        <div class="page-header-row" style="margin-bottom:12px;">
          <h3 class="panel-title" style="margin:0;">📜 আমার সকল পরীক্ষার রেজাল্ট ও হিস্ট্রি (${attempts.length})</h3>
        </div>
        ${attempts.length === 0 ? `<div class="empty-state">এখনো কোনো পরীক্ষা দেননি! <strong>🎯 Custom Model Test</strong> বা <strong>💼 Job Solution Banks (OMR)</strong> থেকে প্রথম পরীক্ষা দিন।</div>` : `
          <div class="table-scroll">
            <table class="blueprint-table" style="margin:0;">
              <thead>
                <tr>
                  <th>তারিখ</th>
                  <th>পরীক্ষার নাম</th>
                  <th>মোট প্রশ্ন</th>
                  <th>সঠিক / ভুল / স্কিপড</th>
                  <th>Net Score</th>
                  <th>Accuracy</th>
                  <th>রিভিউ</th>
                </tr>
              </thead>
              <tbody>
                ${attempts.map((a, idx) => `
                  <tr>
                    <td class="small">${esc(formatDateBn(a.created_at))}</td>
                    <td><strong>${esc(a.exam_title)}</strong><br/><span class="small muted">${esc(a.exam_category)}</span></td>
                    <td>${a.total_questions}</td>
                    <td><span style="color:var(--primary);font-weight:700;">✅ ${a.correct_count}</span> / <span style="color:var(--red);font-weight:700;">❌ ${a.wrong_count}</span> / ⏭ ${a.skipped_count}</td>
                    <td><strong>${a.net_score}</strong></td>
                    <td><strong>${a.accuracy_pct}%</strong></td>
                    <td><button class="btn btn-sm btn-outline btn-review-attempt" data-aidx="${idx}">👁 ভুল/সঠিক দেখুন</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;

    el.querySelector('#btnProfileLogout')?.addEventListener('click', signOut);
    el.querySelector('#btnToggleEditProfile')?.addEventListener('click', () => {
      el.querySelector('#editProfilePanel')?.classList.toggle('hidden');
    });
    el.querySelector('#btnCancelEditProfile')?.addEventListener('click', () => {
      el.querySelector('#editProfilePanel')?.classList.add('hidden');
    });
    el.querySelector('#editProfileForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const newPhone = normalizePhone(el.querySelector('#epPhone').value) || null;
        if (newPhone && (newPhone.length !== 11 || !newPhone.startsWith('01'))) {
          toast('সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (01XXXXXXXXX)।');
          return;
        }
        const updated = await sbFetch(`/rest/v1/profiles?id=eq.${encodeURIComponent(cloud.user.id)}`, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=representation' },
          body: JSON.stringify({
            full_name: el.querySelector('#epName').value.trim(),
            phone: newPhone,
            target_exam: el.querySelector('#epTarget').value
          })
        });
        if (Array.isArray(updated) && updated[0]) cloud.profile = updated[0];
        updateAuthUI();
        renderProfileView();
        toast('✅ প্রোফাইল আপডেট হয়েছে!');
      } catch (err) {
        toast('আপডেট করতে সমস্যা: ' + err.message);
      }
    });

    el.querySelector('#btnGoCustomExam')?.addEventListener('click', () => switchToView('custom-exam'));
    el.querySelector('#btnGoMistakes')?.addEventListener('click', () => switchToView('mistake-bank'));
    el.querySelector('#btnGoLeaderboard')?.addEventListener('click', () => switchToView('leaderboard'));
    el.querySelector('#btnGoAdmin')?.addEventListener('click', () => switchToView('admin'));

    el.querySelectorAll('.btn-review-attempt').forEach(btn => {
      btn.addEventListener('click', () => {
        const att = attempts[Number(btn.dataset.aidx)];
        if (att) openExamReviewModal(att, p.full_name);
      });
    });
  }

  // ==================== EXAM REVIEW & PRINTABLE SCORECARD MODAL ====================
  function openExamReviewModal(attempt, candidateName) {
    const modal = document.getElementById('examReviewModal');
    const body = document.getElementById('examReviewBody');
    if (!modal || !body) return;
    modal.classList.remove('hidden');

    const details = Array.isArray(attempt.answers_detail) ? attempt.answers_detail : [];
    const letters = ['A', 'B', 'C', 'D'];
    let filterMode = 'all';

    function draw() {
      const visible = details.filter(d => {
        if (filterMode === 'wrong') return d.chosen !== null && d.chosen !== d.ans;
        if (filterMode === 'right') return d.chosen === d.ans;
        if (filterMode === 'skipped') return d.chosen === null;
        return true;
      });

      body.innerHTML = `
        <div class="scorecard-box" id="printableScorecard">
          <div class="row-gap" style="justify-content:space-between;margin-bottom:10px;">
            <div>
              <div class="small" style="opacity:0.85;">অধ্যবসায় — Official Exam Scorecard</div>
              <h3 style="margin:2px 0;color:#fff;">${esc(attempt.exam_title)}</h3>
              <div class="small" style="opacity:0.9;">👤 ${esc(candidateName || 'Candidate')} • 📅 ${esc(formatDateBn(attempt.created_at))}</div>
            </div>
            <button class="btn btn-sm btn-light-ghost" id="btnPrintScorecard">🖨 Print / Save PDF</button>
          </div>
          <div class="scorecard-stats">
            <div><span>Net Score</span><strong>${attempt.net_score} / ${attempt.total_questions}</strong></div>
            <div><span>Right ✅</span><strong>${attempt.correct_count}</strong></div>
            <div><span>Wrong ❌</span><strong>${attempt.wrong_count}</strong></div>
            <div><span>Skipped ⏭</span><strong>${attempt.skipped_count}</strong></div>
            <div><span>Accuracy</span><strong>${attempt.accuracy_pct}%</strong></div>
          </div>
        </div>

        <div class="chip-group" style="margin:14px 0;">
          <button class="chip ${filterMode === 'all' ? 'active' : ''}" data-rf="all">All (${details.length})</button>
          <button class="chip ${filterMode === 'wrong' ? 'active' : ''}" data-rf="wrong">❌ Wrong Only (${attempt.wrong_count})</button>
          <button class="chip ${filterMode === 'right' ? 'active' : ''}" data-rf="right">✅ Right (${attempt.correct_count})</button>
          <button class="chip ${filterMode === 'skipped' ? 'active' : ''}" data-rf="skipped">⏭ Skipped (${attempt.skipped_count})</button>
        </div>

        ${visible.length === 0 ? `<div class="empty-state">এই ফিল্টারে কোনো প্রশ্ন নেই।</div>` : visible.map((d, i) => `
          <div class="mcq-card">
            <div class="card-meta-top">
              <span class="bcs-tag">Q${i + 1} • ${esc(d.tag || 'Exam')}</span>
              <span class="small" style="font-weight:700;color:${d.chosen === d.ans ? 'var(--primary)' : d.chosen === null ? 'var(--ink-muted)' : 'var(--red)'};">
                ${d.chosen === d.ans ? '✅ সঠিক' : d.chosen === null ? '⏭ স্কিপড' : '❌ ভুল উত্তর'}
              </span>
            </div>
            <div class="mcq-question">${esc(d.q)}</div>
            <div class="mcq-options">
              ${(d.options || []).map((opt, oi) => {
                let cls = 'mcq-opt';
                if (oi === d.ans) cls += ' is-correct';
                else if (d.chosen === oi) cls += ' is-wrong';
                return `<div class="${cls}" style="cursor:default;"><strong>${letters[oi]}.</strong> ${esc(opt)} ${oi === d.ans ? '✓' : d.chosen === oi ? '✗' : ''}</div>`;
              }).join('')}
            </div>
            ${d.exp ? `<div class="mcq-exp"><strong>ব্যাখ্যা:</strong> ${esc(d.exp)}</div>` : ''}
          </div>
        `).join('')}
      `;

      body.querySelectorAll('[data-rf]').forEach(btn => {
        btn.addEventListener('click', () => { filterMode = btn.dataset.rf; draw(); });
      });
      body.querySelector('#btnPrintScorecard')?.addEventListener('click', () => window.print());
    }
    draw();
  }

  // ==================== VIEW 12: CUSTOM MODEL TEST BUILDER & DAILY CHALLENGE ====================
  async function ensureExamSources() {
    if (!cloud.allCatalog) {
      const res = await fetch('./data/study/catalog.json?v=20261226v26', { cache: 'no-cache' });
      cloud.allCatalog = await res.json();
    }
    if (!cloud.allBanks) {
      const res = await fetch('./data/study/job-solution-banks.json?v=20261226v26', { cache: 'no-cache' });
      cloud.allBanks = await res.json();
    }
  }

  function shuffleArray(arr, seed) {
    const a = [...arr];
    let s = seed || (Date.now() & 0xfffffff);
    const rand = () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor((seed ? rand() : Math.random()) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  async function collectQuestionsForSubjects(subjectIds) {
    await ensureExamSources();
    const subjects = (cloud.allCatalog?.subjects || []).filter(s => subjectIds.includes(s.id));
    const pool = [];
    const seen = new Set();

    await Promise.all(subjects.map(async (s) => {
      try {
        const res = await fetch(`./data/study/${s.file}?v=20261226v26`, { cache: 'no-cache' });
        const data = await res.json();
        (data.topics || []).forEach(t => {
          const tMcqs = t.mcqs || [];
          tMcqs.forEach((m, mi) => {
            const key = hashQuestion(m.q);
            if (!seen.has(key)) {
              seen.add(key);
              pool.push({
                ...m,
                difficulty: classifyDifficulty(m, mi, tMcqs.length),
                tag: m.examTag || m.tag || s.name,
                subjectName: s.name.split('(')[0].trim()
              });
            }
          });
        });
      } catch {}
    }));
    return pool;
  }

  function stopCustomTimer() {
    if (cloud.customExam.interval) {
      clearInterval(cloud.customExam.interval);
      cloud.customExam.interval = null;
    }
  }

  async function startCustomExam({ title, category, subjectIds, count, difficulty = 'all', negMark, timeMin, dailySeed = null }) {
    if (!requireAuth(() => startCustomExam({ title, category, subjectIds, count, difficulty, negMark, timeMin, dailySeed }), 'লাইভ পরীক্ষা দিতে ও রেজাল্ট সেভ করতে অনুগ্রহ করে ফ্রি লগইন করুন!')) {
      return;
    }
    toast('⏳ প্রশ্নপত্র তৈরি হচ্ছে...');
    const pool = await collectQuestionsForSubjects(subjectIds);
    if (pool.length === 0) {
      toast('অন্তত একটি সাবজেক্ট সিলেক্ট করুন।');
      return;
    }
    let picked;
    if (difficulty && difficulty !== 'all') {
      const exact = shuffleArray(pool.filter(q => q.difficulty === difficulty), dailySeed);
      const fallbackOrder = difficulty === 'medium'
        ? pool.filter(q => q.difficulty !== 'medium')
        : [...pool.filter(q => q.difficulty === 'medium'), ...pool.filter(q => q.difficulty !== difficulty && q.difficulty !== 'medium')];
      const merged = [...exact, ...shuffleArray(fallbackOrder, dailySeed)];
      picked = merged.slice(0, Math.min(count, merged.length));
    } else {
      picked = shuffleArray(pool, dailySeed).slice(0, Math.min(count, pool.length));
    }
    stopCustomTimer();
    cloud.customExam.active = true;
    cloud.customExam.submitted = false;
    cloud.customExam.title = title;
    cloud.customExam.category = category;
    cloud.customExam.questions = picked;
    cloud.customExam.answers = {};
    cloud.customExam.negMark = negMark;
    cloud.customExam.timerSec = Math.max(60, Math.round(timeMin * 60));
    cloud.customExam.startTs = Date.now();
    cloud.customExam.lastAttemptId = null;

    cloud.customExam.interval = setInterval(() => {
      cloud.customExam.timerSec--;
      const disp = document.getElementById('customExamTimer');
      if (disp) disp.textContent = '⏱ ' + formatTimeMMSS(cloud.customExam.timerSec);
      if (cloud.customExam.timerSec <= 0) {
        submitCustomExam();
      }
    }, 1000);

    renderCustomExamView();
  }

  async function submitCustomExam() {
    if (cloud.customExam.submitted) return;
    stopCustomTimer();
    cloud.customExam.submitted = true;
    const durationSec = Math.round((Date.now() - cloud.customExam.startTs) / 1000);
    const saved = await saveExamAttempt({
      category: cloud.customExam.category,
      title: cloud.customExam.title,
      questions: cloud.customExam.questions,
      answers: cloud.customExam.answers,
      negMark: cloud.customExam.negMark,
      durationSec
    });
    cloud.customExam.lastAttemptId = saved?.id || null;
    renderCustomExamView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function renderCustomExamView() {
    const el = document.getElementById('customExamContainer');
    if (!el) return;
    await ensureExamSources();
    const ce = cloud.customExam;
    const letters = ['A', 'B', 'C', 'D'];

    if (ce.active) {
      let resultHtml = '';
      if (ce.submitted) {
        let right = 0, wrong = 0, skipped = 0;
        ce.questions.forEach((q, idx) => {
          const ch = ce.answers[idx];
          if (ch === undefined) skipped++;
          else if (ch === q.ans) right++;
          else wrong++;
        });
        const negCut = wrong * ce.negMark;
        const net = Math.max(0, right - negCut).toFixed(2);
        const acc = (right + wrong) > 0 ? ((right / (right + wrong)) * 100).toFixed(1) : '0.0';
        resultHtml = `
          <div class="score-banner">
            <div class="row-gap" style="justify-content:space-between;margin-bottom:8px;">
              <h3 style="margin:0;color:#fff;">🏆 Exam Result Published — ${esc(ce.title)}</h3>
              <div class="row-gap">
                <button class="btn btn-sm btn-light-ghost" id="btnPrintCustomResult">🖨 Print Scorecard</button>
                <button class="btn btn-sm btn-light-ghost" id="btnNewCustomExam">↺ New Exam</button>
              </div>
            </div>
            <div class="scorecard-stats">
              <div><span>Net Score</span><strong>${net} / ${ce.questions.length}</strong></div>
              <div><span>Right ✅</span><strong>${right}</strong></div>
              <div><span>Wrong ❌</span><strong>${wrong}</strong></div>
              <div><span>Skipped ⏭</span><strong>${skipped}</strong></div>
              <div><span>Neg Cut (-${ce.negMark})</span><strong>-${negCut.toFixed(2)}</strong></div>
              <div><span>Accuracy</span><strong>${acc}%</strong></div>
            </div>
            <p class="small" style="opacity:0.92;margin-top:8px;">✅ আপনার রেজাল্ট প্রোফাইলে এবং সব ভুল প্রশ্ন ক্লাউড <strong>Mistake Bank</strong>-এ স্বয়ংক্রিয়ভাবে সেভ হয়েছে!</p>
          </div>
        `;
      }

      el.innerHTML = `
        <div class="row-gap" style="justify-content:space-between;margin-bottom:14px;">
          <button class="btn btn-outline btn-sm" id="btnExitCustomExam">← Back to Exam Builder</button>
          <span class="bcs-tag">${esc(ce.title)} • ${ce.questions.length} Questions</span>
        </div>

        ${!ce.submitted ? `
          <div class="omr-bar">
            <div>📝 <strong>${esc(ce.title)}</strong> • Neg: <strong>-${ce.negMark}</strong> • Answered: <strong>${Object.keys(ce.answers).length}/${ce.questions.length}</strong></div>
            <div class="row-gap">
              <span id="customExamTimer" style="font-weight:800;font-size:15px;">⏱ ${formatTimeMMSS(ce.timerSec)}</span>
              <button class="btn btn-sm btn-primary" id="btnSubmitCustomExam">✓ Submit &amp; Publish Result</button>
            </div>
          </div>
        ` : resultHtml}

        ${ce.questions.map((q, idx) => {
          const chosen = ce.answers[idx];
          const reveal = ce.submitted;
          return `
            <div class="mcq-card">
              <div class="card-meta-top">
                <div class="row-gap">
                  <span class="bcs-tag">Q${idx + 1} • ${esc(q.subjectName || q.tag || 'Exam')}</span>
                  ${diffBadgeHtml(q.difficulty)}
                </div>
                <button class="report-btn-inline" data-rep-idx="${idx}" title="Report issue in this question">🚩 Report</button>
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
                  return `<button class="${cls}" data-cqi="${idx}" data-coi="${oi}" ${reveal ? 'disabled' : ''}>
                    <strong>${letters[oi]}.</strong> ${esc(opt)} ${reveal && oi === q.ans ? ' ✓' : ''}
                  </button>`;
                }).join('')}
              </div>
              ${reveal ? `<div class="mcq-exp"><strong>ব্যাখ্যা / Solution:</strong> ${esc(q.exp)}</div>` : ''}
            </div>
          `;
        }).join('')}

        ${!ce.submitted ? `
          <div style="text-align:center;margin:20px 0;">
            <button class="btn btn-primary" id="btnSubmitCustomExamBottom" style="padding:12px 28px;font-size:15px;">✓ Submit Exam &amp; Publish Result</button>
          </div>
        ` : ''}
      `;

      el.querySelector('#btnExitCustomExam')?.addEventListener('click', () => {
        stopCustomTimer();
        ce.active = false;
        renderCustomExamView();
      });
      el.querySelector('#btnNewCustomExam')?.addEventListener('click', () => {
        stopCustomTimer();
        ce.active = false;
        renderCustomExamView();
      });
      el.querySelector('#btnPrintCustomResult')?.addEventListener('click', () => window.print());
      el.querySelector('#btnSubmitCustomExam')?.addEventListener('click', submitCustomExam);
      el.querySelector('#btnSubmitCustomExamBottom')?.addEventListener('click', submitCustomExam);
      el.querySelectorAll('.mcq-opt[data-cqi]').forEach(btn => {
        btn.addEventListener('click', () => {
          ce.answers[Number(btn.dataset.cqi)] = Number(btn.dataset.coi);
          renderCustomExamView();
        });
      });
      el.querySelectorAll('.report-btn-inline').forEach(btn => {
        btn.addEventListener('click', () => {
          const q = ce.questions[Number(btn.dataset.repIdx)];
          if (q) reportQuestion(ce.title, q.q);
        });
      });
      return;
    }

    // Builder Screen
    const subjects = cloud.allCatalog?.subjects || [];
    const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
    const dailySeed = Number(todayStr.replace(/-/g, ''));

    el.innerHTML = `
      <div class="hero-banner bn-text" style="margin-bottom:20px;">
        <h2>🎯 Live Custom Model Test &amp; Daily Challenge</h2>
        <p>নিজের পছন্দের সাবজেক্ট, প্রশ্ন সংখ্যা ও নেগেটিভ মার্কিং বেছে নিয়ে তাৎক্ষণিক OMR পরীক্ষা দিন — রেজাল্ট ও ভুল প্রশ্ন অটো ক্লাউডে সেভ হবে!</p>
      </div>

      <div class="daily-challenge-card">
        <div>
          <span class="notice-badge">🔥 Daily 10-MCQ Challenge • ${esc(todayStr)}</span>
          <h3 class="bn-text" style="margin:6px 0 4px;">আজকের ১০ প্রশ্নের কুইক চ্যালেঞ্জ (৭ মিনিট)</h3>
          <p class="small muted bn-text">প্রতিদিন এই চ্যালেঞ্জটি দিলে আপনার <strong>🔥 Study Streak</strong> বাড়বে এবং লিডারবোর্ডে র‍্যাংক এগোবে!</p>
        </div>
        <button class="btn btn-primary" id="btnStartDailyChallenge">⚡ Start Today's Challenge →</button>
      </div>

      <div class="card-panel" style="margin-top:18px;">
        <h3 class="panel-title">⚡ ১-ক্লিক রেডিমেড মডেল টেস্ট (Preset Exams)</h3>
        <div class="preset-grid">
          <button class="preset-card" data-preset="bcs-mega">
            <strong>🏛 BCS Mega Mixed (50 Q)</strong>
            <span class="small muted">বাংলা + English + সংবিধান + GK • -0.50 Neg • 35 min</span>
          </button>
          <button class="preset-card" data-preset="bangla-30">
            <strong>🇧🇩 সম্পূর্ণ বাংলা (30 Q)</strong>
            <span class="small muted">বাংলা ১ম + ২য় পত্র • -0.50 Neg • 20 min</span>
          </button>
          <button class="preset-card" data-preset="english-30">
            <strong>📘 Complete English (30 Q)</strong>
            <span class="small muted">English Literature + Grammar • -0.50 Neg • 20 min</span>
          </button>
          <button class="preset-card" data-preset="bd-const-25">
            <strong>🏛️ বাংলাদেশ ও সংবিধান (25 Q)</strong>
            <span class="small muted">ইতিহাস, মুক্তিযুদ্ধ ও ১৫৩ অনুচ্ছেদ • -0.50 Neg • 18 min</span>
          </button>
          <button class="preset-card" data-preset="eee-tech">
            <strong>⚡ EEE Power &amp; BCS Tech (30 Q)</strong>
            <span class="small muted">Circuits, Machines, Power, Electronics • -0.25 Neg • 25 min</span>
          </button>
          <button class="preset-card" data-preset="bank-it">
            <strong>🏦 Bank &amp; IT Combined (30 Q)</strong>
            <span class="small muted">English Medium Bank + CSE/IT • -0.25 Neg • 25 min</span>
          </button>
        </div>
      </div>

      <div class="card-panel" style="margin-top:18px;">
        <h3 class="panel-title">🛠 Custom Exam Builder (নিজের মতো পরীক্ষা সাজান)</h3>
        <p class="small muted bn-text" style="margin-bottom:12px;">নিচে থেকে যেকোনো ১ বা একাধিক সাবজেক্ট টিক দিন:</p>

        <div class="subject-check-grid">
          ${subjects.map(s => {
            const checked = ce.selectedSubjects.includes(s.id);
            return `
              <label class="subj-check-pill ${checked ? 'checked' : ''}">
                <input type="checkbox" class="ce-subj-cb" value="${esc(s.id)}" ${checked ? 'checked' : ''} />
                <span>${esc(s.icon)} ${esc(s.name.split('(')[0].trim())}</span>
              </label>
            `;
          }).join('')}
        </div>

        <div class="form-grid-4" style="margin-top:16px;">
          <div>
            <label class="form-label">প্রশ্ন সংখ্যা (Questions)</label>
            <select id="ceCount" class="select-input">
              ${[10, 20, 30, 50, 100].map(n => `<option value="${n}" ${ce.count === n ? 'selected' : ''}>${n} Questions</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">কঠিনত্ব (Difficulty Level)</label>
            <select id="ceDiff" class="select-input">
              <option value="all" ${ce.difficulty === 'all' ? 'selected' : ''}>🎯 All Mixed (সব স্তর)</option>
              <option value="easy" ${ce.difficulty === 'easy' ? 'selected' : ''}>🟢 Easy (বেসিক ও ফাউন্ডেশন)</option>
              <option value="medium" ${ce.difficulty === 'medium' ? 'selected' : ''}>🟡 Medium (BCS / স্ট্যান্ডার্ড)</option>
              <option value="hard" ${ce.difficulty === 'hard' ? 'selected' : ''}>🔴 Hard (কঠিন ও ট্র্যাপ প্রশ্ন)</option>
            </select>
          </div>
          <div>
            <label class="form-label">নেগেটিভ মার্কিং (Negative Mark)</label>
            <select id="ceNeg" class="select-input">
              <option value="0.5" ${ce.negMark === 0.5 ? 'selected' : ''}>-0.50 (BCS / BPSC Standard)</option>
              <option value="0.25" ${ce.negMark === 0.25 ? 'selected' : ''}>-0.25 (Bank / EEE / NSI)</option>
              <option value="0" ${ce.negMark === 0 ? 'selected' : ''}>0.00 (Practice — No Negative)</option>
            </select>
          </div>
          <div>
            <label class="form-label">সময় (Minutes)</label>
            <select id="ceTime" class="select-input">
              ${[7, 10, 15, 20, 30, 45, 60].map(t => `<option value="${t}" ${ce.timeMin === t ? 'selected' : ''}>${t} Minutes</option>`).join('')}
            </select>
          </div>
        </div>

        <div style="margin-top:16px;" class="row-gap">
          <button class="btn btn-primary" id="btnLaunchCustomExam">🚀 Start Custom Model Test →</button>
          <button class="btn btn-outline btn-sm" id="btnSelectAllBcs">Select All BCS (12)</button>
          <button class="btn btn-outline btn-sm" id="btnClearSubj">Clear All</button>
        </div>
      </div>
    `;

    el.querySelector('#btnStartDailyChallenge')?.addEventListener('click', () => {
      startCustomExam({
        title: `Daily 10-MCQ Challenge (${todayStr})`,
        category: 'daily-challenge',
        subjectIds: ['bn-grammar', 'bn-literature', 'en-grammar', 'en-literature', 'gk-bd-constitution', 'gk-intl', 'math-general', 'general-science', 'bcs-ict', 'mental-ability', 'ethics-governance', 'geo-environment'],
        count: 10,
        negMark: 0.5,
        timeMin: 7,
        dailySeed
      });
    });

    const presetMap = {
      'bcs-mega': { title: 'BCS Mega Mixed Model Test (50 Q)', category: 'bcs-constitution', subjectIds: ['bn-grammar', 'bn-literature', 'en-grammar', 'en-literature', 'gk-bd-constitution', 'gk-intl', 'math-general', 'general-science', 'bcs-ict', 'mental-ability', 'ethics-governance', 'geo-environment'], count: 50, negMark: 0.5, timeMin: 35 },
      'bangla-30': { title: 'সম্পূর্ণ বাংলা মডেল টেস্ট (৩০ প্রশ্ন)', category: 'bcs-constitution', subjectIds: ['bn-grammar', 'bn-literature'], count: 30, negMark: 0.5, timeMin: 20 },
      'english-30': { title: 'Complete English Model Test (30 Q)', category: 'bcs-constitution', subjectIds: ['en-grammar', 'en-literature'], count: 30, negMark: 0.5, timeMin: 20 },
      'bd-const-25': { title: 'বাংলাদেশ ও সংবিধান স্পেশাল টেস্ট (২৫ প্রশ্ন)', category: 'bcs-constitution', subjectIds: ['gk-bd-constitution'], count: 25, negMark: 0.5, timeMin: 18 },
      'eee-tech': { title: 'EEE Power Sector & BCS Tech Test (30 Q)', category: 'eee-power-tech', subjectIds: ['eee-circuits', 'eee-machines', 'eee-power-systems', 'eee-electronics', 'eee-comm-control-digital'], count: 30, negMark: 0.25, timeMin: 25 },
      'bank-it': { title: 'Bangladesh Bank & IT Combined Test (30 Q)', category: 'bb-combined-bank', subjectIds: ['en-grammar', 'bank-math', 'banking-finance', 'it-programming-dsa', 'it-dbms', 'it-networks-security', 'it-os-se'], count: 30, negMark: 0.25, timeMin: 25 }
    };

    el.querySelectorAll('.preset-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const cfg = presetMap[btn.dataset.preset];
        if (cfg) startCustomExam(cfg);
      });
    });

    el.querySelectorAll('.ce-subj-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        ce.selectedSubjects = [...el.querySelectorAll('.ce-subj-cb:checked')].map(c => c.value);
        cb.closest('.subj-check-pill')?.classList.toggle('checked', cb.checked);
      });
    });
    el.querySelector('#ceCount')?.addEventListener('change', e => { ce.count = Number(e.target.value); });
    el.querySelector('#ceDiff')?.addEventListener('change', e => { ce.difficulty = e.target.value; });
    el.querySelector('#ceNeg')?.addEventListener('change', e => { ce.negMark = Number(e.target.value); });
    el.querySelector('#ceTime')?.addEventListener('change', e => { ce.timeMin = Number(e.target.value); });

    el.querySelector('#btnSelectAllBcs')?.addEventListener('click', () => {
      ce.selectedSubjects = subjects.filter(s => s.group === 'BCS Subjects').map(s => s.id);
      renderCustomExamView();
    });
    el.querySelector('#btnClearSubj')?.addEventListener('click', () => {
      ce.selectedSubjects = [];
      renderCustomExamView();
    });
    el.querySelector('#btnLaunchCustomExam')?.addEventListener('click', () => {
      if (!ce.selectedSubjects.length) { toast('অন্তত ১টি সাবজেক্ট সিলেক্ট করুন।'); return; }
      const diffLabelMap = { all: 'Mixed', easy: 'Easy', medium: 'Medium', hard: 'Hard' };
      const diffLbl = diffLabelMap[ce.difficulty] || 'Mixed';
      startCustomExam({
        title: `Custom Model Test (${ce.selectedSubjects.length} Subj • ${diffLbl} • ${ce.count} Q)`,
        category: 'custom-model-test',
        subjectIds: ce.selectedSubjects,
        count: ce.count,
        difficulty: ce.difficulty,
        negMark: ce.negMark,
        timeMin: ce.timeMin
      });
    });
  }

  // ==================== VIEW 13: LIVE LEADERBOARD ====================
  async function renderLeaderboardView() {
    const el = document.getElementById('leaderboardContainer');
    if (!el) return;

    if (!cloud.user) {
      el.innerHTML = `
        <div class="guest-wall-card">
          <div class="guest-wall-icon">🏆</div>
          <h2 class="bn-text">Live Merit List &amp; Leaderboard</h2>
          <p class="bn-text muted" style="max-width:540px;margin:10px auto 20px;">
            প্রতিটি ক্যাটাগরির সেরা পরীক্ষার্থীদের মেধা তালিকা ও নিজের র‍্যাংক দেখতে অনুগ্রহ করে ফ্রি লগইন করুন।
          </p>
          <div class="row-gap" style="justify-content:center;">
            <button class="btn btn-primary" id="btnLbSignup">✨ ফ্রি অ্যাকাউন্ট খুলুন</button>
            <button class="btn btn-outline" id="btnLbLogin">🔑 লগইন করুন</button>
          </div>
        </div>
      `;
      el.querySelector('#btnLbSignup')?.addEventListener('click', () => openAuthModal('signup'));
      el.querySelector('#btnLbLogin')?.addEventListener('click', () => openAuthModal('login'));
      return;
    }

    el.innerHTML = `<div class="empty-state">🏆 Loading Live Leaderboard...</div>`;
    try {
      const rows = await sbFetch('/rest/v1/rpc/get_leaderboard', {
        method: 'POST',
        body: JSON.stringify({ p_category: cloud.leaderboardCat, p_limit: 30 })
      });
      cloud.leaderboard = Array.isArray(rows) ? rows : [];
    } catch (err) {
      el.innerHTML = `<div class="trap-card">লিডারবোর্ড লোড করতে সমস্যা হয়েছে: ${esc(err.message)}</div>`;
      return;
    }

    const cats = [
      { id: 'all', label: '🌐 All Exams' },
      { id: 'bcs-constitution', label: '🏛 BCS & সংবিধান' },
      { id: 'custom-model-test', label: '🎯 Custom Model Test' },
      { id: 'daily-challenge', label: '🔥 Daily Challenge' },
      { id: 'eee-power-tech', label: '⚡ EEE Power' },
      { id: 'bb-combined-bank', label: '🏦 Bank (EN)' },
      { id: 'nsi-iba-petrobangla', label: '🕵️ NSI & IBA' },
      { id: 'it-bank-govt-bank', label: '💻 IT & CSE' },
      { id: 'grade-9-20-noncadre', label: '📋 ৯ম–২০তম গ্রেড' }
    ];

    const list = cloud.leaderboard;
    const medals = ['🥇', '🥈', '🥉'];

    el.innerHTML = `
      <div class="hero-banner bn-text" style="margin-bottom:18px;">
        <h2>🏆 Live Merit List &amp; Leaderboard</h2>
        <p>সর্বোচ্চ নেট স্কোর ও অ্যাকুরেসির ভিত্তিতে ক্যাটাগরিভিত্তিক মেধা তালিকা। (সবার ইমেইল ও মোবাইল ১০০% গোপন থাকে!)</p>
      </div>

      <div class="chip-group" style="margin-bottom:18px;">
        ${cats.map(c => `<button class="chip ${cloud.leaderboardCat === c.id ? 'active' : ''}" data-lbcat="${esc(c.id)}">${esc(c.label)}</button>`).join('')}
      </div>

      ${list.length === 0 ? `<div class="empty-state">এই ক্যাটাগরিতে এখনো কেউ পরীক্ষা দেয়নি — প্রথম পরীক্ষা দিয়ে ১ম স্থান দখল করুন! 🚀</div>` : `
        <div class="podium-3-grid">
          ${list.slice(0, 3).map((r, i) => `
            <div class="podium-card rank-${i + 1}">
              <div class="podium-medal">${medals[i]}</div>
              <div class="podium-name">${esc(r.display_name)}</div>
              <div class="small muted">${esc(r.target_exam)}</div>
              <div class="podium-score">${r.best_score} pts</div>
              <div class="small">Accuracy: <strong>${r.avg_accuracy}%</strong> • Exams: <strong>${r.exams_taken}</strong> • 🔥${r.study_streak || 0}</div>
            </div>
          `).join('')}
        </div>

        <div class="card-panel" style="margin-top:16px;">
          <div class="table-scroll">
            <table class="blueprint-table" style="margin:0;">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Candidate Name</th>
                  <th>Target Track</th>
                  <th>Exams</th>
                  <th>Total Right</th>
                  <th>Best Score</th>
                  <th>Avg Accuracy</th>
                  <th>Streak</th>
                </tr>
              </thead>
              <tbody>
                ${list.map((r, i) => `
                  <tr>
                    <td><strong>${i < 3 ? medals[i] : '#' + (i + 1)}</strong></td>
                    <td><strong>${esc(r.display_name)}</strong></td>
                    <td class="small">${esc(r.target_exam)}</td>
                    <td>${r.exams_taken}</td>
                    <td>✅ ${r.total_correct}</td>
                    <td><strong>${r.best_score}</strong></td>
                    <td><strong>${r.avg_accuracy}%</strong></td>
                    <td>🔥 ${r.study_streak || 0}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;

    el.querySelectorAll('[data-lbcat]').forEach(btn => {
      btn.addEventListener('click', () => {
        cloud.leaderboardCat = btn.dataset.lbcat;
        renderLeaderboardView();
      });
    });
  }

  // ==================== VIEW 10 (UPGRADED): CLOUD MISTAKE BANK + RE-TEST ====================
  function renderCloudMistakeBank() {
    const el = document.getElementById('mistakeBankContainer');
    if (!el) return;

    if (!cloud.user) {
      el.innerHTML = `
        <div class="guest-wall-card">
          <div class="guest-wall-icon">❌</div>
          <h2 class="bn-text">Cloud Mistake Bank (ভুল প্রশ্ন ব্যাংক)</h2>
          <p class="bn-text muted" style="max-width:560px;margin:10px auto 20px;">
            পরীক্ষায় যেসব প্রশ্ন ভুল করবেন সেগুলো অটোমেটিক আপনার অ্যাকাউন্টে জমা থাকবে — যেন যেকোনো সময় মোবাইল বা পিসি থেকে শুধু ভুল প্রশ্নগুলো আবার পড়ে রি-টেস্ট দিতে পারেন!
          </p>
          <div class="row-gap" style="justify-content:center;">
            <button class="btn btn-primary" id="btnMbSignup">✨ ফ্রি অ্যাকাউন্ট খুলুন</button>
            <button class="btn btn-outline" id="btnMbLogin">🔑 লগইন করুন</button>
          </div>
        </div>
      `;
      el.querySelector('#btnMbSignup')?.addEventListener('click', () => openAuthModal('signup'));
      el.querySelector('#btnMbLogin')?.addEventListener('click', () => openAuthModal('login'));
      return;
    }

    const list = cloud.mistakes || [];
    const letters = ['A', 'B', 'C', 'D'];
    const rt = cloud.mistakeRetest;

    if (rt.active) {
      let scoreHtml = '';
      if (rt.submitted) {
        let right = 0, wrong = 0;
        rt.questions.forEach((m, idx) => {
          if (rt.answers[idx] === m.correct_ans) right++;
          else wrong++;
        });
        scoreHtml = `
          <div class="score-banner">
            <h3 style="margin:0 0 6px;color:#fff;">🔁 Mistake Re-Test Complete!</h3>
            <div>✅ Mastered This Round: <strong>${right} / ${rt.questions.length}</strong> &nbsp;|&nbsp; ❌ Still Need Revision: <strong>${wrong}</strong></div>
            <div class="row-gap" style="margin-top:10px;">
              <button class="btn btn-sm btn-light-ghost" id="btnMarkRightMastered">✓ Mark All ${right} Correct Answers as Mastered</button>
              <button class="btn btn-sm btn-light-ghost" id="btnExitRetest">← Back to Mistake Bank</button>
            </div>
          </div>
        `;
      }

      el.innerHTML = `
        <div class="row-gap" style="justify-content:space-between;margin-bottom:14px;">
          <button class="btn btn-outline btn-sm" id="btnExitRetestTop">← Back to Mistake Bank</button>
          ${!rt.submitted ? `<button class="btn btn-primary btn-sm" id="btnSubmitRetest">✓ Submit Re-Test</button>` : ''}
        </div>
        ${scoreHtml}
        ${rt.questions.map((m, idx) => {
          const chosen = rt.answers[idx];
          const reveal = rt.submitted;
          return `
            <div class="mcq-card">
              <div class="card-meta-top"><span class="bcs-tag">Q${idx + 1} • ${esc(m.source_tag || m.subject_name)}</span></div>
              <div class="mcq-question">${esc(m.question_text)}</div>
              <div class="mcq-options">
                ${(m.options || []).map((opt, oi) => {
                  let cls = 'mcq-opt';
                  if (reveal) {
                    if (oi === m.correct_ans) cls += ' is-correct';
                    else if (chosen === oi) cls += ' is-wrong';
                  } else if (chosen === oi) cls += ' is-selected';
                  return `<button class="${cls}" data-rqi="${idx}" data-roi="${oi}" ${reveal ? 'disabled' : ''}>
                    <strong>${letters[oi]}.</strong> ${esc(opt)} ${reveal && oi === m.correct_ans ? '✓' : ''}
                  </button>`;
                }).join('')}
              </div>
              ${reveal ? `<div class="mcq-exp"><strong>ব্যাখ্যা:</strong> ${esc(m.explanation)}</div>` : ''}
            </div>
          `;
        }).join('')}
      `;

      const exit = () => { rt.active = false; renderCloudMistakeBank(); };
      el.querySelector('#btnExitRetestTop')?.addEventListener('click', exit);
      el.querySelector('#btnExitRetest')?.addEventListener('click', exit);
      el.querySelector('#btnSubmitRetest')?.addEventListener('click', () => { rt.submitted = true; renderCloudMistakeBank(); });
      el.querySelectorAll('.mcq-opt[data-rqi]').forEach(btn => {
        btn.addEventListener('click', () => {
          rt.answers[Number(btn.dataset.rqi)] = Number(btn.dataset.roi);
          renderCloudMistakeBank();
        });
      });
      el.querySelector('#btnMarkRightMastered')?.addEventListener('click', async () => {
        const rightIds = rt.questions.filter((m, idx) => rt.answers[idx] === m.correct_ans).map(m => m.id);
        for (const id of rightIds) {
          try {
            await sbFetch(`/rest/v1/mistake_bank?id=eq.${encodeURIComponent(id)}`, {
              method: 'PATCH',
              headers: { 'Prefer': 'return=minimal' },
              body: JSON.stringify({ mastered: true })
            });
          } catch {}
        }
        cloud.mistakes = cloud.mistakes.filter(m => !rightIds.includes(m.id));
        updateAuthUI();
        rt.active = false;
        renderCloudMistakeBank();
        toast(`✅ ${rightIds.length}টি প্রশ্ন Mastered হিসেবে চিহ্নিত হয়েছে!`);
      });
      return;
    }

    el.innerHTML = `
      <div class="page-header-row">
        <div>
          <h2>❌ Cloud Mistake Bank (${list.length} ভুল প্রশ্ন)</h2>
          <p class="muted bn-text">আপনার সব পরীক্ষার ভুল প্রশ্ন এখানে ক্লাউডে সংরক্ষিত আছে। প্রতিটি ব্যাখ্যা পড়ে নিন অথবা ভুল প্রশ্নগুলো নিয়ে রি-টেস্ট দিন!</p>
        </div>
        ${list.length > 0 ? `<button class="btn btn-primary" id="btnStartMistakeRetest">🔁 Re-Test Only My Mistakes (${Math.min(20, list.length)})</button>` : ''}
      </div>

      ${list.length === 0 ? `<div class="empty-state">🎉 কোনো অমীমাংসিত ভুল প্রশ্ন নেই! <strong>🎯 Custom Model Test</strong> বা <strong>💼 Job Solution Banks</strong>-এ পরীক্ষা দিন।</div>` : list.map((m) => `
        <div class="mcq-card">
          <div class="card-meta-top">
            <span class="bcs-tag">${esc(m.subject_name || m.source_tag || 'Exam')}</span>
            <button class="btn btn-sm btn-outline btn-master-mistake" data-mid="${esc(m.id)}">✓ Mastered (Remove)</button>
          </div>
          <div class="mcq-question">${esc(m.question_text)}</div>
          <div class="mcq-options">
            ${(m.options || []).map((opt, oi) => {
              let cls = 'mcq-opt';
              if (oi === m.correct_ans) cls += ' is-correct';
              else if (m.chosen_ans === oi) cls += ' is-wrong';
              return `<div class="${cls}" style="cursor:default;"><strong>${letters[oi]}.</strong> ${esc(opt)} ${oi === m.correct_ans ? '✓' : m.chosen_ans === oi ? '✗ (আপনার উত্তর)' : ''}</div>`;
            }).join('')}
          </div>
          <div class="mcq-exp"><strong>ব্যাখ্যা:</strong> ${esc(m.explanation)}</div>
        </div>
      `).join('')}
    `;

    el.querySelector('#btnStartMistakeRetest')?.addEventListener('click', () => {
      rt.active = true;
      rt.submitted = false;
      rt.questions = shuffleArray(list).slice(0, 20);
      rt.answers = {};
      renderCloudMistakeBank();
    });

    el.querySelectorAll('.btn-master-mistake').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.mid;
        try {
          await sbFetch(`/rest/v1/mistake_bank?id=eq.${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: { 'Prefer': 'return=minimal' },
            body: JSON.stringify({ mastered: true })
          });
          cloud.mistakes = cloud.mistakes.filter(x => x.id !== id);
          updateAuthUI();
          renderCloudMistakeBank();
          toast('✅ প্রশ্নটি Mastered হিসেবে সরানো হয়েছে!');
        } catch (err) {
          toast('সমস্যা: ' + err.message);
        }
      });
    });
  }

  // ==================== VIEW 14: ADMIN PANEL (OWNER ONLY — RLS ENFORCED) ====================
  async function loadAdminData() {
    const [users, attempts, notices, reports] = await Promise.all([
      sbFetch('/rest/v1/profiles?order=created_at.desc&limit=500'),
      sbFetch('/rest/v1/exam_attempts?order=created_at.desc&limit=300'),
      sbFetch('/rest/v1/notices?order=created_at.desc&limit=50'),
      sbFetch('/rest/v1/question_reports?order=created_at.desc&limit=100')
    ]);
    cloud.adminUsers = Array.isArray(users) ? users : [];
    cloud.adminAttempts = Array.isArray(attempts) ? attempts : [];
    cloud.adminNotices = Array.isArray(notices) ? notices : [];
    cloud.adminReports = Array.isArray(reports) ? reports : [];
  }

  async function renderAdminView() {
    const el = document.getElementById('adminContainer');
    if (!el) return;

    if (!cloud.user || cloud.profile?.role !== 'admin') {
      el.innerHTML = `<div class="trap-card">🔒 Access Denied — এই প্যানেলটি শুধুমাত্র সাইটের অ্যাডমিনের জন্য সংরক্ষিত।</div>`;
      return;
    }

    el.innerHTML = `<div class="empty-state">👑 Loading Admin Dashboard...</div>`;
    try {
      await loadAdminData();
    } catch (err) {
      el.innerHTML = `<div class="trap-card">Admin data লোড করতে সমস্যা হয়েছে: ${esc(err.message)}</div>`;
      return;
    }

    drawAdminUI();
  }

  function drawAdminUI() {
    const el = document.getElementById('adminContainer');
    if (!el) return;

    const users = cloud.adminUsers;
    const attempts = cloud.adminAttempts;
    const reports = cloud.adminReports;
    const notices = cloud.adminNotices;
    const userById = Object.fromEntries(users.map(u => [u.id, u]));

    // Per-user exam aggregates
    const statsByUser = {};
    attempts.forEach(a => {
      if (!statsByUser[a.user_id]) statsByUser[a.user_id] = { count: 0, right: 0, wrong: 0, best: 0, accSum: 0 };
      const st = statsByUser[a.user_id];
      st.count++;
      st.right += a.correct_count || 0;
      st.wrong += a.wrong_count || 0;
      st.best = Math.max(st.best, Number(a.net_score || 0));
      st.accSum += Number(a.accuracy_pct || 0);
    });

    const openReports = reports.filter(r => r.status === 'open').length;
    const avgPlatformAcc = attempts.length
      ? (attempts.reduce((s, a) => s + Number(a.accuracy_pct || 0), 0) / attempts.length).toFixed(1)
      : '0.0';

    const q = cloud.adminSearch.trim().toLowerCase();
    const filteredUsers = users.filter(u => !q || `${u.full_name} ${u.email} ${u.phone || ''} ${u.target_exam}`.toLowerCase().includes(q));
    const filteredAttempts = attempts.filter(a => {
      const u = userById[a.user_id];
      return !q || `${u?.full_name || ''} ${u?.email || ''} ${a.exam_title} ${a.exam_category}`.toLowerCase().includes(q);
    });

    el.innerHTML = `
      <div class="hero-banner" style="background:linear-gradient(135deg,#1e1b4b,#0f766e);margin-bottom:18px;">
        <div class="row-gap" style="justify-content:space-between;">
          <div>
            <h2>👑 Owner Admin Panel — অধ্যবসায়</h2>
            <p>সকল রেজিস্টার্ড ইউজার, প্রোফাইল, পরীক্ষার রেজাল্ট, নোটিশ বোর্ড ও রিপোর্ট — সম্পূর্ণ রিয়েল-টাইম কন্ট্রোল।</p>
          </div>
          <button class="btn btn-sm btn-light-ghost" id="btnRefreshAdmin">↻ Refresh Data</button>
        </div>
      </div>

      <div class="kpi-6-grid" style="margin-bottom:18px;">
        <div class="kpi-card"><div class="kpi-label">মোট ইউজার 👥</div><div class="kpi-val">${users.length}</div></div>
        <div class="kpi-card"><div class="kpi-label">মোট পরীক্ষা 📝</div><div class="kpi-val">${attempts.length}</div></div>
        <div class="kpi-card kpi-blue"><div class="kpi-label">গড় অ্যাকুরেসি</div><div class="kpi-val">${avgPlatformAcc}%</div></div>
        <div class="kpi-card kpi-amber"><div class="kpi-label">Open Reports 🚩</div><div class="kpi-val">${openReports}</div></div>
        <div class="kpi-card kpi-green"><div class="kpi-label">Active Notices 📢</div><div class="kpi-val">${notices.filter(n => n.is_active).length}</div></div>
        <div class="kpi-card kpi-red"><div class="kpi-label">Blocked Users 🚫</div><div class="kpi-val">${users.filter(u => u.is_blocked).length}</div></div>
      </div>

      <div class="row-gap" style="justify-content:space-between;margin-bottom:14px;">
        <div class="chip-group">
          <button class="chip ${cloud.adminTab === 'users' ? 'active' : ''}" data-atab="users">👥 All Users (${users.length})</button>
          <button class="chip ${cloud.adminTab === 'attempts' ? 'active' : ''}" data-atab="attempts">📊 All Exam Results (${attempts.length})</button>
          <button class="chip ${cloud.adminTab === 'notices' ? 'active' : ''}" data-atab="notices">📢 Notice Board (${notices.length})</button>
          <button class="chip ${cloud.adminTab === 'reports' ? 'active' : ''}" data-atab="reports">🚩 Question Reports (${openReports})</button>
        </div>
        <input type="text" id="adminSearchInput" class="text-input" style="max-width:260px;" value="${esc(cloud.adminSearch)}" placeholder="Search name, email, phone..." />
      </div>

      ${cloud.adminTab === 'users' ? `
        <div class="card-panel">
          <div class="table-scroll">
            <table class="blueprint-table" style="margin:0;">
              <thead>
                <tr>
                  <th>ইউজার ও প্রোফাইল</th>
                  <th>মোবাইল ও টার্গেট</th>
                  <th>যোগদান</th>
                  <th>পরীক্ষা ও স্কোর</th>
                  <th>রাইট / ভুল</th>
                  <th>অবস্থা</th>
                  <th>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                ${filteredUsers.map(u => {
                  const st = statsByUser[u.id] || { count: 0, right: 0, wrong: 0, best: 0, accSum: 0 };
                  const avgAcc = st.count ? (st.accSum / st.count).toFixed(1) : '0.0';
                  return `
                    <tr>
                      <td>
                        <strong>${esc(u.full_name)}</strong> ${u.role === 'admin' ? '<span class="bcs-tag">👑 Admin</span>' : ''}<br/>
                        <span class="small muted">${esc(u.email)}</span>
                      </td>
                      <td>
                        <span>📱 ${esc(u.phone || '—')}</span><br/>
                        <span class="small muted">🎯 ${esc(u.target_exam)}</span>
                      </td>
                      <td class="small">${esc(formatDateBn(u.created_at))}<br/>🔥 Streak: ${u.study_streak || 0}</td>
                      <td><strong>${st.count}</strong> exams<br/><span class="small">Best: ${st.best.toFixed(2)} • Avg: ${avgAcc}%</span></td>
                      <td><span style="color:var(--primary);font-weight:700;">✅ ${st.right}</span> / <span style="color:var(--red);font-weight:700;">❌ ${st.wrong}</span></td>
                      <td>${u.is_blocked ? '<span class="wrong-pill" style="text-decoration:none;">Blocked</span>' : '<span class="syn-pill">Active</span>'}</td>
                      <td>
                        <div class="row-gap">
                          <button class="btn btn-sm btn-outline btn-admin-user-exams" data-uid="${esc(u.id)}">👁 Exams</button>
                          ${u.role !== 'admin' ? `
                            <button class="btn btn-sm btn-outline btn-admin-block" data-uid="${esc(u.id)}" data-blk="${u.is_blocked ? '1' : '0'}">
                              ${u.is_blocked ? '✅ Unblock' : '🚫 Block'}
                            </button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : cloud.adminTab === 'attempts' ? `
        <div class="card-panel">
          <div class="table-scroll">
            <table class="blueprint-table" style="margin:0;">
              <thead>
                <tr>
                  <th>সময়</th>
                  <th>ইউজার</th>
                  <th>পরীক্ষা</th>
                  <th>সঠিক / ভুল / স্কিপ</th>
                  <th>Net Score</th>
                  <th>Accuracy</th>
                  <th>রিভিউ</th>
                </tr>
              </thead>
              <tbody>
                ${filteredAttempts.map((a, idx) => {
                  const u = userById[a.user_id];
                  return `
                    <tr>
                      <td class="small">${esc(formatDateBn(a.created_at))}</td>
                      <td><strong>${esc(u?.full_name || 'Unknown')}</strong><br/><span class="small muted">${esc(u?.phone || u?.email || '')}</span></td>
                      <td><strong>${esc(a.exam_title)}</strong><br/><span class="small muted">${esc(a.exam_category)}</span></td>
                      <td>✅ ${a.correct_count} / ❌ ${a.wrong_count} / ⏭ ${a.skipped_count}</td>
                      <td><strong>${a.net_score} / ${a.total_questions}</strong></td>
                      <td><strong>${a.accuracy_pct}%</strong></td>
                      <td><button class="btn btn-sm btn-outline btn-admin-review-att" data-faidx="${idx}">👁 Details</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : cloud.adminTab === 'notices' ? `
        <div class="card-panel" style="margin-bottom:16px;">
          <h4 style="margin-bottom:10px;">📢 নতুন নোটিশ পাবলিশ করুন (সব ইউজারের হোমপেজে দেখাবে)</h4>
          <form id="adminNoticeForm" class="auth-form">
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">শিরোনাম (Title)</label>
                <input type="text" id="ntTitle" class="text-input" placeholder="যেমন: শুক্রবার রাত ৯টায় ২০০ নম্বরের BCS মডেল টেস্ট!" required />
              </div>
              <div class="form-group">
                <label class="form-label">ব্যাজ (Badge)</label>
                <input type="text" id="ntBadge" class="text-input" value="Live Exam Notice" required />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">বিস্তারিত বার্তা</label>
              <textarea id="ntBody" class="note-textarea" style="min-height:76px;" placeholder="নোটিশের বিস্তারিত লিখুন..." required></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">📢 Publish Notice</button>
          </form>
        </div>
        <div class="card-panel">
          ${notices.map(n => `
            <div class="written-card" style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
              <div>
                <span class="bcs-tag">${esc(n.badge)}</span>
                <span class="small muted" style="margin-left:8px;">${esc(formatDateBn(n.created_at))}</span>
                <div style="font-weight:700;margin-top:4px;">${esc(n.title)}</div>
                <div class="small muted bn-text">${esc(n.body)}</div>
              </div>
              <div class="row-gap">
                <button class="btn btn-sm btn-outline btn-toggle-notice" data-nid="${esc(n.id)}" data-act="${n.is_active ? '1' : '0'}">${n.is_active ? '⏸ Hide' : '▶ Show'}</button>
                <button class="btn btn-sm btn-outline btn-del-notice" data-nid="${esc(n.id)}">🗑</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="card-panel">
          ${reports.length === 0 ? `<div class="empty-state">কোনো প্রশ্ন রিপোর্ট আসেনি।</div>` : reports.map(r => {
            const u = userById[r.user_id];
            return `
              <div class="written-card">
                <div class="card-meta-top">
                  <span class="bcs-tag">${esc(r.source_label)} • ${esc(r.status.toUpperCase())}</span>
                  <span class="small muted">👤 ${esc(u?.full_name || 'User')} • ${esc(formatDateBn(r.created_at))}</span>
                </div>
                <div style="font-weight:700;margin:6px 0;">Q: ${esc(r.question_text)}</div>
                <div class="trap-card" style="margin:6px 0;"><strong>User Issue:</strong> ${esc(r.issue_note)}</div>
                <div class="row-gap" style="margin-top:8px;">
                  <button class="btn btn-sm btn-primary btn-rep-status" data-rid="${esc(r.id)}" data-st="resolved">✓ Mark Resolved</button>
                  <button class="btn btn-sm btn-outline btn-rep-status" data-rid="${esc(r.id)}" data-st="dismissed">✕ Dismiss</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;

    el.querySelector('#btnRefreshAdmin')?.addEventListener('click', renderAdminView);
    el.querySelectorAll('[data-atab]').forEach(btn => {
      btn.addEventListener('click', () => { cloud.adminTab = btn.dataset.atab; drawAdminUI(); });
    });
    el.querySelector('#adminSearchInput')?.addEventListener('input', (e) => {
      cloud.adminSearch = e.target.value;
      drawAdminUI();
    });

    el.querySelectorAll('.btn-admin-block').forEach(btn => {
      btn.addEventListener('click', async () => {
        const uid = btn.dataset.uid;
        const nextBlk = btn.dataset.blk !== '1';
        await sbFetch(`/rest/v1/profiles?id=eq.${encodeURIComponent(uid)}`, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=minimal' },
          body: JSON.stringify({ is_blocked: nextBlk })
        });
        toast(nextBlk ? '🚫 ইউজার ব্লক করা হয়েছে।' : '✅ ইউজার আনব্লক করা হয়েছে।');
        renderAdminView();
      });
    });

    el.querySelectorAll('.btn-admin-user-exams').forEach(btn => {
      btn.addEventListener('click', () => {
        const u = userById[btn.dataset.uid];
        cloud.adminSearch = u?.email || u?.full_name || '';
        cloud.adminTab = 'attempts';
        drawAdminUI();
      });
    });

    el.querySelectorAll('.btn-admin-review-att').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = filteredAttempts[Number(btn.dataset.faidx)];
        const u = userById[a?.user_id];
        if (a) openExamReviewModal(a, u?.full_name || 'Candidate');
      });
    });

    el.querySelector('#adminNoticeForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      await sbFetch('/rest/v1/notices', {
        method: 'POST',
        headers: { 'Prefer': 'return=minimal' },
        body: JSON.stringify({
          title: el.querySelector('#ntTitle').value.trim(),
          badge: el.querySelector('#ntBadge').value.trim() || 'Notice',
          body: el.querySelector('#ntBody').value.trim(),
          created_by: cloud.user.id,
          is_active: true
        })
      });
      localStorage.removeItem(DISMISSED_NOTICE_KEY);
      toast('📢 নতুন নোটিশ লাইভ হয়ে গেছে!');
      await loadPublicNotices();
      renderAdminView();
    });

    el.querySelectorAll('.btn-toggle-notice').forEach(btn => {
      btn.addEventListener('click', async () => {
        await sbFetch(`/rest/v1/notices?id=eq.${encodeURIComponent(btn.dataset.nid)}`, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=minimal' },
          body: JSON.stringify({ is_active: btn.dataset.act !== '1' })
        });
        await loadPublicNotices();
        renderAdminView();
      });
    });

    el.querySelectorAll('.btn-del-notice').forEach(btn => {
      btn.addEventListener('click', async () => {
        await sbFetch(`/rest/v1/notices?id=eq.${encodeURIComponent(btn.dataset.nid)}`, { method: 'DELETE' });
        await loadPublicNotices();
        renderAdminView();
      });
    });

    el.querySelectorAll('.btn-rep-status').forEach(btn => {
      btn.addEventListener('click', async () => {
        await sbFetch(`/rest/v1/question_reports?id=eq.${encodeURIComponent(btn.dataset.rid)}`, {
          method: 'PATCH',
          headers: { 'Prefer': 'return=minimal' },
          body: JSON.stringify({ status: btn.dataset.st })
        });
        toast('✅ রিপোর্ট স্ট্যাটাস আপডেট হয়েছে।');
        renderAdminView();
      });
    });
  }

  // ==================== BOOT & WIRE GLOBAL API ====================
  function bindGlobalEvents() {
    document.getElementById('btnCloseAuthModal')?.addEventListener('click', closeAuthModal);
    document.getElementById('authModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'authModal') closeAuthModal();
    });
    document.getElementById('btnCloseReviewModal')?.addEventListener('click', () => {
      document.getElementById('examReviewModal')?.classList.add('hidden');
    });
    document.getElementById('examReviewModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'examReviewModal') document.getElementById('examReviewModal').classList.add('hidden');
    });

    // Global Reading Font Size Cycle (Normal -> Large -> XL)
    const FONT_KEY = 'bcs_hub_font_scale_v1';
    const scales = ['md', 'lg', 'xl'];
    const labels = { md: 'Normal (100%)', lg: 'Large (+10%)', xl: 'Extra Large (+20%)' };
    const applyFontScale = (val) => {
      const clean = scales.includes(val) ? val : 'md';
      document.documentElement.setAttribute('data-font-size', clean);
      const btn = document.getElementById('btnFontScale');
      if (btn) btn.textContent = clean === 'md' ? 'Aa' : clean === 'lg' ? 'Aa+' : 'Aa++';
      try { localStorage.setItem(FONT_KEY, clean); } catch {}
    };
    applyFontScale(localStorage.getItem(FONT_KEY) || 'md');
    document.getElementById('btnFontScale')?.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-font-size') || 'md';
      const next = scales[(scales.indexOf(cur) + 1) % scales.length];
      applyFontScale(next);
      toast(`🔤 ফন্ট সাইজ: ${labels[next]}`);
    });

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = btn.dataset.view;
        if (v === 'profile') renderProfileView();
        if (v === 'custom-exam') renderCustomExamView();
        if (v === 'leaderboard') renderLeaderboardView();
        if (v === 'mistake-bank') renderCloudMistakeBank();
        if (v === 'admin') renderAdminView();
      });
    });
  }

  async function init() {
    bindGlobalEvents();
    const saved = loadSavedSession();
    if (saved) {
      cloud.session = saved;
      cloud.user = saved.user || null;
      const ok = await refreshSessionIfNeeded();
      if (ok) {
        await loadProfileAndData();
        refreshCurrentView();
      }
    }
    updateAuthUI();
    await loadPublicNotices();
  }

  window.BCSCloud = {
    isLoggedIn: () => Boolean(cloud.user),
    getProfile: () => cloud.profile,
    requireAuth,
    openAuthModal,
    saveExamAttempt,
    saveSingleMistake,
    syncMasteredTopics,
    reportQuestion,
    renderCloudMistakeBank,
    openExamReviewModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
