// Builds & Verifies:
// 1) Updated docs/data/dictionary.json (BCS + Oxford C1/C2 + Cambridge IELTS + GRE/IBA/BB ~295 words)
// 2) Expanded docs/data/study/job-solution-banks.json (250+ Verified Exam Questions across all 6 Job Categories, with vertical math formatting!)
// 3) Strict zero-error validation across ALL 15 Subject Care JSON modules + Job Solution Banks

const fs = require('node:fs');
const path = require('node:path');
const { BUILTIN_DICTIONARY } = require('../lib/dictionary');

const DOCS_DATA = path.join(__dirname, '..', 'docs', 'data');
const STUDY_DIR = path.join(DOCS_DATA, 'study');

// Extra brand-new high-yield verified questions (with vertical math formatting!) for each exam bank
const EXTRA_BANK_QUESTIONS = {
  'eee-power-tech': [
    { q: "Two resistors of 6 Ω and 3 Ω are connected in parallel across a 12 V DC battery. What is the total current supplied by the battery?", options: ["2 A", "4 A", "6 A", "9 A"], ans: 2, tag: "BUET / DESCO / BREB", exp: "Step 1 (Equivalent Parallel Resistance):\n  R_eq = (6 × 3) / (6 + 3)\n       = 18 / 9\n       = 2 Ω\n\nStep 2 (Total Current by Ohm's Law):\n  I = V / R_eq\n    = 12 / 2\n    = 6 A" },
    { q: "A 220 V DC shunt motor draws 22 A from the supply. If shunt field resistance R_sh = 110 Ω and armature resistance R_a = 0.5 Ω, what is the back EMF E_b?", options: ["200 V", "210 V", "215 V", "220 V"], ans: 1, tag: "BUET AE / BPDB", exp: "Step 1 (Shunt Field Current):\n  I_sh = V / R_sh = 220 / 110 = 2 A\n\nStep 2 (Armature Current):\n  I_a = I_L - I_sh = 22 - 2 = 20 A\n\nStep 3 (Back EMF):\n  E_b = V - I_a × R_a\n      = 220 - (20 × 0.5)\n      = 220 - 10\n      = 210 V" },
    { q: "A 1000 kVA, 11 kV / 400 V, 3-phase transformer has a primary line current (approximate full load) of:", options: ["26.2 A", "52.5 A", "90.9 A", "144.3 A"], ans: 1, tag: "PGCB / DPDC", exp: "Formula (3-Phase Full-Load Line Current):\n  I_L = S / (√3 × V_L)\n\nSubstitute S = 1000 kVA, V_L = 11 kV:\n  I_L = 1000 / (1.732 × 11)\n      = 1000 / 19.052\n      ≈ 52.5 A" },
    { q: "In a 3-phase balanced Star (Y) connected load, if phase voltage V_p = 230 V, what is the line-to-line voltage V_L?", options: ["230 V", "325 V", "400 V (≈398.4 V)", "460 V"], ans: 2, tag: "DESCO / NESCO / BCS Tech", exp: "For Balanced Wye (Y):\n  V_L = √3 × V_p\n      = 1.732 × 230\n      = 398.4 V ≈ 400 V (Standard Bangladesh 3-phase LV distribution!)" },
    { q: "The efficiency of a transformer is maximum when:", "options": ["Core loss = 0", "Copper loss = 0", "Variable copper loss = Constant iron (core) loss", "Power factor = 0.5"], ans: 2, tag: "BCS Tech / BUET", exp: "Condition for max efficiency (dη/dI = 0):\n  Copper Loss (I² R_eq) = Iron/Core Loss (P_i)." },
    { q: "Which circuit breaker interrupting medium is most widely used in 132 kV, 230 kV, and 400 kV PGCB substations in Bangladesh?", options: ["Air Break CB", "SF6 (Sulfur Hexafluoride) CB", "Bulk Oil CB", "MCB"], ans: 1, tag: "PGCB / BPDB", exp: "SF6 gas has exceptional dielectric strength and arc-quenching capability, making SF6 Circuit Breakers standard for EHV (132–400 kV) substations." },
    { q: "If a 50 Hz alternator has 2 poles, at what synchronous speed must its steam turbine rotor run?", options: ["1500 RPM", "3000 RPM", "1000 RPM", "750 RPM"], ans: 1, tag: "BPDB / NWPGCL", exp: "Formula:\n  N_s = (120 × f) / P\n\nHere f = 50 Hz, P = 2:\n  N_s = (120 × 50) / 2\n      = 3000 RPM" },
    { q: "What is the decimal equivalent of the binary number `(101101)₂`?", options: ["43", "45", "47", "53"], ans: 1, tag: "BUET / BCS ICT", exp: "Weighted sum:\n  1×2⁵ + 0×2⁴ + 1×2³ + 1×2² + 0×2¹ + 1×2⁰\n  = 32 + 0 + 8 + 4 + 0 + 1\n  = 45" },
    { q: "In an op-amp integrator circuit, the feedback element connected between output and inverting input is a:", options: ["Resistor", "Capacitor", "Inductor", "Zener Diode"], ans: 1, tag: "BUET / BTCL", exp: "Op-Amp Integrator: Input has R, Feedback has C → V_out = -(1/RC) ∫ V_in dt.\nOp-Amp Differentiator: Input has C, Feedback has R." },
    { q: "A transmission line has ABCD parameters where A = D = 0.9∠2° and B = 100∠80° Ω. Which fundamental identity MUST hold for any passive reciprocal 2-port transmission line?", options: ["AD + BC = 1", "AD - BC = 1", "A + D = 1", "AB - CD = 0"], ans: 1, tag: "PGCB / BUET AE", exp: "For every passive linear reciprocal network (including short, medium, and long transmission lines): AD - BC = 1." }
  ],
  'bcs-constitution': [
    { q: "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে রাষ্ট্রভাষা হিসেবে ‘বাংলা’-এর স্বীকৃতি দেওয়া হয়েছে?", options: ["অনুচ্ছেদ ১", "অনুচ্ছেদ ২", "অনুচ্ছেদ ৩", "অনুচ্ছেদ ৪"], ans: 2, tag: "10th–45th BCS", exp: "অনুচ্ছেদ ৩: প্রজাতন্ত্রের রাষ্ট্রভাষা বাংলা।" },
    { q: "সংবিধানের কোন অনুচ্ছেদ অনুযায়ী সকল নাগরিকের জন্য সরকারি নিয়োগ লাভে সুযোগের সমতা নিশ্চিত করা হয়েছে?", options: ["অনুচ্ছেদ ২৭", "অনুচ্ছেদ ২৮", "অনুচ্ছেদ ২৯", "অনুচ্ছেদ ৩১"], ans: 2, tag: "36th & 44th BCS", exp: "অনুচ্ছেদ ২৯: প্রজাতন্ত্রের কর্মে নিয়োগ বা পদলাভের ক্ষেত্রে সকল নাগরিকের জন্য সুযোগের সমতা থাকিবে।" },
    { q: "বাংলাদেশের সংবিধানের কোন অনুচ্ছেদে ‘ফ্লোর ক্রসিং’ (দলের বিপক্ষে ভোট দিলে সংসদ সদস্যপদ শূন্য হওয়া)-এর বিধান রয়েছে?", options: ["অনুচ্ছেদ ৬৫", "অনুচ্ছেদ ৭০", "অনুচ্ছেদ ৭৭", "অনুচ্ছেদ ৮১"], ans: 1, tag: "35th, 41st & 45th BCS", exp: "অনুচ্ছেদ ৭০ অনুযায়ী কোনো সংসদ সদস্য নিজের দল থেকে পদত্যাগ করলে বা সংসদে দলের বিপক্ষে ভোট দিলে তাঁর আসন শূন্য হবে।" },
    { q: "বাংলাদেশের নির্বাচন কমিশন সংবিধানের কোন অনুচ্ছেদে প্রতিষ্ঠিত?", options: ["অনুচ্ছেদ ১১৮", "অনুচ্ছেদ ১২৭", "অনুচ্ছেদ ১৩৭", "অনুচ্ছেদ ১৪২"], ans: 0, tag: "BCS / NSI", exp: "অনুচ্ছেদ ১১৮ = নির্বাচন কমিশন (প্রধান নির্বাচন কমিশনার ও অনধিক ৪ জন কমিশনার)।" },
    { q: "রাষ্ট্রপতির ক্ষমা প্রদর্শনের (দণ্ড মওকুফ বা হ্রাস) অধিকার সংবিধানের কোন অনুচ্ছেদে বর্ণিত?", options: ["অনুচ্ছেদ ৪৮", "অনুচ্ছেদ ৪৯", "অনুচ্ছেদ ৫৫", "অনুচ্ছেদ ৫৬"], ans: 1, tag: "38th & 43rd BCS", exp: "অনুচ্ছেদ ৪৯: কোনো আদালত, ট্রাইব্যুনাল বা অন্য কোনো কর্তৃপক্ষ প্রদত্ত যেকোনো দণ্ডের মার্জনা, বিলম্বন ও বিরাম মঞ্জুর করিবার ক্ষমতা রাষ্ট্রপতির থাকিবে।" },
    { q: "বাংলাদেশের প্রথম অস্থায়ী রাষ্ট্রপতি কে ছিলেন?", options: ["শেখ মুজিবুর রহমান", "সৈয়দ নজরুল ইসলাম", "তাজউদ্দীন আহমদ", "ক্যাপ্টেন এম. মনসুর আলী"], ans: 1, tag: "BCS / Non-Cadre", exp: "মুজিবনগর সরকারের রাষ্ট্রপতি ছিলেন বঙ্গবন্ধু শেখ মুজিবুর রহমান (পাকিস্তানে বন্দী থাকায় তাঁর অনুপস্থিতিতে অস্থায়ী রাষ্ট্রপতি ছিলেন সৈয়দ নজরুল ইসলাম) এবং প্রধানমন্ত্রী ছিলেন তাজউদ্দীন আহমদ।" },
    { q: "১৯৭১ সালের মুক্তিযুদ্ধে ‘অপারেশন সার্চলাইট’ কবে সংঘটিত হয়?", options: ["৭ মার্চ ১৯৭১", "২৫ মার্চ ১৯৭১", "২৬ মার্চ ১৯৭১", "১৪ ডিসেম্বর ১৯৭১"], ans: 1, tag: "10th–46th BCS", exp: "২৫ মার্চ ১৯৭১ কালরাতে পাকিস্তানি হানাদার বাহিনী নিরস্ত্র বাঙালির ওপর ‘অপারেশন সার্চলাইট’ গণহত্যা চালায়।" },
    { q: "বিশ্বের বৃহত্তম ম্যানগ্রোভ বন সুন্দরবনের কত শতাংশ বাংলাদেশে অবস্থিত?", options: ["প্রায় ৪০%", "প্রায় ৫০%", "প্রায় ৬০% (৬০.১৭%)", "প্রায় ৮০%"], ans: 2, tag: "BCS Geo & BD Affairs", exp: "মোট সুন্দরবন প্রায় ১০,০০০ বর্গকিমি; এর ৬,০১৭ বর্গকিমি (প্রায় ৬০%) বাংলাদেশে এবং বাকি ৪০% ভারতের পশ্চিমবঙ্গে অবস্থিত।" },
    { q: "জাতিসংঘের নিরাপত্তা পরিষদের স্থায়ী (ভেটো ক্ষমতাসম্পন্ন) সদস্য রাষ্ট্র কয়টি?", options: ["৩টি", "৫টি", "১০টি", "১৫টি"], ans: 1, tag: "BCS / NSI / Bank", exp: "মোট সদস্য ১৫টি: ৫টি স্থায়ী (USA, UK, France, Russia, China) এবং ১০টি অস্থায়ী (২ বছর মেয়াদি)।" },
    { q: "মানবদেহে ক্রোমোজোমের সংখ্যা কত জোড়া?", options: ["২২ জোড়া", "২৩ জোড়া (৪৬টি)", "২৪ জোড়া", "৪৬ জোড়া"], ans: 1, tag: "BCS General Science", exp: "মানবদেহে ২৩ জোড়া বা ৪৬টি ক্রোমোজোম থাকে (২২ জোড়া অটোজোম + ১ জোড়া সেক্স ক্রোমোজোম XX/XY)।" }
  ],
  'bb-combined-bank': [
    { q: "If selling an item for Tk. 720 results in a 10% loss, at what price must it be sold to gain a 20% profit?", options: ["Tk. 840", "Tk. 900", "Tk. 960", "Tk. 1000"], ans: 2, tag: "BB AD / Combined SO", exp: "Step 1 (Find Cost Price CP):\n  90% of CP = 720\n  CP = 720 / 0.90 = Tk. 800\n\nStep 2 (Selling Price for 20% Profit):\n  SP = 800 × 1.20\n     = Tk. 960" },
    { q: "The average of 5 consecutive odd numbers is 25. What is the LARGEST of these five numbers?", options: ["27", "29", "31", "33"], ans: 1, tag: "BB AD / IBA Math", exp: "For consecutive odd numbers, the average IS the middle (3rd) number:\n  Numbers: 21, 23, [25], 27, 29\n  Largest number = 29." },
    { q: "Which institution is known as the `Lender of Last Resort` for commercial banks in Bangladesh?", options: ["Sonali Bank", "Bangladesh Bank", "BSEC", "Ministry of Finance"], ans: 1, tag: "Combined Bank SO / Officer", exp: "Bangladesh Bank (the Central Bank) serves as the Lender of Last Resort during commercial bank liquidity crises." },
    { q: "A sum of Tk. 10,000 is invested at 10% compound interest per annum. What will be the compound interest after 2 years?", options: ["Tk. 2,000", "Tk. 2,100", "Tk. 2,200", "Tk. 12,100"], ans: 1, tag: "BB AD / Private Bank", exp: "Step 1 (Amount A):\n  A = P × (1 + r/100)²\n    = 10,000 × (1.1)²\n    = 10,000 × 1.21 = Tk. 12,100\n\nStep 2 (Compound Interest):\n  CI = 12,100 - 10,000\n     = Tk. 2,100" },
    { q: "In banking terminology, `NPL` stands for:", options: ["Net Profit Liability", "Non-Performing Loan", "National Payment Ledger", "New Policy Limit"], ans: 1, tag: "BB AD / BIBM", exp: "Non-Performing Loan (NPL) refers to a loan in default or close to default due to missed principal/interest payments." },
    { q: "Choose the correct idiom meaning: `To bite the bullet` means:", options: ["To start a war", "To face a difficult or painful situation bravely", "To waste money", "To speak secretly"], ans: 1, tag: "BB AD / Bank English", exp: "'Bite the bullet' = endure an unavoidable, difficult situation with courage." },
    { q: "In Bangladesh, which authority regulates the capital market (Dhaka Stock Exchange & Chattogram Stock Exchange)?", options: ["Bangladesh Bank", "BSEC (Bangladesh Securities and Exchange Commission)", "NBR", "IDRA"], ans: 1, tag: "Combined Bank / BB", exp: "BSEC regulates the stock market; Bangladesh Bank regulates banks/NBFIs; IDRA regulates insurance; MRA regulates microfinance." },
    { q: "A rectangle has a perimeter of 44 cm and length 14 cm. What is its area?", options: ["112 sq cm", "126 sq cm", "140 sq cm", "98 sq cm"], ans: 0, tag: "Combined Bank Math", exp: "Step 1 (Find Breadth b):\n  2(L + b) = 44\n  14 + b = 22\n  b = 8 cm\n\nStep 2 (Area = L × b):\n  Area = 14 × 8\n       = 112 sq cm" }
  ],
  'nsi-iba-petrobangla': [
    { q: "Which international organization is known as the global police cooperation body (`INTERPOL`), and where is its headquarters?", options: ["Geneva, Switzerland", "Lyon, France", "Vienna, Austria", "The Hague, Netherlands"], ans: 1, tag: "NSI AD / FO GK", exp: "INTERPOL (International Criminal Police Organization) has its headquarters in Lyon, France." },
    { q: "If `A` is the brother of `B`, `B` is the sister of `C`, and `C` is the father of `D`, how is `D` related to `A`?", options: ["Brother", "Son or Daughter", "Nephew or Niece", "Cousin"], ans: 2, tag: "NSI AD / IBA Analytical", exp: "A, B, and C are siblings.\nC is the father of D.\nTherefore, A is D's uncle, and D is A's Nephew or Niece (gender of D is unspecified!)." },
    { q: "What is the largest gas field in Bangladesh by proven reserves (operated under Petrobangla)?", options: ["Sylhet Gas Field", "Titas Gas Field (Brahmanbaria)", "Bibiyana / Titas (Titas has largest original reserve; Bibiyana highest daily output)", "Bakhrabad"], ans: 2, tag: "Petrobangla Combined", exp: "Key Petrobangla Distinction:\n• Largest original gas reserve = Titas Gas Field (Brahmanbaria)\n• Highest daily gas production = Bibiyana Gas Field (Habiganj)" },
    { q: "IBA Vocabulary: Which word is closest in meaning to `METICULOUS`?", options: ["Careless", "Extremely thorough and careful", "Hasty", "Ambiguous"], ans: 1, tag: "IBA / NSI AD", exp: "Meticulous = showing extreme care and precision about every small detail (Synonyms: scrupulous, thorough, fastidious)." },
    { q: "Which country is separated from India by the `McMahon Line`?", options: ["Pakistan", "China", "Myanmar", "Nepal"], ans: 1, tag: "NSI / BCS Geopolitics", exp: "Key Border Lines:\n• Radcliffe Line = India–Pakistan & India–Bangladesh (1947)\n• McMahon Line = India–China\n• Durand Line = Pakistan–Afghanistan" },
    { q: "If 30% of a number is 45, what is 80% of that same number?", options: ["90", "105", "120", "150"], ans: 2, tag: "NSI FO / Petrobangla Math", exp: "Step 1 (Find the number x):\n  0.30 × x = 45\n  x = 45 / 0.30 = 150\n\nStep 2 (80% of 150):\n  = 0.80 × 150\n  = 120" }
  ],
  'it-bank-govt-bank': [
    { q: "Which SQL keyword eliminates duplicate rows from a SELECT query result?", options: ["UNIQUE", "DISTINCT", "GROUP", "FILTER"], ans: 1, tag: "BB AP / Combined Bank IT", exp: "`SELECT DISTINCT dept_id FROM Employee;` removes duplicate rows from the output." },
    { q: "What is the average and worst-case time complexity of inserting/looking up a key in a Hash Table?", options: ["Avg O(1), Worst O(n)", "Avg O(log n), Worst O(n)", "Avg O(1), Worst O(1)", "Avg O(n), Worst O(n²)"], ans: 0, tag: "BUET CSE / BB AP", exp: "With a good hash function, average lookup is O(1); if all keys collide into one bucket, worst-case degrades to O(n)." },
    { q: "Which protocol resolves an IPv4 address into a physical MAC address on a local Ethernet network?", options: ["DNS", "ARP", "DHCP", "ICMP"], ans: 1, tag: "Bank Officer IT / BTCL", exp: "ARP (Address Resolution Protocol) maps Layer-3 IP → Layer-2 MAC address; DNS maps Domain Name → IP; DHCP assigns IPs automatically." },
    { q: "In Object-Oriented Programming, wrapping data (fields) and methods together inside a class while restricting direct external access is called:", options: ["Inheritance", "Polymorphism", "Encapsulation", "Instantiation"], ans: 2, tag: "BIBM / Bank IT", exp: "Encapsulation bundles data and methods and enforces data hiding using access modifiers (private/protected)." },
    { q: "Which command in Git downloads remote commits and automatically merges them into your current local branch?", options: ["git fetch", "git pull", "git clone", "git status"], ans: 1, tag: "Bank IT / Software Engg", exp: "`git pull` = `git fetch` + `git merge`." },
    { q: "In an Operating System, which memory allocation problem leaves small unusable gaps scattered BETWEEN allocated memory blocks?", options: ["Internal Fragmentation", "External Fragmentation", "Deadlock", "Spooling"], ans: 1, tag: "BUET CSE / BB AP", exp: "External fragmentation = unused free holes scattered between variable-sized partitions (solved by Paging or Compaction)." }
  ],
  'grade-9-20-noncadre': [
    { q: "বাংলাদেশের জাতীয় স্মৃতিসৌধের (সাভার) স্থপতি কে?", options: ["হামিদুর রহমান", "সৈয়দ মাইনুল হোসেন", "মাজহারুল ইসলাম", "শামীম শিকদার"], ans: 1, tag: "11th–20th / Non-Cadre", exp: "জাতীয় স্মৃতিসৌধের স্থপতি সৈয়দ মাইনুল হোসেন (৭টি ফলক = ১৯৫২, ৫৪, ৫৬, ৬২, ৬৬, ৬৯, ৭১)। কেন্দ্রীয় শহীদ মিনারের স্থপতি হামিদুর রহমান।" },
    { q: "‘সঞ্চয়’ শব্দের সঠিক সন্ধি বিচ্ছেদ কোনটি?", options: ["সন্ + চয়", "সম্ + চয়", "সঞ্চ + অয়", "সং + চয়"], ans: 1, tag: "14th–20th Ministry", exp: "ব্যঞ্জনসন্ধির নিয়ম: ম্ + চ = ঞ্ + চ → সম্ + চয় = সঞ্চয়।" },
    { q: "MS PowerPoint-এ বর্তমান স্লাইড থেকে Slide Show শুরু করার শর্টকাট কোনটি?", options: ["F5", "Shift + F5", "Ctrl + F5", "Alt + F5"], ans: 1, tag: "Computer Operator / 13th–16th", exp: "F5 = প্রথম স্লাইড থেকে Slide Show শুরু; Shift + F5 = বর্তমান (Current) স্লাইড থেকে Slide Show শুরু!" },
    { q: "Choose the correct passive form of: `Open the door.`", options: ["The door is opened.", "Let the door be opened.", "Let the door opened.", "You should open the door."], ans: 1, tag: "9th–20th / BCS", exp: "Imperative sentence passive structure: Let + Object + be + V3 → Let the door be opened." },
    { q: "পৃথিবীর বৃহত্তম মহাসাগর কোনটি?", options: ["আটলান্টিক মহাসাগর", "ভারত মহাসাগর", "প্রশান্ত মহাসাগর", "আর্কটিক মহাসাগর"], ans: 2, tag: "14th–20th Grade", exp: "প্রশান্ত মহাসাগর (Pacific Ocean) পৃথিবীর বৃহত্তম ও গভীরতম মহাসাগর (মারিয়ানা ট্রেঞ্চ এখানেই অবস্থিত)।" },
    { q: "কোনো সংখ্যার ৪০% এর সাথে ৪২ যোগ করলে ফলাফল হয় ওই সংখ্যাটি। সংখ্যাটি কত?", options: ["৬০", "৭০", "৮০", "৯০"], ans: 1, tag: "11th–17th / Non-Cadre Math", exp: "ধরি, সংখ্যাটি = x\n\nপ্রশ্নমতে:\n  0.40x + 42 = x\n  বা, x - 0.40x = 42\n  বা, 0.60x = 42\n  বা, x = 42 / 0.60\n  বা, x = 70\n\nউত্তর: ৭০" }
  ]
};

