// Expanded 25-Source Catalog: BD Bangla (12), BD English (6), World Famous (7) + Dedicated Current Affairs Feeds (4)
// Uses Direct RSS + Google News RSS (when:14d) fallback for 100% Free, Reliable 24/7 GitHub Actions Sync

const NEWSPAPER_SOURCES = [
  // ================= BANGLADESH BANGLA (12 Major Dailies) =================
  {
    id: 'prothom-alo-bn',
    name: 'Prothom Alo (প্রথম আলো)',
    shortName: 'প্রথম আলো',
    region: 'BD Bangla',
    language: 'bn',
    section: 'মতামত ও সম্পাদকীয়',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:prothomalo.com/opinion+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://www.prothomalo.com/feed/'
    ],
    siteUrl: 'https://www.prothomalo.com/opinion',
    paywall: false,
    bcsWeight: 'Essential (বাংলা প্রবন্ধ, মতামত, অনুবাদ ও বাংলাদেশ বিষয়াবলি)',
    accent: '#dc2626'
  },
  {
    id: 'bonik-barta',
    name: 'Bonik Barta (বণিক বার্তা)',
    shortName: 'বণিক বার্তা',
    region: 'BD Bangla',
    language: 'bn',
    section: 'সম্পাদকীয় ও অভিমত',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:bonikbarta.com/editorial+OR+site:bonikbarta.com/opinion+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:bonikbarta.com+when:14d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://bonikbarta.com/editorial',
    paywall: false,
    bcsWeight: 'Essential (অর্থনীতি, ব্যাংকিং ডেটা ও নীতি-বিশ্লেষণ)',
    accent: '#9a3412'
  },
  {
    id: 'ittefaq-bn',
    name: 'The Daily Ittefaq (ইত্তেফাক)',
    shortName: 'ইত্তেফাক',
    region: 'BD Bangla',
    language: 'bn',
    section: 'সম্পাদকীয় ও মতামত',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:ittefaq.com.bd/opinion+OR+site:ittefaq.com.bd/editorial+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:ittefaq.com.bd+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://www.ittefaq.com.bd/opinion',
    paywall: false,
    bcsWeight: 'High (জাতীয় ইস্যু, ইতিহাস ও সামাজিক বিশ্লেষণ)',
    accent: '#15803d'
  },
  {
    id: 'jugantor-bn',
    name: 'Jugantor (যুগান্তর)',
    shortName: 'যুগান্তর',
    region: 'BD Bangla',
    language: 'bn',
    section: 'সম্পাদকীয় ও উপ-সম্পাদকীয়',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:jugantor.com/editorial+OR+site:jugantor.com/todays-paper/editorial+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:jugantor.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://www.jugantor.com/editorial',
    paywall: false,
    bcsWeight: 'High (রাজনীতি, পররাষ্ট্রনীতি ও সামাজিক বিশ্লেষণ)',
    accent: '#0284c7'
  },
  {
    id: 'samakal-bn',
    name: 'Samakal (সমকাল)',
    shortName: 'সমকাল',
    region: 'BD Bangla',
    language: 'bn',
    section: 'সম্পাদকীয় ও মতামত',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:samakal.com/opinion+OR+site:samakal.com/editorial+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:samakal.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://samakal.com/opinion',
    paywall: false,
    bcsWeight: 'High (সুশাসন, পরিবেশ ও সমসাময়িক কলাম)',
    accent: '#7c3aed'
  },
  {
    id: 'kaler-kantho-bn',
    name: 'Kaler Kantho (কালের কণ্ঠ)',
    shortName: 'কালের কণ্ঠ',
    region: 'BD Bangla',
    language: 'bn',
    section: 'মতামত ও উপ-সম্পাদকীয়',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:kalerkantho.com/online/opinion+OR+site:kalerkantho.com/print-edition/editorial+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:kalerkantho.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://www.kalerkantho.com/online/opinion',
    paywall: false,
    bcsWeight: 'High (অর্থনীতি, জলবায়ু ও জাতীয় প্রসঙ্গ)',
    accent: '#be123c'
  },
  {
    id: 'naya-diganta-bn',
    name: 'Daily Naya Diganta (নয়া দিগন্ত)',
    shortName: 'নয়া দিগন্ত',
    region: 'BD Bangla',
    language: 'bn',
    section: 'সম্পাদকীয় ও উপ-সম্পাদকীয়',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:dailynayadiganta.com/opinion+OR+site:dailynayadiganta.com/editorial+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:dailynayadiganta.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://www.dailynayadiganta.com/opinion',
    paywall: false,
    bcsWeight: 'Medium-High (আন্তর্জাতিক ও আঞ্চলিক বিশ্লেষণ)',
    accent: '#047857'
  },
  {
    id: 'desh-rupantor-bn',
    name: 'Desh Rupantor (দেশ রূপান্তর)',
    shortName: 'দেশ রূপান্তর',
    region: 'BD Bangla',
    language: 'bn',
    section: 'সম্পাদকীয় ও মতামত',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:deshrupantor.com/editorial+OR+site:deshrupantor.com/opinion+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:deshrupantor.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://www.deshrupantor.com/editorial',
    paywall: false,
    bcsWeight: 'Medium-High (সংস্কৃতি, শিক্ষা ও নাগরিক সমস্যা)',
    accent: '#ea580c'
  },
  {
    id: 'manabzamin-bn',
    name: 'Manab Zamin (মানবজমিন)',
    shortName: 'মানবজমিন',
    region: 'BD Bangla',
    language: 'bn',
    section: 'মতামত ও সম্পাদকীয়',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:mzamin.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://mzamin.com/',
    paywall: false,
    bcsWeight: 'Medium (রাজনৈতিক ও সমসাময়িক বিশ্লেষণ)',
    accent: '#b91c1c'
  },
  {
    id: 'bangla-tribune-bn',
    name: 'Bangla Tribune (বাংলা ট্রিবিউন)',
    shortName: 'বাংলা ট্রিবিউন',
    region: 'BD Bangla',
    language: 'bn',
    section: 'কলাম ও মতামত',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:banglatribune.com/columns+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:banglatribune.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://www.banglatribune.com/columns',
    paywall: false,
    bcsWeight: 'High (ডিজিটাল কলাম ও নীতি-বিশ্লেষণ)',
    accent: '#c2410c'
  },
  {
    id: 'janakantha-bn',
    name: 'Daily Janakantha (জনকণ্ঠ)',
    shortName: 'জনকণ্ঠ',
    region: 'BD Bangla',
    language: 'bn',
    section: 'সম্পাদকীয় ও মতামত',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:dailyjanakantha.com/opinion+OR+site:dailyjanakantha.com/editorial+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:dailyjanakantha.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://www.dailyjanakantha.com/opinion',
    paywall: false,
    bcsWeight: 'Medium (জাতীয় ও সামাজিক প্রবন্ধ)',
    accent: '#4338ca'
  },
  {
    id: 'inqilab-bn',
    name: 'Daily Inqilab (দৈনিক ইনকিলাব)',
    shortName: 'ইনকিলাব',
    region: 'BD Bangla',
    language: 'bn',
    section: 'সম্পাদকীয় ও মতামত',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:dailyinqilab.com/editorial+OR+site:dailyinqilab.com/opinion+when:14d&hl=bn&gl=BD&ceid=BD:bn',
      'https://news.google.com/rss/search?q=site:dailyinqilab.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    siteUrl: 'https://dailyinqilab.com/',
    paywall: false,
    bcsWeight: 'Medium (আন্তর্জাতিক ও মধ্যপ্রাচ্য বিশ্লেষণ)',
    accent: '#0f766e'
  },

  // ================= BANGLADESH ENGLISH (6 Major Dailies) =================
  {
    id: 'daily-star-editorial',
    name: 'The Daily Star',
    shortName: 'Daily Star',
    region: 'BD English',
    language: 'en',
    section: 'Editorial & Opinion',
    rssUrls: [
      'https://www.thedailystar.net/opinion?service=rss',
      'https://www.thedailystar.net/editorial?service=rss',
      'https://news.google.com/rss/search?q=site:thedailystar.net/opinion+when:7d&hl=en-US&gl=BD&ceid=BD:en'
    ],
    siteUrl: 'https://www.thedailystar.net/opinion',
    paywall: false,
    bcsWeight: 'Essential (English Written, Translation, Focus Writing)',
    accent: '#1d4ed8'
  },
  {
    id: 'tbs-thoughts',
    name: 'The Business Standard',
    shortName: 'TBS',
    region: 'BD English',
    language: 'en',
    section: 'Thoughts & Economy',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:tbsnews.net/thoughts+when:14d&hl=en-US&gl=BD&ceid=BD:en',
      'https://www.tbsnews.net/feed'
    ],
    siteUrl: 'https://www.tbsnews.net/thoughts',
    paywall: false,
    bcsWeight: 'Essential (Economy, Banking, Budget, BD Affairs)',
    accent: '#0f766e'
  },
  {
    id: 'dhaka-tribune',
    name: 'Dhaka Tribune',
    shortName: 'Dhaka Tribune',
    region: 'BD English',
    language: 'en',
    section: 'Editorial & Op-Ed',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:dhakatribune.com/opinion+when:14d&hl=en-US&gl=BD&ceid=BD:en',
      'https://www.dhakatribune.com/feed'
    ],
    siteUrl: 'https://www.dhakatribune.com/opinion/editorial',
    paywall: false,
    bcsWeight: 'High (Governance, Society, English Vocabulary)',
    accent: '#b91c1c'
  },
  {
    id: 'financial-express',
    name: 'The Financial Express',
    shortName: 'Financial Express',
    region: 'BD English',
    language: 'en',
    section: 'Views & Editorial',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:thefinancialexpress.com.bd/views+OR+site:thefinancialexpress.com.bd/editorial+when:14d&hl=en-US&gl=BD&ceid=BD:en',
      'https://thefinancialexpress.com.bd/feed'
    ],
    siteUrl: 'https://thefinancialexpress.com.bd/views',
    paywall: false,
    bcsWeight: 'High (Macroeconomics, Trade & Bank Job Written)',
    accent: '#0369a1'
  },
  {
    id: 'new-age-bd',
    name: 'New Age Bangladesh',
    shortName: 'New Age',
    region: 'BD English',
    language: 'en',
    section: 'Editorial & Opinion',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:newagebd.net/articlelist/34+OR+site:newagebd.net+editorial+when:14d&hl=en-US&gl=BD&ceid=BD:en'
    ],
    siteUrl: 'https://www.newagebd.net/',
    paywall: false,
    bcsWeight: 'High (Sharp Critical English Editorials & Law)',
    accent: '#334155'
  },
  {
    id: 'daily-sun-bd',
    name: 'Daily Sun',
    shortName: 'Daily Sun',
    region: 'BD English',
    language: 'en',
    section: 'Editorial & Opinion',
    rssUrls: [
      'https://news.google.com/rss/search?q=site:daily-sun.com+editorial+OR+opinion+when:14d&hl=en-US&gl=BD&ceid=BD:en'
    ],
    siteUrl: 'https://www.daily-sun.com/opinion',
    paywall: false,
    bcsWeight: 'Medium-High (National Affairs & Policy Columns)',
    accent: '#d97706'
  },

  // ================= WORLD FAMOUS ENGLISH (7 Global Dailies) =================
  {
    id: 'guardian-opinion',
    name: 'The Guardian (UK)',
    shortName: 'The Guardian',
    region: 'World English',
    language: 'en',
    section: 'Opinion & Editorial',
    rssUrls: [
      'https://www.theguardian.com/uk/commentisfree/rss',
      'https://www.theguardian.com/world/rss'
    ],
    siteUrl: 'https://www.theguardian.com/uk/commentisfree',
    paywall: false,
    bcsWeight: 'Essential (International Affairs, Climate, Global Vocabulary)',
    accent: '#052962'
  },
  {
    id: 'al-jazeera',
    name: 'Al Jazeera English',
    shortName: 'Al Jazeera',
    region: 'World English',
    language: 'en',
    section: 'Opinions & Global Affairs',
    rssUrls: [
      'https://www.aljazeera.com/xml/rss/all.xml'
    ],
    filterKeywords: ['opinions', 'middle east', 'geopolitics', 'un', 'climate', 'asia', 'global'],
    siteUrl: 'https://www.aljazeera.com/opinions',
    paywall: false,
    bcsWeight: 'High (Middle East, Geopolitics, Developing World)',
    accent: '#d97706'
  },
  {
    id: 'bbc-world',
    name: 'BBC News World',
    shortName: 'BBC World',
    region: 'World English',
    language: 'en',
    section: 'World & Analysis',
    rssUrls: [
      'https://feeds.bbci.co.uk/news/world/rss.xml'
    ],
    siteUrl: 'https://www.bbc.com/news/world',
    paywall: false,
    bcsWeight: 'High (Current Affairs Preli, Clear Standard English)',
    accent: '#991b1b'
  },
  {
    id: 'dawn-opinion',
    name: 'Dawn (South Asia)',
    shortName: 'Dawn',
    region: 'World English',
    language: 'en',
    section: 'Opinion & Editorial',
    rssUrls: [
      'https://www.dawn.com/feeds/opinion/'
    ],
    siteUrl: 'https://www.dawn.com/opinion',
    paywall: false,
    bcsWeight: 'Medium-High (South Asia Geopolitics & Advanced English)',
    accent: '#334155'
  },
  {
    id: 'the-hindu-editorial',
    name: 'The Hindu (Editorial)',
    shortName: 'The Hindu',
    region: 'World English',
    language: 'en',
    section: 'Editorial',
    rssUrls: [
      'https://www.thehindu.com/opinion/editorial/feeder/default.rss'
    ],
    siteUrl: 'https://www.thehindu.com/opinion/editorial/',
    paywall: true,
    bcsWeight: 'Gold Standard (South Asia & UPSC/BCS-Grade Vocabulary)',
    accent: '#1e3a8a'
  },
  {
    id: 'economist-leaders',
    name: 'The Economist',
    shortName: 'The Economist',
    region: 'World English',
    language: 'en',
    section: 'Leaders (Editorials)',
    rssUrls: [
      'https://www.economist.com/leaders/rss.xml'
    ],
    siteUrl: 'https://www.economist.com/leaders',
    paywall: true,
    bcsWeight: 'Gold Standard (Summary + Vocabulary + Global Macro Trends)',
    accent: '#e3120b'
  },
  {
    id: 'nyt-opinion',
    name: 'The New York Times',
    shortName: 'NYT Opinion',
    region: 'World English',
    language: 'en',
    section: 'Opinion & Editorials',
    rssUrls: [
      'https://rss.nytimes.com/services/xml/rss/nyt/Opinion.xml'
    ],
    siteUrl: 'https://www.nytimes.com/section/opinion',
    paywall: true,
    bcsWeight: 'High (Global Policy Headlines, Abstracts & Idioms)',
    accent: '#111827'
  }
];

