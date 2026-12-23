// Rich Initial Seed Data (Sample Daily Editorials + Comprehensive BCS 10th-to-Recent Newspaper Blueprint)
// Ensures the prototype showcases EVERY study feature immediately out-of-the-box before live RSS sync!

const SEED_ARCHIVES = {
  '2026-12-23': [
    {
      id: 'seed-ds-ldc-2026',
      date: '2026-12-23',
      newspaperId: 'daily-star-editorial',
      newspaper: 'The Daily Star',
      shortName: 'Daily Star',
      region: 'BD English',
      language: 'en',
      section: 'Editorial & Opinion',
      accent: '#1d4ed8',
      paywall: false,
      title: 'Navigating Post-LDC Graduation: Why Structural Export Diversification Can No Longer Wait',
      author: 'Editorial Desk',
      publishedAt: '2026-12-23T06:30:00+06:00',
      sourceUrl: 'https://www.thedailystar.net/opinion',
      readingMinutes: 4,
      isLiveFetched: false,
      isDeepAiAnalyzed: true,
      bcsTags: ['Economy & Banking', 'Bangladesh Affairs'],
      bcsRelevanceScore: 'High',
      paragraphs: [
        {
          original: 'As Bangladesh steps into its post-LDC era, the comfortable cushion of duty-free, quota-free market access in major Western economies is gradually phasing out. For over three decades, the ready-made garment (RMG) sector has served as the undisputed engine of export growth, accounting for more than 80 percent of merchandise shipments. Yet this heavy concentration now represents a serious structural vulnerability.',
          bn: 'বাংলাদেশ এলডিসি-পরবর্তী (স্বল্পোন্নত দেশ থেকে উত্তরণ পরবর্তী) যুগে প্রবেশ করার সাথে সাথে পশ্চিমা বৃহৎ অর্থনীতিগুলোতে শুল্কমুক্ত ও কোটামুক্ত বাজার সুবিধার আরামদায়ক বলয় ধীরে ধীরে সংকুচিত হয়ে আসছে। তিন দশকেরও বেশি সময় ধরে তৈরি পোশাক (আরএমজি) খাত রপ্তানি প্রবৃদ্ধির অবিসংবাদিত চালিকাশক্তি হিসেবে কাজ করেছে, যা মোট পণ্য রপ্তানির ৮০ শতাংশেরও বেশি। তবুও একক খাতের ওপর এই অতি-নির্ভরশীলতা এখন একটি গুরুতর কাঠামোগত ঝুঁকিতে পরিণত হয়েছে।'
        },
        {
          original: 'Without pragmatic policy reforms to unlock high-value sectors such as pharmaceuticals, light engineering, leather goods, and IT-enabled services, export earnings could face prolonged stagnation. Negotiating Free Trade Agreements (FTAs) and Economic Partnership Agreements (EPAs) with ASEAN and European partners is no longer optional—it is an economic imperative.',
          bn: 'ওষুধ শিল্প, হালকা প্রকৌশল, চামড়াজাত পণ্য এবং তথ্যপ্রযুক্তি-নির্ভর সেবার মতো উচ্চ-মূল্যের খাতগুলোকে এগিয়ে নেওয়ার জন্য বাস্তববাদী নীতিগত সংস্কার ছাড়া রপ্তানি আয় দীর্ঘমেয়াদী স্থবিরতার মুখে পড়তে পারে। আসিয়ান এবং ইউরোপীয় অংশীদারদের সাথে মুক্ত বাণিজ্য চুক্তি (এফটিএ) এবং অর্থনৈতিক অংশীদারিত্ব চুক্তি (ইপিএ) সম্পাদন এখন আর ঐচ্ছিক নয়—এটি একটি অর্থনৈতিক অপরিহার্যতা।'
        },
        {
          original: 'Equally vital is resolving domestic logistics bottlenecks, modernizing Chattogram Port turnaround times, and restoring regulatory accountability within commercial banks so productive SMEs can access affordable liquidity. Only through institutional resilience and workforce upskilling can Bangladesh turn graduation into a catalyst for upper-middle-income transformation.',
          bn: 'একইভাবে গুরুত্বপূর্ণ হলো অভ্যন্তরীণ লজিস্টিকস প্রতিবন্ধকতা দূর করা, চট্টগ্রাম বন্দরের পণ্য খালাসের সময় আধুনিকায়ন করা এবং বাণিজ্যিক ব্যাংকগুলোতে নিয়ন্ত্রণমূলক জবাবদিহিতা ফিরিয়ে আনা—যাতে উৎপাদনশীল ক্ষুদ্র ও মাঝারি উদ্যোক্তারা (এসএমই) সাশ্রয়ী তারল্য বা ঋণ সুবিধা পায়। কেবল প্রাতিষ্ঠানিক সহনশীলতা এবং শ্রমশক্তির দক্ষতা বৃদ্ধির মাধ্যমেই বাংলাদেশ এই উত্তরণকে উচ্চ-মধ্যম আয়ের দেশে রূপান্তরের অনুঘটকে পরিণত করতে পারবে।'
        }
      ],
      summaryBn: [
        'এলডিসি উত্তরণের পর ইউরোপ ও পশ্চিমা বাজারে বাংলাদেশের শুল্কমুক্ত (DFQF) রপ্তানি সুবিধা ধীরে ধীরে শেষ হয়ে যাবে।',
        'মোট রপ্তানির ৮০%-এর বেশি শুধু তৈরি পোশাক (RMG) খাত-নির্ভর হওয়াটা অর্থনীতির জন্য বড় কাঠামোগত ঝুঁকি।',
        'ওষুধ, চামড়া, লাইট ইঞ্জিনিয়ারিং ও আইটি সেবা খাতে রপ্তানি বৈচিত্র্যকরণ এবং আসিয়ান ও ইউরোপের সাথে FTA/EPA চুক্তি এখন অপরিহার্য।',
        'বন্দর জট নিরসন, ব্যাংকিং খাতে জবাবদিহিতা ও SME ঋণ সহজলভ্য না করলে উচ্চ-মধ্যম আয়ের লক্ষ্যমাত্রা অর্জন কঠিন হবে।'
      ],
      summaryEn: [
        'Post-LDC graduation erodes Bangladesh’s duty-free, quota-free (DFQF) preferential market access in Western economies.',
        'Over-reliance on RMG (>80% of merchandise exports) creates acute structural vulnerability.',
        'Diversifying into pharmaceuticals, leather, light engineering, and IT—backed by FTAs/EPAs—is an economic imperative.',
        'Fixing port logistics bottlenecks, banking accountability, and SME credit liquidity is essential for sustainable transition.'
      ],
      vocabulary: [
        {
          word: 'vulnerability',
          pos: 'noun',
          bn: 'ঝুঁকিপ্রবণতা / নাজুক অবস্থা',
          en: 'Exposure to the possibility of economic or physical harm.',
          synonyms: ['fragility', 'susceptibility', 'exposure'],
          antonyms: ['resilience', 'invulnerability', 'strength'],
          example: 'Heavy export concentration creates a structural vulnerability for emerging economies.'
        },
        {
          word: 'pragmatic',
          pos: 'adjective',
          bn: 'বাস্তববাদী / প্রায়োগিক',
          en: 'Dealing with challenges sensibly and realistically.',
          synonyms: ['practical', 'realistic', 'sensible'],
          antonyms: ['idealistic', 'impractical', 'utopian'],
          example: 'Pragmatic trade diplomacy is required to sign bilateral FTAs.'
        },
        {
          word: 'imperative',
          pos: 'noun / adj',
          bn: 'অপরিহার্য / অত্যাবশ্যক',
          en: 'Of vital and unavoidable importance.',
          synonyms: ['essential', 'crucial', 'mandatory'],
          antonyms: ['optional', 'dispensable', 'trivial'],
          example: 'Export diversification has become an economic imperative.'
        },
        {
          word: 'bottleneck',
          pos: 'noun',
          bn: 'প্রতিবন্ধকতা / জট',
          en: 'A point of congestion that slows down a whole system.',
          synonyms: ['obstruction', 'impediment', 'chokepoint'],
          antonyms: ['breakthrough', 'facilitator'],
          example: 'Customs delays create severe supply-chain bottlenecks.'
        },
        {
          word: 'catalyst',
          pos: 'noun',
          bn: 'অনুঘটক / চালিকাশক্তি',
          en: 'Something that precipitates rapid positive change.',
          synonyms: ['impetus', 'stimulus', 'spark'],
          antonyms: ['deterrent', 'hindrance'],
          example: 'Skill development acts as a catalyst for industrial productivity.'
        }
      ],
      dataFacts: [
        { label: 'RMG Export Share', value: 'Accounts for over 80% of Bangladesh’s total merchandise exports.' },
        { label: 'Key Trade Preference', value: 'Duty-Free Quota-Free (DFQF) & EU Everything But Arms (EBA) transition post-LDC.' },
        { label: 'Priority Diversification Sectors', value: 'Pharmaceuticals, Light Engineering, Leather Goods, IT-Enabled Services (ITES).' },
        { label: 'Trade Instruments', value: 'FTA (Free Trade Agreement), EPA (Economic Partnership Agreement), GSP+.' }
      ],
      writtenTopics: [
        { type: 'English Essay (50 Marks)', prompt: 'LDC Graduation of Bangladesh: Challenges, Opportunities, and Policy Roadmap for Export Diversification.' },
        { type: 'Letter to the Editor (20 Marks)', prompt: 'Write a letter to the Editor of The Daily Star highlighting urgent reforms needed at Chattogram Port and banking SME lending.' },
        { type: 'Bangladesh Affairs Written', prompt: 'Why is single-product export dependency risky for Bangladesh after LDC graduation? Suggest five actionable policy measures.' },
        { type: 'Viva Cross-Question', prompt: 'What is the difference between GSP, EBA, and GSP+? How will EU trade terms change for Bangladesh?' }
      ],
      translationPractice: {
        source: 'Without pragmatic policy reforms to unlock high-value sectors such as pharmaceuticals, light engineering, leather goods, and IT-enabled services, export earnings could face prolonged stagnation.',
        modelBn: 'ওষুধ শিল্প, হালকা প্রকৌশল, চামড়াজাত পণ্য এবং তথ্যপ্রযুক্তি-নির্ভর সেবার মতো উচ্চ-মূল্যের খাতগুলোকে বিকশিত করার জন্য বাস্তববাদী নীতি-সংস্কার ছাড়া রপ্তানি আয় দীর্ঘমেয়াদী স্থবিরতার মুখে পড়তে পারে।'
      }
    },
    {
      id: 'seed-pa-banking-2026',
      date: '2026-12-23',
      newspaperId: 'prothom-alo-bn',
      newspaper: 'Prothom Alo (প্রথম আলো)',
      shortName: 'প্রথম আলো',
      region: 'BD Bangla',
      language: 'bn',
      section: 'সম্পাদকীয় ও মতামত',
      accent: '#dc2626',
      paywall: false,
      title: 'খেলাপি ঋণ ও ব্যাংকিং খাতের সুশাসন: কঠোর জবাবদিহিতাই একমাত্র পথ',
      author: 'সম্পাদকীয় ডেস্ক',
      publishedAt: '2026-12-23T07:00:00+06:00',
      sourceUrl: 'https://www.prothomalo.com/opinion',
      readingMinutes: 3,
      isLiveFetched: false,
      isDeepAiAnalyzed: true,
      bcsTags: ['Economy & Banking', 'Governance & Law', 'Bangladesh Affairs'],
      bcsRelevanceScore: 'High',
      paragraphs: [
        {
          original: 'দেশের আর্থিক খাতের মেরুদণ্ড হলো ব্যাংকিং ব্যবস্থা। কিন্তু দীর্ঘদিনের দুর্বল তদারকি, রাজনৈতিক প্রভাব এবং ইচ্ছাকৃত ঋণখেলাপিদের প্রতি নমনীয় নীতির কারণে খেলাপি ঋণের বোঝা অর্থনীতির জন্য মারাত্মক ঝুঁকি তৈরি করেছে। প্রকৃত উদ্যোক্তারা যেখানে ঋণ পেতে হিমশিম খাচ্ছেন, সেখানে প্রভাবশালী গোষ্ঠীর হাতে আটকে আছে বিপুল পরিমাণ আমানতকারীর অর্থ।',
          bn: 'দেশের আর্থিক খাতের মেরুদণ্ড হলো ব্যাংকিং ব্যবস্থা। কিন্তু দীর্ঘদিনের দুর্বল তদারকি, রাজনৈতিক প্রভাব এবং ইচ্ছাকৃত ঋণখেলাপিদের প্রতি নমনীয় নীতির কারণে খেলাপি ঋণের বোঝা অর্থনীতির জন্য মারাত্মক ঝুঁকি তৈরি করেছে। প্রকৃত উদ্যোক্তারা যেখানে ঋণ পেতে হিমশিম খাচ্ছেন, সেখানে প্রভাবশালী গোষ্ঠীর হাতে আটকে আছে বিপুল পরিমাণ আমানতকারীর অর্থ।'
        },
        {
          original: 'কেন্দ্রীয় ব্যাংকের পূর্ণ স্বায়ত্তশাসন নিশ্চিত করা এবং অর্থঋণ আদালতের মামলা দ্রুত নিষ্পত্তি না করলে ব্যাংক খাতে আস্থা ফেরানো সম্ভব নয়। পাশাপাশি ঝুঁকি-ভিত্তিক তদারকি (Risk-Based Supervision) এবং ডিজিটাল ক্রেডিট স্কোরিং ব্যবস্থা চালু করা সময়ের দাবি।',
          bn: 'কেন্দ্রীয় ব্যাংকের পূর্ণ স্বায়ত্তশাসন নিশ্চিত করা এবং অর্থঋণ আদালতের মামলা দ্রুত নিষ্পত্তি না করলে ব্যাংক খাতে আস্থা ফেরানো সম্ভব নয়। পাশাপাশি ঝুঁকি-ভিত্তিক তদারকি (Risk-Based Supervision) এবং ডিজিটাল ক্রেডিট স্কোরিং ব্যবস্থা চালু করা সময়ের দাবি।'
        }
      ],
      summaryBn: [
        'দুর্বল তদারকি ও ইচ্ছাকৃত ঋণখেলাপিদের দায়মুক্তির ফলে ব্যাংকিং খাতে খেলাপি ঋণ (NPL) ভয়াবহ রূপ নিয়েছে।',
        'আমানতকারীদের সুরক্ষা ও প্রকৃত উদ্যোক্তাদের ঋণ নিশ্চিত করতে কেন্দ্রীয় ব্যাংকের পূর্ণ স্বায়ত্তশাসন জরুরি।',
        'অর্থঋণ আদালতের দ্রুত বিচার, ঝুঁকি-ভিত্তিক তদারকি ও ব্যাংক পরিচালনা পর্ষদে সুশাসন প্রতিষ্ঠাই উত্তরণের পথ।'
      ],
      summaryEn: [
        'Weak regulatory oversight and leniency toward willful loan defaulters have turned non-performing loans (NPLs) into a systemic threat.',
        'Full autonomy for Bangladesh Bank and swift disposal of Artha Rin Adalat cases are indispensable to restore depositor trust.',
        'Adopting risk-based supervision and digital credit scoring is essential for sustainable banking governance.'
      ],
      vocabulary: [
        {
          word: 'Non-Performing Loan (NPL)',
          pos: 'term',
          bn: 'খেলাপি ঋণ',
          en: 'A loan in which the borrower is in default due to unpaid scheduled payments.',
          synonyms: ['bad loan', 'defaulted credit'],
          antonyms: ['performing asset', 'regular loan'],
          example: 'Rising NPL ratios weaken bank capital adequacy and liquidity.'
        },
        {
          word: 'Autonomous',
          pos: 'adjective',
          bn: 'স্বায়ত্তশাসিত / স্বাধীন',
          en: 'Independent in decision-making without external interference.',
          synonyms: ['independent', 'self-governing'],
          antonyms: ['subordinate', 'controlled'],
          example: 'An autonomous central bank strengthens financial stability.'
        }
      ],
      dataFacts: [
        { label: 'আইনি কাঠামো', value: 'অর্থঋণ আদালত আইন, ২০০৩ এবং ব্যাংক কোম্পানি আইন, ১৯৯১ (সংশোধিত ২০২৩)।' },
        { label: 'নিয়ন্ত্রক সংস্থা', value: 'বাংলাদেশ ব্যাংক (কেন্দ্রীয় ব্যাংক) — প্রতিষ্ঠিত ১৬ ডিসেম্বর ১৯৭১।' },
        { label: 'সুশাসনের হাতিয়ার', value: 'Risk-Based Supervision (RBS), Basel-III Capital Adequacy Framework।' }
      ],
      writtenTopics: [
        { type: 'বাংলা প্রবন্ধ (৪০ নম্বর)', prompt: 'বাংলাদেশের ব্যাংকিং খাতের চ্যালেঞ্জ, খেলাপি ঋণ সংকট ও সুশাসন প্রতিষ্ঠার উপায়।' },
        { type: 'Bangla-to-English Translation (25 Marks)', prompt: 'উপরের প্রথম অনুচ্ছেদটি ইংরেজিতে অনুবাদ করার চর্চা করুন (Key terms: willful defaulters, regulatory oversight, depositor confidence)।' }
      ],
      translationPractice: {
        source: 'দেশের আর্থিক খাতের মেরুদণ্ড হলো ব্যাংকিং ব্যবস্থা। কেন্দ্রীয় ব্যাংকের পূর্ণ স্বায়ত্তশাসন নিশ্চিত না করলে ব্যাংক খাতে আস্থা ফেরানো সম্ভব নয়।',
        modelBn: 'English Model: The banking system is the backbone of a nation’s financial sector. Without ensuring full autonomy of the central bank, it is impossible to restore confidence in the banking industry.'
      }
    },
    {
      id: 'seed-guardian-climate-2026',
      date: '2026-12-23',
      newspaperId: 'guardian-opinion',
      newspaper: 'The Guardian (UK)',
      shortName: 'The Guardian',
      region: 'World English',
      language: 'en',
      section: 'Opinion & Editorial',
      accent: '#052962',
      paywall: false,
      title: 'The Climate Finance Deficit: Why Loss and Damage Pledges Must Move from Rhetoric to Grants',
      author: 'Guardian Editorial View',
      publishedAt: '2026-12-23T05:15:00Z',
      sourceUrl: 'https://www.theguardian.com/uk/commentisfree',
      readingMinutes: 4,
      isLiveFetched: false,
      isDeepAiAnalyzed: true,
      bcsTags: ['Environment & Climate', 'International Affairs'],
      bcsRelevanceScore: 'High',
      paragraphs: [
        {
          original: 'Across South Asia and small island states, extreme heatwaves, salinity intrusion, and unseasonal floods have ceased to be future projections—they are daily fiscal emergencies. Yet global climate finance continues to suffer from a glaring inequity: most funds offered to vulnerable nations arrive as high-interest loans rather than non-debt-creating grants.',
          bn: 'দক্ষিণ এশিয়া এবং ক্ষুদ্র দ্বীপরাষ্ট্রগুলোতে তীব্র তাপপ্রবাহ, লবণাক্ততার অনুপ্রবেশ এবং অসময়ের বন্যা এখন আর ভবিষ্যতের পূর্বাভাস নয়—এগুলো প্রতিদিনের আর্থিক জরুরি অবস্থায় পরিণত হয়েছে। তবুও বৈশ্বিক জলবায়ু অর্থায়নে একটি স্পষ্ট বৈষম্য রয়ে গেছে: ঝুঁকিপূর্ণ দেশগুলোকে দেওয়া বেশিরভাগ তহবিল অনুদানের পরিবর্তে উচ্চ সুদের ঋণ হিসেবে আসে।'
        },
        {
          original: 'For deltaic countries like Bangladesh, which contribute less than 0.5 percent of global greenhouse gas emissions yet rank among the most climate-exposed nations on Earth, borrowing to rebuild cyclone-shattered embankments only exacerbates sovereign debt pressure. True climate justice demands transparent grant disbursement under the Loss and Damage Fund alongside rapid fossil-fuel mitigation by major emitters.',
          bn: 'বাংলাদেশের মতো ব-দ্বীপ রাষ্ট্রগুলোর জন্য—যারা বৈশ্বিক গ্রিনহাউস গ্যাস নির্গমনে ০.৫ শতাংশেরও কম অবদান রাখে অথচ পৃথিবীর সবচেয়ে জলবায়ু-ঝুঁকিপূর্ণ দেশগুলোর তালিকায় রয়েছে—ঘূর্ণিঝড়ে বিধ্বস্ত বাঁধ পুনর্নির্মাণের জন্য ঋণ নেওয়া কেবল সার্বভৌম ঋণের চাপকেই আরও তীব্র করে। প্রকৃত জলবায়ু ন্যায়বিচারের জন্য বড় নির্গমনকারী দেশগুলোর দ্রুত জীবাশ্ম জ্বালানি হ্রাসের পাশাপাশি লস অ্যান্ড ড্যামেজ ফান্ডের আওতায় স্বচ্ছ অনুদান বিতরণ প্রয়োজন।'
        }
      ],
      summaryBn: [
        'দক্ষিণ এশিয়া ও ক্ষুদ্র দ্বীপরাষ্ট্রগুলোতে জলবায়ু বিপর্যয় এখন প্রতিদিনের অর্থনৈতিক সংকটে পরিণত হয়েছে।',
        'বৈশ্বিক জলবায়ু অর্থায়নের বড় বৈষম্য হলো—অনুদানের বদলে উচ্চ সুদের ঋণ দেওয়া হয়, যা দরিদ্র দেশগুলোর ঋণের বোঝা বাড়ায়।',
        'বাংলাদেশ বৈশ্বিক কার্বন নির্গমনে ০.৫%-এর কম দায়ী হয়েও শীর্ষ ঝুঁকিপূর্ণ দেশ—তাই Loss & Damage Fund থেকে সরাসরি অনুদান (Grant) পাওয়া ন্যায্য অধিকার।'
      ],
      summaryEn: [
        'Climate disasters in South Asia and island states have shifted from long-term projections to immediate fiscal emergencies.',
        'Climate finance remains inequitable because wealthy nations largely provide loans instead of grants, worsening debt distress.',
        'Low-emission frontline states like Bangladesh (<0.5% global emissions) need transparent grant-based Loss and Damage funding plus real carbon mitigation.'
      ],
      vocabulary: [
        {
          word: 'inequity',
          pos: 'noun',
          bn: 'বৈষম্য / অবিচার',
          en: 'Lack of fairness or systemic injustice.',
          synonyms: ['disparity', 'injustice', 'imbalance'],
          antonyms: ['equity', 'fairness', 'justice'],
          example: 'Climate finance inequity undermines multilateral trust at UN summits.'
        },
        {
          word: 'exacerbate',
          pos: 'verb',
          bn: 'আরও তীব্র বা অবনতি করা',
          en: 'To make an existing problem worse.',
          synonyms: ['aggravate', 'intensify', 'compound'],
          antonyms: ['alleviate', 'mitigate', 'ameliorate'],
          example: 'Debt-heavy climate loans exacerbate fiscal stress in developing countries.'
        },
        {
          word: 'mitigation',
          pos: 'noun',
          bn: 'প্রশমন / হ্রাসকরণ',
          en: 'Efforts to reduce or prevent emission of greenhouse gases.',
          synonyms: ['reduction', 'abatement', 'alleviation'],
          antonyms: ['aggravation', 'escalation'],
          example: 'Emission mitigation and coastal adaptation must go hand in hand.'
        },
        {
          word: 'rhetoric',
          pos: 'noun',
          bn: 'বাকচাতুর্য / ফাঁকা বুলি (প্রায়োগিক পদক্ষেপহীন ভাষণ)',
          en: 'Persuasive language often lacking sincerity or concrete action.',
          synonyms: ['oratory', 'eloquence', 'empty talk'],
          antonyms: ['action', 'implementation', 'substance'],
          example: 'Vulnerable countries need concrete funding rather than summit rhetoric.'
        }
      ],
      dataFacts: [
        { label: 'Bangladesh Global Emission Share', value: 'Less than 0.5% of total global greenhouse gas emissions.' },
        { label: 'Loss and Damage Fund', value: 'Agreed at COP27 (Egypt, 2022) and operationalized at COP28 (Dubai, 2023) to support climate-vulnerable nations.' },
        { label: 'Key Climate Terms', value: 'Mitigation (প্রশমন), Adaptation (অভিযোজন), Climate Justice (জলবায়ু ন্যায়বিচার), Salinity Intrusion (লবণাক্ততা অনুপ্রবেশ)।' }
      ],
      writtenTopics: [
        { type: 'International Affairs Written', prompt: 'Explain the concept of Climate Justice and the role of the Loss and Damage Fund for frontline states like Bangladesh.' },
        { type: 'English Translation (25 Marks)', prompt: 'Translate the 2nd paragraph into fluent, formal Bangla.' }
      ],
      translationPractice: {
        source: 'True climate justice demands transparent grant disbursement under the Loss and Damage Fund alongside rapid fossil-fuel mitigation by major emitters.',
        modelBn: 'প্রকৃত জলবায়ু ন্যায়বিচারের জন্য প্রধান কার্বন নির্গমনকারী দেশগুলোর দ্রুত জীবাশ্ম জ্বালানি হ্রাসের পাশাপাশি লস অ্যান্ড ড্যামেজ ফান্ডের আওতায় স্বচ্ছ অনুদান বিতরণ অপরিহার্য।'
      }
    },
    {
      id: 'seed-aj-indopacific-2026',
      date: '2026-12-23',
      newspaperId: 'al-jazeera',
      newspaper: 'Al Jazeera English',
      shortName: 'Al Jazeera',
      region: 'World English',
      language: 'en',
      section: 'Opinions & Global Affairs',
      accent: '#d97706',
      paywall: false,
      title: 'Bay of Bengal Geopolitics: How Middle Powers Are Balancing Maritime Trade and Strategic Autonomy',
      author: 'Dr. Tareq Rahman (Guest Analyst)',
      publishedAt: '2026-12-23T04:00:00Z',
      sourceUrl: 'https://www.aljazeera.com/opinions',
      readingMinutes: 3,
      isLiveFetched: false,
      isDeepAiAnalyzed: true,
      bcsTags: ['International Affairs', 'Bangladesh Affairs'],
      bcsRelevanceScore: 'High',
      paragraphs: [
        {
          original: 'Positioned at the maritime crossroads between South Asia and Southeast Asia, the Bay of Bengal has transformed from a peripheral waterway into a pivotal arena of Indo-Pacific diplomacy. Deep-sea ports, submarine energy cables, and blue-economy fishing corridors make this littoral zone indispensable to global supply chains.',
          bn: 'দক্ষিণ এশিয়া ও দক্ষিণ-পূর্ব এশিয়ার সামুদ্রিক সংযোগস্থলে অবস্থিত বঙ্গোপসাগর একসময়ের প্রান্তিক জলপথ থেকে বর্তমানে ইন্দো-প্যাসিফিক কূটনীতির একটি অত্যন্ত গুরুত্বপূর্ণ কেন্দ্রে পরিণত হয়েছে। গভীর সমুদ্রবন্দর, সাবমেরিন জ্বালানি কেবল এবং সুনীল অর্থনীতির (ব্লু ইকোনমি) মৎস্য করিডোর এই উপকূলীয় অঞ্চলকে বৈশ্বিক সরবরাহ ব্যবস্থার জন্য অপরিহার্য করে তুলেছে।'
        },
        {
          original: 'For littoral states such as Bangladesh, preserving strategic autonomy requires deft multilateralism—welcoming infrastructure investment while avoiding military alignment or debt traps. Regional groupings like BIMSTEC offer a pragmatic platform to deepen maritime connectivity without surrendering sovereignty.',
          bn: 'বাংলাদেশের মতো উপকূলীয় রাষ্ট্রগুলোর জন্য কৌশলগত স্বায়ত্তশাসন বজায় রাখতে দক্ষ বহুপাক্ষিক কূটনীতির প্রয়োজন—যেখানে সামরিক জোট বা ঋণের ফাঁদ এড়িয়ে অবকাঠামোগত বিনিয়োগকে স্বাগত জানানো হবে। বিমসটেক (BIMSTEC)-এর মতো আঞ্চলিক জোট সার্বভৌমত্ব অক্ষুণ্ণ রেখেই সামুদ্রিক সংযোগ জোরদার করার একটি বাস্তববাদী প্ল্যাটফর্ম হিসেবে কাজ করতে পারে।'
        }
      ],
      summaryBn: [
        'ইন্দো-প্যাসিফিক কূটনীতিতে বঙ্গোপসাগর এখন বৈশ্বিক বাণিজ্য, গভীর সমুদ্রবন্দর ও সুনীল অর্থনীতির মূল কেন্দ্রবিন্দু।',
        'বাংলাদেশের কৌশলগত স্বায়ত্তশাসন রক্ষায় সামরিক জোটনিরপেক্ষতা ও ঋণের ফাঁদ এড়িয়ে বহুপাক্ষিক কূটনীতি অনুসরণ জরুরি।',
        'দক্ষিণ ও দক্ষিণ-পূর্ব এশিয়ার সেতুবন্ধন হিসেবে BIMSTEC (সদর দপ্তর ঢাকা) আঞ্চলিক সংযোগে গুরুত্বপূর্ণ ভূমিকা রাখতে পারে।'
      ],
      summaryEn: [
        'The Bay of Bengal is now a strategic Indo-Pacific maritime hub linking South and Southeast Asia.',
        'Littoral nations like Bangladesh must practice multi-aligned diplomacy—attracting infrastructure capital while avoiding military blocs and debt traps.',
        'BIMSTEC provides a pragmatic regional framework for maritime connectivity and blue-economy cooperation.'
      ],
      vocabulary: [
        {
          word: 'littoral',
          pos: 'adjective',
          bn: 'উপকূলীয় / তীরবর্তী',
          en: 'Relating to or situated on the shore of the sea or a bay.',
          synonyms: ['coastal', 'maritime', 'shoreline'],
          antonyms: ['inland', 'landlocked'],
          example: 'Bangladesh is a key littoral state of the Bay of Bengal.'
        },
        {
          word: 'multilateralism',
          pos: 'noun',
          bn: 'বহুপাক্ষিকতাবাদ',
          en: 'Cooperation among three or more countries on shared interests.',
          synonyms: ['internationalism', 'collective diplomacy'],
          antonyms: ['unilateralism', 'isolationism'],
          example: 'Effective multilateralism shields smaller states from great-power rivalry.'
        },
        {
          word: 'sovereignty',
          pos: 'noun',
          bn: 'সার্বভৌমত্ব',
          en: 'Supreme independent authority of a state.',
          synonyms: ['autonomy', 'independence'],
          antonyms: ['subjugation', 'dependence'],
          example: 'Maritime boundary verdicts secured Bangladesh’s resource sovereignty.'
        }
      ],
      dataFacts: [
        { label: 'BIMSTEC Headquarters', value: 'Dhaka, Bangladesh (7 members: Bangladesh, Bhutan, India, Myanmar, Nepal, Sri Lanka, Thailand).' },
        { label: 'Foreign Policy Principle', value: 'Article 25 of Bangladesh Constitution: "Friendship to all, malice towards none."' },
        { label: 'Maritime Area of BD', value: '1,18,813 sq km maritime zone settled via ITLOS (2012) and PCA (2014).' }
      ],
      writtenTopics: [
        { type: 'International Affairs Written (15 Marks)', prompt: 'Discuss the geopolitical significance of the Bay of Bengal and Bangladesh’s Indo-Pacific Outlook.' },
        { type: 'Viva Question', prompt: 'Why is BIMSTEC headquartered in Dhaka, and how does Bangladesh balance relations between India, China, and the US?' }
      ],
      translationPractice: {
        source: 'For littoral states such as Bangladesh, preserving strategic autonomy requires deft multilateralism—welcoming infrastructure investment while avoiding military alignment.',
        modelBn: 'বাংলাদেশের মতো উপকূলীয় রাষ্ট্রগুলোর জন্য কৌশলগত স্বায়ত্তশাসন রক্ষায় দক্ষ বহুপাক্ষিক কূটনীতির প্রয়োজন—যার মাধ্যমে সামরিক জোট এড়িয়ে অবকাঠামোগত বিনিয়োগকে স্বাগত জানানো সম্ভব।'
      }
    }
  ],

  '2026-12-22': [
    {
      id: 'seed-tbs-inflation-2026',
      date: '2026-12-22',
      newspaperId: 'tbs-thoughts',
      newspaper: 'The Business Standard',
      shortName: 'TBS',
      region: 'BD English',
      language: 'en',
      section: 'Thoughts & Economy',
      accent: '#0f766e',
      paywall: false,
      title: 'Taming Food Inflation: Why Monetary Tightening Alone Cannot Fix Broken Supply Chains',
      author: 'TBS Policy Desk',
      publishedAt: '2026-12-22T08:00:00+06:00',
      sourceUrl: 'https://www.tbsnews.net/thoughts',
      readingMinutes: 3,
      isLiveFetched: false,
      isDeepAiAnalyzed: true,
      bcsTags: ['Economy & Banking', 'Bangladesh Affairs'],
      bcsRelevanceScore: 'High',
      paragraphs: [
        {
          original: 'Raising policy interest rates is the textbook monetary response to inflation, yet kitchen-market prices across Bangladesh often defy conventional theory. When middlemen syndicates, inadequate cold-storage facilities, and highway extortion inflate farm-to-fork transport costs, contractionary monetary policy has limited efficacy on perishable food items.',
          bn: 'মুদ্রাস্ফীতি নিয়ন্ত্রণে নীতি সুদহার বৃদ্ধি একটি প্রচলিত মুদ্রানীতিগত পদক্ষেপ, তবুও বাংলাদেশের কাঁচাবাজারের দর প্রায়ই প্রচলিত অর্থনৈতিক তত্ত্ব মানে না। যখন মধ্যস্বত্বভোগী সিন্ডিকেট, অপর্যাপ্ত হিমাগার সুবিধা এবং মহাসড়কে চাঁদাবাজি কৃষকের মাঠ থেকে ভোক্তার পাত পর্যন্ত পরিবহন ব্যয় বাড়িয়ে দেয়, তখন সংকোচনমূলক মুদ্রানীতি পচনশীল খাদ্যপণ্যের দামে সীমিত প্রভাব ফেলে।'
        },
        {
          original: 'A durable solution demands synchronized fiscal and market governance: real-time agricultural production data, competitive wholesale hubs, zero tolerance for transport extortion, and timely tariff adjustments before seasonal shortages strike.',
          bn: 'একটি টেকসই সমাধানের জন্য সমন্বিত রাজস্ব ও বাজার সুশাসন প্রয়োজন: সঠিক ও তাৎক্ষণিক কৃষি উৎপাদন তথ্য, প্রতিযোগিতামূলক পাইকারি বাজার, পরিবহন চাঁদাবাজির বিরুদ্ধে শূন্য সহনশীলতা এবং মৌসুমি সংকট শুরুর আগেই সময়মতো শুল্ক সমন্বয়।'
        }
      ],
      summaryBn: [
        'শুধু সুদহার বাড়িয়ে (সংকোচনমূলক মুদ্রানীতি) বাংলাদেশের খাদ্য মুদ্রাস্ফীতি পুরোপুরি কমানো যায় না।',
        'মধ্যস্বত্বভোগী সিন্ডিকেট, হিমাগারের অভাব ও পরিবহন চাঁদাবাজি বাজারদর বাড়ার প্রধান সরবরাহ-সংক্রান্ত (Supply-side) কারণ।',
        'সঠিক কৃষি ডেটা, বাজার মনিটরিং এবং সময়মতো আমদানি শুল্ক সমন্বয় করাই স্থায়ী সমাধান।'
      ],
      summaryEn: [
        'Contractionary monetary policy (higher policy rates) alone cannot tame supply-driven food inflation.',
        'Cold-storage shortages, market syndicates, and transport extortion distort farm-to-table pricing.',
        'Coordinated fiscal tariff adjustments, accurate crop data, and competitive wholesale markets are needed.'
      ],
      vocabulary: [
        {
          word: 'efficacy',
          pos: 'noun',
          bn: 'কার্যকারিতা / ফলপ্রসূতা',
          en: 'The ability to achieve a desired outcome.',
          synonyms: ['effectiveness', 'potency', 'efficiency'],
          antonyms: ['inefficacy', 'futility'],
          example: 'The efficacy of market monitoring depends on accurate supply data.'
        },
        {
          word: 'fiscal',
          pos: 'adjective',
          bn: 'রাজস্ব ও সরকারি ব্যয় সংক্রান্ত',
          en: 'Relating to government taxation, tariffs, and public budget.',
          synonyms: ['budgetary', 'financial'],
          antonyms: ['non-financial'],
          example: 'Synchronized fiscal and monetary policies stabilize consumer prices.'
        }
      ],
      dataFacts: [
        { label: 'Two Types of Inflation', value: 'Demand-Pull Inflation (চাহিদাজনিত) vs Cost-Push / Supply-Side Inflation (ব্যয়বৃদ্ধিজনিত)।' },
        { label: 'Key Policy Tools', value: 'Monetary Policy (Bangladesh Bank: Repo Rate, CRR) vs Fiscal Policy (Ministry of Finance: VAT, Import Duty, Subsidy).' }
      ],
      writtenTopics: [
        { type: 'Bank Job & BCS Focus Writing', prompt: 'Causes of Persistent Food Inflation in Bangladesh and the Limits of Monetary Policy.' }
      ],
      translationPractice: {
        source: 'A durable solution demands synchronized fiscal and market governance: real-time agricultural production data, competitive wholesale hubs, and timely tariff adjustments.',
        modelBn: 'একটি টেকসই সমাধানের জন্য সমন্বিত রাজস্ব ও বাজার সুশাসন প্রয়োজন: তাৎক্ষণিক কৃষি উৎপাদন তথ্য, প্রতিযোগিতামূলক পাইকারি কেন্দ্র এবং সময়মতো শুল্ক সমন্বয়।'
      }
    },
    {
      id: 'seed-econ-ai-2026',
      date: '2026-12-22',
      newspaperId: 'economist-leaders',
      newspaper: 'The Economist',
      shortName: 'The Economist',
      region: 'World English',
      language: 'en',
      section: 'Leaders (Editorials)',
      accent: '#e3120b',
      paywall: true,
      title: 'AI and the Global Workforce: Preparing Developing Economies for the Automation Paradigm Shift',
      author: 'The Economist Leaders (Summary Digest)',
      publishedAt: '2026-12-22T09:00:00Z',
      sourceUrl: 'https://www.economist.com/leaders',
      readingMinutes: 2,
      isLiveFetched: false,
      isDeepAiAnalyzed: true,
      bcsTags: ['Science & ICT', 'Economy & Banking', 'Society & Education'],
      bcsRelevanceScore: 'High',
      paragraphs: [
        {
          original: '[Paywalled Source — Legal Study Digest] Artificial intelligence is rapidly reshaping white-collar outsourcing, software services, and industrial productivity worldwide. For labor-abundant economies hoping to capture a demographic dividend, routine clerical and basic coding jobs face unprecedented automation pressure.',
          bn: '[পেওয়ালযুক্ত উৎস — লিগ্যাল স্টাডি সারসংক্ষেপ] কৃত্রিম বুদ্ধিমত্তা (AI) বিশ্বজুড়ে দ্রুত আউটসোর্সিং, সফটওয়্যার সেবা এবং শিল্প উৎপাদনশীলতার ধরন বদলে দিচ্ছে। যেসব শ্রমঘন অর্থনীতি জনমিতিক লভ্যাংশ (Demographic Dividend) কাজে লাগাতে চায়, তাদের সাধারণ দাপ্তরিক ও প্রাথমিক কোডিং চাকরিতে নজিরবিহীন অটোমেশন চাপ তৈরি হয়েছে।'
        },
        {
          original: 'Countries that modernize university curricula, expand broadband access, and train workers to collaborate with AI tools rather than compete against them will emerge as winners of the Fourth Industrial Revolution.',
          bn: 'যেসব দেশ বিশ্ববিদ্যালয়ের পাঠ্যক্রম আধুনিকায়ন করবে, দ্রুতগতির ইন্টারনেট প্রসারিত করবে এবং কর্মীদের AI-এর প্রতিদ্বন্দ্বী নয় বরং সহযোগী হিসেবে কাজ করার প্রশিক্ষণ দেবে, তারাই চতুর্থ শিল্প বিপ্লবের বিজয়ী হিসেবে আবির্ভূত হবে।'
        }
      ],
      summaryBn: [
        'কৃত্রিম বুদ্ধিমত্তা (AI) বিশ্বব্যাপী আউটসোর্সিং ও রুটিন অফিস জবগুলোতে বড় পরিবর্তন আনছে।',
        'বাংলাদেশের মতো তরুণ জনগোষ্ঠী-সমৃদ্ধ (Demographic Dividend) দেশের জন্য শুধু সাধারণ ডিগ্রি নয়, AI-সহায়ক দক্ষতা (Upskilling) জরুরি।',
        'চতুর্থ শিল্প বিপ্লব (4IR) মোকাবিলায় বিশ্ববিদ্যালয়ের কারিকুলাম সংস্কার ও ডিজিটাল অবকাঠামো গড়ে তুলতে হবে।'
      ],
      summaryEn: [
        'AI automation is reshaping global outsourcing and white-collar service exports.',
        'Developing nations must upskill youth to reap their demographic dividend instead of losing routine jobs.',
        'Curriculum reform and AI-literacy are decisive for winning in the 4IR era.'
      ],
      vocabulary: [
        {
          word: 'paradigm',
          pos: 'noun',
          bn: 'দৃষ্টান্ত / মৌলিক ধারা বা কাঠামো',
          en: 'A fundamental model or pattern of how things work.',
          synonyms: ['framework', 'model', 'archetype'],
          antonyms: ['anomaly', 'exception'],
          example: 'AI represents a new paradigm in public service delivery.'
        },
        {
          word: 'unprecedented',
          pos: 'adjective',
          bn: 'নজিরবিহীন / অভূতপূর্ব',
          en: 'Never happened or existed before.',
          synonyms: ['unparalleled', 'extraordinary', 'novel'],
          antonyms: ['commonplace', 'routine'],
          example: 'Generative tools are transforming labor markets at an unprecedented pace.'
        }
      ],
      dataFacts: [
        { label: 'Demographic Dividend', value: 'Occurs when working-age population (15–64) outnumbers dependents; Bangladesh’s window runs roughly until the late 2030s.' },
        { label: '4IR Core Pillars', value: 'AI, IoT, Robotics, Quantum Computing, Big Data, Cloud Computing.' }
      ],
      writtenTopics: [
        { type: 'BCS English Essay (50 Marks)', prompt: 'Artificial Intelligence and the Future of Employment in Bangladesh: Threat or Opportunity?' },
        { type: 'Science & ICT Written', prompt: 'How can Bangladesh leverage AI and Fourth Industrial Revolution technologies in public administration?' }
      ],
      translationPractice: {
        source: 'Countries that modernize university curricula and train workers to collaborate with AI tools will emerge as winners of the Fourth Industrial Revolution.',
        modelBn: 'যেসব দেশ বিশ্ববিদ্যালয়ের পাঠ্যক্রম আধুনিকায়ন করবে এবং কর্মীদের কৃত্রিম বুদ্ধিমত্তা (AI) প্রযুক্তির সাথে সমন্বয় করে কাজ করার প্রশিক্ষণ দেবে, তারাই চতুর্থ শিল্প বিপ্লবের বিজয়ী হিসেবে আবির্ভূত হবে।'
      }
    }
  ]
};

