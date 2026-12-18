// ============================================================================
// KİŞİSELLEŞTİRİLMİŞ VE GERÇEK BAĞLANTILI ÖNERİLER (src/utils/recommendations.js)
// ============================================================================
// 5. ÖNCELİK:
// - Sabit öneri listesi yerine kullanıcının favorilediği kart türlerini
//   ve geçmiş duygu kayıtlarını baz alan puanlama/önceliklendirme sağlar.
// - Tüm öneri kartları için temaya uygun gerçek dış bağlantılar (Spotify,
//   YouTube vb.) içerir.
// ============================================================================

export const INITIAL_RECOMMENDATIONS = [
  {
    id: 'rec-1',
    title: 'Lo-Fi Akşam Esintisi',
    shortDesc: 'Zihni dinlendiren, sözsüz ve yumuşak ritimli piyano ve yağmur tınıları.',
    fullDesc:
      'Yoğun bir günün ardından zihindeki gürültüyü azaltmak için hazırlanmış sakinleştirici enstrümantal çalma listesi. Çalışırken, kitap okurken veya sadece nefes alırken arka planda dinleyebilirsiniz.',
    category: 'Müzik',
    mood: 'Sakin',
    duration: '45 dk',
    durationBucket: 'Orta',
    type: 'Çalma Listesi',
    platform: 'Spotify',
    externalLabel: 'Spotify’da Dinle',
    externalUrl: 'https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn',
  },
  {
    id: 'rec-2',
    title: 'Pozitif Enerji Akustik',
    shortDesc: 'Günün modunu yükselten neşeli, sıcak ve akustik gitar melodileri.',
    fullDesc:
      'Güne gülümseyerek başlamak ya da mutlu bir anı kutlamak için derlenen akustik parçalar. Yürüyüş yaparken veya kahve hazırlarken eşlik etmesi için ideal.',
    category: 'Müzik',
    mood: 'Mutlu',
    duration: '35 dk',
    durationBucket: 'Orta',
    type: 'Çalma Listesi',
    platform: 'Spotify',
    externalLabel: 'Spotify’da Dinle',
    externalUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX3rxVfibe1L0',
  },
  {
    id: 'rec-3',
    title: 'Derin Nefes & Odak Melodileri',
    shortDesc: 'Kaygıyı yatıştıran düşük frekanslı ambient ses manzaraları.',
    fullDesc:
      'Kendinizi bunalmış veya gergin hissettiğinizde kalp ritminizi dengelemeye yardımcı olacak yavaş tempolu ambient müzikler. Kulaklıkla dinlenmesi önerilir.',
    category: 'Müzik',
    mood: 'Kaygılı',
    duration: '20 dk',
    durationBucket: 'Kısa',
    type: 'Ses Deneyimi',
    platform: 'YouTube',
    externalLabel: 'YouTube’da Dinle',
    externalUrl: 'https://www.youtube.com/watch?v=1ZYbU82GVz4',
  },
  {
    id: 'rec-4',
    title: 'The Secret Life of Walter Mitty',
    shortDesc: 'Rutinden çıkıp cesaret ve umut dolu bir yolculuğa davet eden ilham verici film.',
    fullDesc:
      'Hayal kurmayı seven ama adım atmaktan çekinen Walter’ın kendini keşfetme hikâyesi. Görselliği, müzikleri ve sıcak anlatımıyla umut ve motivasyon tazeler.',
    category: 'Film ve dizi',
    mood: 'Heyecanlı',
    duration: '114 dk',
    durationBucket: 'Uzun',
    type: 'Film',
    platform: 'IMDb',
    externalLabel: 'IMDb’de İncele',
    externalUrl: 'https://www.imdb.com/title/tt0359950/',
  },
  {
    id: 'rec-5',
    title: 'Inside Out (Ters Yüz)',
    shortDesc: 'Tüm duyguların değerli ve gerekli olduğunu hatırlatan sıcak animasyon.',
    fullDesc:
      'Neşe, Üzüntü, Öfke, Korku ve Tiksinti’nin bir çocuğun zihnindeki uyumunu anlatan eşsiz bir yapım. Üzgün hissettiğinizde kendinize şefkat göstermenizi kolaylaştırır.',
    category: 'Film ve dizi',
    mood: 'Üzgün',
    duration: '95 dk',
    durationBucket: 'Uzun',
    type: 'Film',
    platform: 'IMDb',
    externalLabel: 'IMDb’de İncele',
    externalUrl: 'https://www.imdb.com/title/tt2096673/',
  },
  {
    id: 'rec-6',
    title: 'Our Planet (Gezegenimiz)',
    shortDesc: 'Doğanın dinginliğini ve güzelliğini gözler önüne seren belgesel serisi.',
    fullDesc:
      'Günün stresinden uzaklaşıp doğanın ritmine kapılmak isteyenler için huzur verici bir görsel şölen. Her bölümü farklı bir ekosisteme odaklanır.',
    category: 'Film ve dizi',
    mood: 'Sakin',
    duration: '50 dk',
    durationBucket: 'Orta',
    type: 'Belgesel',
    platform: 'YouTube',
    externalLabel: 'YouTube’da İzle (Ücretsiz Bölüm)',
    externalUrl: 'https://www.youtube.com/watch?v=GfO-3Oir-qM',
  },
  {
    id: 'rec-7',
    title: '15 Dakikalık Telefon-Mola Yürüyüşü',
    shortDesc: 'Ekrandan uzaklaşıp temiz havada sadece çevrenize odaklanın.',
    fullDesc:
      'Telefonunuzu cebinizde bırakıp 15 dakika boyunca etrafınızdaki ağaçlara, binalara ve gökyüzüne dikkat ederek yürüyün. Küçük bir ortam değişikliği zihni hızla tazeler.',
    category: 'Aktiviteler',
    mood: 'Kaygılı',
    duration: '15 dk',
    durationBucket: 'Kısa',
    type: 'Dış Mekan',
    platform: 'YouTube',
    externalLabel: 'Farkındalık Yürüyüşü Rehberi',
    externalUrl: 'https://www.youtube.com/watch?v=HRuqe26F8QI',
  },
  {
    id: 'rec-8',
    title: 'Kâğıda Dök ve Rahatla',
    shortDesc: 'Aklınızdaki karmaşık düşünceleri filtrelemeden 5 dakika boyunca yazın.',
    fullDesc:
      'İmla veya mantık kaygısı olmadan sizi sıkan her şeyi bir kâğıda dökün. İsterseniz yazdıktan sonra kâğıdı katlayıp kaldırın veya yırtıp atın. Öfke ve gerginliği dışa vurmak için etkilidir.',
    category: 'Aktiviteler',
    mood: 'Öfkeli',
    duration: '5 dk',
    durationBucket: 'Kısa',
    type: 'Yazma Egzersizi',
    platform: 'YouTube',
    externalLabel: 'Dışavurumcu Yazma Tekniği',
    externalUrl: 'https://www.youtube.com/watch?v=XsNQ1X0G7xA',
  },
  {
    id: 'rec-9',
    title: '4-7-8 Nefes Egzersizi',
    shortDesc: 'Sinir sistemini birkaç dakikada sakinleştiren basit nefes tekniği.',
    fullDesc:
      'Burnunuzdan 4 saniye nefes alın, 7 saniye tutun ve ağzınızdan 8 saniyede yavaşça verin. Bu döngüyü 4 kez tekrarlayarak bedensel gerginliği azaltabilirsiniz.',
    category: 'Öz bakım',
    mood: 'Kaygılı',
    duration: '5 dk',
    durationBucket: 'Kısa',
    type: 'Nefes & Farkındalık',
    platform: 'YouTube',
    externalLabel: 'YouTube Rehberli Nefes Videosu',
    externalUrl: 'https://www.youtube.com/watch?v=YRPh_GaiL8s',
  },
  {
    id: 'rec-10',
    title: 'Sıcak Bir Bitki Çayı & 5 Dakika Meditasyon',
    shortDesc: 'Papatya veya melisa eşliğinde zihni yavaşlatan kısa farkındalık molası.',
    fullDesc:
      'Kendinize sevdiğiniz bir fincanda sıcak bir içecek hazırlayın. Ellerinizi fincana sarıp sıcaklığı hissedin, ardından 5 dakikalık kısa bir rehberli meditasyonla ana odaklanın.',
    category: 'Öz bakım',
    mood: 'Üzgün',
    duration: '10 dk',
    durationBucket: 'Kısa',
    type: 'Küçük Ritüel',
    platform: 'YouTube',
    externalLabel: '5 Dakikalık Meditasyon Aç',
    externalUrl: 'https://www.youtube.com/watch?v=inpok4MKVLM',
  },
  {
    id: 'rec-11',
    title: 'Şükran Listesi & Sabah Enerjisi',
    shortDesc: 'Bugün iyi giden 3 küçük ayrıntıyı not alırken pozitif ritmi yakala.',
    fullDesc:
      'Büyük başarılar olması gerekmez: güzel bir güneş ışığı, sevdiğiniz bir şarkı veya kısa bir mesaj olabilir. Olumlu ayrıntıları fark etmek iyi oluş hâlini güçlendirir.',
    category: 'Öz bakım',
    mood: 'Mutlu',
    duration: '5 dk',
    durationBucket: 'Kısa',
    type: 'Farkındalık',
    platform: 'Spotify',
    externalLabel: 'Spotify Pozitif Başlangıç Listesi',
    externalUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd',
  },
  {
    id: 'rec-12',
    title: 'Omuz & Boyun Esneme Serisi',
    shortDesc: 'Bilgisayar başında biriken fiziksel gerginliği çözen yumuşak hareketler.',
    fullDesc:
      'Sandalyenizde otururken omuzlarınızı yavaşça geriye doğru çevirin, başınızı sağa ve sola nazikçe eğin. Özellikle öfke veya stres sonrası bedende biriken yükü hafifletir.',
    category: 'Aktiviteler',
    mood: 'Öfkeli',
    duration: '10 dk',
    durationBucket: 'Kısa',
    type: 'Esneme',
    platform: 'YouTube',
    externalLabel: 'YouTube Esneme Videosunu İzle',
    externalUrl: 'https://www.youtube.com/watch?v=g_tea8ZNk5A',
  },
  {
    id: 'rec-13',
    title: 'Şefkatli Yağmur & Piyano',
    shortDesc: 'Hüzünlü anlarda eşlik eden yumuşak, yargılamayan piyano tınıları.',
    fullDesc: 'Kendini üzgün hissettiğinde duygularını bastırmak yerine onlara nazikçe eşlik edecek sakin piyano ve doğa sesleri.',
    category: 'Müzik',
    mood: 'Üzgün',
    duration: '30 dk',
    durationBucket: 'Orta',
    type: 'Çalma Listesi',
    platform: 'Spotify',
    externalLabel: 'Spotify’da Dinle',
    externalUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX4WYpdgoIcn6',
  },
  {
    id: 'rec-14',
    title: 'Nazik Gün Işığı Yürüyüşü',
    shortDesc: 'Tempoyu zorlamadan 10 dakikalık yavaş bir yürüyüşle nefes al.',
    fullDesc: 'Performans veya hız hedefi olmadan yalnızca temiz hava almak ve gün ışığını hissetmek için kısa bir yürüyüş molası.',
    category: 'Aktiviteler',
    mood: 'Üzgün',
    duration: '10 dk',
    durationBucket: 'Kısa',
    type: 'Dış Mekan',
    platform: 'YouTube',
    externalLabel: 'Farkındalık Yürüyüşü Rehberi',
    externalUrl: 'https://www.youtube.com/watch?v=HRuqe26F8QI',
  },
];

