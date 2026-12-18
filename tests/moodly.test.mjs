import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectCrisisRisk,
  analyzeEmotionLocal,
  analyzeWithAI,
  getHighlightedTextParts,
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
