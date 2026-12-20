/**
 * Words on the customer punch-card pages, in English, Telugu and Hindi. Keyed by the English, like the app's
 * strings: a missing entry shows the English rather than breaking. Shared by server and client components.
 * Messages the API sends (bad code, cooldown…) are keys too, so they translate by their English text.
 */
export const LANGS = ['en', 'te', 'hi'];
export const LANG_NAMES = { en: 'English', te: 'తెలుగు', hi: 'हिंदी' };
export const LANG_COOKIE = 'sf_lang';
const LOCALES = { en: 'en-IN', te: 'te-IN', hi: 'hi-IN' };

export const pickLang = (value) => (LANGS.includes(value) ? value : 'en');

/** [Telugu, Hindi] */
const T = {
  // Page frame
  'My cards': ['నా కార్డులు', 'मेरे कार्ड'],
  Language: ['భాష', 'भाषा'],

  // Punch page
  'No punch this time': ['ఈసారి పంచ్ రాలేదు', 'इस बार पंच नहीं मिला'],
  'See my cards': ['నా కార్డులు చూడండి', 'मेरे कार्ड देखें'],
  'Adding your punch…': ['మీ పంచ్ జోడిస్తున్నాం…', 'आपका पंच जोड़ा जा रहा है…'],
  'Get your punch card': ['మీ పంచ్ కార్డ్ పొందండి', 'अपना पंच कार्ड पाएँ'],
  'Tell the shop who you are. You only do this once.': ['మీరు ఎవరో షాప్‌కి తెలియజేయండి. ఇది ఒక్కసారి మాత్రమే.', 'दुकान को बताएँ कि आप कौन हैं। यह सिर्फ़ एक बार करना है।'],
  'Your name': ['మీ పేరు', 'आपका नाम'],
  'Mobile number': ['మొబైల్ నంబర్', 'मोबाइल नंबर'],
  'Adding…': ['జోడిస్తున్నాం…', 'जोड़ा जा रहा है…'],
  'Get my punch': ['నా పంచ్ ఇవ్వండి', 'मेरा पंच दें'],
  'The shop sees your name and number.': ['మీ పేరు, నంబర్ షాప్‌కి కనిపిస్తాయి.', 'दुकान आपका नाम और नंबर देख सकती है।'],
  Privacy: ['గోప్యత', 'गोपनीयता'],
  'You already got a punch here recently. Your next one can be from {time}.': [
    'మీకు ఇక్కడ ఇటీవలే పంచ్ వచ్చింది. తదుపరి పంచ్ {time} నుండి పొందవచ్చు.',
    'आपको यहाँ हाल ही में पंच मिल चुका है। अगला पंच {time} से मिल सकता है।',
  ],

  // Save / recover by email
  'Have cards on another phone?': ['వేరే ఫోన్‌లో కార్డులు ఉన్నాయా?', 'क्या आपके कार्ड किसी दूसरे फ़ोन पर हैं?'],
  'Save your card so you don’t lose it': ['మీ కార్డ్ పోకుండా సేవ్ చేసుకోండి', 'अपना कार्ड सेव करें ताकि वह खो न जाए'],
  'Enter the email you saved them with and we’ll bring them here.': [
    'వాటిని సేవ్ చేసిన ఈమెయిల్ ఇవ్వండి, మేము వాటిని ఇక్కడికి తెస్తాం.',
    'जिस ईमेल से आपने उन्हें सेव किया था, वह डालें। हम उन्हें यहाँ ले आएँगे।',
  ],
  'Enter your email. We’ll send a code. No password, no spam.': [
    'మీ ఈమెయిల్ ఇవ్వండి. మేము ఒక కోడ్ పంపుతాం. పాస్‌వర్డ్ అవసరం లేదు, స్పామ్ ఉండదు.',
    'अपना ईमेल डालें। हम एक कोड भेजेंगे। न पासवर्ड, न स्पैम।',
  ],
  'Sending…': ['పంపుతున్నాం…', 'भेजा जा रहा है…'],
  'Send code': ['కోడ్ పంపండి', 'कोड भेजें'],
  '6-digit code': ['6 అంకెల కోడ్', '6 अंकों का कोड'],
  'Checking…': ['సరిచూస్తున్నాం…', 'जाँच हो रही है…'],
  Verify: ['నిర్ధారించండి', 'पुष्टि करें'],
  Change: ['మార్చండి', 'बदलें'],
  Later: ['తర్వాత', 'बाद में'],
  Email: ['ఈమెయిల్', 'ईमेल'],
  'Code from the email': ['ఈమెయిల్‌లో వచ్చిన కోడ్', 'ईमेल में आया कोड'],
  'Sent to {email}.': ['{email}కి పంపాం.', '{email} पर भेजा गया।'],
  'Saved. Your cards are safe with {email}.': ['సేవ్ అయ్యింది. మీ కార్డులు {email}తో సురక్షితంగా ఉన్నాయి.', 'सेव हो गया। आपके कार्ड {email} के साथ सुरक्षित हैं।'],
  'Without an email, clearing this browser or changing phones loses your card. You can save it any time from': [
    'ఈమెయిల్ లేకుండా, ఈ బ్రౌజర్‌ను క్లియర్ చేసినా లేదా ఫోన్ మార్చినా మీ కార్డ్ పోతుంది. ఎప్పుడైనా దీన్ని ఇక్కడ సేవ్ చేయవచ్చు:',
    'ईमेल के बिना, यह ब्राउज़र साफ़ करने या फ़ोन बदलने पर आपका कार्ड खो जाएगा। आप इसे कभी भी यहाँ से सेव कर सकते हैं:',
  ],
  'Remove your name, number and email, and forget this browser? Your cards will no longer show here.': [
    'మీ పేరు, నంబర్, ఈమెయిల్ తీసివేసి ఈ బ్రౌజర్‌ను మర్చిపోవాలా? మీ కార్డులు ఇక ఇక్కడ కనిపించవు.',
    'अपना नाम, नंबर और ईमेल हटाकर इस ब्राउज़र को भूल जाएँ? आपके कार्ड अब यहाँ नहीं दिखेंगे।',
  ],
  'Delete my data': ['నా డేటాను తొలగించండి', 'मेरा डेटा हटाएँ'],

  // The card
  'Punch added': ['పంచ్ జోడించబడింది', 'पंच जुड़ गया'],
  'Card full!': ['కార్డ్ నిండింది!', 'कार्ड भर गया!'],
  'Reward used': ['బహుమతి వాడేశారు', 'इनाम इस्तेमाल हो गया'],
  'This card has expired': ['ఈ కార్డ్ గడువు ముగిసింది', 'इस कार्ड की अवधि खत्म हो गई'],
  Expired: ['గడువు ముగిసింది', 'अवधि खत्म'],
  '1 more punch to go': ['ఇంకా 1 పంచ్ మాత్రమే', 'बस 1 पंच और'],
  '{n} more punches to go': ['ఇంకా {n} పంచ్‌లు', '{n} पंच और बाकी'],
  '{n} more to go': ['ఇంకా {n}', '{n} और बाकी'],
  '{count} of {target}. {left} more for {reward}.': ['{target}లో {count}. {reward} కోసం ఇంకా {left}.', '{target} में से {count}। {reward} के लिए {left} और।'],
  'On {date}. Your next punch at this shop starts a new card.': [
    '{date}న. ఈ షాప్‌లో మీ తదుపరి పంచ్‌తో కొత్త కార్డ్ మొదలవుతుంది.',
    '{date} को। इस दुकान पर आपके अगले पंच से नया कार्ड शुरू होगा।',
  ],
  'Your next punch at this shop starts a new card.': ['ఈ షాప్‌లో మీ తదుపరి పంచ్‌తో కొత్త కార్డ్ మొదలవుతుంది.', 'इस दुकान पर आपके अगले पंच से नया कार्ड शुरू होगा।'],
  Reward: ['బహుమతి', 'इनाम'],
  'Reward ready': ['బహుమతి సిద్ధం', 'इनाम तैयार'],
  'Your reward is ready': ['మీ బహుమతి సిద్ధంగా ఉంది', 'आपका इनाम तैयार है'],
  'Use by {date}': ['{date} లోపు వాడండి', '{date} तक इस्तेमाल करें'],
  'Valid till {date}': ['{date} వరకు చెల్లుతుంది', '{date} तक मान्य'],
  'This card runs out soon. Fill it by {date}.': ['ఈ కార్డ్ గడువు త్వరలో ముగుస్తుంది. {date} లోపు నింపండి.', 'इस कार्ड की अवधि जल्द खत्म होगी। {date} तक इसे भर लें।'],
  'Show this to the staff, or tell them the code': ['దీన్ని సిబ్బందికి చూపించండి, లేదా కోడ్ చెప్పండి', 'इसे स्टाफ़ को दिखाएँ, या उन्हें कोड बताएँ'],
  '{shop}: {count} of {target} punches': ['{shop}: {target}లో {count} పంచ్‌లు', '{shop}: {target} में से {count} पंच'],

  // My cards
  'No cards yet. Scan the QR at a StoreFlick shop when you pay to start one.': [
    'ఇంకా కార్డులు లేవు. మొదలుపెట్టడానికి, చెల్లించేటప్పుడు StoreFlick షాప్‌లో QR స్కాన్ చేయండి.',
    'अभी कोई कार्ड नहीं है। शुरू करने के लिए, भुगतान करते समय StoreFlick दुकान पर QR स्कैन करें।',
  ],
  'Saved to {email}. Sign in with it on any phone to see these cards.': [
    '{email}కి సేవ్ అయ్యింది. ఏ ఫోన్‌లోనైనా ఈ కార్డులు చూడటానికి దానితో సైన్ ఇన్ చేయండి.',
    '{email} पर सेव है। किसी भी फ़ोन पर ये कार्ड देखने के लिए उससे साइन इन करें।',
  ],

  // Shop page
  'This shop is not running a punch card right now.': ['ఈ షాప్‌లో ప్రస్తుతం పంచ్ కార్డ్ లేదు.', 'यह दुकान अभी पंच कार्ड नहीं चला रही है।'],
  'Your card: {count} of {target}': ['మీ కార్డ్: {target}లో {count}', 'आपका कार्ड: {target} में से {count}'],
  'See your last card': ['మీ చివరి కార్డ్ చూడండి', 'अपना पिछला कार्ड देखें'],
  'Collect {target} punches, get {reward}.': ['{target} పంచ్‌లు సేకరించండి, {reward} పొందండి.', '{target} पंच जमा करें, {reward} पाएँ।'],
  'This shop has paused its punch card for now.': ['ఈ షాప్ తన పంచ్ కార్డ్‌ను ప్రస్తుతానికి ఆపింది.', 'इस दुकान ने अभी अपना पंच कार्ड रोक रखा है।'],
  'Ask the staff for your punch QR when you pay, and scan it with your phone camera. No app, no sign-up.': [
    'చెల్లించేటప్పుడు సిబ్బందిని పంచ్ QR అడిగి, మీ ఫోన్ కెమెరాతో స్కాన్ చేయండి. యాప్ అవసరం లేదు, సైన్-అప్ అవసరం లేదు.',
    'भुगतान करते समय स्टाफ़ से पंच QR माँगें और अपने फ़ोन कैमरे से स्कैन करें। न ऐप, न साइन-अप।',
  ],

  // Google review
  'Liked your visit? Review us on Google': ['మీకు నచ్చిందా? Googleలో రివ్యూ ఇవ్వండి', 'आपको अच्छा लगा? Google पर रिव्यू दें'],
  'Say or type what you liked. We copy it so you can paste it on Google.': [
    'మీకు ఏమి నచ్చిందో చెప్పండి లేదా టైప్ చేయండి. Googleలో పేస్ట్ చేయడానికి మేము దాన్ని కాపీ చేస్తాం.',
    'आपको क्या अच्छा लगा, बोलें या लिखें। हम इसे कॉपी कर देंगे ताकि आप Google पर पेस्ट कर सकें।',
  ],
  'The food was tasty and the staff were friendly…': ['భోజనం రుచిగా ఉంది, సిబ్బంది మర్యాదగా ఉన్నారు…', 'खाना स्वादिष्ट था और स्टाफ़ बहुत अच्छा था…'],
  'Your review': ['మీ రివ్యూ', 'आपका रिव्यू'],
  'Speak your review': ['మీ రివ్యూ చెప్పండి', 'अपना रिव्यू बोलें'],
  'Stop listening': ['వినడం ఆపండి', 'सुनना बंद करें'],
  'Listening… speak now': ['వింటున్నాం… ఇప్పుడు మాట్లాడండి', 'सुन रहे हैं… अब बोलें'],
  'Copy and open Google': ['కాపీ చేసి Google తెరవండి', 'कॉपी करें और Google खोलें'],
  'Open Google reviews': ['Google రివ్యూలు తెరవండి', 'Google रिव्यू खोलें'],
  'Copied. On Google, pick your stars and paste it.': ['కాపీ అయ్యింది. Googleలో స్టార్‌లు ఎంచుకుని పేస్ట్ చేయండి.', 'कॉपी हो गया। Google पर स्टार चुनें और पेस्ट करें।'],

  // Messages from the API, matched by their English text
  'This code is not valid. Ask the staff for a new one.': ['ఈ కోడ్ చెల్లదు. సిబ్బందిని కొత్తది అడగండి.', 'यह कोड मान्य नहीं है। स्टाफ़ से नया कोड माँगें।'],
  'This code was already used. Ask the staff for a new one.': ['ఈ కోడ్ ఇప్పటికే వాడబడింది. సిబ్బందిని కొత్తది అడగండి.', 'यह कोड पहले ही इस्तेमाल हो चुका है। स्टाफ़ से नया कोड माँगें।'],
  'This code expired. Ask the staff for a new one.': ['ఈ కోడ్ గడువు ముగిసింది. సిబ్బందిని కొత్తది అడగండి.', 'इस कोड की अवधि खत्म हो गई। स्टाफ़ से नया कोड माँगें।'],
  'This shop is not giving punches right now.': ['ఈ షాప్ ప్రస్తుతం పంచ్‌లు ఇవ్వడం లేదు.', 'यह दुकान अभी पंच नहीं दे रही है।'],
  'Please scan the code again.': ['దయచేసి కోడ్‌ను మళ్లీ స్కాన్ చేయండి.', 'कृपया कोड फिर से स्कैन करें।'],
  'Something went wrong. Please try again.': ['ఏదో పొరపాటు జరిగింది. దయచేసి మళ్లీ ప్రయత్నించండి.', 'कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें।'],
  'Enter a valid 10-digit mobile number': ['సరైన 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి', 'सही 10 अंकों का मोबाइल नंबर डालें'],
  'Mobile numbers contain digits only': ['మొబైల్ నంబర్‌లో అంకెలు మాత్రమే ఉంటాయి', 'मोबाइल नंबर में सिर्फ़ अंक होते हैं'],
  'Use a link to your Google review page': ['మీ Google రివ్యూ పేజీ లింక్ ఇవ్వండి', 'अपने Google रिव्यू पेज का लिंक दें'],
  'Use letters only — spaces, full stops, apostrophes and hyphens are fine': [
    'అక్షరాలు మాత్రమే వాడండి — ఖాళీలు, ఫుల్ స్టాప్‌లు, అపాస్ట్రఫీలు, హైఫన్‌లు పర్వాలేదు',
    'सिर्फ़ अक्षर इस्तेमाल करें — स्पेस, पूर्ण विराम, एपॉस्ट्रॉफ़ी और हाइफ़न चल सकते हैं',
  ],
};

/** `tr('te', 'Valid till {date}', { date })`. Unknown text comes back in English, with its values filled in. */
export const tr = (lang, en, vars) => {
  const i = lang === 'te' ? 0 : lang === 'hi' ? 1 : -1;
  const text = (i >= 0 && T[en]?.[i]) || en;
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : text;
};

const zone = { timeZone: 'Asia/Kolkata' };
export const dateIn = (iso, lang = 'en') =>
  new Date(iso).toLocaleDateString(LOCALES[pickLang(lang)], { day: 'numeric', month: 'short', year: 'numeric', ...zone });
export const timeIn = (iso, lang = 'en') =>
  new Date(iso).toLocaleString(LOCALES[pickLang(lang)], { weekday: 'short', hour: 'numeric', minute: '2-digit', ...zone });
