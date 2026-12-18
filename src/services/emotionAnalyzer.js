// ============================================================================
// DUYGU ANALİZİ VE KRİZ ALGILAMA MODÜLÜ (src/services/emotionAnalyzer.js)
// ============================================================================
// Bu modül üç ana sorumluluğu birbirinden ayrılmış katmanlar hâlinde yönetir:
//   1. Güvenlik Katmanı (detectCrisisRisk): Normal duygu analizinden tamamen
//      bağımsız olarak en başta çalışır ve riskli ifadeleri yakalar.
//   2. Şeffaf Kural Tabanlı Analiz (analyzeEmotionLocal): Seçilen duygu ile
//      metin analizini birbirine karıştırmadan skorlar, anahtar kelimeleri
//      çıkarır ve çelişki durumunu tespit eder.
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
 * Duygu bazlı empatik özet metinleri.
 * Çelişki diyaloğunda kullanıcı tercihini güncellediğinde de yeniden kullanılabilir.
 */
export const EMOTION_SUMMARIES = {
  Mutlu:
    'Yazdıklarından olumlu ve sıcak bir enerji yansıyor. Bu güzel anları fark etmen ve kendine alan açman çok değerli. Bu hissin tadını çıkarabilir ve istersen günlüğüne not düşerek ileride tekrar hatırlayabilirsin.',
  Heyecanlı:
    'İçinde hareketli, motive ve ileriye dönük bir enerji olduğu hissediliyor. Yeni bir adım veya güzel bir gelişme seni besliyor gibi. Bu heyecanı küçük, keyifli bir plana dönüştürmek harika olabilir.',
  Sakin:
    'Anlatımında dengeli ve dingin bir ton var. Kendine nefes alacak bir alan yaratmış olman iyi oluş hâlini destekliyor. Bu huzurlu ritmi korumak için küçük bir mola veya hafif bir müzik iyi gelebilir.',
  Üzgün:
    'Paylaştıkların biraz ağır ve yorucu duygular taşıyor gibi görünüyor. Böyle hissetmek son derece insani; kendine karşı nazik olman ve duygularını bastırmadan kabul etmen çok kıymetli. Küçük bir öz bakım adımı şu an seni biraz destekleyebilir.',
  Kaygılı:
    'Zihninin biraz yoğun ve geleceğe dair endişelerle dolu olduğu hissediliyor. Her şeyi aynı anda çözmek zorunda değilsin. Derin bir nefes alıp odağını tek bir küçük adıma indirmek gerginliğini hafifletebilir.',
  Öfkeli:
    'Seni gerçekten zorlayan, sınırlarını aşan veya adil hissettirmeyen bir durum yaşanmış gibi görünüyor. Bu tepkin anlaşılır. Kendine birkaç dakikalık fiziksel veya zihinsel mesafe tanımak, sonrasında daha net düşünmeni sağlayabilir.',
};

