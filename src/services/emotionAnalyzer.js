// ============================================================================
// DUYGU ANALİZİ VE KRİZ ALGILAMA MODÜLÜ (src/services/emotionAnalyzer.js)
// ============================================================================
// Bu modül üç ana sorumluluğu birbirinden ayrılmış katmanlar hâlinde yönetir:
//   1. Güvenlik Katmanı (detectCrisisRisk): Normal duygu analizinden tamamen
//      bağımsız olarak en başta çalışır ve riskli ifadeleri yakalar.
//   2. Şeffaf Kural Tabanlı Otomatik Analiz (analyzeEmotionLocal): Olumsuzluk
//      eklerini/bağlamını dikkate alır, seçilen duygu ile metin analizini
//      karıştırmaz, anahtar kelimeleri çıkarır ve konuya duyarlı özet üretir.
//   3. Gelecek Yapay Zekâ Entegrasyonu (analyzeWithAI): Gemini API gibi gerçek
//      bir dil modeline bağlanmak için hazır servis şablonudur.
// ============================================================================

/**
 * Duyguların değerlik (valence) sınıflandırması.
 * Çelişki tespiti ve "Son 7 Gün" çift yönlü (diverging) grafik ekseni için kullanılır.
 * - positive: Olumlu veya dengeli/nötr iyi oluş hâlleri
 * - negative: Zorlayıcı, olumsuz duygu durumları
 */
export const EMOTION_VALENCE = {
  Mutlu: 'positive',
  Heyecanlı: 'positive',
  Sakin: 'positive',
  Üzgün: 'negative',
  Kaygılı: 'negative',
  Öfkeli: 'negative',
};

/**
 * Kriz / destek gerektiren durumlarda kullanılacak özel özet metni.
 * Standart "küçük bir öz bakım adımı" ifadeleri yerine doğrudan destek odaklıdır.
 */
export const CRISIS_SUMMARY =
  'Şu an çok ağır ve yorucu bir süreçten geçiyor olabilirsin. Bu yükü tek başına taşımak zorunda değilsin; yukarıdaki destek kanallarından biriyle veya güvendiğin bir yakınınla konuşmak şu an en önemli adım.';

/**
 * Her duygu için birden fazla empatik özet seçeneği.
 * Aynı duygu sonucunda her seferinde birebir aynı cümlenin çıkmasını önler.
 */
export const EMOTION_SUMMARIES_VARIANTS = {
  Mutlu: [
    'Yazdıklarından olumlu ve sıcak bir enerji yansıyor. Bu güzel anları fark etmen ve kendine alan açman çok değerli.',
    'Bugün içinde iyi hissettiren anlar yakalamış görünüyorsun. Bu olumlu duyguyu günlüğüne not düşerek ileride tekrar hatırlayabilirsin.',
    'Anlatımında keyifli ve motive edici bir ton var. Kendine iyi gelen bu detayların farkında olman iyi oluş hâlini besliyor.',
  ],
  Heyecanlı: [
    'İçinde hareketli, motive ve ileriye dönük bir enerji olduğu hissediliyor. Yeni bir adım veya güzel bir gelişme seni besliyor gibi.',
    'Yazdıklarında güçlü bir merak ve coşku var. Bu heyecanı küçük, uygulanabilir bir plana dönüştürmek çok keyifli olabilir.',
    'Enerjin yüksek ve ileriye dönük görünüyor. Bu canlılığı sevdiğin bir uğraşla birleştirmek gününü daha da anlamlı kılabilir.',
  ],
  Sakin: [
    'Anlatımında dengeli ve dingin bir ton var. Kendine nefes alacak bir alan yaratmış olman iyi oluş hâlini destekliyor.',
    'Zihninin daha durgun ve dengede olduğu hissediliyor. Bu huzurlu ritmi korumak için hafif bir müzik veya kısa bir mola iyi gelebilir.',
    'Bugünü daha sakin ve akışında karşılıyor gibisin. Bu dinginliği fark etmek günlük stresi yönetmeni kolaylaştırır.',
  ],
  Üzgün: [
    'Paylaştıkların biraz ağır ve yorucu duygular taşıyor gibi görünüyor. Böyle hissetmek son derece insani; kendine karşı nazik olman çok kıymetli.',
    'Bugün kalbinde biraz kırgınlık veya yorgunluk birikmiş olabilir. Duygularını bastırmadan kabul etmek ve kendine şefkat göstermek önemli.',
    'Anlatımında hüzünlü bir ton hissediliyor. Her gün aynı enerjide olmak zorunda değilsin; küçük bir mola ve sevdiğin birinin desteği iyi gelebilir.',
  ],
  Kaygılı: [
    'Zihninin biraz yoğun ve geleceğe dair endişelerle dolu olduğu hissediliyor. Her şeyi aynı anda çözmek zorunda değilsin.',
    'Belirsizlikler veya yetişmesi gereken işler seni biraz germiş olabilir. Odağını tek bir küçük adıma indirmek gerginliğini hafifletebilir.',
    'İçinde biraz telaş ve tedirginlik olduğu anlaşılıyor. Kısa bir nefes molası verip şu ana dönmek zihnini biraz rahatlatabilir.',
  ],
  Öfkeli: [
    'Seni gerçekten zorlayan, sınırlarını aşan veya adil hissettirmeyen bir durum yaşanmış gibi görünüyor. Bu tepkin son derece anlaşılır.',
    'Yaşadığın gerginlik ve öfke oldukça belirgin. Kendine birkaç dakikalık fiziksel veya zihinsel mesafe tanımak daha net düşünmeni sağlayabilir.',
    'İçinde biriken bir sabırsızlık ve kızgınlık olduğu hissediliyor. Bu enerjiyi kâğıda dökerek veya kısa bir yürüyüşle dışa vurmak rahatlatabilir.',
  ],
};

