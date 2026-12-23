// Built-in Curated High-Frequency BCS & Newspaper Editorial Vocabulary Dictionary (Instant & Offline)

const BUILTIN_DICTIONARY = {
  inflation: {
    pos: 'noun',
    bn: 'মুদ্রাস্ফীতি / দ্রব্যমূল্যের ক্রমাগত ঊর্ধ্বগতি',
    en: 'A general increase in prices and fall in the purchasing value of money.',
    synonyms: ['price hike', 'escalation', 'stagflation (related)'],
    antonyms: ['deflation', 'price stability'],
    example: 'Persistent food inflation erodes the real income of fixed-wage households in Bangladesh.'
  },
  resilience: {
    pos: 'noun',
    bn: 'সহনশীলতা / ঘুরে দাঁড়ানোর সক্ষমতা',
    en: 'The capacity to withstand or recover quickly from difficulties.',
    synonyms: ['adaptability', 'toughness', 'buoyancy', 'elasticity'],
    antonyms: ['fragility', 'vulnerability', 'brittleness'],
    example: 'Climate resilience must be embedded into coastal infrastructure planning.'
  },
  pragmatic: {
    pos: 'adjective',
    bn: 'বাস্তববাদী / প্রায়োগিক',
    en: 'Dealing with things sensibly and realistically rather than theoretically.',
    synonyms: ['practical', 'realistic', 'sensible', 'matter-of-fact'],
    antonyms: ['idealistic', 'impractical', 'utopian'],
    example: 'Bangladesh needs a pragmatic foreign policy balancing regional powers.'
  },
  structural: {
    pos: 'adjective',
    bn: 'কাঠামোগত',
    en: 'Relating to the fundamental framework or underlying system of an economy or institution.',
    synonyms: ['systemic', 'fundamental', 'institutional', 'deep-seated'],
    antonyms: ['superficial', 'temporary', 'cosmetic'],
    example: 'Without structural reforms in revenue collection, fiscal deficits will widen.'
  },
  accountability: {
    pos: 'noun',
    bn: 'জবাবদিহিতা / দায়বদ্ধতা',
    en: 'The obligation of individuals or institutions to explain and justify their actions.',
    synonyms: ['responsibility', 'answerability', 'transparency', 'liability'],
    antonyms: ['impunity', 'unaccountability', 'irresponsibility'],
    example: 'Public sector accountability is the cornerstone of good governance.'
  },
  impunity: {
    pos: 'noun',
    bn: 'দায়মুক্তি / শাস্তিহীনতার সংস্কৃতি',
    en: 'Exemption from punishment or freedom from the injurious consequences of an action.',
    synonyms: ['immunity', 'exemption', 'licence'],
    antonyms: ['accountability', 'liability', 'punishment'],
    example: 'Ending the culture of impunity in loan defaults is vital for banking stability.'
  },
  diversification: {
    pos: 'noun',
    bn: 'বৈচিত্র্যকরণ / বহুমুখীকরণ',
    en: 'The process of expanding into new products, markets, or sectors to reduce risk.',
    synonyms: ['broadening', 'expansion', 'variation'],
    antonyms: ['concentration', 'monopolization', 'specialization'],
    example: 'Export diversification beyond RMG is critical ahead of LDC graduation.'
  },
  vulnerability: {
    pos: 'noun',
    bn: 'ঝুঁকিপ্রবণতা / নাজুক অবস্থা',
    en: 'The quality or state of being exposed to the possibility of being harmed.',
    synonyms: ['susceptibility', 'fragility', 'exposure', 'weakness'],
    antonyms: ['resilience', 'invulnerability', 'strength'],
    example: 'Low-lying deltas face acute climate vulnerability due to sea-level rise.'
  },
  geopolitical: {
    pos: 'adjective',
    bn: 'ভূ-রাজনৈতিক',
    en: 'Relating to politics, especially international relations, as influenced by geographical factors.',
    synonyms: ['strategic', 'diplomatic', 'international'],
    antonyms: ['domestic', 'local', 'parochial'],
    example: 'The Bay of Bengal has emerged as a pivotal geopolitical maritime corridor.'
  },
  sovereignty: {
    pos: 'noun',
    bn: 'সার্বভৌমত্ব',
    en: 'Supreme power or authority of a state to govern itself without external interference.',
    synonyms: ['autonomy', 'independence', 'self-governance'],
    antonyms: ['subjugation', 'dependence', 'servitude'],
    example: 'International law upholds the territorial sovereignty of every UN member state.'
  },
  mitigation: {
    pos: 'noun',
    bn: 'প্রশমন / তীব্রতা হ্রাসকরণ',
    en: 'The action of reducing the severity, seriousness, or painfulness of something.',
    synonyms: ['alleviation', 'reduction', 'abatement', 'lessening'],
    antonyms: ['aggravation', 'intensification', 'exacerbation'],
    example: 'Global climate finance must balance carbon mitigation with local adaptation.'
  },
  exacerbate: {
    pos: 'verb',
    bn: 'আরও তীব্র বা অবনতি করা',
    en: 'To make a problem, bad situation, or negative feeling worse.',
    synonyms: ['aggravate', 'worsen', 'intensify', 'compound'],
    antonyms: ['alleviate', 'mitigate', 'ameliorate', 'soothe'],
    example: 'Supply-chain bottlenecks can exacerbate inflationary pressures.'
  },
  ameliorate: {
    pos: 'verb',
    bn: 'উন্নতি সাধন করা / লাঘব করা',
    en: 'To make something bad or unsatisfactory better.',
    synonyms: ['improve', 'alleviate', 'mitigate', 'enhance'],
    antonyms: ['exacerbate', 'worsen', 'deteriorate'],
    example: 'Targeted social safety nets help ameliorate rural poverty.'
  },
  fiscal: {
    pos: 'adjective',
    bn: 'রাজস্ব সংক্রান্ত / আর্থিক নীতি-বিষয়ক',
    en: 'Relating to government revenue, especially taxes and public spending.',
    synonyms: ['budgetary', 'financial', 'monetary (related)', 'economic'],
    antonyms: ['non-financial'],
    example: 'Tight fiscal discipline is necessary to curb public borrowing.'
  },
  monetary: {
    pos: 'adjective',
    bn: 'মুদ্রানীতি সংক্রান্ত',
    en: 'Relating to money, currency, and central bank interest-rate policy.',
    synonyms: ['pecuniary', 'financial', 'currency-related'],
    antonyms: ['non-monetary'],
    example: 'A contractionary monetary policy raises interest rates to cool demand.'
  },
  liquidity: {
    pos: 'noun',
    bn: 'তারল্য / নগদ অর্থের প্রাপ্যতা',
    en: 'The availability of liquid assets or cash to a market or financial institution.',
    synonyms: ['solvency', 'cash flow', 'fluidity'],
    antonyms: ['illiquidity', 'insolvency', 'crunch'],
    example: 'Several commercial banks faced a severe liquidity crunch due to defaulted loans.'
  },
  unprecedented: {
    pos: 'adjective',
    bn: 'নজিরবিহীন / অভূতপূর্ব',
    en: 'Never done or known before.',
    synonyms: ['unparalleled', 'unmatched', 'extraordinary', 'novel'],
    antonyms: ['commonplace', 'familiar', 'routine', 'precedented'],
    example: 'Global temperatures hit unprecedented highs over the last decade.'
  },
  inequity: {
    pos: 'noun',
    bn: 'বৈষম্য / অসাম্য',
    en: 'Lack of fairness or justice; systemic inequality.',
    synonyms: ['disparity', 'injustice', 'imbalance', 'bias'],
    antonyms: ['equity', 'fairness', 'parity', 'justice'],
    example: 'Climate finance inequity leaves developing nations carrying disproportionate burdens.'
  },
  hegemony: {
    pos: 'noun',
    bn: 'আধিপত্য / কর্তৃত্ববাদ',
    en: 'Leadership or dominance, especially by one state or social group over others.',
    synonyms: ['dominance', 'supremacy', 'ascendancy', 'predominance'],
    antonyms: ['subordination', 'equality', 'multipolarity'],
    example: 'Rising economies are challenging traditional dollar hegemony in global trade.'
  },
  multilateralism: {
    pos: 'noun',
    bn: 'বহুপাক্ষিকতাবাদ',
    en: 'The principle of participation by three or more nations in international cooperation.',
    synonyms: ['internationalism', 'global cooperation', 'coalition'],
    antonyms: ['unilateralism', 'isolationism', 'protectionism'],
    example: 'Small economies rely heavily on rules-based multilateralism at the WTO.'
  },
  protectionism: {
    pos: 'noun',
    bn: 'রক্ষণশীল বাণিজ্যনীতি / দেশীয় শিল্প সুরক্ষানীতি',
    en: 'The policy of shielding domestic industries from foreign competition via tariffs.',
    synonyms: ['trade barrier', 'mercantilism', 'tariff wall'],
    antonyms: ['free trade', 'liberalization', 'open market'],
    example: 'Rising protectionism in Western markets threatens export-led growth in Asia.'
  },
  regulatory: {
    pos: 'adjective',
    bn: 'নিয়ন্ত্রণমূলক / তদারকিমূলক',
    en: 'Serving or intended to regulate or enforce legal and industry rules.',
    synonyms: ['supervisory', 'governing', 'oversight'],
    antonyms: ['deregulated', 'unrestricted'],
    example: 'Stronger regulatory oversight by Bangladesh Bank is non-negotiable.'
  },
  imperative: {
    pos: 'noun / adjective',
    bn: 'অপরিহার্য / অত্যাবশ্যকীয় কর্তব্য',
    en: 'Of vital importance; crucial and unavoidable.',
    synonyms: ['crucial', 'essential', 'mandatory', 'urgent'],
    antonyms: ['optional', 'trivial', 'dispensable'],
    example: 'Transitioning to clean energy has become both an ecological and economic imperative.'
  },
  trajectory: {
    pos: 'noun',
    bn: 'গতিপথ / অগ্রগতির ধারা',
    en: 'The path followed by a process, economy, or historical development.',
    synonyms: ['course', 'path', 'trend', 'direction'],
    antonyms: ['stagnation', 'deviation'],
    example: 'Bangladesh’s post-LDC growth trajectory depends on productivity gains.'
  },
  paradigm: {
    pos: 'noun',
    bn: 'দৃষ্টান্ত / মৌলিক কাঠামো বা ধারা',
    en: 'A typical pattern, model, or overarching framework of thinking.',
    synonyms: ['model', 'framework', 'archetype', 'standard'],
    antonyms: ['anomaly', 'exception'],
    example: 'Generative AI is triggering a paradigm shift in higher education and labor markets.'
  },
  precarious: {
    pos: 'adjective',
    bn: 'অনিশ্চিত / ঝুঁকিপূর্ণ / নড়বড়ে',
    en: 'Not securely held or in position; dangerously likely to fall or collapse.',
    synonyms: ['unstable', 'insecure', 'perilous', 'tenuous'],
    antonyms: ['stable', 'secure', 'firm', 'robust'],
    example: 'Informal urban workers live in precarious economic conditions.'
  },
  complacency: {
    pos: 'noun',
    bn: 'আত্মতুষ্টি / উদাসীনতা',
    en: 'A feeling of smug or uncritical satisfaction with oneself, ignoring real dangers.',
    synonyms: ['smugness', 'self-satisfaction', 'apathy'],
    antonyms: ['vigilance', 'alertness', 'urgency'],
    example: 'There is no room for complacency regarding dengue prevention before monsoon.'
  },
  corroborate: {
    pos: 'verb',
    bn: 'সত্যতা নিশ্চিত করা / সমর্থন করা',
    en: 'To confirm or give support to a statement, theory, or finding.',
    synonyms: ['verify', 'substantiate', 'confirm', 'validate'],
    antonyms: ['contradict', 'refute', 'disprove'],
    example: 'Independent audits corroborate the need for transparent public procurement.'
  },
  catalyst: {
    pos: 'noun',
    bn: 'অনুঘটক / পরিবর্তনের চালিকাশক্তি',
    en: 'A person or thing that precipitates an event or rapid transformation.',
    synonyms: ['spark', 'stimulus', 'impetus', 'trigger'],
    antonyms: ['deterrent', 'hindrance', 'obstacle'],
    example: 'Vocational training can act as a catalyst for youth employment.'
  },
  bottleneck: {
    pos: 'noun',
    bn: 'প্রতিবন্ধকতা / জট',
    en: 'A point of congestion or blockage that slows down an entire system.',
    synonyms: ['obstruction', 'impediment', 'chokepoint', 'gridlock'],
    antonyms: ['breakthrough', 'smooth flow', 'facilitator'],
    example: 'Port congestion remains a major logistics bottleneck for exporters.'
  },
  disparity: {
    pos: 'noun',
    bn: 'অসামঞ্জস্য / বৈষম্য',
    en: 'A great difference or inequality between two groups or regions.',
    synonyms: ['gap', 'inequality', 'imbalance', 'divergence'],
    antonyms: ['parity', 'equality', 'uniformity'],
    example: 'Digital disparity between urban and rural schools must be bridged quickly.'
  },
  autonomous: {
    pos: 'adjective',
    bn: 'স্বায়ত্তশাসিত / স্বাধীন',
    en: 'Having the freedom to govern itself or control its own affairs.',
    synonyms: ['independent', 'self-governing', 'sovereign'],
    antonyms: ['dependent', 'subordinate', 'controlled'],
    example: 'An autonomous central bank can curb inflation more credibly.'
  },
  consensus: {
    pos: 'noun',
    bn: 'সর্বসম্মতি / ঐকমত্য',
    en: 'A general agreement among a group of stakeholders or nations.',
    synonyms: ['accord', 'harmony', 'unanimity', 'concurrence'],
    antonyms: ['discord', 'dissent', 'disagreement'],
    example: 'National consensus is vital for sustainable constitutional reform.'
  },
  efficacy: {
    pos: 'noun',
    bn: 'কার্যকারিতা / ফলপ্রসূতা',
    en: 'The ability to produce a desired or intended result.',
    synonyms: ['effectiveness', 'potency', 'efficiency', 'utility'],
    antonyms: ['inefficacy', 'futility', 'impotence'],
    example: 'Policy efficacy depends as much on implementation as on legislation.'
  },
  stagnation: {
    pos: 'noun',
    bn: 'স্থবিরতা',
    en: 'Lack of activity, growth, or development in an economy or institution.',
    synonyms: ['sluggishness', 'inertia', 'standstill', 'dormancy'],
    antonyms: ['growth', 'dynamism', 'expansion', 'momentum'],
    example: 'Prolonged wage stagnation weakens domestic consumption.'
  },
  alleviate: {
    pos: 'verb',
    bn: 'উপশম করা / লাঘব করা',
    en: 'To make suffering, deficiency, or a problem less severe.',
    synonyms: ['ease', 'relieve', 'mitigate', 'lessen'],
    antonyms: ['aggravate', 'intensify', 'exacerbate'],
    example: 'Micro-irrigation schemes can alleviate seasonal drought stress for farmers.'
  },
  transparency: {
    pos: 'noun',
    bn: 'স্বচ্ছতা',
    en: 'The condition of operating openly so actions and decisions can be scrutinized.',
    synonyms: ['openness', 'clarity', 'candor', 'visibility'],
    antonyms: ['opacity', 'secrecy', 'obscurity'],
    example: 'E-governance enhances transparency in public tender bidding.'
  },
  diplomacy: {
    pos: 'noun',
    bn: 'কূটনীতি',
    en: 'The profession or skill of managing international relations and negotiations.',
    synonyms: ['statecraft', 'negotiation', 'foreign relations'],
    antonyms: ['belligerence', 'hostility', 'confrontation'],
    example: 'Water diplomacy is indispensable for shared transboundary rivers in South Asia.'
  },
  remittance: {
    pos: 'noun',
    bn: 'প্রবাসী আয় / রেমিট্যান্স',
    en: 'A sum of money sent back home by migrant workers abroad.',
    synonyms: ['inward transfer', 'expatriate earnings', 'forex inflow'],
    antonyms: ['outflow', 'capital flight'],
    example: 'Formal-channel remittance inflows bolster Bangladesh’s foreign exchange reserves.'
  },
  demographic: {
    pos: 'adjective / noun',
    bn: 'জনমিতিক / জনসংখ্যা সংক্রান্ত',
    en: 'Relating to the structure of populations, age groups, and workforce trends.',
    synonyms: ['population-based', 'statistical', 'census-related'],
    antonyms: ['individual'],
    example: 'Reaping the demographic dividend requires investing heavily in technical skills.'
  }
};

module.exports = { BUILTIN_DICTIONARY };