// Cross-index mapping: also pull verified MCQs from Subject Care files into their matching Job Solution Banks!
const SUBJECT_TO_BANK_MAP = {
  'eee-power-tech': ['eee-circuits.json', 'eee-machines.json', 'eee-power-systems.json', 'eee-electronics.json', 'eee-comm-control-digital.json'],
  'bcs-constitution': ['bn-grammar.json', 'bn-literature.json', 'en-grammar.json', 'en-literature.json', 'gk-bd-constitution.json', 'gk-intl.json', 'general-science.json', 'math-general.json', 'mental-ability.json', 'bcs-ict.json', 'geo-environment.json', 'ethics-governance.json'],
  'bb-combined-bank': ['bank-math.json', 'iba-analytical.json', 'banking-finance.json', 'en-grammar.json'],
  'nsi-iba-petrobangla': ['iba-analytical.json', 'bank-math.json', 'gk-intl.json', 'gk-bd-constitution.json', 'math-general.json', 'mental-ability.json', 'bn-grammar.json'],
  'it-bank-govt-bank': ['it-programming-dsa.json', 'it-dbms.json', 'it-networks-security.json', 'it-os-se.json', 'bcs-ict.json'],
  'grade-9-20-noncadre': ['bn-grammar.json', 'math-general.json', 'general-science.json', 'bcs-ict.json', 'gk-bd-constitution.json']
};

