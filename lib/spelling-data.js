// 60+ High-Yield 10th to Recent BCS & Bank Job Right vs Wrong Spelling Master Bank
// Each item includes: exact right spelling, classic BCS wrong spelling traps, Bangla pronunciation, Bangla meaning, memory trick, and exam frequency.

const BCS_SPELLING_BANK = [
  {
    correct: 'Lieutenant',
    wrong: ['Leutenant', 'Lievtenant', 'Liutenant'],
    uccharon: 'লেফটেন্যান্ট (lef-TEN-uhnt)',
    bn: 'সেনাবাহিনীর পদবি (লেফটেন্যান্ট)',
    trick: 'Lie + u + ten + ant (মিথ্যা + তুমি + দশ + পিঁপড়া!)',
    bcsTag: '11th, 26th, 38th BCS'
  },
  {
    correct: 'Bureaucracy',
    wrong: ['Bureucracy', 'Burocracy', 'Beurocracy'],
    uccharon: 'বিউরোক্র্যাসি (byoo-ROK-ruh-see)',
    bn: 'আমলাতন্ত্র',
    trick: 'Bu-reau (e-a-u) + cracy — ফরাসি "eau" মনে রাখুন!',
    bcsTag: '24th, 35th, 43rd BCS'
  },
  {
    correct: 'Questionnaire',
    wrong: ['Questionaire', 'Questionniare', 'Questioneer'],
    uccharon: 'কোয়েশ্চেনেয়ার (kwes-chuh-NAIR)',
    bn: 'প্রশ্নমালা',
    trick: 'Question + n + aire (ডাবল n, শেষে aire)',
    bcsTag: '31st, 40th BCS & Bank'
  },
  {
    correct: 'Accommodation',
    wrong: ['Acommodation', 'Accomodation', 'Acomodation'],
    uccharon: 'অ্যাকোমোডেশন (uh-kom-uh-DAY-shuhn)',
    bn: 'আবাসন / থাকার ব্যবস্থা',
    trick: 'Double C (cc) + Double M (mm) — দুইজন guest-এর জন্য দুটি কক্ষ!',
    bcsTag: '15th, 36th, 44th BCS'
  },
  {
    correct: 'Committee',
    wrong: ['Comittee', 'Committe', 'Commitee'],
    uccharon: 'কমিটি (kuh-MIT-ee)',
    bn: 'সমিতি / কমিটি',
    trick: 'Double M (mm) + Double T (tt) + Double E (ee)!',
    bcsTag: '10th, 28th, 37th BCS'
  },
  {
    correct: 'Millennium',
    wrong: ['Milenium', 'Millenium', 'Milennium'],
    uccharon: 'মিলেনিয়াম (mi-LEN-ee-uhm)',
    bn: 'সহস্রাব্দ (১০০০ বছর)',
    trick: 'Double L (ll) + Double N (nn) — Mill + ennium',
    bcsTag: '29th, 39th BCS'
  },
  {
    correct: 'Cigarette',
    wrong: ['Cigarate', 'Cigerette', 'Cigarrette'],
    uccharon: 'সিগারেট (sig-uh-RET)',
    bn: 'সিগারেট',
    trick: 'Cigar + ette (একটি r, ডাবল t)',
    bcsTag: '13th, 27th BCS'
  },
  {
    correct: 'Diarrhoea',
    wrong: ['Diarhea', 'Diarrhia', 'Diarhoea'],
    uccharon: 'ডায়রিয়া (dy-uh-REE-uh)',
    bn: 'উদরাময় / ডায়রিয়া',
    trick: 'Dia + rr + hoea (British: ডাবল r + hoea; US: Diarrhea)',
    bcsTag: '22nd, 35th BCS'
  },
  {
    correct: 'Embarrassment',
    wrong: ['Embarassment', 'Embarrasment', 'Imbarrassment'],
    uccharon: 'এমব্যারাসমেন্ট (im-BAR-uhs-muhnt)',
    bn: 'বিব্রতকর অবস্থা / লজ্জা',
    trick: 'Double R (rr) + Double S (ss) — Red face + Sweating!',
    bcsTag: '33rd, 41st BCS'
  },
  {
    correct: 'Maintenance',
    wrong: ['Maintainance', 'Maintanance', 'Maintenence'],
    uccharon: 'মেইনটেন্যান্স (MAYN-tuh-nuhns)',
    bn: 'রক্ষণাবেক্ষণ',
    trick: 'Main + ten + ance (ভুল করে maintain লিখবেন না, মাঝখানে ten!)',
    bcsTag: '32nd, 42nd BCS & Bank'
  },
  {
    correct: 'Mischievous',
    wrong: ['Mischievious', 'Mischevious', 'Mischivous'],
    uccharon: 'মিসচিভাস (MIS-chuh-vuhs)',
    bn: 'দুষ্টু / ক্ষতিকর',
    trick: 'Mis-chiev-ous (শেষে ious নয়, শুধু ous — ৩ সিলেবল)',
    bcsTag: '36th, 44th BCS'
  },
  {
    correct: 'Occurrence',
    wrong: ['Occurence', 'Ocurrence', 'Occurrance'],
    uccharon: 'অকারেন্স (uh-KUR-uhns)',
    bn: 'ঘটনা',
    trick: 'Double C (cc) + Double R (rr) + ence',
    bcsTag: '30th, 40th BCS'
  },
  {
    correct: 'Privilege',
    wrong: ['Priviledge', 'Privelege', 'Privilage'],
    uccharon: 'প্রিভিলেজ (PRIV-uh-lij)',
    bn: 'বিশেষ অধিকার / সুবিধা',
    trick: 'Privi + lege (কোনো "d" নেই, শেষে lege!)',
    bcsTag: '34th, 43rd BCS'
  },
  {
    correct: 'Pronunciation',
    wrong: ['Pronounciation', 'Pronunciasion', 'Pronouncation'],
    uccharon: 'প্রোনানসিয়েশন (pruh-nun-see-AY-shuhn)',
    bn: 'উচ্চারণ',
    trick: 'Pro-nun-ciation (pronounce-এ "o" থাকলেও noun-এ "o" বাদ!)',
    bcsTag: '25th, 38th BCS'
  },
  {
    correct: 'Sovereignty',
    wrong: ['Soverignty', 'Sovereignity', 'Sovreignty'],
    uccharon: 'সভরেন্টি (SOV-rin-tee)',
    bn: 'সার্বভৌমত্ব',
    trick: 'Sove + reign (রাজত্ব) + ty (শেষে ity নয়, শুধু ty!)',
    bcsTag: '35th, 44th BCS'
  },
  {
    correct: 'Surveillance',
    wrong: ['Surveilance', 'Survellance', 'Survaillance'],
    uccharon: 'সার্ভেইল্যান্স (ser-VAY-luhns)',
    bn: 'নজরদারি',
    trick: 'Sur + veil + lance (ডাবল l + ance)',
    bcsTag: '37th, 45th BCS'
  },
  {
    correct: 'Guarantee',
    wrong: ['Gaurantee', 'Garantee', 'Guarentee'],
    uccharon: 'গ্যারান্টি (gar-uhn-TEE)',
    bn: 'নিশ্চয়তা / জামিন',
    trick: 'Gua + ran + tee (প্রথমে gua, তারপর ran)',
    bcsTag: '26th, 39th BCS'
  },
  {
    correct: 'Grievance',
    wrong: ['Greivance', 'Grievence', 'Grivance'],
    uccharon: 'গ্রিভ্যান্স (GREE-vuhns)',
    bn: 'অভিযোগ / ক্ষোভ',
    trick: 'i before e → Gr-ie-vance',
    bcsTag: '33rd, 41st BCS'
  },
  {
    correct: 'Vacuum',
    wrong: ['Vaccum', 'Vacume', 'Vacum'],
    uccharon: 'ভ্যাকিউম (VAK-yoom)',
    bn: 'শূন্যস্থান',
    trick: 'একটি C + ডাবল U (Vac + uum)',
    bcsTag: '28th, 39th BCS'
  },
  {
    correct: 'Colonel',
    wrong: ['Kernal', 'Colonal', 'Collonel'],
    uccharon: 'কর্নেল (KUR-nuhl)',
    bn: 'সেনাবাহিনীর পদবি (কর্নেল)',
    trick: 'উচ্চারণ "কর্নেল" হলেও বানানে "r" নেই — Col + o + nel!',
    bcsTag: '18th, 34th BCS'
  },
  {
    correct: 'Conscientious',
    wrong: ['Consientious', 'Consciencious', 'Conscientous'],
    uccharon: 'কনশিয়েনশাস (kon-shee-EN-shuhs)',
    bn: 'বিবেকবান / কর্তব্যনিষ্ঠ',
    trick: 'Con + science (সায়েন্স!) + tious',
    bcsTag: '38th, 45th BCS'
  },
  {
    correct: 'Entrepreneur',
    wrong: ['Entreprenuer', 'Enterpreneur', 'Entrapreneur'],
    uccharon: 'অঁত্রপ্রেনর (on-truh-pruh-NUR)',
    bn: 'উদ্যোক্তা',
    trick: 'Entre + pre + neur (শেষে e-u-r)',
    bcsTag: '37th, 44th BCS & Bank'
  },
  {
    correct: 'Exaggerate',
    wrong: ['Exagerate', 'Exagerrate', 'Eggzaggerate'],
    uccharon: 'এগজ্যাজারেট (ig-ZAJ-uh-rayt)',
    bn: 'অতিরঞ্জিত করা',
    trick: 'Double G (gg), একটি R — Exa-gg-erate',
    bcsTag: '31st, 40th BCS'
  },
  {
    correct: 'Fahrenheit',
    wrong: ['Farenheit', 'Fahrenhiet', 'Fahrenheight'],
    uccharon: 'ফারেনহাইট (FAR-uhn-hyte)',
    bn: 'তাপমাত্রার একক (ফারেনহাইট)',
    trick: 'Fah-ren-heit (h আছে প্রথমেই, শেষে e-i-t)',
    bcsTag: '23rd, 36th BCS'
  },
  {
    correct: 'Fluorescent',
    wrong: ['Flourescent', 'Fluoresent', 'Florescent'],
    uccharon: 'ফ্লুরোসেন্ট (floo-RES-uhnt)',
    bn: 'প্রতিপ্রভ / উজ্জ্বল আলোকময়',
    trick: 'Fl-uo (u আগে, o পরে!) + rescent',
    bcsTag: '35th, 43rd BCS'
  },
  {
    correct: 'Harassment',
    wrong: ['Harrassment', 'Harasment', 'Harrasment'],
    uccharon: 'হ্যারাসমেন্ট (huh-RAS-muhnt)',
    bn: 'হয়রানি',
    trick: 'একটি R + ডাবল S — Ha-r-a-ss-ment',
    bcsTag: '36th, 44th BCS'
  },
  {
    correct: 'Humorous',
    wrong: ['Humourous', 'Humerous', 'Humorus'],
    uccharon: 'হিউমরাস (HYOO-mer-uhs)',
    bn: 'রসাত্মক / হাস্যরসপূর্ণ',
    trick: 'British "humour"-এ u থাকলেও adjective "humorous"-এ দ্বিতীয় u বাদ!',
    bcsTag: '27th, 38th BCS'
  },
  {
    correct: 'Indispensable',
    wrong: ['Indispensible', 'Indespensable', 'Indispencable'],
    uccharon: 'ইন্ডিস্পেন্সেবল (in-di-SPEN-suh-buhl)',
    bn: 'অপরিহার্য',
    trick: 'In + dis + pen + sable (শেষে able, ible নয়!)',
    bcsTag: '34th, 42nd BCS'
  },
  {
    correct: 'Liaison',
    wrong: ['Liason', 'Liaision', 'Leaison'],
    uccharon: 'লিয়াজোঁ (lee-AY-zon)',
    bn: 'যোগাযোগ / সংযোগ স্থাপন',
    trick: 'L-i-a-i-son (মাঝখানে iai!)',
    bcsTag: '39th, 45th BCS'
  },
  {
    correct: 'Manoeuvre',
    wrong: ['Maneouvre', 'Manoeuver', 'Manuevre'],
    uccharon: 'ম্যানুভার (muh-NOO-ver)',
    bn: 'কৌশলগত চাল / সমরকৌশল',
    trick: 'British: Man-oeuvre (o-e-u-v-r-e); US: Maneuver',
    bcsTag: '37th, 44th BCS'
  },
  {
    correct: 'Necessary',
    wrong: ['Neccessary', 'Necesary', 'Neccesary'],
    uccharon: 'নেসেসারি (NES-uh-ser-ee)',
    bn: 'প্রয়োজনীয়',
    trick: 'একটি Collar (1 C) + দুটি Sleeves (2 S) — Ne-c-e-ss-ary!',
    bcsTag: '12th, 30th BCS'
  },
  {
    correct: 'Parallel',
    wrong: ['Parellel', 'Parrallel', 'Paralel'],
    uccharon: 'প্যারালাল (PAR-uh-lel)',
    bn: 'সমান্তরাল',
    trick: 'একটি R + ডাবল L মাঝখানে + একটি L শেষে (Para-ll-el)',
    bcsTag: '24th, 35th BCS'
  },
  {
    correct: 'Parliament',
    wrong: ['Parlament', 'Parliment', 'Parliamant'],
    uccharon: 'পার্লামেন্ট (PAR-luh-muhnt)',
    bn: 'সংসদ',
    trick: 'Par + lia + ment (i-a মনে রাখুন!)',
    bcsTag: '14th, 33rd BCS'
  },
  {
    correct: 'Perseverance',
    wrong: ['Perserverance', 'Perseverence', 'Persiverance'],
    uccharon: 'পার্সিভিয়ারেন্স (pur-suh-VEER-uhns)',
    bn: 'অধ্যবসায়',
    trick: 'Per + severe + ance (কঠোর সাধনা!)',
    bcsTag: '31st, 41st BCS'
  },
  {
    correct: 'Pneumonia',
    wrong: ['Newmonia', 'Pnuemonia', 'Numonia'],
    uccharon: 'নিউমোনিয়া (noo-MOH-nee-uh)',
    bn: 'ফুসফুসের প্রদাহ (নিউমোনিয়া)',
    trick: 'Silent P + n-e-u + monia',
    bcsTag: '19th, 34th BCS'
  },
  {
    correct: 'Possession',
    wrong: ['Posession', 'Possesion', 'Posesion'],
    uccharon: 'পজেশন (puh-ZESH-uhn)',
    bn: 'অধিকার / মালিকানা',
    trick: 'চারটি S! Po-ss-e-ss-ion',
    bcsTag: '26th, 39th BCS'
  },
  {
    correct: 'Recommend',
    wrong: ['Reccommend', 'Recomend', 'Recommand'],
    uccharon: 'রেকমেন্ড (rek-uh-MEND)',
    bn: 'সুপারিশ করা',
    trick: 'Re + commend (একটি C, ডাবল M)',
    bcsTag: '21st, 36th BCS'
  },
  {
    correct: 'Restaurant',
    wrong: ['Resturant', 'Restaurent', 'Restaraunt'],
    uccharon: 'রেস্টুরেন্ট (RES-tuh-ront)',
    bn: 'রেস্তোরাঁ',
    trick: 'Rest + au + rant (au মনে রাখুন, শেষে ant)',
    bcsTag: '16th, 32nd BCS'
  },
  {
    correct: 'Rhythm',
    wrong: ['Rythm', 'Rhythym', 'Rhythem'],
    uccharon: 'রিদম (RITH-uhm)',
    bn: 'ছন্দ / তাল',
    trick: 'Rhythm Helps Your Two Hips Move (কোনো সাধারণ vowel নেই!)',
    bcsTag: '29th, 38th BCS'
  },
  {
    correct: 'Separate',
    wrong: ['Seperate', 'Seperete', 'Saperate'],
    uccharon: 'সেপারেট (SEP-uh-ruht)',
    bn: 'পৃথক / আলাদা',
    trick: 'Sep-A-rate — মাঝখানে "a rat" আছে!',
    bcsTag: '17th, 35th BCS'
  },
  {
    correct: 'Sergeant',
    wrong: ['Sargeant', 'Sergent', 'Sargent'],
    uccharon: 'সার্জেন্ট (SAR-juhnt)',
    bn: 'পুলিশ বা সেনা পদবি (সার্জেন্ট)',
    trick: 'উচ্চারণ "সার" হলেও বানান Ser-ge-ant!',
    bcsTag: '30th, 41st BCS'
  },
  {
    correct: 'Supersede',
    wrong: ['Supercede', 'Superceed', 'Supersedeed'],
    uccharon: 'সুপারসিড (soo-per-SEED)',
    bn: 'স্থলাভিষিক্ত হওয়া / বাতিল করে নতুন স্থান নেওয়া',
    trick: 'একমাত্র ইংরেজি শব্দ যার শেষে "-sede" (cede নয়!)',
    bcsTag: '35th, 43rd BCS'
  },
  {
    correct: 'Threshold',
    wrong: ['Threshhold', 'Thresold', 'Thershold'],
    uccharon: 'থ্রেশহোল্ড (THRESH-ohld)',
    bn: 'দোরগোড়া / প্রবেশদ্বার / সীমারেখা',
    trick: 'Thresh + old (একটি h মাঝখানে — ডাবল h নয়!)',
    bcsTag: '37th, 45th BCS'
  },
  {
    correct: 'Tsunami',
    wrong: ['Sunami', 'Tsunamee', 'Tsunamy'],
    uccharon: 'সুনামি (soo-NAH-mee)',
    bn: 'সামুদ্রিক জলোচ্ছ্বাস (সুনামি)',
    trick: 'Silent T + sunami (জাপানি শব্দ)',
    bcsTag: '27th, 36th BCS'
  },
  {
    correct: 'Vengeance',
    wrong: ['Vengence', 'Vengance', 'Vengeanse'],
    uccharon: 'ভেনজ্যান্স (VEN-juhns)',
    bn: 'প্রতিশোধ',
    trick: 'Veng-e-ance (g-এর পরে e রাখতে ভুলবেন না!)',
    bcsTag: '34th, 42nd BCS'
  },
  {
    correct: 'Auxiliary',
    wrong: ['Auxillary', 'Auxilary', 'Auxilliary'],
    uccharon: 'অক্সিলিয়ারি (awg-ZIL-yuh-ree)',
    bn: 'সহায়ক / সাহায্যকারী',
    trick: 'Aux-il-iary (একটি L, শেষে iary)',
    bcsTag: '32nd, 40th BCS'
  },
  {
    correct: 'Bourgeois',
    wrong: ['Bourgeios', 'Burgeois', 'Bourgeoise'],
    uccharon: 'বুর্জোয়া (boor-ZHWAH)',
    bn: 'পুঁজিপতি মধ্যবিত্ত শ্রেণি',
    trick: 'Bourg + eois (e-o-i-s মনে রাখুন)',
    bcsTag: '36th, 44th BCS'
  },
  {
    correct: 'Camouflage',
    wrong: ['Camoflage', 'Camouflague', 'Camaflage'],
    uccharon: 'ক্যামোফ্লাজ (KAM-uh-flahzh)',
    bn: 'ছদ্মবেশ / আত্মগোপনকারী আবরণ',
    trick: 'Cam-ou-flage (ou আছে মাঝখানে)',
    bcsTag: '33rd, 42nd BCS'
  },
  {
    correct: 'Catastrophe',
    wrong: ['Catastrophy', 'Catastrophee', 'Catastrophie'],
    uccharon: 'ক্যাটাস্ট্রফি (kuh-TAS-truh-fee)',
    bn: 'মহা বিপর্যয়',
    trick: 'শেষে "y" নয়, "phe" — Cata-stro-phe',
    bcsTag: '31st, 40th BCS'
  },
  {
    correct: 'Curriculum',
    wrong: ['Curiculum', 'Curriculam', 'Curicullum'],
    uccharon: 'কারিকুলাম (kuh-RIK-yuh-luhm)',
    bn: 'পাঠ্যক্রম',
    trick: 'Double R (rr) + একটি L + um',
    bcsTag: '25th, 38th BCS'
  },
  {
    correct: 'Chauffeur',
    wrong: ['Chauffer', 'Shauffeur', 'Chaufuer'],
    uccharon: 'শোফার (SHOH-fer)',
    bn: 'ব্যক্তিগত গাড়িচালক',
    trick: 'Chau-ff-eur (ডাবল f + eur)',
    bcsTag: '35th, 43rd BCS'
  },
  {
    correct: 'Assessment',
    wrong: ['Asessment', 'Assesment', 'Asesment'],
    uccharon: 'অ্যাসেসমেন্ট (uh-SES-muhnt)',
    bn: 'মূল্যায়ন',
    trick: 'চারটি S! A-ss-e-ss-ment',
    bcsTag: '29th, 41st BCS'
  },
  {
    correct: 'Receive',
    wrong: ['Recieve', 'Receeve', 'Recive'],
    uccharon: 'রিসিভ (ri-SEEV)',
    bn: 'গ্রহণ করা',
    trick: '"i before e, EXCEPT after c" → Re-cei-ve!',
    bcsTag: '10th, 22nd, 35th BCS'
  },
  {
    correct: 'Achievement',
    wrong: ['Acheivement', 'Achivement', 'Achievment'],
    uccharon: 'অ্যাচিভমেন্ট (uh-CHEEV-muhnt)',
    bn: 'অর্জন / সাফল্য',
    trick: 'i before e → A-chie-ve + ment',
    bcsTag: '20th, 34th BCS'
  },
  {
    correct: 'Foreign',
    wrong: ['Foriegn', 'Foraign', 'Forein'],
    uccharon: 'ফরেন (FOR-in)',
    bn: 'বিদেশি',
    trick: 'For + eign (reign-এর মতো e-i-g-n)',
    bcsTag: '18th, 33rd BCS'
  },
  {
    correct: 'Sovereign',
    wrong: ['Soveriegn', 'Sovreign', 'Soverign'],
    uccharon: 'সভরেন (SOV-rin)',
    bn: 'সার্বভৌম',
    trick: 'Sove + reign (রাজত্ব)',
    bcsTag: '30th, 42nd BCS'
  },
  {
    correct: 'Dysentery',
    wrong: ['Dysentry', 'Disentery', 'Dysentary'],
    uccharon: 'ডিসেন্ট্রি (DIS-uhn-ter-ee)',
    bn: 'আমাশয়',
    trick: 'Dys + en + tery (শেষে ery, ary নয়!)',
    bcsTag: '23rd, 37th BCS'
  },
  {
    correct: 'Etiquette',
    wrong: ['Etiquete', 'Ettiquette', 'Etiquet'],
    uccharon: 'এটিকেট (ET-i-ket)',
    bn: 'শিষ্টাচার / আদবকায়দা',
    trick: 'Eti + qu + ette (একটি t প্রথম দিকে, ডাবল t শেষে)',
    bcsTag: '36th, 44th BCS'
  },
  {
    correct: 'Mysterious',
    wrong: ['Misterious', 'Mysterous', 'Mystereous'],
    uccharon: 'মিস্টেরিয়াস (mi-STEER-ee-uhs)',
    bn: 'রহস্যময়',
    trick: 'My-ster-ious',
    bcsTag: '22nd, 35th BCS'
  },
  {
    correct: 'Unnecessary',
    wrong: ['Unecessary', 'Unneccessary', 'Unnecesary'],
    uccharon: 'আননেসেসারি (un-NES-uh-ser-ee)',
    bn: 'অপ্রয়োজনীয়',
    trick: 'Un + necessary → ডাবল N (nn), ১টি C, ডাবল S (ss)',
    bcsTag: '28th, 40th BCS'
  }
];

module.exports = { BCS_SPELLING_BANK };