/**
 * Kullanıcının favori kategorilerini ve geçmiş duygu kayıtlarını analiz ederek
 * öneri listesini kişiselleştirilmiş bir puanlamaya göre sıralar.
 *
 * @param {Array} recommendations
 * @param {{ favorites?: string[], entries?: Array, targetMood?: string | null }} context
 */
export function rankRecommendations(recommendations, { favorites = [], entries = [], targetMood = null } = {}) {
  // Favorilenen kartların kategori ve duygu sıklığını çıkar
  const favCategoryCounts = {};
  const favMoodCounts = {};

  recommendations.forEach(rec => {
    if (favorites.includes(rec.id)) {
      favCategoryCounts[rec.category] = (favCategoryCounts[rec.category] || 0) + 1;
      favMoodCounts[rec.mood] = (favMoodCounts[rec.mood] || 0) + 1;
    }
  });

  // Geçmiş kayıtlardaki en sık duyguları hesapla (son 14 kayıt)
  const historyMoodCounts = {};
  entries.slice(0, 14).forEach(entry => {
    if (entry.emotion) {
      historyMoodCounts[entry.emotion] = (historyMoodCounts[entry.emotion] || 0) + 1;
    }
  });

  const topHistoryMood = Object.entries(historyMoodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return recommendations
    .map(rec => {
      let score = 0;
      const reasons = [];

      if (targetMood && rec.mood === targetMood) {
        score += 6;
        reasons.push(`${targetMood} ruh hâline uygun`);
      }

      const catFavBoost = favCategoryCounts[rec.category] || 0;
      if (catFavBoost > 0) {
        score += catFavBoost * 3;
        reasons.push(`Favori kategorin (${rec.category})`);
      }

      const moodFavBoost = favMoodCounts[rec.mood] || 0;
      if (moodFavBoost > 0) {
        score += moodFavBoost * 1.5;
      }

      if (topHistoryMood && rec.mood === topHistoryMood) {
        score += 2;
        if (reasons.length === 0) {
          reasons.push(`Son dönemdeki ${topHistoryMood} kayıtlarınla uyumlu`);
        }
      }

      return {
        ...rec,
        personalizationScore: score,
        personalizedReason: reasons[0] || null,
      };
    })
    .sort((a, b) => b.personalizationScore - a.personalizationScore);
}
