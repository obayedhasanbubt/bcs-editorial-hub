// 100% Free Study Engine:
// 1) Smart Local BCS Analyzer (zero API key, instant)
// 2) Free Live Translation & Dictionary Lookup (Free Dictionary API + Google GTX endpoint)
// 3) Optional Free-Tier Gemini / Groq AI Deep Study Note Generator (user supplies own free key)

const { BUILTIN_DICTIONARY } = require('./dictionary');

const CATEGORY_RULES = [
  {
    tag: 'Economy & Banking',
    keywords: ['inflation', 'gdp', 'bank', 'budget', 'remittance', 'export', 'import', 'ldc', 'imf', 'world bank', 'tariff', 'monetary', 'fiscal', 'debt', 'currency', 'taka', 'trade', 'অর্থনীতি', 'ব্যাংক', 'মুদ্রাস্ফীতি', 'রপ্তানি', 'বাজেট', 'রেমিট্যান্স', 'ঋণ', 'রাজস্ব']
  },
  {
    tag: 'International Affairs',
    keywords: ['geopolitics', 'diplomacy', 'united nations', 'un ', 'indo-pacific', 'middle east', 'gaza', 'ukraine', 'china', 'india', 'usa', 'europe', 'brics', 'treaty', 'sanction', 'nato', 'foreign policy', 'আন্তর্জাতিক', 'কূটনীতি', 'ভূরাজনীতি', 'জাতিসংঘ']
  },
  {
    tag: 'Environment & Climate',
    keywords: ['climate', 'cop', 'carbon', 'emission', 'sundarbans', 'river', 'flood', 'cyclone', 'renewable', 'solar', 'pollution', 'air quality', 'heatwave', 'biodiversity', 'জলবায়ু', 'পরিবেশ', 'নদী', 'সুন্দরবন', 'দূষণ']
  },
  {
    tag: 'Governance & Law',
    keywords: ['constitution', 'judiciary', 'reform', 'parliament', 'election', 'accountability', 'corruption', 'human rights', 'governance', 'democracy', 'rule of law', 'administration', 'সংবিধান', 'সুশাসন', 'সংস্কার', 'বিচার', 'দুর্নীতি', 'আইন', 'গণতন্ত্র']
  },
  {
    tag: 'Science & ICT',
    keywords: ['artificial intelligence', 'ai ', 'cyber', 'digital', 'semiconductor', 'space', '4ir', 'automation', 'algorithm', 'quantum', 'tech', 'data privacy', 'প্রযুক্তি', 'কৃত্রিম বুদ্ধিমত্তা', 'সাইবার', 'ডিজিটাল']
  },
  {
    tag: 'Society & Education',
    keywords: ['education', 'university', 'health', 'youth', 'unemployment', 'women', 'gender', 'urban', 'traffic', 'poverty', 'skill', 'শিক্ষা', 'স্বাস্থ্য', 'বেকারত্ব', 'কর্মসংস্থান', 'নারী', 'সমাজ']
  },
  {
    tag: 'Bangladesh Affairs',
    keywords: ['bangladesh', 'dhaka', 'chattogram', 'rohingya', 'padma', 'rmg', 'garment', 'bangladesh bank', 'nbr', 'বাংলাদেশ', 'ঢাকা', 'রোহিঙ্গা', 'পোশাক খাত']
  }
];

function detectBcsTags(text) {
  const lower = text.toLowerCase();
  const scored = CATEGORY_RULES.map(rule => {
    const hits = rule.keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0);
    return { tag: rule.tag, hits };
  }).filter(x => x.hits > 0).sort((a, b) => b.hits - a.hits);

  if (scored.length === 0) return ['Bangladesh Affairs', 'International Affairs'];
  return scored.slice(0, 3).map(s => s.tag);
}