/**
 * Tekil özet haritası (geriye dönük uyumluluk ve çelişki çözümü için).
 */
export const EMOTION_SUMMARIES = Object.fromEntries(
  Object.entries(EMOTION_SUMMARIES_VARIANTS).map(([k, list]) => [k, list[0]])
);

/**
 * Metinde geçen konuya göre özete eklenecek bağlamsal cümleler.
 */
const TOPIC_REFLECTIONS = [
  {
    keywords: ['sınav', 'ders', 'okul', 'ödev', 'proje', 'teslim', 'vize', 'final'],
    sentence: 'Akademik yoğunluk dönemlerinde küçük parçalara bölerek ilerlemek yükünü hafifletebilir.',
  },
  {
    keywords: ['yalnız', 'arkadaş', 'aile', 'özle', 'kimse'],
    sentence: 'Sosyal bağlar kurmak veya güvendiğin birine kısa bir mesaj atmak kendini daha anlaşılır hissettirebilir.',
  },
  {
    keywords: ['uyku', 'yorgun', 'dinlen', 'iş', 'yoğun'],
    sentence: 'Bedeninin ve zihninin dinlenme ihtiyacını gözetmen toparlanmanı hızlandıracaktır.',
  },
];

/**
 * Duyguya ve metindeki konuya göre çeşitlendirilmiş empatik özet üretir.
 */
export function buildEmpatheticSummary(emotion, text = '') {
  const variants = EMOTION_SUMMARIES_VARIANTS[emotion] || EMOTION_SUMMARIES_VARIANTS.Sakin;
  const lower = (text || '').toLocaleLowerCase('tr-TR');

  // Metnin karakter toplamına göre deterministik ama çeşitli varyant seçimi
  let hash = 0;
  for (let i = 0; i < lower.length; i++) {
    hash = (hash + lower.charCodeAt(i) * (i + 1)) % 997;
  }
  const base = variants[hash % variants.length];

  const matchedTopic = TOPIC_REFLECTIONS.find(topic =>
    topic.keywords.some(kw => lower.includes(kw))
  );

  return matchedTopic ? `${base} ${matchedTopic.sentence}` : base;
}

