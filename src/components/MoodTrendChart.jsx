import React, { useMemo, useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { EMOTION_VALENCE, generateWeeklyInsightWithAI } from '../services/emotionAnalyzer.js';

// ============================================================================
// 4. ÖNCELİK: ÇİFT YÖNLÜ "SON 7 GÜN" GRAFİĞİ VE HAFTALIK ÖRÜNTÜ ÖZETİ
// ============================================================================
// Olumlu duygular 0 merkez çizgisinin yukarısına (yeşil/turkuaz/mavi tonlarda),
// olumsuz duygular ise 0 merkez çizgisinin aşağısına (turuncu/mor/gül tonlarda)
// uzanır. Böylece 8/10 Üzgünlük ile 8/10 Mutluluk aynı yönde ve aynı boyda
// görünmez; duygusal yönelim tek bakışta ayırt edilir.
// ============================================================================

const DIVERGING_COLORS = {
  Mutlu: '#10B981',     // Zümrüt yeşili (Olumlu)
  Heyecanlı: '#0EA5E9', // Gökyüzü mavisi (Olumlu)
  Sakin: '#14B8A6',     // Turkuaz (Olumlu/Dengeli)
  Kaygılı: '#A855F7',   // Mor (Zorlayıcı)
  Üzgün: '#F97316',     // Turuncu (Zorlayıcı)
  Öfkeli: '#F43F5E',    // Gül kırmızısı (Zorlayıcı)
};

const TR_DAYS_FULL = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

function getTurkishWeekday(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return TR_DAYS_FULL[dt.getDay()] || dateStr;
}

export default function MoodTrendChart({ entries, getDaysAgo, formatDateTR, getEmotionMeta, useAI = true }) {
  const [aiInsight, setAiInsight] = useState(null);
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);

  const handleLoadInsight = async () => {
    setIsLoadingInsight(true);
    try {
      const res = await generateWeeklyInsightWithAI(entries, { useAI });
      setAiInsight(res);
    } finally {
      setIsLoadingInsight(false);
    }
  };
  const { days, summary } = useMemo(() => {
    const computedDays = [];
    const emotionFreq = {};
    let mostIntenseDay = null;
    let positiveCount = 0;
    let negativeCount = 0;
    let totalEntries7d = 0;

    for (let i = 6; i >= 0; i--) {
      const dStr = getDaysAgo(i);
      const dayEntries = entries.filter(e => e.date === dStr);
      totalEntries7d += dayEntries.length;

      let signedAvg = null;
      let avgAbsIntensity = null;
      let dominantEmo = null;

      if (dayEntries.length > 0) {
        const signedSum = dayEntries.reduce((acc, cur) => {
          const raw = cur.intensity || getEmotionMeta(cur.emotion).score;
          const sign = EMOTION_VALENCE[cur.emotion] === 'negative' ? -1 : 1;
          return acc + raw * sign;
        }, 0);

        const absSum = dayEntries.reduce(
          (acc, cur) => acc + (cur.intensity || getEmotionMeta(cur.emotion).score),
          0
        );

        signedAvg = signedSum / dayEntries.length;
        avgAbsIntensity = absSum / dayEntries.length;
        dominantEmo = getEmotionMeta(dayEntries[0].emotion);

        dayEntries.forEach(cur => {
          emotionFreq[cur.emotion] = (emotionFreq[cur.emotion] || 0) + 1;
          if (EMOTION_VALENCE[cur.emotion] === 'negative') negativeCount += 1;
          else positiveCount += 1;
        });

        if (!mostIntenseDay || avgAbsIntensity > mostIntenseDay.intensity) {
          mostIntenseDay = {
            weekday: getTurkishWeekday(dStr),
            intensity: avgAbsIntensity,
            emotion: dominantEmo.label,
          };
        }
      }

      const labelParts = formatDateTR(dStr).split(' ');
      computedDays.push({
        date: dStr,
        label: `${labelParts[0]} ${labelParts[1]}`,
        weekday: getTurkishWeekday(dStr),
        signedScore: signedAvg,
        absIntensity: avgAbsIntensity,
        emo: dominantEmo,
        count: dayEntries.length,
      });
    }

    const topEmotionEntry = Object.entries(emotionFreq).sort((a, b) => b[1] - a[1])[0];

    return {
      days: computedDays,
      summary: {
        totalEntries7d,
        topEmotion: topEmotionEntry ? topEmotionEntry[0] : null,
        topEmotionCount: topEmotionEntry ? topEmotionEntry[1] : 0,
        mostIntenseDay,
        positiveCount,
        negativeCount,
      },
    };
  }, [entries, getDaysAgo, formatDateTR, getEmotionMeta]);

  return (
    <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-purple-950">Son 7 Günlük Duygu Akışı</h2>
          <p className="text-xs text-purple-800">
            Olumlu duygular yukarı (+), zorlayıcı duygular aşağı (−) eksende gösterilir
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Olumlu (+)
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200">
            <span className="w-2 h-2 rounded-full bg-orange-500" aria-hidden="true" />
            Zorlayıcı (−)
          </span>
        </div>
      </div>

      {/* Çift Yönlü (Diverging) Çubuk Grafik */}
      <div className="relative pt-2">
        <div className="grid grid-cols-7 gap-2 sm:gap-3 items-stretch h-52">
          {days.map(d => {
            const isPositive = d.signedScore !== null && d.signedScore >= 0;
            const isNegative = d.signedScore !== null && d.signedScore < 0;
            const magPct = d.signedScore !== null ? Math.max(18, Math.round((Math.abs(d.signedScore) / 10) * 100)) : 0;
            const barColor = d.emo ? DIVERGING_COLORS[d.emo.id] || d.emo.hex : '#E9D5FF';

            return (
              <div key={d.date} className="flex flex-col items-center h-full group">
                {/* Üst Emoji & Skor */}
                <div className="text-xs mb-1 h-6 flex items-center justify-center">
                  {d.emo ? (
                    <span
                      role="img"
                      aria-label={`${d.weekday}: ${d.emo.label}, yoğunluk ${d.absIntensity.toFixed(1)}/10`}
                      title={`${d.weekday} · ${d.emo.label} (${isNegative ? '-' : '+'}${d.absIntensity.toFixed(1)}/10)`}
                    >
                      {d.emo.emoji}
                    </span>
                  ) : (
                    <span className="text-xs text-purple-600" aria-label={`${d.weekday}: Kayıt yok`}>
                      —
                    </span>
                  )}
                </div>

                {/* Çift Yönlü Alan: Üst Yarı (Olumlu) + Merkez Çizgi + Alt Yarı (Olumsuz) */}
                <div className="w-full max-w-[38px] flex-1 flex flex-col bg-purple-50/60 rounded-2xl p-1 relative">
                  {/* Üst Yarı (0 -> +10) */}
                  <div className="flex-1 flex items-end justify-center pb-0.5">
                    {isPositive && (
                      <div
                        style={{ height: `${magPct}%`, backgroundColor: barColor }}
                        className="w-full rounded-t-lg rounded-b-xs transition-all duration-500 opacity-90 group-hover:opacity-100"
                        title={`${d.label}: +${d.absIntensity.toFixed(1)}/10 (${d.emo?.label})`}
                      />
                    )}
                  </div>

                  {/* 0 Merkez Çizgisi */}
                  <div className="h-[2px] w-full bg-purple-300/80 shrink-0" aria-hidden="true" />

                  {/* Alt Yarı (0 -> -10) */}
                  <div className="flex-1 flex items-start justify-center pt-0.5">
                    {isNegative && (
                      <div
                        style={{ height: `${magPct}%`, backgroundColor: barColor }}
                        className="w-full rounded-b-lg rounded-t-xs transition-all duration-500 opacity-90 group-hover:opacity-100"
                        title={`${d.label}: -${d.absIntensity.toFixed(1)}/10 (${d.emo?.label})`}
                      />
                    )}
                  </div>
                </div>

                {/* Tarih Etiketi */}
                <span className="text-[11px] font-semibold text-purple-900 mt-2 whitespace-nowrap">
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Haftalık Özet Kartı */}
      <div className="rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50/70 border border-purple-100 p-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wide text-purple-900">
            Haftalık Örüntü Özeti
          </h3>
          <span className="text-xs font-semibold text-purple-800">
            {summary.totalEntries7d} kayıt
          </span>
        </div>

        {summary.totalEntries7d === 0 ? (
          <p className="text-sm text-purple-900">
            Son 7 günde henüz kayıt bulunmuyor. İlk günlük kaydını eklediğinde haftalık duygu örüntün burada görünecek.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-purple-950">
            {summary.topEmotion && (
              <div className="bg-white/85 rounded-xl px-3.5 py-2.5 border border-purple-100">
                <span className="text-xs text-purple-800 block">Bu hafta en sık hissettiğin duygu</span>
                <strong className="font-bold">
                  {getEmotionMeta(summary.topEmotion).emoji} {summary.topEmotion}
                </strong>{' '}
                <span className="text-xs text-purple-800">({summary.topEmotionCount} kez)</span>
              </div>
            )}
            {summary.mostIntenseDay && (
              <div className="bg-white/85 rounded-xl px-3.5 py-2.5 border border-purple-100">
                <span className="text-xs text-purple-800 block">En yoğun günün</span>
                <strong className="font-bold">{summary.mostIntenseDay.weekday}</strong>{' '}
                <span className="text-xs text-purple-800">
                  ({summary.mostIntenseDay.intensity.toFixed(1)}/10 · {summary.mostIntenseDay.emotion})
                </span>
              </div>
            )}
          </div>
        )}

        {/* Gemini AI Haftalık Örüntü Yorumu */}
        {summary.totalEntries7d > 0 && (
          <div className="mt-3 pt-3 border-t border-purple-100/80">
            {aiInsight ? (
              <div className="bg-white/90 rounded-xl p-3 border border-purple-100 text-xs sm:text-sm text-purple-950 leading-relaxed flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-800 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-pink-600" aria-hidden="true" /> Gemini AI Haftalık Yorumu
                  </span>
                  <p>{aiInsight.text}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLoadInsight}
                  disabled={isLoadingInsight}
                  aria-label="Haftalık AI yorumunu yenile"
                  className="p-1.5 rounded-full text-purple-700 hover:bg-purple-50 shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingInsight ? 'animate-spin' : ''}`} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleLoadInsight}
                disabled={isLoadingInsight}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-purple-900 border border-purple-200 text-xs font-bold hover:bg-purple-50 transition-colors disabled:opacity-60"
              >
                {isLoadingInsight ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-pink-600" aria-hidden="true" />
                )}
                {isLoadingInsight ? 'Gemini AI yorumluyor...' : 'Gemini AI ile Haftalık Yorum Al'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