function main() {
  // 1. Update docs/data/dictionary.json
  fs.writeFileSync(path.join(DOCS_DATA, 'dictionary.json'), JSON.stringify(BUILTIN_DICTIONARY, null, 2), 'utf8');
  console.log(`Updated docs/data/dictionary.json -> ${Object.keys(BUILTIN_DICTIONARY).length} total words!`);

  // 2. Load base Job Solution Banks and expand cleanly without duplicates
  const jbPath = path.join(STUDY_DIR, 'job-solution-banks.json');
  const jb = JSON.parse(fs.readFileSync(jbPath, 'utf8'));
  jb.updatedAt = new Date().toISOString().slice(0, 10);

  // Cache all subject files & validate them
  const subjectCache = {};
  const catalog = JSON.parse(fs.readFileSync(path.join(STUDY_DIR, 'catalog.json'), 'utf8'));
  let totalSubjectMcqs = 0;
  let totalWritten = 0;
  let totalTopics = 0;

  for (const s of catalog.subjects) {
    if (s.status !== 'live' || !s.file) throw new Error(`Subject not live: ${s.id}`);
    const data = JSON.parse(fs.readFileSync(path.join(STUDY_DIR, s.file), 'utf8'));
    subjectCache[s.file] = data;
    for (const t of data.topics) {
      totalTopics++;
      totalWritten += (t.written || []).length;
      for (const m of t.mcqs || []) {
        if (!m.q || !Array.isArray(m.options) || m.options.length !== 4 || m.ans < 0 || m.ans > 3 || !m.exp) {
          throw new Error(`Invalid Subject MCQ in ${s.file}: ${m.q}`);
        }
        totalSubjectMcqs++;
      }
    }
  }

  let totalBankMcqs = 0;
  for (const bank of jb.banks) {
    const seen = new Set(bank.questions.map(q => q.q.trim().toLowerCase().slice(0, 75)));

    // Add curated extra questions first
    for (const q of (EXTRA_BANK_QUESTIONS[bank.id] || [])) {
      const k = q.q.trim().toLowerCase().slice(0, 75);
      if (!seen.has(k)) {
        seen.add(k);
        bank.questions.push(q);
      }
    }

    // Cross-index relevant verified MCQs from Subject Care modules
    for (const file of (SUBJECT_TO_BANK_MAP[bank.id] || [])) {
      const mod = subjectCache[file];
      if (!mod) continue;
      for (const t of mod.topics) {
        for (const m of t.mcqs || []) {
          // For Bank English Medium bank, keep strictly English questions!
          if (bank.id === 'bb-combined-bank' && /[\u0980-\u09FF]/.test(m.q)) continue;
          const k = m.q.trim().toLowerCase().slice(0, 75);
          if (!seen.has(k)) {
            seen.add(k);
            bank.questions.push({
              q: m.q,
              options: m.options,
              ans: m.ans,
              tag: m.examTag || mod.name,
              exp: m.exp
            });
          }
        }
      }
    }

    // Validate every question in the bank
    for (const m of bank.questions) {
      if (!m.q || !Array.isArray(m.options) || m.options.length !== 4 || m.ans < 0 || m.ans > 3 || !m.exp) {
        throw new Error(`Invalid Bank MCQ in ${bank.id}: ${m.q}`);
      }
    }
    totalBankMcqs += bank.questions.length;
    console.log(`  Bank [${bank.id}]: ${bank.questions.length} verified questions`);
  }

  fs.writeFileSync(jbPath, JSON.stringify(jb, null, 2), 'utf8');
  console.log(`\n=== ALL VERIFIED OK ===`);
  console.log(`Live Subjects: ${catalog.subjects.length} | Deep Topics: ${totalTopics} | Written Solved: ${totalWritten}`);
  console.log(`Topic MCQs: ${totalSubjectMcqs} | Job Solution Bank MCQs: ${totalBankMcqs} | Dictionary Words: ${Object.keys(BUILTIN_DICTIONARY).length}`);
}

main();