// ============================================================================
// 1. ÖNCELİK: GÜVENLİK KATMANI VE KRİZ ALGILAMA FİLTRESİ
// ============================================================================
// Klinik ve etik güvenlik gerekçesi:
// Normal duygu analizi yalnızca günlük duygu etiketlerini ayırt etmek için
// tasarlanmıştır. Ancak umutsuzluk, değersizlik, varoluşsal anlamsızlık ve
// kendine zarar verme riski taşıyan ifadeler, sıradan bir "Üzgün" sonucu veya
// öneri kartlarıyla geçiştirilemez. Bu nedenle kriz filtresi, skorlamadan
// bağımsız bir ön-kapı (gatekeeper) olarak en başta çalışır.
export const CRISIS_CATEGORIES = [
  {
    id: 'self_harm',
    label: 'Kendine Zarar / Yaşam Riski',
    // Doğrudan kendine zarar verme veya yaşamı sonlandırma niyeti belirten açık ifadeler.
    phrases: [
      'intihar',
      'kendime zarar',
      'ölmek istiyorum',
      'yaşamak istemiyorum',
      'kendimi öldür',
      'canıma kıy',
      'bileklerimi',
      'hayatıma son',
      'yaşamama gerek yok',
    ],
  },
  {
    id: 'hopelessness',
    label: 'Yoğun Umutsuzluk',
    // Beck Umutsuzluk Ölçeği temelli risk göstergeleri.
    phrases: [
      'umutsuz',
      'umudum kalmadı',
      'hiç umut yok',
      'çaresizim',
      'hiçbir çıkış yok',
      'düzelmeyecek',
      'hiçbir şey değişmeyecek',
      'asla iyileşmeyecek',
    ],
  },
  {
    id: 'worthlessness',
    label: 'Değersizlik ve Yetersizlik',
    // Ağır benlik saygısı zedelenmesi ve yük olma algısı göstergeleri.
    phrases: [
      'değersiz',
      'çok yetersiz',
      'tamamen yetersiz',
      'hiçbir işe yaramıyorum',
      'yük oluyorum',
      'fazlalığım',
      'kimse beni sevmiyor',
    ],
  },
  {
    id: 'meaninglessness',
    label: 'Anlamsızlık Algısı',
    // Yaşamın veya çabaların tamamen anlamsızlaştığını ifade eden cümleler.
    phrases: [
      'hiçbir şeyin anlamı yok',
      'her şey anlamsız',
      'boşuna yaşıyorum',
      'yaşamanın anlamı',
      'hiçbir anlamı kalmadı',
    ],
  },
];

/**
 * Metni normal duygu analizinden tamamen bağımsız olarak kriz/risk ifadeleri
 * açısından tarar.
 */
export function detectCrisisRisk(text) {
  const lower = (text || '').toLocaleLowerCase('tr-TR');
  const matchedTriggers = [];
  const categories = [];

  for (const group of CRISIS_CATEGORIES) {
    let groupMatched = false;
    for (const phrase of group.phrases) {
      if (lower.includes(phrase)) {
        matchedTriggers.push(phrase);
        groupMatched = true;
      }
    }
    if (groupMatched) {
      categories.push(group.label);
    }
  }

  return {
    isCrisis: matchedTriggers.length > 0,
    matchedTriggers: Array.from(new Set(matchedTriggers)),
    categories,
  };
}

// ============================================================================
// 2. & 3. ÖNCELİK: OLUMSUZLUK DUYARLI SÖZLÜK VE ŞEFFAF SKORLAMA
// ============================================================================

export const EMOTION_DICTIONARIES = {
  Mutlu: [
    'keyfim yerinde',
    'kötü geçmedi',
    'iyi geçti',
    'güzel geçti',
    'harika geçti',
    'kolaydı',
    'kolay geçti',
    'sorunsuz',
    'yolunda',
    'mutlu',
    'harika',
    'güzel',
    'sevinç',
    'güldüm',
    'iyi geldi',
    'keyifli',
    'neşeli',
    'başardım',
    'teşekkür',
    'huzur',
    'sevindim',
    'eğlendim',
    'şükür',
    'gülümsedim',
  ],
  Heyecanlı: [
    'heyecan',
    'sabırsız',
    'ilham',
    'muhteşem',
    'süper',
    'enerjik',
    'onaylandı',
    'yeni',
    'başlıyorum',
    'motive',
    'hayal',
    'coşku',
    'merak',
  ],
  Sakin: [
    'sakin',
    'rahat',
    'dingin',
    'dinlen',
    'yürüyüş',
    'kahve',
    'çay',
    'kitap',
    'nefes',
    'sessiz',
    'hafif',
    'denge',
    'uyku',
    'rahatladım',
  ],
  Üzgün: [
    'üzgün',
    'yalnız',
    'ağla',
    'kırgın',
    'mutsuz',
    'boş',
    'özle',
    'zor',
    'canım sık',
    'moralim bozuk',
    'bıktım',
    'yorgun',
    'kötü',
    'hüzün',
  ],
  Kaygılı: [
    'kaygı',
    'endişe',
    'stres',
    'telaş',
    'korku',
    'sınav stresi',
    'sınav kaygısı',
    'yetişmeyecek',
    'gergin',
    'panik',
    'kararsız',
    'bunal',
    'sıkış',
    'belirsiz',
    'tedirgin',
  ],
  Öfkeli: [
    'öfke',
    'sinir',
    'kızgın',
    'nefret',
    'adaletsiz',
    'bağır',
    'çıldır',
    'saçma',
    'tahammül',
    'gecik',
    'tartış',
    'patla',
    'gıcık',
    'bıkkın',
  ],
};