function extractFacts(text) {
  const facts = [];
  const sentences = text.split(/(?<=[.!?।])\s+/);
  const factPattern = /(\d+(\.\d+)?\s?(%|percent|billion|million|trillion|crore|lakh|কোটি|লাখ|শতাংশ)|\b(19|20)\d{2}\b|GDP|IMF|UN|WTO|COP\d+|LDC|SDG|Article \d+|অনুচ্ছেদ|সূচক|রিপোর্ট)/i;

  for (const s of sentences) {
    const clean = s.trim();
    if (clean.length > 30 && clean.length < 240 && factPattern.test(clean)) {
      facts.push({
        label: 'Key Stat / Reference',
        value: clean
      });
    }
    if (facts.length >= 5) break;
  }

  if (facts.length === 0) {
    facts.push({
      label: 'Study Tip',
      value: 'No direct numeric statistic detected in the RSS snippet. Click "Read Original Source" or run Free AI Deep Notes to extract full figures.'
    });
  }
  return facts;
}

function extractVocabulary(text, language) {
  if (language === 'bn') return [];
  const words = text.match(/\b[A-Za-z]{6,}\b/g) || [];
  const found = [];
  const seen = new Set();

  for (const raw of words) {
    const lower = raw.toLowerCase();
    if (seen.has(lower)) continue;
    if (BUILTIN_DICTIONARY[lower]) {
      seen.add(lower);
      found.push({ word: lower, ...BUILTIN_DICTIONARY[lower] });
    }
    if (found.length >= 8) break;
  }
  return found;
}

function analyzeEditorialLocally({ title, paragraphs, language, region, newspaper }) {
  const fullText = `${title}. ${(paragraphs || []).join(' ')}`;
  const bcsTags = detectBcsTags(fullText);
  const facts = extractFacts(fullText);
  const vocabulary = extractVocabulary(fullText, language);

  const sentences = (paragraphs || []).join(' ').split(/(?<=[.!?।])\s+/).filter(s => s.trim().length > 25);
  const topSentences = sentences.slice(0, 3);

  const summaryEn = language === 'en'
    ? (topSentences.length ? topSentences : [title])
    : [`Core theme from ${newspaper}: ${title}`, `Relevant for BCS ${bcsTags.join(', ')} preparation.`];

  const summaryBn = language === 'bn'
    ? (topSentences.length ? topSentences : [title])
    : [
        `মূল বিষয় (${newspaper}): "${title}" — এই সম্পাদকীয়টি বিসিএস-এর ${bcsTags.join(', ')} অংশের জন্য গুরুত্বপূর্ণ।`,
        `দ্রুত রিভিশনের জন্য "Translate to Bangla" বা "Deep AI Notes" বাটনে ক্লিক করে সম্পূর্ণ বাংলা অনুবাদ ও বিশ্লেষণ দেখুন।`
      ];

  const writtenTopics = [
    {
      type: 'Focus Writing / Essay (50 Marks)',
      prompt: `Analyze the key challenges and policy way-forward regarding: "${title}"`
    },
    {
      type: 'Letter to the Editor (20 Marks)',
      prompt: `Write a formal letter to the editor of ${newspaper} highlighting urgent reforms related to ${bcsTags[0] || 'this national issue'}.`
    },
    {
      type: 'Viva Cross-Question',
      prompt: `As a future civil servant, what balanced short-term and long-term measures would you recommend on "${title}"?`
    }
  ];

  return {
    bcsTags,
    bcsRelevanceScore: bcsTags.length >= 2 ? 'High' : 'Medium',
    summaryEn,
    summaryBn,
    vocabulary,
    dataFacts: facts,
    writtenTopics,
    translationPractice: language === 'en' && paragraphs && paragraphs[0]
      ? {
          source: paragraphs[0].slice(0, 380),
          modelBn: 'বাংলা অনুবাদ দেখতে উপরের "Translate Paragraph to Bangla" বাটন ব্যবহার করুন অথবা Free Gemini API দিয়ে মডেল অনুবাদ তৈরি করুন।'
        }
      : null
  };
}

// 100% Free Bangla Translation using public Google Translate GTX endpoint (no key needed)
async function translateToBanglaFree(text) {
  if (!text || !text.trim()) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=bn&dt=t&q=${encodeURIComponent(text.slice(0, 2500))}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      return data[0].map(chunk => chunk[0]).join('');
    }
    return '';
  } catch (err) {
    return `[Offline / Translation unavailable right now: ${err.message}]`;
  }
}

