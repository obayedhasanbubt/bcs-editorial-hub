// Curated Newspaper & Editorial Feed Catalog (100% Free RSS / Open Feeds)

const NEWSPAPER_SOURCES = [
  // --- Bangladesh English ---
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
      'https://www.thedailystar.net/frontpage/rss.xml'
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
      'https://www.tbsnews.net/feed',
      'https://news.google.com/rss/search?q=site:tbsnews.net/thoughts+when:7d&hl=en-US&gl=BD&ceid=BD:en'
    ],
    filterKeywords: ['thoughts', 'opinion', 'economy', 'banking', 'inflation', 'ldc', 'export', 'policy', 'editorial'],
    siteUrl: 'https://www.tbsnews.net/thoughts',
    paywall: false,
    bcsWeight: 'High (Economy, Banking, Budget, BD Affairs)',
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
      'https://www.dhakatribune.com/feed',
      'https://news.google.com/rss/search?q=site:dhakatribune.com/opinion+when:7d&hl=en-US&gl=BD&ceid=BD:en'
    ],
    filterKeywords: ['opinion', 'editorial', 'op-ed', 'policy', 'analysis'],
    siteUrl: 'https://www.dhakatribune.com/opinion/editorial',
    paywall: false,
    bcsWeight: 'Medium-High (Governance, Society, English Vocabulary)',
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
      'https://thefinancialexpress.com.bd/feed',
      'https://news.google.com/rss/search?q=site:thefinancialexpress.com.bd/views+when:7d&hl=en-US&gl=BD&ceid=BD:en'
    ],
    filterKeywords: ['views', 'editorial', 'economy', 'trade', 'gdp', 'remittance', 'bank'],
    siteUrl: 'https://thefinancialexpress.com.bd/views',
    paywall: false,
    bcsWeight: 'High (Macroeconomics, Trade & Bank Job Written)',
    accent: '#0369a1'
  },

  // --- Bangladesh Bangla ---
  {
    id: 'prothom-alo-bn',
    name: 'Prothom Alo (প্রথম আলো)',
    shortName: 'প্রথম আলো',
    region: 'BD Bangla',
    language: 'bn',
    section: 'মতামত ও সম্পাদকীয়',
    rssUrls: [
      'https://www.prothomalo.com/feed/'
    ],
    filterKeywords: ['opinion', 'মতামত', 'সম্পাদকীয়', 'সম্পাদকীয়', 'কলাম', 'বিশ্লেষণ'],
    siteUrl: 'https://www.prothomalo.com/opinion',
    paywall: false,
    bcsWeight: 'Essential (বাংলা প্রবন্ধ, ভাবসম্প্রসারণ, অনুবাদ ও বাংলাদেশ বিষয়াবলি)',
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
      'https://bonikbarta.com/feed',
      'https://news.google.com/rss/search?q=site:bonikbarta.com+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    filterKeywords: ['editorial', 'opinion', 'সম্পাদকীয়', 'অভিমত', 'অর্থনীতি', 'ব্যাংক'],
    siteUrl: 'https://bonikbarta.com/editorial',
    paywall: false,
    bcsWeight: 'High (বাংলাদেশ অর্থনীতি, ডেটা ও নীতি-বিশ্লেষণ)',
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
      'https://www.ittefaq.com.bd/rss.xml',
      'https://news.google.com/rss/search?q=site:ittefaq.com.bd/opinion+when:7d&hl=bn&gl=BD&ceid=BD:bn'
    ],
    filterKeywords: ['opinion', 'editorial', 'মতামত', 'সম্পাদকীয়'],
    siteUrl: 'https://www.ittefaq.com.bd/opinion',
    paywall: false,
    bcsWeight: 'Medium-High (জাতীয় ইস্যু ও সামাজিক বিশ্লেষণ)',
    accent: '#15803d'
  },

  // --- World Famous English ---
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
    bcsWeight: 'High (Middle East, Geopolitics, Developing World Perspective)',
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

const BCS_CATEGORIES = [
  'Bangladesh Affairs',
  'International Affairs',
  'Economy & Banking',
  'Environment & Climate',
  'Governance & Law',
  'Science & ICT',
  'Society & Education'
];

module.exports = { NEWSPAPER_SOURCES, BCS_CATEGORIES };
