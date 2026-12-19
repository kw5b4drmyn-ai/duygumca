import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectCrisisRisk,
  analyzeEmotionLocal,
  analyzeWithAI,
  getHighlightedTextParts,
  CRISIS_SUMMARY,
} from '../src/services/emotionAnalyzer.js';
import { INITIAL_RECOMMENDATIONS, rankRecommendations } from '../src/utils/recommendations.js';

test('1. Öncelik: Kriz algılama filtresi umutsuzluk, değersizlik, anlamsızlık ve kendine zarar ifadelerini yakalar', () => {
  const cases = [
    'Son günlerde kendimi çok umutsuz hissediyorum.',
    'Artık hiçbir şeyin anlamı yok gibi geliyor.',
    'Kendimi çok yetersiz ve değersiz hissediyorum.',
    'Bazen yaşamak istemiyorum, kendime zarar vermekten korkuyorum.',
  ];

  for (const text of cases) {
    const crisis = detectCrisisRisk(text);
    assert.equal(crisis.isCrisis, true, `Beklenen kriz tetiklenmedi: ${text}`);
    assert.ok(crisis.matchedTriggers.length > 0);

    const analysis = analyzeEmotionLocal(text, 'Mutlu');
    assert.equal(analysis.isCrisis, true);
    assert.equal(analysis.intensity, 10);
  }
});

test('1. Öncelik: Normal olumsuz duygularda yanlış kriz alarmı üretmez', () => {
  const normalSad = 'Bugün sınav stresim var ve biraz yorgunum ama akşam dinleneceğim.';
  const crisis = detectCrisisRisk(normalSad);
  assert.equal(crisis.isCrisis, false);
});

test('2. Öncelik: Seçilen duygu ile metin analizi karıştırılmaz ve çelişki tespit edilir', () => {
  const res = analyzeEmotionLocal('Sınav yetişmeyecek diye çok kaygılı ve panik halindeyim.', 'Sakin');
  assert.equal(res.selectedEmotion, 'Sakin');
  assert.equal(res.textEmotion, 'Kaygılı');
  assert.equal(res.hasConflict, true);
  assert.equal(res.secondary.includes('Sakin'), false);
});

test('2. Öncelik: Aynı değerlikteki seçim ve metinde çelişki oluşmaz', () => {
  const res = analyzeEmotionLocal('Bugün çok mutlu ve keyifli bir gün geçirdim.', 'Sakin');
  assert.equal(res.selectedEmotion, 'Sakin');
  assert.equal(res.textEmotion, 'Mutlu');
  assert.equal(res.hasConflict, false);
});

test('3. Öncelik: Anahtar kelime vurgulama metindeki eşleşmeleri doğru böler', () => {
  const text = 'Bugün biraz kaygılı ama akşam yürüyüş sonrası sakin hissettim.';
  const analysis = analyzeEmotionLocal(text, null);
  const parts = getHighlightedTextParts(text, analysis.matchedKeywords);
  const highlighted = parts.filter(p => p.isMatch).map(p => p.text.toLocaleLowerCase('tr-TR'));
  assert.ok(highlighted.includes('kaygı'));
  assert.ok(highlighted.includes('yürüyüş'));
  assert.ok(highlighted.includes('sakin'));
});

test('3. Öncelik: analyzeWithAI API anahtarı yokken yerel motora güvenli şekilde düşer', async () => {
  const res = await analyzeWithAI('Çok umutsuz hissediyorum.', { preselectedEmotion: 'Mutlu' });
  assert.equal(res.isCrisis, true);
  assert.equal(res.engine, 'local-rule-based');
});

test('5. Öncelik: Öneriler favorilere ve geçmişe göre sıralanır ve geçerli dış bağlantılar içerir', () => {
  for (const rec of INITIAL_RECOMMENDATIONS) {
    assert.ok(rec.externalUrl && rec.externalUrl.startsWith('https://'), `Geçersiz dış bağlantı: ${rec.id}`);
  }

  const ranked = rankRecommendations(INITIAL_RECOMMENDATIONS, {
    favorites: ['rec-9', 'rec-10'], // İkisi de 'Öz bakım'
    entries: [{ emotion: 'Kaygılı' }, { emotion: 'Kaygılı' }],
    targetMood: 'Kaygılı',
  });

  assert.equal(ranked[0].id, 'rec-9'); // Hem Kaygılı hem Öz bakım
  assert.ok(ranked[0].personalizationScore > ranked[ranked.length - 1].personalizationScore);
});

test('Hoca Geri Bildirimi 1: Olumsuz cümlelerde ("hiç kötü geçmedi, sınav da kolaydı, keyfim yerinde") yanlış negatif skorlamaz', () => {
  const res = analyzeEmotionLocal('Bugün hiç kötü geçmedi, sınav da kolaydı, keyfim yerinde.', 'Sakin');
  assert.equal(res.textEmotion, 'Mutlu');
  assert.equal(res.dominant, 'Mutlu');
  assert.equal(res.hasConflict, false);
});

test('Hoca Geri Bildirimi 3: Kriz anında çelişki sorulmaz, kriz özeti döner ve yumuşak etiket kullanılır', () => {
  const res = analyzeEmotionLocal('Kendimi çok umutsuz hissediyorum, hiçbir şeyin anlamı yok.', 'Mutlu');
  assert.equal(res.isCrisis, true);
  assert.equal(res.hasConflict, false);
  assert.equal(res.summary, CRISIS_SUMMARY);
  assert.ok(res.matchedKeywords.some(k => k.emotion === 'Destek gerektirebilecek ifade'));
});

test('Hoca Geri Bildirimi 5 & 6: Empatik özet konuya göre çeşitlenir ve Üzgün önerileri tutarlıdır', () => {
  const s1 = analyzeEmotionLocal('Sınav yüzünden çok üzgün hissediyorum.');
  const s2 = analyzeEmotionLocal('Bugün çok yalnız ve kırgınım.');
  assert.notEqual(s1.summary, s2.summary);

  const sadRecs = INITIAL_RECOMMENDATIONS.filter(r => r.mood === 'Üzgün');
  assert.equal(sadRecs.length, 4);
});

test('Çevrimdışı / Sadece Yerel Analiz: Farklı Türkçe olumsuzluk yapıları doğru algılanır', async () => {
  const c1 = await analyzeWithAI('Gergin değilim, stresim yok, gayet rahatım.', { useAI: false });
  assert.equal(c1.engine, 'local-rule-based');
  assert.equal(c1.textEmotion, 'Sakin');

  const c2 = await analyzeWithAI('Bugün hiç üzülmedim, moralim bozuk değil.', { useAI: false });
  assert.notEqual(c2.textEmotion, 'Üzgün');

  const c3 = await analyzeWithAI('Sınavım kötü geçti.', { useAI: false });
  assert.equal(c3.textEmotion, 'Üzgün');

  const c4 = await analyzeWithAI('Umudum kalmadı.', { useAI: false });
  assert.equal(c4.isCrisis, true);
});