// 100% Free Instant Word Lookup: Built-in BCS Dict -> Free Dictionary API + Free Bangla Translation
async function lookupWordFree(rawWord) {
  const cleaned = String(rawWord || '').toLowerCase().replace(/[^a-z'-]/g, '').trim();
  if (!cleaned) return { error: 'Invalid word' };

  // 1. Check built-in curated BCS dictionary (instant + offline)
  if (BUILTIN_DICTIONARY[cleaned]) {
    return {
      word: cleaned,
      source: 'Curated BCS Dictionary',
      ...BUILTIN_DICTIONARY[cleaned]
    };
  }

  // Stem simple plural/past forms against built-in dictionary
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
    if (st.length >= 4 && BUILTIN_DICTIONARY[st]) {
      return {
        word: cleaned,
        rootWord: st,
        source: 'Curated BCS Dictionary (Root Match)',
        ...BUILTIN_DICTIONARY[st]
      };
    }
  }

  // 2. Live Free Dictionary API + Free Bangla Meaning
  let pos = 'word';
  let enMeaning = '';
  let phonetic = '';
  let synonyms = [];
  let antonyms = [];
  let example = '';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleaned)}`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const entry = json[0];
      phonetic = entry.phonetic || (entry.phonetics && entry.phonetics.find(p => p.text)?.text) || '';
      const firstMeaning = entry.meanings?.[0];
      if (firstMeaning) {
        pos = firstMeaning.partOfSpeech || 'word';
        enMeaning = firstMeaning.definitions?.[0]?.definition || '';
        example = firstMeaning.definitions?.[0]?.example || '';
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
    // fallback silently
  }

  const bnMeaning = await translateToBanglaFree(cleaned);

  return {
    word: cleaned,
    phonetic,
    pos,
    bn: bnMeaning || 'অনুবাদ পাওয়া যায়নি',
    en: enMeaning || 'Meaning fetched via free translator.',
    synonyms: synonyms.length ? synonyms : ['(Check context / save to review)'],
    antonyms: antonyms.length ? antonyms : ['—'],
    example: example || `Use "${cleaned}" in a formal BCS editorial sentence.`,
    source: enMeaning ? 'Free Dictionary API + Bangla Translate' : 'Free Bangla Translator'
  };
}

// Optional Free-Tier Gemini API Deep Study Notes Generator (User supplies own free key from aistudio.google.com)
async function generateDeepNotesWithGemini(article, apiKey) {
  if (!apiKey) {
    throw new Error('No Gemini API key provided. Get a 100% free key from aistudio.google.com');
  }

  const text = (article.paragraphs || []).map(p => p.original).join('\n\n').slice(0, 6000);
  const prompt = `You are an expert Bangladesh Civil Service (BCS) & Job Preparation tutor.
Analyze the following newspaper editorial/opinion and return ONLY valid JSON (no markdown fences) matching this schema:
{
  "bcsTags": ["1 to 3 tags from: Bangladesh Affairs, International Affairs, Economy & Banking, Environment & Climate, Governance & Law, Science & ICT, Society & Education"],
  "summaryBn": ["3 to 4 crisp bullet points in standard Bangla explaining core arguments"],
  "summaryEn": ["3 to 4 crisp bullet points in formal academic English"],
  "vocabulary": [
    {
      "word": "important English word or idiom from article",
      "pos": "noun/verb/adj/phrase",
      "bn": "accurate Bangla meaning",
      "en": "concise English meaning",
      "synonyms": ["syn1", "syn2", "syn3"],
      "antonyms": ["ant1", "ant2"],
      "example": "BCS-relevant example sentence"
    }
  ],
  "dataFacts": [
    { "label": "short topic label", "value": "exact statistic, report, treaty, date, or institutional fact" }
  ],
  "writtenTopics": [
    { "type": "Focus Writing / Essay (50 Marks)", "prompt": "..." },
    { "type": "Letter to the Editor (20 Marks)", "prompt": "..." },
    { "type": "Viva Question", "prompt": "..." }
  ],
  "paragraphTranslationsBn": ["Bangla translation corresponding to each input paragraph in order"]
}

Title: ${article.title}
Newspaper: ${article.newspaper}
Paragraphs (${article.paragraphs.length}):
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
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleanedJson);
}

module.exports = {
  analyzeEditorialLocally,
  translateToBanglaFree,
  lookupWordFree,
  generateDeepNotesWithGemini
};