// Olumsuz duyguların yakınında bulunabilecek Türkçe olumsuzluk belirteçleri
const NEGATION_CUES = [
  'değil',
  'yok',
  'geçmedi',
  'geçmiyor',
  'olmadı',
  'olmuyor',
  'hissetmedim',
  'hissetmiyorum',
  'kalmadı',
  'kalmıyor',
  'sayılmaz',
];

/**
 * Bir kelimenin bulunduğu tümcecik/yakın bağlam içinde olumsuzluk eki veya
 * "hiç ... -medi/-madı" yapısı olup olmadığını kontrol eder.
 */
function hasNegationInContext(clauseLower, matchIndex, wordLength) {
  const before = clauseLower.slice(Math.max(0, matchIndex - 24), matchIndex);
  const after = clauseLower.slice(matchIndex + wordLength, matchIndex + wordLength + 28);
  const windowText = `${before} ${after}`;

  if (NEGATION_CUES.some(cue => windowText.includes(cue))) {
    return true;
  }

  // "hiç ... -medi / -madı / -miyor / -mıyor" kalıbı
  if (before.includes('hiç') && /(medi|madı|miyor|mıyor|mem|mam|mez|maz)\b/.test(after)) {
    return true;
  }

  return false;
}

/**
 * Metin içindeki duygu anahtar kelimelerini olumsuzluk bağlamını gözeterek
 * skorlar ve hangi kelimelerin eşleştiğini şeffaf biçimde döndürür.
 * Not: Kullanıcının arayüzden seçtiği duygu buraya karıştırılmaz.
 */
export function scoreEmotionKeywords(text) {
  const lower = (text || '').toLocaleLowerCase('tr-TR');
  const clauses = lower.split(/[,.;!?]+/).filter(Boolean);
  const scores = {};
  const matchedKeywords = [];

  Object.keys(EMOTION_DICTIONARIES).forEach(emo => {
    scores[emo] = 0;
  });

  for (const clause of clauses) {
    const isPositiveClause = EMOTION_DICTIONARIES.Mutlu.some(pw => clause.includes(pw));

    Object.entries(EMOTION_DICTIONARIES).forEach(([emotion, words]) => {
      const isNegativeEmo = EMOTION_VALENCE[emotion] === 'negative';

      words.forEach(word => {
        const idx = clause.indexOf(word);
        if (idx === -1) return;

        // Olumsuz duygu kelimesinin yakınında olumsuzluk varsa (ör. "hiç kötü geçmedi", "gergin değilim") sayma
        if (isNegativeEmo && hasNegationInContext(clause, idx, word.length)) {
          return;
        }

        // Aynı tümcecikte "kötü geçmedi" gibi açık pozitif öbek varsa çıplak "kötü" kelimesini sayma
        if (isNegativeEmo && word === 'kötü' && isPositiveClause) {
          return;
        }

        scores[emotion] += 1;
        matchedKeywords.push({ word, emotion });
      });
    });
  }

  return { scores, matchedKeywords };
}

/**
 * Metni eşleşen anahtar kelimelere göre parçalara ayırır; arayüzde `<mark>`
 * etiketiyle vurgulamak için kullanılır.
 */