// ============================================================================
// 1. ÖNCELİK: GÜVENLİK KATMANI VE KRİZ ALGILAMA FİLTRESİ
// ============================================================================
// Klinik ve etik güvenlik gerekçesi:
// Normal duygu analizi yalnızca "Mutlu/Üzgün/Kaygılı" gibi günlük duygu
// etiketlerini ayırt etmek için tasarlanmıştır. Ancak umutsuzluk, değersizlik,
// varoluşsal anlamsızlık ve kendine zarar verme riski taşıyan ifadeler,
// sıradan bir "Üzgün" sonucu veya bitki çayı/yürüyüş önerisiyle geçiştirilemez.
// Bu nedenle kriz filtresi, skorlamadan bağımsız bir ön-kapı (gatekeeper)
// olarak en başta çalışır ve tespit anında profesyonel destek yönlendirmesi sunar.
export const CRISIS_CATEGORIES = [
  {
    id: 'self_harm',
    label: 'Kendine Zarar / Yaşam Riski',
    // Doğrudan kendine zarar verme veya yaşamı sonlandırma niyeti belirten
    // açık ifadeler en yüksek öncelikli güvenlik tetikleyicisidir.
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
    // Geleceğe dair tüm olumlu beklentilerin tükendiğini gösteren umutsuzluk
    // kök ve öbekleri (Beck Umutsuzluk Ölçeği temelli risk göstergeleri),
    // kriz müdahalesi ve destek yönlendirmesi gerektirir.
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
    // Benlik saygısının ağır biçimde zedelendiği "değersizlik", "yetersizlik"
    // ve "başkalarına yük olma" algısı, psikolojik destek ihtiyacının güçlü
    // erken uyarı işaretleri arasında yer alır.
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
    // Yaşamın veya çabaların tamamen anlamsızlaştığını ifade eden cümleler,
    // standart iyi oluş önerilerinin yetersiz kalacağı derin bir tükenmişlik
    // veya depresif krize işaret edebilir.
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
 *
 * @param {string} text - Kullanıcının girdiği metin
 * @returns {{ isCrisis: boolean, matchedTriggers: string[], categories: string[] }}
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
// 2. & 3. ÖNCELİK: MODÜLER ANAHTAR KELİME SÖZLÜĞÜ VE ŞEFFAF SKORLAMA
// ============================================================================

export const EMOTION_DICTIONARIES = {
  Mutlu: [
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
    'sınav',
    'yetiş',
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

/**
 * Metin içindeki duygu anahtar kelimelerini skorlar ve hangi kelimelerin
 * eşleştiğini şeffaf biçimde döndürür.
 * Not: Kullanıcının arayüzden seçtiği duygu buraya kesinlikle karıştırılmaz.
 *
 * @param {string} text
 * @returns {{ scores: Record<string, number>, matchedKeywords: Array<{ word: string, emotion: string }> }}
 */
export function scoreEmotionKeywords(text) {
  const lower = (text || '').toLocaleLowerCase('tr-TR');
  const scores = {};
  const matchedKeywords = [];

  Object.entries(EMOTION_DICTIONARIES).forEach(([emotion, words]) => {
    scores[emotion] = 0;
    words.forEach(word => {
      if (lower.includes(word)) {
        scores[emotion] += 1;
        matchedKeywords.push({ word, emotion });
      }
    });
  });

  return { scores, matchedKeywords };
}

/**
 * Metni eşleşen anahtar kelimelere göre parçalara ayırır; arayüzde `<mark>`
 * etiketiyle vurgulamak için kullanılır.
 *
 * @param {string} text
 * @param {Array<{ word: string, emotion: string }>} matchedKeywords
 * @returns {Array<{ text: string, isMatch: boolean, emotion?: string }>}
 */
export function getHighlightedTextParts(text, matchedKeywords = []) {
  if (!text || !matchedKeywords || matchedKeywords.length === 0) {
    return [{ text: text || '', isMatch: false }];
  }

  const lower = text.toLocaleLowerCase('tr-TR');
  // Uzun ifadeler önce eşleşsin ki alt-kelime çakışmaları azalsın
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
 * Yerel Kural Tabanlı Duygu Analizi Motoru (Demo Modu).
 * 1) En başta bağımsız kriz filtresini çalıştırır.
 * 2) Metni kendi başına analiz eder; `preselectedEmotion`ı ikincil duyguya veya
 *    metin skoruna karıştırmaz.
 * 3) Seçilen duygu ile metinden çıkan duygu arasında değerlik çelişkisi varsa
 *    kullanıcıya sorulmak üzere `hasConflict: true` döner.
 *
 * @param {string} text
 * @param {string | null} preselectedEmotion
 */
export function analyzeEmotionLocal(text, preselectedEmotion = null) {
  const trimmed = (text || '').trim();
  const lower = trimmed.toLocaleLowerCase('tr-TR');

  // ADIM 1: Güvenlik katmanı — normal analizden tamamen bağımsız ön-kontrol
  const crisisDetails = detectCrisisRisk(trimmed);
  const isCrisis = crisisDetails.isCrisis;

  // ADIM 2: Yalnızca metin üzerinden anahtar kelime skorlaması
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

  // ADIM 3: Manuel seçim ile metin analizi çelişki kontrolü
  // Örnek: Kullanıcı "Sakin" (positive) seçti ama metin "Kaygılı" (negative) çıktı.
  const selectedEmotion = preselectedEmotion || null;
  const hasConflict = Boolean(
    selectedEmotion &&
      textHasSignal &&
      EMOTION_VALENCE[selectedEmotion] &&
      EMOTION_VALENCE[textEmotion] &&
      EMOTION_VALENCE[selectedEmotion] !== EMOTION_VALENCE[textEmotion]
  );

  const dominant = textHasSignal ? textEmotion : (selectedEmotion || 'Sakin');

  // ADIM 4: Yoğunluk hesabı (1-10)
  const exclamations = (trimmed.match(/!/g) || []).length;
  const intensityWords = ['çok', 'aşırı', 'fazla', 'tamamen', 'hiç', 'hep', 'gerçekten'].filter(w =>
    lower.includes(w)
  ).length;
  let intensity = Math.min(10, Math.max(3, Math.round(4 + topScore * 1.2 + intensityWords + exclamations * 0.5)));
  if (isCrisis) intensity = 10;

  // Vurgulanan kelimelere kriz tetikleyicilerini de ekle (şeffaflık için)
  const allHighlights = [
    ...matchedKeywords,
    ...crisisDetails.matchedTriggers.map(word => ({ word, emotion: 'Risk İfadesi' })),
  ];

  return {
    dominant,
    selectedEmotion,
    textEmotion,
    textHasSignal,
    hasConflict,
    conflictResolved: false,
    secondary,
    intensity,
    summary: EMOTION_SUMMARIES[dominant] || EMOTION_SUMMARIES.Sakin,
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
// 3. ÖNCELİK: GELECEK YAPAY ZEKÂ (GEMINI API) ENTEGRASYON ŞABLONU
// ============================================================================

/**
 * İleride gerçek bir dil modeline (ör. Google Gemini API) bağlanmak için
 * hazırlanmış isteğe bağlı asenkron analiz servisi.
 *
 * Güvenlik prensibi: API çağrısı yapılmadan önce dahi `detectCrisisRisk`
 * yerel olarak çalıştırılır; böylece ağ gecikmesi veya API hatası durumunda bile
 * kriz desteği asla atlanmaz.
 *
 * @param {string} text
 * @param {{ apiKey?: string, model?: string, preselectedEmotion?: string | null }} options
 */
export async function analyzeWithAI(text, options = {}) {
  const { apiKey = '', model = 'gemini-2.0-flash', preselectedEmotion = null } = options;

  // Yerel analiz ve güvenlik filtresi her zaman temel referans olarak hazırlanır
  const localBaseline = analyzeEmotionLocal(text, preselectedEmotion);

  // API anahtarı tanımlı değilse demo modunda yerel analizi döndür
  if (!apiKey) {
    return localBaseline;
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const prompt = [
      'Sen empatik, yargılamayan bir iyi oluş asistanısın (terapi veya tanı koymazsın).',
      'Aşağıdaki Türkçe metni analiz et ve yalnızca JSON döndür:',
      '{ "textEmotion": "Mutlu|Heyecanlı|Sakin|Üzgün|Kaygılı|Öfkeli", "intensity": 1-10, "summary": "2-3 cümle empatik Türkçe özet" }',
      `Metin: """${text}"""`,
    ].join('\n');

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = rawJson ? JSON.parse(rawJson) : null;

    if (!parsed || !EMOTION_VALENCE[parsed.textEmotion]) {
      return localBaseline;
    }

    const textEmotion = parsed.textEmotion;
    const hasConflict = Boolean(
      preselectedEmotion &&
        EMOTION_VALENCE[preselectedEmotion] &&
        EMOTION_VALENCE[preselectedEmotion] !== EMOTION_VALENCE[textEmotion]
    );

    return {
      ...localBaseline,
      textEmotion,
      dominant: textEmotion,
      hasConflict,
      intensity: localBaseline.isCrisis ? 10 : Math.min(10, Math.max(1, Number(parsed.intensity) || localBaseline.intensity)),
      summary: parsed.summary || localBaseline.summary,
      engine: `gemini-api (${model})`,
    };
  } catch (err) {
    // Ağ veya API hatasında kullanıcı deneyimini kesmemek için yerel motora dön
    console.warn('analyzeWithAI fallback to local:', err);
    return localBaseline;
  }
}