// Authentic Blueprint: How Newspaper Reading Directly Translates into BCS Marks (10th to Recent 46th/47th+ BCS Trends)
const BCS_NEWSPAPER_BLUEPRINT = {
  overview: {
    headline: 'কেন ১০ম থেকে সাম্প্রতিক (৪৫তম–৪৭তম+) বিসিএস পর্যন্ত পত্রিকা পড়া গেম-চেঞ্জার?',
    subtitle: 'বিসিএস-এ প্রিলি, লিখিত (৯০০ নম্বর) এবং ভাইভা (২০০ নম্বর)—মোট ১১০০ নম্বরের মধ্যে সরাসরি ৩৫০+ নম্বর পত্রিকার সম্পাদকীয়, অনুবাদ, ডেটা ও সমসাময়িক বিশ্লেষণ থেকে প্রভাবিত হয়।',
    directImpactStats: [
      { stage: 'Written English (200)', newspaperShare: '115+ Marks', details: 'Essay (50) + Translation (50) + Letter to Editor (20) + Comprehension/Summary directly mirror Daily Star / Guardian editorials.' },
      { stage: 'Written Bangla (200)', newspaperShare: '70+ Marks', details: 'প্রবন্ধ (৪০) + সম্পাদকীয়/কাল্পনিক সংলাপ/প্রতিবেদন + ভাবসম্প্রসারণ প্রথম আলো ও বণিক বার্তার কলাম স্টাইল অনুসরণ করে।' },
      { stage: 'BD & Intl. Affairs (300)', newspaperShare: '140+ Marks', details: 'সমসাময়িক অর্থনীতি, বাজেট, এলডিসি, ভূ-রাজনীতি, জলবায়ু কূটনীতি ও জাতিসংঘ ইস্যুতে আধুনিক ডেটা ও আর্গুমেন্ট পত্রিকা থেকেই আসে।' },
      { stage: 'Preli (200) & Viva (200)', newspaperShare: '30–40 Preli + 60% Viva', details: 'সাম্প্রতিক সূচক, রিপোর্ট, সম্মেলন, ভোকাবুলারি এবং ভাইভা বোর্ডের ৯০% সিচুয়েশনাল/মতামতধর্মী প্রশ্ন আসে দৈনিক পত্রিকা থেকে।' }
    ]
  },
  eras: [
    {
      era: '১০ম – ২৯তম বিসিএস (Classic Era)',
      trend: 'তথ্য ও স্থির সাধারণ জ্ঞান নির্ভর, তবে অনুবাদ ও রচনায় দৈনিক পত্রিকার প্রভাব শুরু',
      howQuestionsCame: [
        'ইংরেজি ও বাংলা রচনায় তৎকালীন জাতীয় সমস্যা (জনসংখ্যা, বন্যা, দারিদ্র্য বিমোচন, মুক্তিযুদ্ধ ও গণতন্ত্র) সম্পাদকীয় থেকে আসত।',
        'প্রিলিতে আন্তর্জাতিক সম্মেলন, জাতিসংঘের মহাসচিব, সার্ক (SAARC) ও বিশ্বব্যাংকের রিপোর্ট সরাসরি পত্রিকার প্রথম ও আন্তর্জাতিক পাতা থেকে আসত।',
        'English Synonym/Antonym ও Idioms-এর বড় অংশ আসত ইংরেজি দৈনিকের সম্পাদকীয় ভাষা থেকে।'
      ],
      recurringTopics: ['SAARC & Regional Peace', 'Poverty Alleviation & Microcredit', 'Flood & Disaster Management', 'Liberation War & Constitution']
    },
    {
      era: '৩০তম – ৩৯তম বিসিএস (Transition to Analytical Era)',
      trend: 'সিলেবাস আধুনিকায়ন (৩৫তম বিসিএস থেকে ২০০ নম্বরের প্রিলি ও বিশ্লেষণধর্মী লিখিত)',
      howQuestionsCame: [
        '৩৫তম বিসিএস থেকে ইংরেজি লিখিত পরীক্ষায় সরাসরি "Letter to the Editor (20 Marks)" এবং সম্পাদকীয় মানের দীর্ঘ অনুবাদ (২৫+২৫=৫০) বাধ্যতামূলকভাবে গুরুত্ব পায়।',
        'বাংলাদেশ ও আন্তর্জাতিক বিষয়ক লিখিত প্রশ্নে রোহিঙ্গা সংকট, সমুদ্রসীমা বিজয় (ITLOS/PCA), সুনীল অর্থনীতি (Blue Economy), পদ্মা সেতু ও এসডিজি (SDG) নিয়ে পত্রিকার কলামভিত্তিক বিশ্লেষণ চাওয়া শুরু হয়।',
        'The Daily Star ও Prothom Alo-এর অর্থনৈতিক ও পরিবেশগত ডেটা ব্যবহারকারীরা লিখিত পরীক্ষায় গড়ের চেয়ে ২০–৪০ নম্বর বেশি পেতে থাকেন।'
      ],
      recurringTopics: ['Rohingya Crisis & Diplomacy', 'Blue Economy & Maritime Victory', 'SDGs & Vision 2021', 'Climate Change & Paris Agreement (COP21)']
    },
    {
      era: '৪০তম – ৪৭তম+ বিসিএস (Modern Policy & Global Geopolitics Era)',
      trend: 'মুখস্থবিদ্যা কমে গিয়ে গভীর নীতি-বিশ্লেষণ, ডেটা-ড্রিভেন আর্গুমেন্ট ও ক্রস-কাটিং ইস্যু',
      howQuestionsCame: [
        'Translation (EN→BN & BN→EN): সাম্প্রতিক বিসিএসগুলোতে সরাসরি The Daily Star, TBS বা The Guardian-এর সমসাময়িক অর্থনীতি, প্রযুক্তি ও সমাজ-বিষয়ক সম্পাদকীয়ের আদলে অনুবাদ এসেছে।',
        'Focus Writing & Essay (50 Marks): ৪র্থ শিল্প বিপ্লব (4IR), এলডিসি উত্তরণ (LDC Graduation), মুদ্রাস্ফীতি ও ব্যাংক খাত, জলবায়ু অর্থায়ন (Loss & Damage), ইন্দো-প্যাসিফিক কৌশল এবং কৃত্রিম বুদ্ধিমত্তা (AI)-এর মতো হট এডিটোরিয়াল টপিক।',
        'Preli Current Affairs + English Vocab: অর্থনৈতিক সমীক্ষা, গ্লোবাল ইনডেক্স (HDI, CPI, Global Hunger Index), COP সম্মেলন, BRICS সম্প্রসারণ এবং উচ্চমানের সম্পাদকীয় শব্দভান্ডার (যেমন: pragmatic, resilience, exacerbate, impunity, mitigate)।',
        'Viva Voce: বোর্ডে সরাসরি প্রশ্ন করা হয়—“আজকের পত্রিকার প্রধান সম্পাদকীয় কী ছিল? বাংলাদেশের অর্থনীতি/কূটনীতি নিয়ে আপনার মতামত কী?”'
      ],
      recurringTopics: ['LDC Graduation & Export Diversification', 'Inflation, Reserves & Banking Reform', 'Indo-Pacific, Bay of Bengal & BIMSTEC', 'AI, 4IR & Demographic Dividend', 'Climate Justice & COP Summits']
    }
  ],
  exactMappingExamples: [
    {
      examArea: 'English Written: Letter to the Editor (20 Marks)',
      newspaperSource: 'The Daily Star / Dhaka Tribune Editorial',
      examplePattern: 'Air pollution in Dhaka, traffic congestion, food adulteration, cyberbullying, or banking reform — পত্রিকার সম্পাদকীয়র কাঠামো (Problem → Data → Impact → 4-5 Policy Solutions) হুবহু কাজে লাগে।'
    },
    {
      examArea: 'English Written: Translation (25+25 = 50 Marks)',
      newspaperSource: 'Daily Star Op-Ed ↔ Prothom Alo Opinion',
      examplePattern: 'জটিল বাক্য (Complex/Compound sentences), সরকারি/অর্থনৈতিক পরিভাষা (fiscal deficit, structural reform, sovereign debt, demographic dividend) পত্রিকা নিয়মিত না পড়লে অনুবাদে নম্বর ওঠে না।'
    },
    {
      examArea: 'English Preli & Bank Job Vocabulary',
      newspaperSource: 'The Daily Star + The Guardian + The Economist',
      examplePattern: 'প্রায় প্রতি বিসিএস ও বাংলাদেশ ব্যাংক/সমন্বিত ব্যাংক পরীক্ষায় Synonym, Antonym ও Appropriate Preposition-এর ৬০%+ শব্দ দৈনিক সম্পাদকীয়তে বারবার ব্যবহৃত হওয়া শব্দ (যেমন: ameliorate, precarious, hegemony, paradigm, complacency)।'
    },
    {
      examArea: 'Bangladesh & International Affairs Written (300 Marks)',
      newspaperSource: 'Bonik Barta + TBS + Al Jazeera + The Guardian',
      examplePattern: 'উত্তরের ভেতর সাম্প্রতিক পরিসংখ্যান (যেমন: GDP, Remittance, RMG Share, UN Resolution, COP Treaty) ও কলামিস্টদের ভারসাম্যপূর্ণ যুক্তি দিলে নম্বর অন্যদের তুলনায় ১৫–২৫% বেড়ে যায়।'
    },
    {
      examArea: 'Bangla Written: প্রবন্ধ (৪০ নম্বর) ও গ্রন্থ/প্রতিবেদন',
      newspaperSource: 'প্রথম আলো (মতামত) + বণিক বার্তা (সম্পাদকীয়)',
      examplePattern: 'প্রমিত বাংলা গদ্য, বিশ্লেষণধর্মী উপশিরোনাম (Sub-headings) এবং প্রাসঙ্গিক তথ্য-উপাত্ত শেখার সেরা মাধ্যম হলো প্রথম আলো ও বণিক বার্তার সম্পাদকীয় পাতা।'
    }
  ],
  dailyRoutine60Min: [
    { time: '০–২০ মিনিট', task: '১টি BD English Editorial (The Daily Star / TBS)', goal: 'Bilingual Mode-এ পড়ে ৫টি নতুন Vocabulary (Synonym/Antonym সহ) Word Bank-এ সেভ করুন।' },
    { time: '২০–৩৫ মিনিট', task: '১টি BD Bangla Editorial (প্রথম আলো / বণিক বার্তা)', goal: 'বাংলাদেশ বিষয়াবলির ডেটা, পরিসংখ্যান ও প্রমিত বাংলা পরিভাষা নোট করুন।' },
    { time: '৩৫–৫০ মিনিট', task: '১টি World English Editorial (The Guardian / Al Jazeera / Economist)', goal: 'আন্তর্জাতিক বিষয়াবলি, ভূ-রাজনীতি ও জলবায়ু ইস্যুর মূল ৩টি পয়েন্ট বুঝে নিন।' },
    { time: '৫০–৬০ মিনিট', task: 'Active Practice (Translation + Flashcard Revision)', goal: 'প্রতিদিন অন্তত ১টি প্যারাগ্রাফ নিজে বাংলা/ইংরেজিতে অনুবাদ করুন এবং সেভ করা শব্দের Flashcard Quiz দিন।' }
  ]
};

module.exports = { SEED_ARCHIVES, BCS_NEWSPAPER_BLUEPRINT };