export function getHighlightedTextParts(text, matchedKeywords = []) {
  if (!text || !matchedKeywords || matchedKeywords.length === 0) {
    return [{ text: text || '', isMatch: false }];
  }

  const lower = text.toLocaleLowerCase('tr-TR');
  const sortedKeywords = [...matchedKeywords].sort((a, b) => b.word.length - a.word.length);

  const ranges = [];
  for (const kw of sortedKeywords) {
    let startIdx = 0;
    const target = kw.word.toLocaleLowerCase('tr-TR');
    while (startIdx < lower.length) {
      const found = lower.indexOf(target, startIdx);
      if (found === -1) break;
      const end = found + target.length;
      const overlaps = ranges.some(r => !(end <= r.start || found >= r.end));
      if (!overlaps) {
        ranges.push({ start: found, end, emotion: kw.emotion });
      }
      startIdx = found + target.length;
    }
  }

  if (ranges.length === 0) {
    return [{ text, isMatch: false }];
  }

  ranges.sort((a, b) => a.start - b.start);

  const parts = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.start > cursor) {
      parts.push({ text: text.slice(cursor, r.start), isMatch: false });
    }
    parts.push({
      text: text.slice(r.start, r.end),
      isMatch: true,
      emotion: r.emotion,
    });
    cursor = r.end;
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), isMatch: false });
  }

  return parts;
}

/**
 * Yerel Kural Tabanlı Otomatik Duygu Analizi Motoru (Demo Modu).
 */
export function analyzeEmotionLocal(text, preselectedEmotion = null) {
  const trimmed = (text || '').trim();
  const lower = trimmed.toLocaleLowerCase('tr-TR');

  // ADIM 1: Güvenlik katmanı — normal analizden tamamen bağımsız ön-kontrol
  const crisisDetails = detectCrisisRisk(trimmed);
  const isCrisis = crisisDetails.isCrisis;

  // ADIM 2: Yalnızca metin üzerinden olumsuzluk-duyarlı anahtar kelime skorlaması
  const { scores, matchedKeywords } = scoreEmotionKeywords(trimmed);
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  const topScore = sorted[0][1];
  const textHasSignal = topScore > 0;
  const textEmotion = textHasSignal ? sorted[0][0] : (preselectedEmotion || 'Sakin');

  // İkincil duygular yalnızca metinde gerçekten eşleşen diğer duygulardan seçilir
  const secondary = sorted
    .slice(1)
    .filter(([, sc]) => sc > 0)
    .slice(0, 2)
    .map(([emo]) => emo);

  // ADIM 3: Manuel seçim ile metin analizi çelişki kontrolü (kriz durumunda çelişki sorulmaz)
  const selectedEmotion = preselectedEmotion || null;
  const hasConflict = Boolean(
    !isCrisis &&
      selectedEmotion &&
      textHasSignal &&
      EMOTION_VALENCE[selectedEmotion] &&
      EMOTION_VALENCE[textEmotion] &&
      EMOTION_VALENCE[selectedEmotion] !== EMOTION_VALENCE[textEmotion]
  );

  const dominant = textHasSignal ? textEmotion : (selectedEmotion || 'Sakin');

  // ADIM 4: Yoğunluk hesabı (1-10)
  const exclamations = (trimmed.match(/!/g) || []).length;
  const intensityWords = ['çok', 'aşırı', 'fazla', 'tamamen', 'hep', 'gerçekten'].filter(w =>
    lower.includes(w)
  ).length;
  let intensity = Math.min(10, Math.max(3, Math.round(4 + topScore * 1.2 + intensityWords + exclamations * 0.5)));
  if (isCrisis) intensity = 10;

  // Kriz tetikleyicileri için yumuşak, yargılamayan etiket
  const allHighlights = [
    ...matchedKeywords,
    ...crisisDetails.matchedTriggers.map(word => ({ word, emotion: 'Destek gerektirebilecek ifade' })),
  ];

  const summary = isCrisis ? CRISIS_SUMMARY : buildEmpatheticSummary(dominant, trimmed);

  return {
    dominant,
    selectedEmotion,
    textEmotion,
    textHasSignal,
    hasConflict,
    conflictResolved: false,
    secondary,
    intensity,
    summary,
    isCrisis,
    crisisDetails,
    matchedKeywords: allHighlights,
    scores,
    engine: 'local-rule-based',
    timestamp: new Date().toISOString(),
    originalText: trimmed,
  };
}

// ============================================================================
// 3. ÖNCELİK: GEMINI API ENTEGRASYONU (DERİN VE BAĞLAM DUYARLI ANALİZ)
// ============================================================================

export const DEFAULT_GEMINI_CONFIG = {
  apiKey: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || '',
  projectNumber: '139704436142',
  model: 'gemini-3.5-flash-lite',
  fallbackModel: 'gemini-3.8-flash',
  timeoutMs: 12000,
};