// Dedicated Online Current Affairs Live Feeds (Bangladesh + International + Economy + Science/Sports)
const CURRENT_AFFAIRS_SOURCES = [
  {
    id: 'ca-bd-bn',
    name: 'বাংলাদেশ সাম্প্রতিক (Current Affairs BD)',
    scope: 'Bangladesh',
    language: 'bn',
    rssUrl: 'https://news.google.com/rss/search?q=(বাংলাদেশ+অর্থনীতি+OR+বাংলাদেশ+ব্যাংক+OR+বাজেট+OR+পররাষ্ট্র+OR+চুক্তি+OR+সূচক)+when:7d&hl=bn&gl=BD&ceid=BD:bn'
  },
  {
    id: 'ca-bd-en',
    name: 'Bangladesh Economy & Policy Wire',
    scope: 'Bangladesh',
    language: 'en',
    rssUrl: 'https://news.google.com/rss/search?q=(Bangladesh+GDP+OR+IMF+OR+LDC+OR+Bangladesh+Bank+OR+export+OR+treaty)+when:7d&hl=en-US&gl=BD&ceid=BD:en'
  },
  {
    id: 'ca-world-un',
    name: 'Global Diplomacy, UN & Summits',
    scope: 'International',
    language: 'en',
    rssUrl: 'https://news.google.com/rss/search?q=(United+Nations+OR+IMF+OR+World+Bank+OR+BRICS+OR+G20+OR+COP+OR+Nobel+OR+treaty)+when:7d&hl=en-US&gl=US&ceid=US:en'
  },
  {
    id: 'ca-sci-sports',
    name: 'Science, Tech, Awards & Sports Digest',
    scope: 'Science & Sports',
    language: 'en',
    rssUrl: 'https://news.google.com/rss/search?q=(NASA+OR+AI+summit+OR+Nobel+Prize+OR+ICC+cricket+OR+FIFA+OR+climate+report)+when:7d&hl=en-US&gl=US&ceid=US:en'
  }
];

const BCS_CATEGORIES = [
  'Bangladesh Affairs',
  'International Affairs',
  'Economy & Banking',
  'Environment & Climate',
  'Governance & Law',
  'Science & ICT',
  'Society & Education'
];

module.exports = { NEWSPAPER_SOURCES, CURRENT_AFFAIRS_SOURCES, BCS_CATEGORIES };
