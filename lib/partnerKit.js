/**
 * Partner marketing kit content. Edit freely: the partner dashboard reads this file.
 *
 * `{code}` and `{link}` are replaced with the partner's own code and referral link.
 */

/**
 * Ready-made videos and images partners can download and post. Put the files in
 * public/partner-kit/ and list them here, e.g.
 *   { title: 'Website in 60 seconds (reel)', file: '/partner-kit/website-60s.mp4', kind: 'video' },
 *   { title: 'Bill book demo', file: '/partner-kit/bill-book.mp4', kind: 'video' },
 * Partners add their code in the caption (the captions below already include it).
 */
export const KIT_FILES = [];

export const LANGUAGES = [['en', 'English'], ['hi', 'हिंदी']];

export const MESSAGES = [
  {
    id: 'shop',
    title: 'WhatsApp message to a shop owner',
    en: `Hi! I help local shops go online with StoreFlick.

✅ Your shop's own website in 60 seconds
✅ FREE bill book: daily bills, khata (who owes you) and expenses
✅ Share your store link on WhatsApp and Instagram; orders come with the address
✅ No agency fees

Start free on the StoreFlick app. When you take your online store, use my partner code *{code}*.
{link}`,
    hi: `नमस्ते! मैं StoreFlick के साथ दुकानों को ऑनलाइन लाने में मदद करता/करती हूँ।

✅ 60 सेकंड में आपकी दुकान की अपनी वेबसाइट
✅ फ्री बिल बुक: रोज़ के बिल, उधार (खाता) और खर्च
✅ अपने स्टोर का लिंक WhatsApp और Instagram पर शेयर करें; ऑर्डर पते के साथ आते हैं
✅ किसी एजेंसी को पैसे नहीं

StoreFlick ऐप पर फ्री शुरू करें। ऑनलाइन स्टोर लेते समय मेरा पार्टनर कोड *{code}* डालें।
{link}`,
  },
  {
    id: 'status',
    title: 'WhatsApp / Instagram status caption',
    en: `Shop owners 👋 Make your shop's own website in 60 seconds with StoreFlick. Bill book is FREE. Plans from ₹199/month.
Use code {code} 👉 {link}`,
    hi: `दुकानदार भाइयों-बहनों 👋 StoreFlick से 60 सेकंड में अपनी दुकान की वेबसाइट बनाइए। बिल बुक बिल्कुल फ्री। प्लान ₹199/महीने से।
कोड {code} 👉 {link}`,
  },
  {
    id: 'reel',
    title: 'Instagram reel / post caption',
    en: `Your shop deserves its own website 🛍️
StoreFlick: create your online store in 60 seconds, share it on WhatsApp and Instagram, and manage bills, khata and stock in one app.
Free bill book • Plans from ₹199/month
Use my code {code} when you subscribe 👉 {link}
#StoreFlick #LocalShop #SmallBusiness #OnlineStore #DigitalIndia`,
    hi: `आपकी दुकान की भी अपनी वेबसाइट हो 🛍️
StoreFlick: 60 सेकंड में ऑनलाइन स्टोर, WhatsApp और Instagram पर शेयर करें, और बिल, खाता, स्टॉक एक ही ऐप में।
फ्री बिल बुक • प्लान ₹199/महीने से
सब्सक्राइब करते समय मेरा कोड {code} डालें 👉 {link}
#StoreFlick #LocalShop #SmallBusiness #OnlineStore #DigitalIndia`,
  },
];

/** Designs for the status image the dashboard draws with the partner's code on it. */
export const POSTERS = [
  {
    id: 'website',
    title: 'Website in 60 seconds',
    headline: ['Your shop\'s own', 'website in', '60 seconds'],
    points: ['No agency fees', 'Share on WhatsApp & Instagram', 'Plans from ₹199/month'],
  },
  {
    id: 'billbook',
    title: 'Free bill book',
    headline: ['FREE bill book', 'for your shop'],
    points: ['Daily bills & sales', 'Khata: who owes you', 'Bills & expenses'],
  },
];

export const fillTemplate = (text, { code, link }) => text.replaceAll('{code}', code).replaceAll('{link}', link);