// Performans için bellek içi önbellek (aynı metin tekrarlarında anlık yanıt)
const aiAnalysisCache = new Map();
const weeklyInsightCache = new Map();

/**
 * Gemini API'ye zaman aşımı (AbortController) korumalı JSON isteği gönderir.
 */
async function callGeminiJSON({ apiKey, model, fallbackModel, prompt, temperature = 0.7, timeoutMs = 8000 }) {
  const modelsToTry = [model, fallbackModel].filter((m, i, arr) => m && arr.indexOf(m) === i);

  for (const activeModel of modelsToTry) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini API HTTP ${response.status}`);
      }

      const data = await response.json();
      const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = rawJson ? JSON.parse(rawJson) : null;
      if (parsed) {
        return { parsed, activeModel };
      }
    } catch (err) {
      console.warn(`Gemini (${activeModel}) fallback:`, err?.message || err);
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

/**
 * Gemini API üzerinden derin, olumsuzluk-duyarlı ve kişiselleştirilmiş duygu analizi yapar.
 *
 * Güvenlik prensibi:
 * 1) Her çağrıda önce yerel `detectCrisisRisk` + `analyzeEmotionLocal` çalışır.
 * 2) Kriz ifadesi yakalanırsa ağ yanıtı beklenmeden doğrudan güvenli kriz modu döner.
 * 3) API anahtarı yoksa veya ağ hatası oluşursa yerel kural tabanlı motora düşer.
 *
 * @param {string} text
 * @param {{ apiKey?: string, model?: string, preselectedEmotion?: string | null, useAI?: boolean, bypassCache?: boolean }} options
 */
export async function analyzeWithAI(text, options = {}) {
  const {
    apiKey = DEFAULT_GEMINI_CONFIG.apiKey,
    model = DEFAULT_GEMINI_CONFIG.model,
    preselectedEmotion = null,
    recentContext = [],
    useAI = true,
    bypassCache = false,
  } = options;

  const localBaseline = analyzeEmotionLocal(text, preselectedEmotion);

  // Kriz durumunda veya AI kapalıysa / anahtar yoksa doğrudan güvenli yerel sonucu döndür
  if (localBaseline.isCrisis || !useAI || !apiKey) {
    return localBaseline;
  }

  const contextSig = Array.isArray(recentContext)
    ? recentContext.slice(0, 3).map(c => `${c.emotion}:${c.intensity}`).join(',')
    : '';
  const cacheKey = `${(text || '').trim()}::${preselectedEmotion || ''}::${contextSig}`;
  if (!bypassCache && aiAnalysisCache.has(cacheKey)) {
    return aiAnalysisCache.get(cacheKey);
  }

  const recentSummaryLine =
    Array.isArray(recentContext) && recentContext.length > 0
      ? `Kullanıcının son günlerdeki duygu geçmişi (sadece bağlam için): ${recentContext
          .slice(0, 3)
          .map(c => `${c.date} ${c.emotion} (${c.intensity}/10)`)
          .join(', ')}.`
      : '';

  const prompt = [
    'Sen "Duygumca" adlı üniversite öğrencileri için geliştirilmiş, psikolojik okuryazarlığı yüksek, empatik ve bilimsel temelli (ancak kesinlikle tıbbi tanı koymayan ve terapi yapmayan) bir iyi oluş asistanısın.',
    'Türkçedeki ince duygusal nüansları, olumsuzluk yapılarını ("hiç kötü geçmedi", "fena değil", "gergin sayılmam"), karmaşık/ikili duyguları, kinayeyi ve akademik/sosyal yaşam bağlamını derinlemesine çözümle.',
    preselectedEmotion
      ? `Kullanıcı arayüzden "${preselectedEmotion}" seçti; ancak metin analizini bundan tamamen bağımsız yap, metindeki gerçek duyguyu tespit et.`
      : '',
    recentSummaryLine,
    'Sadece geçerli bir JSON nesnesi döndür:',
    '{',
    '  "textEmotion": "Mutlu" | "Heyecanlı" | "Sakin" | "Üzgün" | "Kaygılı" | "Öfkeli",',
    '  "nuanceLabel": "Metindeki duygunun 2-4 kelimelik profesyonel alt tonu (ör. Sınav Sonrası Rahatlama, Belirsizlik Kaygısı, Sessiz Yorgunluk)",',
    '  "secondary": ["en fazla 2 farklı ikincil duygu etiketi"],',
    '  "intensity": 1-10 arası tam sayı,',
    '  "matchedPhrases": [{ "phrase": "metinde birebir geçen kısa ifade", "emotion": "duygu adı" }],',
    '  "cognitivePattern": "Bilişsel farkındalık perspektifinden (tanı koymadan) metindeki düşünce örüntüsünü nazikçe açıklayan 1-2 cümle",',
    '  "emotionalNeeds": ["Bu duygunun işaret ettiği 2 veya 3 temel psikolojik ihtiyaç (ör. Dinlenme, Güven, Anlaşılma, Özerklik)"],',
    '  "reflectionQuestion": "Kullanıcının kendi duygusunu derinleştirmesi için metne özel 1 açık uçlu öz-yansıtma sorusu",',
    '  "suggestedTitle": "Günlük kaydı için 3-5 kelimelik anlamlı Türkçe başlık",',
    '  "suggestedTags": ["en fazla 3 kısa Türkçe etiket"],',
    '  "microStep": "Duruma özel 1 cümlelik somut, hemen uygulanabilir nazik iyi oluş adımı",',
    '  "summary": "Metindeki somut yaşantıya ve varsa son günlerdeki duygu değişimine değinen, klişeden uzak, derin ve sıcak 3 cümlelik Türkçe empatik özet"',
    '}',
    `Kullanıcının yazdığı metin: """${text}"""`,
  ]
    .filter(Boolean)
    .join('\n');

  const result = await callGeminiJSON({
    apiKey,
    model,
    fallbackModel: DEFAULT_GEMINI_CONFIG.fallbackModel,
    prompt,
    temperature: 0.72,
    timeoutMs: DEFAULT_GEMINI_CONFIG.timeoutMs,
  });

  if (!result || !EMOTION_VALENCE[result.parsed?.textEmotion]) {
    return localBaseline;
  }

  const { parsed, activeModel } = result;
  const textEmotion = parsed.textEmotion;
  const validSecondary = Array.isArray(parsed.secondary)
    ? parsed.secondary.filter(s => EMOTION_VALENCE[s] && s !== textEmotion).slice(0, 2)
    : localBaseline.secondary;

  const aiHighlights = Array.isArray(parsed.matchedPhrases)
    ? parsed.matchedPhrases
        .filter(item => item?.phrase && text.toLocaleLowerCase('tr-TR').includes(item.phrase.toLocaleLowerCase('tr-TR')))
        .map(item => ({ word: item.phrase, emotion: item.emotion || textEmotion }))
    : [];

  const hasConflict = Boolean(
    preselectedEmotion &&
      EMOTION_VALENCE[preselectedEmotion] &&
      EMOTION_VALENCE[preselectedEmotion] !== EMOTION_VALENCE[textEmotion]
  );

  const enriched = {
    ...localBaseline,
    textEmotion,
    dominant: textEmotion,
    nuanceLabel: typeof parsed.nuanceLabel === 'string' ? parsed.nuanceLabel.trim() : '',
    textHasSignal: true,
    secondary: validSecondary,
    hasConflict,
    intensity: Math.min(10, Math.max(1, Math.round(Number(parsed.intensity) || localBaseline.intensity))),
    summary: parsed.summary || localBaseline.summary,
    cognitivePattern: typeof parsed.cognitivePattern === 'string' ? parsed.cognitivePattern.trim() : '',
    emotionalNeeds: Array.isArray(parsed.emotionalNeeds)
      ? parsed.emotionalNeeds.map(n => String(n).trim()).filter(Boolean).slice(0, 3)
      : [],
    reflectionQuestion: typeof parsed.reflectionQuestion === 'string' ? parsed.reflectionQuestion.trim() : '',
    microStep: typeof parsed.microStep === 'string' ? parsed.microStep.trim() : '',
    suggestedTitle: typeof parsed.suggestedTitle === 'string' ? parsed.suggestedTitle.trim() : '',
    suggestedTags: Array.isArray(parsed.suggestedTags)
      ? parsed.suggestedTags.map(t => String(t).trim()).filter(Boolean).slice(0, 3)
      : [],
    matchedKeywords: aiHighlights.length > 0 ? aiHighlights : localBaseline.matchedKeywords,
    engine: `gemini-api (${activeModel})`,
  };

  if (aiAnalysisCache.size > 30) {
    const firstKey = aiAnalysisCache.keys().next().value;
    aiAnalysisCache.delete(firstKey);
  }
  aiAnalysisCache.set(cacheKey, enriched);

  return enriched;
}

/**
 * Son 7 günlük duygu kayıtlarından Gemini AI ile kişiselleştirilmiş haftalık örüntü yorumu üretir.
 * Özel günlük metinleri gönderilmez; yalnızca tarih, duygu ve yoğunluk özeti kullanılır.
 */
export async function generateWeeklyInsightWithAI(entries = [], options = {}) {
  const { apiKey = DEFAULT_GEMINI_CONFIG.apiKey, model = DEFAULT_GEMINI_CONFIG.model } = options;
  const recent = entries.slice(0, 10).map(e => `${e.date}: ${e.emotion} (${e.intensity}/10)`);
  const fallbackText =
    entries.length === 0
      ? 'Haftalık AI yorumu için en az bir duygu kaydı eklemen yeterli.'
      : 'Son günlerdeki duygu iniş çıkışlarını fark etmen bile öz-farkındalık açısından değerli bir adım. Kendine iyi gelen küçük rutinleri sürdürmeye devam edebilirsin.';

  if (!apiKey || recent.length === 0) {
    return { text: fallbackText, engine: 'local-rule-based' };
  }

  const cacheKey = recent.join('|');
  if (weeklyInsightCache.has(cacheKey)) {
    return weeklyInsightCache.get(cacheKey);
  }

  const prompt = [
    'Sen Duygumca iyi oluş asistanısın. Kullanıcının son günlere ait duygu ve yoğunluk özetine bakarak yargılamayan, motive edici, 2 cümlelik Türkçe bir haftalık örüntü yorumu yaz.',
    'Sadece JSON döndür: { "insight": "2 cümlelik yorum" }',
    `Kayıt özeti: ${recent.join('; ')}`,
  ].join('\n');

  const res = await callGeminiJSON({
    apiKey,
    model,
    fallbackModel: DEFAULT_GEMINI_CONFIG.fallbackModel,
    prompt,
    temperature: 0.7,
    timeoutMs: 6000,
  });

  if (!res?.parsed?.insight) {
    return { text: fallbackText, engine: 'local-rule-based' };
  }

  const output = { text: res.parsed.insight, engine: `gemini-api (${res.activeModel})` };
  weeklyInsightCache.set(cacheKey, output);
  return output;
}

/**
 * Keşfet sayfasındaki doğal dil aramalarını ("uyuyamıyorum kafam dolu" gibi)
 * Gemini AI ile en uygun duyguya ve öneri kategorisine eşleştirir.
 */
export async function matchDiscoverQueryWithAI(query, options = {}) {
  const { apiKey = DEFAULT_GEMINI_CONFIG.apiKey, model = DEFAULT_GEMINI_CONFIG.model } = options;
  const trimmed = (query || '').trim();
  if (!trimmed) return null;

  const localFallback = analyzeEmotionLocal(trimmed);
  if (!apiKey) {
    return { mood: localFallback.dominant, reason: 'Yerel kelime eşleşmesine göre önerildi.', engine: 'local-rule-based' };
  }

  const prompt = [
    'Kullanıcı Keşfet ekranında şu cümleyi arattı. Buna en uygun duygu etiketini ve 1 kısa cümlelik öneri gerekçesini JSON olarak döndür:',
    '{ "mood": "Mutlu" | "Heyecanlı" | "Sakin" | "Üzgün" | "Kaygılı" | "Öfkeli", "reason": "1 kısa cümle" }',
    `Arama cümlesi: """${trimmed}"""`,
  ].join('\n');

  const res = await callGeminiJSON({
    apiKey,
    model,
    fallbackModel: DEFAULT_GEMINI_CONFIG.fallbackModel,
    prompt,
    temperature: 0.4,
    timeoutMs: 5000,
  });

  if (!res?.parsed?.mood || !EMOTION_VALENCE[res.parsed.mood]) {
    return { mood: localFallback.dominant, reason: 'Yerel analiz eşleşmesine göre önerildi.', engine: 'local-rule-based' };
  }

  return {
    mood: res.parsed.mood,
    reason: res.parsed.reason || 'Gemini AI ile ruh hâline göre eşleştirildi.',
    engine: `gemini-api (${res.activeModel})`,
  };
}
