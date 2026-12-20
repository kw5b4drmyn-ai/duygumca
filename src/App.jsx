import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Home,
  Sparkles,
  BookOpen,
  History,
  Compass,
  Heart,
  User,
  HelpCircle,
  Mail,
  LogIn,
  LogOut,
  Menu,
  X,
  Search,
  Plus,
  Edit3,
  Trash2,
  Share2,
  Check,
  AlertTriangle,
  Music,
  Film,
  Activity,
  Coffee,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Calendar,
  Tag,
  ShieldCheck,
  Info,
  RefreshCw,
  Bookmark,
  SlidersHorizontal,
  Clock,
  Copy,
  CheckCircle2,
  XCircle,
  Eye,
  Lock,
  Bell,
  Smile,
  Frown,
  Meh,
  Sun,
  Moon,
  Sunrise,
  ExternalLink,
  Download,
  KeyRound,
  PhoneCall,
  Building2,
  ShieldAlert,
  Unlock
} from 'lucide-react';
import {
  analyzeEmotionLocal,
  analyzeWithAI,
  generateWeeklyInsightWithAI,
  matchDiscoverQueryWithAI,
  getHighlightedTextParts,
  buildEmpatheticSummary,
  EMOTION_SUMMARIES,
} from './services/emotionAnalyzer.js';
import { INITIAL_RECOMMENDATIONS, rankRecommendations } from './utils/recommendations.js';
import MoodTrendChart from './components/MoodTrendChart.jsx';

// ============================================================================
// VERİ VE SABİTLER (DEMO VERİ SETİ)
// ============================================================================

const EMOTIONS = [
  { id: 'Mutlu', label: 'Mutlu', emoji: '😊', color: 'bg-amber-100 text-amber-800 border-amber-200', badge: 'bg-amber-50 text-amber-700', hex: '#F59E0B', score: 9 },
  { id: 'Heyecanlı', label: 'Heyecanlı', emoji: '🤩', color: 'bg-pink-100 text-pink-800 border-pink-200', badge: 'bg-pink-50 text-pink-700', hex: '#EC4899', score: 8 },
  { id: 'Sakin', label: 'Sakin', emoji: '😌', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', badge: 'bg-emerald-50 text-emerald-700', hex: '#10B981', score: 7 },
  { id: 'Üzgün', label: 'Üzgün', emoji: '😔', color: 'bg-indigo-100 text-indigo-800 border-indigo-200', badge: 'bg-indigo-50 text-indigo-700', hex: '#6366F1', score: 3 },
  { id: 'Kaygılı', label: 'Kaygılı', emoji: '😟', color: 'bg-purple-100 text-purple-800 border-purple-200', badge: 'bg-purple-50 text-purple-700', hex: '#A855F7', score: 4 },
  { id: 'Öfkeli', label: 'Öfkeli', emoji: '😠', color: 'bg-rose-100 text-rose-800 border-rose-200', badge: 'bg-rose-50 text-rose-700', hex: '#F43F5E', score: 2 },
];

const CATEGORIES = [
  { id: 'Müzik', label: 'Müzik', icon: Music },
  { id: 'Film ve dizi', label: 'Film ve dizi', icon: Film },
  { id: 'Aktiviteler', label: 'Aktiviteler', icon: Activity },
  { id: 'Öz bakım', label: 'Kendine iyi bak / öz bakım', icon: Coffee },
];

const AVATARS = ['🌸', '💜', '🦋', '🌙', '🌿', '☕', '✨', '🎧'];

const INITIAL_ENTRIES = [
  {
    id: 'entry-1',
    title: 'Kampüste Güneşli Bir Öğleden Sonra',
    date: getDaysAgo(0),
    emotion: 'Mutlu',
    intensity: 8,
    text: 'Bugün derslerden sonra arkadaşlarımla çimlerde oturup kahve içtik. Hava çok güzeldi, sınav stresini bir süreliğine unuttum.',
    tags: ['kampüs', 'arkadaşlar', 'kahve'],
    source: 'Günlük',
  },
  {
    id: 'entry-2',
    title: 'Final Öncesi Hafif Gerginlik',
    date: getDaysAgo(1),
    emotion: 'Kaygılı',
    intensity: 6,
    text: 'Teslim tarihleri yaklaştığı için biraz telaşlandım. Yapılacaklar listesini küçük parçalara bölünce daha yönetilebilir göründü.',
    tags: ['okul', 'planlama'],
    source: 'Otomatik Analiz',
  },
  {
    id: 'entry-3',
    title: 'Akşam Yürüyüşü İyi Geldi',
    date: getDaysAgo(2),
    emotion: 'Sakin',
    intensity: 7,
    text: 'Tüm gün evde bilgisayar başındaydım. Akşam yarım saat sahilde yürüyüş yaptım, müzik dinledim ve kafam dağıldı.',
    tags: ['yürüyüş', 'müzik'],
    source: 'Günlük',
  },
  {
    id: 'entry-4',
    title: 'Biraz Yalnız Hissettim',
    date: getDaysAgo(3),
    emotion: 'Üzgün',
    intensity: 5,
    text: 'Bugün kendimi biraz yalnız hissettim. Arkadaşlarımla buluşmak istedim ama kimse müsait değildi. Akşam yürüyüşe çıktım ve biraz rahatladım.',
    tags: ['yalnızlık', 'yürüyüş'],
    source: 'Otomatik Analiz',
  },
  {
    id: 'entry-5',
    title: 'Proje Fikri Onaylandı!',
    date: getDaysAgo(4),
    emotion: 'Heyecanlı',
    intensity: 9,
    text: 'İBE dersi için önerdiğimiz Duygumca projesi çok beğenildi. Ekip olarak çalışmaya başlamak için sabırsızlanıyorum.',
    tags: ['proje', 'başarı'],
    source: 'Günlük',
  },
  {
    id: 'entry-6',
    title: 'Trafikte Uzun Bekleyiş',
    date: getDaysAgo(5),
    emotion: 'Öfkeli',
    intensity: 6,
    text: 'Otobüs çok gecikti ve derse geç kaldım. İçeride nefes egzersizi yapmaya çalışsam da canım sıkıldı.',
    tags: ['ulaşım', 'stres'],
    source: 'Günlük',
  },
  {
    id: 'entry-7',
    title: 'Hafta Sonu Dinlenmesi',
    date: getDaysAgo(6),
    emotion: 'Sakin',
    intensity: 8,
    text: 'Sabah geç uyandım, güzel bir kahvaltı hazırladım ve uzun zamandır okumak istediğim kitaba başladım.',
    tags: ['dinlenme', 'kitap'],
    source: 'Günlük',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Duygumca nedir?',
    a: 'Duygumca, gününüzün nasıl geçtiğini kendi cümlelerinizle paylaşabileceğiniz, ruh hâlinizi takip edebileceğiniz ve duygu durumunuza uygun müzik, film, aktivite ve öz bakım önerileri alabileceğiniz bir duygu ve iyilik hâli asistanıdır.'
  },
  {
    q: 'Duygu analizi nasıl çalışır ve verilerim nereye gider?',
    a: 'Duygumca iki analiz modu sunar: "Gemini AI" modunda yazdığınız metin (sunucudaki güvenli ara katman üzerinden) Google Gemini API’ye gönderilerek analiz edilir; "Sadece Yerel Analiz" modunda ise hiçbir metin tarayıcınızdan dışarı çıkmaz ve tamamen cihazınızda kural tabanlı değerlendirilir. Kriz/risk ön-filtresi her iki modda da önce tarayıcınızda çalışır.'
  },
  {
    q: 'Günlük kayıtlarım nerede saklanır?',
    a: 'Tüm günlük kayıtlarınız, favorileriniz, PIN kilidiniz ve profil tercihleriniz yalnızca kendi tarayıcınızın yerel depolama alanında (localStorage) saklanır. Gemini AI modu açıkken yalnızca o an analiz ettiğiniz metin Google Gemini’ye iletilir; geçmiş günlükleriniz gönderilmez.'
  },
  {
    q: 'Favorilerimi nasıl yönetebilirim?',
    a: 'Keşfet veya Duygu Analizi sayfalarında beğendiğiniz içeriklerin üzerindeki kalp ikonuna tıklayarak favorilerinize ekleyebilirsiniz. Favorilerim sayfasında bunları kategoriye göre görüntüleyebilir veya tek tıkla çıkarabilirsiniz.'
  },
  {
    q: 'Hesabımı nasıl silebilirim?',
    a: 'Profilim sayfasının en alt bölümünde yer alan "Hesabı Sil" butonuna tıklayıp açılan onay penceresini onaylayarak demo hesabınızı ve tarayıcıdaki tüm kayıtlı verilerinizi silebilirsiniz.'
  },
  {
    q: 'Duygumca psikolojik tanı koyar mı?',
    a: 'Hayır. Duygumca bir terapi, teşhis veya tıbbi danışmanlık uygulaması değildir. Duygusal farkındalık ve günlük iyilik hâli desteği sunar. Zorlayıcı durumlarda bir ruh sağlığı uzmanına başvurmanız önerilir.'
  }
];

function getDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

function formatDateTR(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const m = parseInt(parts[1], 10) - 1;
  return `${parseInt(parts[2], 10)} ${months[m] || ''} ${parts[0]}`;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return { text: 'Günaydın', sub: 'Güne nasıl başlamak istersin?', icon: Sunrise };
  if (hour >= 12 && hour < 18) return { text: 'İyi günler', sub: 'Bugün nasıl gidiyor, biraz paylaşmak ister misin?', icon: Sun };
  if (hour >= 18 && hour < 23) return { text: 'İyi akşamlar', sub: 'Günün yorgunluğunu geride bırakma zamanı.', icon: Moon };
  return { text: 'İyi geceler', sub: 'Zihnini sakinleştirip gününü kapatmaya ne dersin?', icon: Moon };
}

function getEmotionMeta(emotionId) {
  return EMOTIONS.find(e => e.id === emotionId) || EMOTIONS[0];
}

// ============================================================================
// YARDIMCI BİLEŞENLER
// ============================================================================

function DuygumcaLogo({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Duygumca Logosu"
    >
      <defs>
        <linearGradient id="duygumca-logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7E22CE" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#duygumca-logo-grad)" />
      <path
        d="M20 34c0-7.7 5.4-14 12-14s12 6.3 12 14c0 6.5-5.4 11-12 11s-12-4.5-12-11z"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.5"
      />
      <path
        d="M25 35c2 3 4.5 4.5 7 4.5s5-1.5 7-4.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="27" cy="29" r="2" fill="#FFFFFF" />
      <circle cx="37" cy="29" r="2" fill="#FFFFFF" />
    </svg>
  );
}

// 4 haneli PIN kodunu localStorage'da düz metin tutmamak için tuzlanmış özet (hash) üretir
async function hashPinAsync(pin) {
  const salted = `duygumca_pin_salt_2026::${pin}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(salted));
    return Array.from(new Uint8Array(buf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < salted.length; i++) {
    h ^= salted.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv_${(h >>> 0).toString(16)}`;
}

function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map(t => (
        <div
          key={t.id}
          role="status"
          aria-live="polite"
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium transition-all animate-fade-in ${
            t.type === 'error'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : t.type === 'info'
              ? 'bg-purple-50 text-purple-800 border-purple-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}
        >
          {t.type === 'error' ? (
            <XCircle className="w-5 h-5 shrink-0 text-rose-500" />
          ) : t.type === 'info' ? (
            <Info className="w-5 h-5 shrink-0 text-purple-800" />
          ) : (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
          )}
          <span className="flex-1">{t.message}</span>
          <button
            onClick={() => onRemove(t.id)}
            aria-label="Bildirimi kapat"
            className="text-current opacity-60 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

function ConfirmModal({ isOpen, title, message, confirmLabel = 'Evet, Sil', cancelLabel = 'İptal', onConfirm, onCancel, danger = true }) {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-purple-950/30 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="bg-white rounded-3xl shadow-xl border border-purple-100 max-w-md w-full p-6 animate-fade-in">
        <div className="flex items-start gap-3 mb-4">
          <div className={`p-2.5 rounded-2xl ${danger ? 'bg-rose-100 text-rose-600' : 'bg-purple-100 text-purple-600'}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 id="confirm-modal-title" className="text-lg font-bold text-purple-950">
              {title}
            </h3>
            <p className="text-sm text-purple-900 mt-1">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 rounded-full text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold text-white shadow-sm transition-colors ${
              danger ? 'bg-rose-500 hover:bg-rose-600' : 'bg-purple-600 hover:bg-purple-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function RecommendationModal({ item, isFav, onToggleFav, onShare, onClose }) {
  if (!item) return null;
  const emo = getEmotionMeta(item.mood);
  const cat = CATEGORIES.find(c => c.id === item.category) || CATEGORIES[0];
  const CatIcon = cat.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-purple-950/30 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rec-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-xl border border-purple-100 max-w-lg w-full p-6 sm:p-8 relative"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Detayı kapat"
          className="absolute top-5 right-5 p-2 rounded-full text-purple-800 hover:bg-purple-50 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-wrap items-center gap-2 mb-4 pr-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
            <CatIcon className="w-3.5 h-3.5" />
            {item.category}
          </span>
          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${emo.badge}`}>
            <span>{emo.emoji}</span> {item.mood} ruh hâli için
          </span>
        </div>

        <h3 id="rec-modal-title" className="text-2xl font-bold text-purple-950 mb-3">
          {item.title}
        </h3>

        <div className="flex flex-wrap items-center gap-4 text-xs text-purple-800 mb-5">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-4 h-4" /> {item.duration}
          </span>
          <span className="inline-flex items-center gap-1">
            <Tag className="w-4 h-4" /> {item.type}
          </span>
        </div>

        <p className="text-purple-900 leading-relaxed mb-5">{item.fullDesc || item.shortDesc}</p>

        {item.externalUrl && (
          <a
            href={item.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-5 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-bold bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-sm hover:opacity-95 transition-opacity"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            {item.externalLabel || `${item.platform || 'Dış Bağlantı'} ile Aç`}
          </a>
        )}

        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5 mb-6 text-xs text-amber-950 flex items-start gap-2">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
          <span>Bağlantı yeni sekmede güvenli olarak açılır. Duygumca bir terapi veya teşhis uygulaması değildir.</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onToggleFav(item.id)}
            className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-all ${
              isFav
                ? 'bg-pink-600 text-white hover:bg-pink-700 shadow-sm'
                : 'bg-pink-50 text-pink-800 hover:bg-pink-100 border border-pink-200'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
            {isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
          </button>
          <button
            onClick={() => onShare(item)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold bg-purple-100 text-purple-900 hover:bg-purple-200 transition-colors"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            Paylaş
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// ANA UYGULAMA BİLEŞENİ (App)
// ============================================================================

export default function App() {
  // Kalıcı localStorage yardımcıları (eski moodly_* kayıtlarını duygumca_* anahtarlarına taşır)
  const loadState = (key, fallback, legacyKey = null) => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
      if (legacyKey) {
        const legacySaved = localStorage.getItem(legacyKey);
        if (legacySaved) {
          localStorage.setItem(key, legacySaved);
          localStorage.removeItem(legacyKey);
          return JSON.parse(legacySaved);
        }
      }
      return fallback;
    } catch {
      return fallback;
    }
  };

  // Navigasyon durumu (10 sayfa)
  const [activePage, setActivePage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Veri durumları
  const [entries, setEntries] = useState(() => loadState('duygumca_entries_v1', INITIAL_ENTRIES, 'moodly_entries_v1'));
  const [favorites, setFavorites] = useState(() => loadState('duygumca_favorites_v1', ['rec-1', 'rec-5', 'rec-9'], 'moodly_favorites_v1'));
  const [user, setUser] = useState(() => {
    const loaded = loadState(
      'duygumca_user_v1',
      {
        isLoggedIn: true,
        name: 'Ayşe Yılmaz',
        username: 'ayseyilmaz',
        email: 'ayse@ornek.edu.tr',
        avatar: '🌸',
        notifications: true,
        dailyReminder: true,
        dailyReminderTime: '20:00',
        pdrContact: '',
        analysisMode: 'local',
        privacyPublicProfile: false,
        privacySaveLocal: true,
      },
      'moodly_user_v1'
    );
    if (!loaded.analysisMode) loaded.analysisMode = 'local';
    // Eski sürümden taşınan sahte yer tutucu PDR bilgisini temizle
    if (loaded.pdrContact && (loaded.pdrContact.includes('pdr@universite.edu.tr') || loaded.pdrContact.includes('000 00 00'))) {
      loaded.pdrContact = '';
    }
    return loaded;
  });
  const [searchHistory, setSearchHistory] = useState(() =>
    loadState('duygumca_search_history_v1', ['yürüyüş', 'sakin', 'müzik'], 'moodly_search_history_v1')
  );
  const [pinConfig, setPinConfig] = useState(() =>
    loadState('duygumca_pin_v1', { enabled: false, pinHash: '' }, 'moodly_pin_v1')
  );
  const [isJournalUnlocked, setIsJournalUnlocked] = useState(
    () => !loadState('duygumca_pin_v1', { enabled: false }, 'moodly_pin_v1').enabled
  );
  const [pinUnlockInput, setPinUnlockInput] = useState('');
  const [pinUnlockError, setPinUnlockError] = useState('');
  const [pinDraft, setPinDraft] = useState('');

  // Etkileşim durumları (başlangıçta hiçbir duygu seçili değildir)
  const [homeEmotion, setHomeEmotion] = useState(null);
  const [homeText, setHomeText] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [reanalyzeCount, setReanalyzeCount] = useState(0);
  const [isSuggestingJournal, setIsSuggestingJournal] = useState(false);
  const [isMatchingDiscover, setIsMatchingDiscover] = useState(false);
  const [discoverAIMatch, setDiscoverAIMatch] = useState(null);

  // Günlük formu & düzenleme
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [journalForm, setJournalForm] = useState({
    title: '',
    date: getDaysAgo(0),
    emotion: 'Mutlu',
    intensity: 7,
    text: '',
    tags: '',
  });
  const [journalErrors, setJournalErrors] = useState({});

  // Geçmiş kayıtlar filtre/arama
  const [pastSearch, setPastSearch] = useState('');
  const [pastEmotionFilter, setPastEmotionFilter] = useState('Tümü');
  const [pastSort, setPastSort] = useState('newest');
  const [detailEntry, setDetailEntry] = useState(null);

  // Keşfet filtre/arama
  const [discoverQuery, setDiscoverQuery] = useState('');
  const [discoverCategory, setDiscoverCategory] = useState('Tümü');
  const [discoverMood, setDiscoverMood] = useState('Tümü');
  const [discoverDuration, setDiscoverDuration] = useState('Tümü');
  const [discoverType, setDiscoverType] = useState('Tümü');
  const [detailRec, setDetailRec] = useState(null);

  // Favoriler filtresi
  const [favCategory, setFavCategory] = useState('Tümü');

  // Modallar ve Toast
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState({ isOpen: false });

  // SSS accordion
  const [openFaq, setOpenFaq] = useState(0);

  // Profil düzenleme formu
  const [profileForm, setProfileForm] = useState(user);

  // İletişim formu
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactErrors, setContactErrors] = useState({});
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Giriş / Kayıt formu
  const [authTab, setAuthTab] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // localStorage senkronizasyonu
  useEffect(() => {
    try {
      localStorage.setItem('duygumca_entries_v1', JSON.stringify(entries));
    } catch {}
  }, [entries]);

  useEffect(() => {
    try {
      localStorage.setItem('duygumca_favorites_v1', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('duygumca_user_v1', JSON.stringify(user));
    } catch {}
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('duygumca_search_history_v1', JSON.stringify(searchHistory));
    } catch {}
  }, [searchHistory]);

  useEffect(() => {
    try {
      localStorage.setItem('duygumca_pin_v1', JSON.stringify(pinConfig));
    } catch {}
  }, [pinConfig]);

  useEffect(() => {
    setProfileForm(user);
  }, [user]);

  // Sağ tık ve kaynak/geliştirici araçları kısayol koruması
  useEffect(() => {
    const handleContextMenu = e => {
      e.preventDefault();
    };
    const handleKeyDown = e => {
      const key = (e.key || '').toUpperCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      if (
        key === 'F12' ||
        (ctrlOrMeta && e.shiftKey && ['I', 'J', 'C'].includes(key)) ||
        (ctrlOrMeta && key === 'U')
      ) {
        e.preventDefault();
      }
    };
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Toast ekleme
  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const removeToast = id => setToasts(prev => prev.filter(t => t.id !== id));

  const navigateTo = page => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Favori aç/kapat
  const toggleFavorite = recId => {
    setFavorites(prev => {
      const exists = prev.includes(recId);
      if (exists) {
        addToast('Öneri favorilerden çıkarıldı.', 'info');
        return prev.filter(id => id !== recId);
      } else {
        addToast('Öneri favorilerinize eklendi! 💜');
        return [...prev, recId];
      }
    });
  };

  // Öneri paylaşma (özel günlük kayıtları asla paylaşılmaz)
  const shareRecommendation = async item => {
    const shareText = `Duygumca Önerisi: ${item.title} (${item.category} · ${item.mood} ruh hâli için) — ${item.shortDesc}`;
    const shareUrl = `${window.location.origin}${window.location.pathname}#kesfet-${item.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Duygumca: ${item.title}`, text: shareText, url: shareUrl });
        addToast('Öneri paylaşıldı.');
        return;
      } catch {
        // Kullanıcı iptal ederse panoya kopyalamaya geç
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      addToast('Öneri bağlantısı panoya kopyalandı!');
    } catch {
      addToast('Bağlantı kopyalandı (demo): ' + item.title, 'info');
    }
  };

  // Hibrit duygu analizi tetikleme (Önce yerel kriz filtresi, ardından Gemini AI + yerel yedek)
  const runAnalysis = async (textToAnalyze, preEmotion = null, bypassCache = false) => {
    const trimmed = (textToAnalyze || '').trim();
    if (!trimmed) {
      addToast('Lütfen analiz için gününüzü anlatan birkaç cümle yazın.', 'error');
      return;
    }
    const nextOffset = bypassCache ? reanalyzeCount + 1 : reanalyzeCount;
    if (bypassCache) {
      setReanalyzeCount(nextOffset);
    }
    setIsAnalyzing(true);
    setActivePage('analyze');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const startedAt = Date.now();
    try {
      const result = await analyzeWithAI(trimmed, {
        preselectedEmotion: preEmotion,
        useAI: user.analysisMode !== 'local',
        bypassCache,
        variantOffset: nextOffset,
      });
      // Yerel modda anlık 0ms sıçrama yerine kullanıcının tepkiyi net görmesi için kısa geçiş
      const elapsed = Date.now() - startedAt;
      if (elapsed < 350) {
        await new Promise(resolve => setTimeout(resolve, 350 - elapsed));
      }
      setAnalysisResult(result);
      if (bypassCache) {
        addToast('Metin yeniden analiz edildi ve özet güncellendi! ✨');
      }
    } catch {
      const fallback = analyzeEmotionLocal(trimmed, preEmotion, nextOffset);
      setAnalysisResult(fallback);
      if (bypassCache) {
        addToast('Analiz yerel motorla yenilendi.', 'info');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Analiz sonucunu günlüğe kaydet (AI önerdiği başlık ve etiketleri kullanır)
  const saveAnalysisToJournal = () => {
    if (!analysisResult) return;
    const isAI = analysisResult.engine && analysisResult.engine.startsWith('gemini-api');
    const safeEmotion = analysisResult.dominant || 'Üzgün';
    const smartTitle =
      analysisResult.suggestedTitle && analysisResult.suggestedTitle.trim()
        ? analysisResult.suggestedTitle.trim()
        : analysisResult.isCrisis
        ? `Zor Bir Gün Notu (${formatDateTR(getDaysAgo(0))})`
        : `${safeEmotion} Bir Gün (${formatDateTR(getDaysAgo(0))})`;
    const smartTags =
      analysisResult.suggestedTags && analysisResult.suggestedTags.length > 0
        ? analysisResult.suggestedTags
        : ['analiz', safeEmotion.toLocaleLowerCase('tr-TR')];
    const newEntry = {
      id: 'entry-' + Date.now(),
      title: smartTitle,
      date: getDaysAgo(0),
      emotion: safeEmotion,
      intensity: analysisResult.intensity || 10,
      text: analysisResult.originalText,
      tags: smartTags,
      source: isAI ? 'Gemini AI Analizi' : 'Otomatik Analiz',
    };
    setEntries(prev => [newEntry, ...prev]);
    addToast('Analiz sonucu Duygu Günlüğüm’e kaydedildi!');
  };

  // Günlük formunda Gemini AI ile otomatik başlık, duygu ve etiket öner
  const handleJournalAISuggest = async () => {
    const trimmed = (journalForm.text || '').trim();
    if (!trimmed) {
      addToast('Önce günlük metnini yaz, ardından AI başlık ve etiket önersin.', 'error');
      return;
    }
    setIsSuggestingJournal(true);
    try {
      const res = await analyzeWithAI(trimmed, { useAI: user.analysisMode !== 'local' });
      setJournalForm(prev => ({
        ...prev,
        title: res.suggestedTitle || prev.title || `${res.dominant || 'Günlük'} Notu`,
        emotion: res.dominant || prev.emotion,
        intensity: res.intensity || prev.intensity,
        tags: res.suggestedTags?.length ? res.suggestedTags.join(', ') : prev.tags,
      }));
      addToast(
        user.analysisMode !== 'local'
          ? 'Gemini AI metnine göre başlık, duygu ve etiket önerdi! ✨'
          : 'Yerel analiz metnine göre başlık ve duygu önerdi!'
      );
    } finally {
      setIsSuggestingJournal(false);
    }
  };

  // Keşfet sayfasında doğal dil aramasını Gemini AI ile duyguya eşleştir
  const handleDiscoverAIMatch = async () => {
    const trimmed = (discoverQuery || '').trim();
    if (!trimmed) {
      addToast('Eşleştirme için nasıl hissettiğini veya ne aradığını yaz.', 'info');
      return;
    }
    setIsMatchingDiscover(true);
    try {
      const matched = await matchDiscoverQueryWithAI(trimmed, { useAI: user.analysisMode !== 'local' });
      if (matched?.mood) {
        setDiscoverMood(matched.mood);
        setDiscoverAIMatch(matched);
        setDiscoverQuery('');
        addToast(`"${matched.mood}" ruh hâline göre öneriler filtrelendi!`);
      }
    } finally {
      setIsMatchingDiscover(false);
    }
  };

  // Günlük formu doğrulama ve kaydetme
  const handleJournalSubmit = e => {
    e.preventDefault();
    const errs = {};
    if (!journalForm.title.trim()) errs.title = 'Lütfen bir başlık girin.';
    if (!journalForm.date) errs.date = 'Lütfen bir tarih seçin.';
    if (!journalForm.text.trim()) errs.text = 'Lütfen günlük metninizi yazın.';
    if (Object.keys(errs).length > 0) {
      setJournalErrors(errs);
      addToast('Lütfen eksik alanları doldurun.', 'error');
      return;
    }

    const tagsArray = journalForm.tags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    if (editingEntryId) {
      setEntries(prev =>
        prev.map(entry =>
          entry.id === editingEntryId
            ? { ...entry, ...journalForm, tags: tagsArray, intensity: Number(journalForm.intensity) }
            : entry
        )
      );
      addToast('Günlük kaydınız başarıyla güncellendi!');
      setEditingEntryId(null);
    } else {
      const newEntry = {
        id: 'entry-' + Date.now(),
        title: journalForm.title.trim(),
        date: journalForm.date,
        emotion: journalForm.emotion,
        intensity: Number(journalForm.intensity),
        text: journalForm.text.trim(),
        tags: tagsArray,
        source: 'Günlük',
      };
      setEntries(prev => [newEntry, ...prev]);
      addToast('Yeni günlük kaydınız oluşturuldu! 🌸');
    }

    setJournalForm({ title: '', date: getDaysAgo(0), emotion: 'Mutlu', intensity: 7, text: '', tags: '' });
    setJournalErrors({});
  };

  const startEditEntry = entry => {
    setEditingEntryId(entry.id);
    setJournalForm({
      title: entry.title,
      date: entry.date,
      emotion: entry.emotion,
      intensity: entry.intensity,
      text: entry.text,
      tags: (entry.tags || []).join(', '),
    });
    setJournalErrors({});
    setDetailEntry(null);
    navigateTo('journal');
  };

  const requestDeleteEntry = entry => {
    setConfirmState({
      isOpen: true,
      title: 'Günlük Kaydını Sil',
      message: `"${entry.title}" başlıklı kaydı kalıcı olarak silmek istediğinize emin misiniz?`,
      confirmLabel: 'Evet, Sil',
      danger: true,
      onCancel: () => setConfirmState({ isOpen: false }),
      onConfirm: () => {
        setEntries(prev => prev.filter(e => e.id !== entry.id));
        setConfirmState({ isOpen: false });
        if (detailEntry && detailEntry.id === entry.id) setDetailEntry(null);
        addToast('Günlük kaydı silindi.', 'info');
      },
    });
  };

  // Geçmiş kayıtlar filtrelenmiş liste
  const filteredPastEntries = useMemo(() => {
    const q = pastSearch.trim().toLocaleLowerCase('tr-TR');
    return entries
      .filter(entry => {
        const matchEmo = pastEmotionFilter === 'Tümü' || entry.emotion === pastEmotionFilter;
        const matchSearch =
          !q ||
          entry.title.toLocaleLowerCase('tr-TR').includes(q) ||
          entry.text.toLocaleLowerCase('tr-TR').includes(q) ||
          entry.emotion.toLocaleLowerCase('tr-TR').includes(q) ||
          (entry.tags || []).some(t => t.toLocaleLowerCase('tr-TR').includes(q));
        return matchEmo && matchSearch;
      })
      .sort((a, b) => (pastSort === 'newest' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  }, [entries, pastSearch, pastEmotionFilter, pastSort]);

  // Keşfet filtrelenmiş ve kişiselleştirilmiş öneriler (5. Öncelik)
  const discoverTypes = useMemo(() => ['Tümü', ...Array.from(new Set(INITIAL_RECOMMENDATIONS.map(r => r.type)))], []);
  const filteredRecs = useMemo(() => {
    const q = discoverQuery.trim().toLocaleLowerCase('tr-TR');
    const ranked = rankRecommendations(INITIAL_RECOMMENDATIONS, {
      favorites,
      entries,
      targetMood: discoverMood !== 'Tümü' ? discoverMood : homeEmotion,
    });
    return ranked.filter(rec => {
      const mCat = discoverCategory === 'Tümü' || rec.category === discoverCategory;
      const mMood = discoverMood === 'Tümü' || rec.mood === discoverMood;
      const mDur = discoverDuration === 'Tümü' || rec.durationBucket === discoverDuration;
      const mType = discoverType === 'Tümü' || rec.type === discoverType;
      const mQuery =
        !q ||
        rec.title.toLocaleLowerCase('tr-TR').includes(q) ||
        rec.shortDesc.toLocaleLowerCase('tr-TR').includes(q) ||
        rec.category.toLocaleLowerCase('tr-TR').includes(q) ||
        rec.mood.toLocaleLowerCase('tr-TR').includes(q) ||
        rec.type.toLocaleLowerCase('tr-TR').includes(q);
      return mCat && mMood && mDur && mType && mQuery;
    });
  }, [discoverQuery, discoverCategory, discoverMood, discoverDuration, discoverType, favorites, entries, homeEmotion]);

  // Günlük içi arama (Keşfet sayfasında kategorize sonuç için)
  const matchingJournalInDiscover = useMemo(() => {
    const q = discoverQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return [];
    return entries.filter(
      e =>
        e.title.toLocaleLowerCase('tr-TR').includes(q) ||
        e.text.toLocaleLowerCase('tr-TR').includes(q) ||
        e.emotion.toLocaleLowerCase('tr-TR').includes(q) ||
        (e.tags || []).some(t => t.toLocaleLowerCase('tr-TR').includes(q))
    );
  }, [discoverQuery, entries]);

  const handleDiscoverSearchSubmit = e => {
    e.preventDefault();
    const q = discoverQuery.trim();
    if (q && !searchHistory.includes(q)) {
      setSearchHistory(prev => [q, ...prev].slice(0, 6));
    }
  };

  // Favori içerikler
  const favItems = useMemo(() => {
    return INITIAL_RECOMMENDATIONS.filter(
      r => favorites.includes(r.id) && (favCategory === 'Tümü' || r.category === favCategory)
    );
  }, [favorites, favCategory]);

  // İletişim formu gönderimi
  const handleContactSubmit = e => {
    e.preventDefault();
    const errs = {};
    if (!contactForm.name.trim()) errs.name = 'Ad soyad alanı zorunludur.';
    if (!contactForm.email.trim()) {
      errs.email = 'E-posta alanı zorunludur.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email)) {
      errs.email = 'Lütfen geçerli bir e-posta adresi girin.';
    }
    if (!contactForm.subject.trim()) errs.subject = 'Konu alanı zorunludur.';
    if (!contactForm.message.trim()) errs.message = 'Mesaj alanı zorunludur.';

    if (Object.keys(errs).length > 0) {
      setContactErrors(errs);
      addToast('Lütfen formdaki hataları düzeltin.', 'error');
      return;
    }
    setContactErrors({});
    setContactSubmitted(true);
    addToast('Demo mesajınız kaydedildi (gerçek sunucuya gönderilmedi).', 'info');
  };

  // Profil kaydetme
  const handleProfileSave = e => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      addToast('Ad ve e-posta alanları boş bırakılamaz.', 'error');
      return;
    }
    setUser(prev => ({ ...prev, ...profileForm }));
    addToast('Profil bilgileriniz ve tercihleriniz kaydedildi! ✨');
  };

  // Hesap silme (demo)
  const requestDeleteAccount = () => {
    setConfirmState({
      isOpen: true,
      title: 'Demo Hesabını ve Verileri Sil',
      message: 'Bu işlem tarayıcınızdaki tüm günlük kayıtlarını, favorileri ve profil ayarlarını sıfırlayacaktır. Emin misiniz?',
      confirmLabel: 'Evet, Tümünü Sil',
      danger: true,
      onCancel: () => setConfirmState({ isOpen: false }),
      onConfirm: () => {
        localStorage.removeItem('duygumca_entries_v1');
        localStorage.removeItem('duygumca_favorites_v1');
        localStorage.removeItem('duygumca_user_v1');
        localStorage.removeItem('duygumca_search_history_v1');
        localStorage.removeItem('duygumca_pin_v1');
        setEntries([]);
        setFavorites([]);
        setSearchHistory([]);
        setPinConfig({ enabled: false, pin: '' });
        setPinDraft('');
        setIsJournalUnlocked(true);
        setUser({
          isLoggedIn: false,
          name: 'Misafir Kullanıcı',
          username: 'misafir',
          email: '',
          avatar: '🌿',
          notifications: false,
          dailyReminder: false,
          dailyReminderTime: '20:00',
          pdrContact: '',
          privacyPublicProfile: false,
          privacySaveLocal: true,
        });
        setConfirmState({ isOpen: false });
        addToast('Demo hesabınız ve yerel verileriniz silindi.', 'info');
        navigateTo('auth');
      },
    });
  };

  // 2. Öncelik: Duygu çelişkisi çözümü (kullanıcının seçtiği duyguya göre kaydı ve özeti güncelle)
  const resolveAnalysisConflict = chosenEmotion => {
    setAnalysisResult(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        dominant: chosenEmotion,
        summary: buildEmpatheticSummary(chosenEmotion, prev.originalText),
        conflictResolved: true,
      };
    });
    addToast(`Analiz sonucu "${chosenEmotion}" olarak güncellendi.`);
  };

  // 6. Öncelik: Günlük hatırlatma bildirimi izni / simülasyonu
  const handleTestReminderNotification = async () => {
    const timeLabel = profileForm.dailyReminderTime || '20:00';
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          new Notification('Duygumca Günlük Hatırlatıcısı 💜', {
            body: `Saat ${timeLabel} için planlanan duygu kontrolü zamanı! Bugün nasıl hissediyorsun?`,
          });
          addToast(`Tarayıcı bildirimi gönderildi (${timeLabel}).`);
          return;
        }
      } catch {
        // Bildirim API'si kısıtlıysa simülasyona düş
      }
    }
    addToast(`Hatırlatıcı simülasyonu (${timeLabel}): "Bugün nasıl hissediyorsun?" 💜`, 'info');
  };

  // 7. Öncelik: Tüm yerel verileri JSON olarak dışa aktar
  const handleExportAllData = () => {
    const payload = {
      app: 'Duygumca',
      exportedAt: new Date().toISOString(),
      entries,
      favorites,
      user,
      searchHistory,
      pinEnabled: pinConfig.enabled,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duygumca-verilerim-${getDaysAgo(0)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast('Tüm verileriniz JSON dosyası olarak indirildi!');
  };

  // 7. Öncelik: Tüm verileri onay kutusuyla sıfırla (oturumu kapatmadan temizle)
  const requestDeleteAllData = () => {
    setConfirmState({
      isOpen: true,
      title: 'Tüm Yerel Verileri Sıfırla',
      message: 'Tarayıcınızda saklanan tüm günlük kayıtları, favoriler, arama geçmişi ve PIN kilidi kalıcı olarak silinecektir. Bu işlem geri alınamaz.',
      confirmLabel: 'Evet, Tüm Verilerimi Sil',
      danger: true,
      onCancel: () => setConfirmState({ isOpen: false }),
      onConfirm: () => {
        localStorage.removeItem('duygumca_entries_v1');
        localStorage.removeItem('duygumca_favorites_v1');
        localStorage.removeItem('duygumca_search_history_v1');
        localStorage.removeItem('duygumca_pin_v1');
        setEntries([]);
        setFavorites([]);
        setSearchHistory([]);
        setPinConfig({ enabled: false, pinHash: '' });
        setPinDraft('');
        setIsJournalUnlocked(true);
        setAnalysisResult(null);
        setConfirmState({ isOpen: false });
        addToast('Tüm yerel verileriniz sıfırlandı.', 'info');
      },
    });
  };

  // 7. Öncelik: 4 haneli günlük PIN kilidi kaydet / kapat / aç (SHA-256 hash ile saklanır)
  const handlePinSave = async () => {
    if (!/^\d{4}$/.test(pinDraft)) {
      addToast('Lütfen 4 haneli sayısal bir PIN kodu girin.', 'error');
      return;
    }
    const pinHash = await hashPinAsync(pinDraft);
    setPinConfig({ enabled: true, pinHash });
    setPinDraft('');
    setIsJournalUnlocked(true);
    addToast('Günlük ve Geçmiş için 4 haneli PIN kilidi güvenli şekilde etkinleştirildi! 🔒');
  };

  const handlePinDisable = () => {
    setPinConfig({ enabled: false, pinHash: '' });
    setPinDraft('');
    setIsJournalUnlocked(true);
    addToast('Günlük PIN kilidi kapatıldı.', 'info');
  };

  const handlePinUnlock = async e => {
    e.preventDefault();
    const candidateHash = await hashPinAsync(pinUnlockInput);
    const matchesHash = pinConfig.pinHash && candidateHash === pinConfig.pinHash;
    const matchesLegacy = pinConfig.pin && pinUnlockInput === pinConfig.pin;
    if (matchesHash || matchesLegacy) {
      if (matchesLegacy && !pinConfig.pinHash) {
        setPinConfig({ enabled: true, pinHash: candidateHash });
      }
      setIsJournalUnlocked(true);
      setPinUnlockInput('');
      setPinUnlockError('');
      addToast('Günlük kilidi açıldı.');
    } else {
      setPinUnlockError('Hatalı PIN kodu. Lütfen 4 haneli kodunuzu kontrol edin.');
    }
  };

  // Demo giriş/kayıt
  const handleAuthSubmit = e => {
    e.preventDefault();
    setAuthError('');
    if (!authForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authForm.email)) {
      setAuthError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (authForm.password.length < 4) {
      setAuthError('Şifre en az 4 karakter olmalıdır.');
      return;
    }
    if (authTab === 'register' && !authForm.name.trim()) {
      setAuthError('Lütfen adınızı ve soyadınızı girin.');
      return;
    }

    const displayName = authTab === 'register' ? authForm.name.trim() : user.name || authForm.email.split('@')[0];
    setUser(prev => ({
      ...prev,
      isLoggedIn: true,
      name: displayName,
      email: authForm.email.trim(),
      username: authForm.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'kullanici',
    }));
    addToast(authTab === 'register' ? 'Demo hesabınız oluşturuldu ve giriş yapıldı!' : 'Tekrar hoş geldiniz! 💜');
    setAuthForm({ name: '', email: '', password: '' });
    navigateTo('home');
  };

  const handleLogout = () => {
    setUser(prev => ({ ...prev, isLoggedIn: false }));
    addToast('Oturumunuz kapatıldı.', 'info');
    navigateTo('auth');
  };

  const navItems = [
    { id: 'home', label: 'Ana Sayfa', icon: Home },
    { id: 'analyze', label: 'Duygu Analizi', icon: Sparkles },
    { id: 'journal', label: 'Duygu Günlüğüm', icon: BookOpen },
    { id: 'past', label: 'Geçmiş', icon: History },
    { id: 'discover', label: 'Keşfet', icon: Compass },
    { id: 'favorites', label: 'Favorilerim', icon: Heart },
  ];

  const secondaryNav = [
    { id: 'profile', label: 'Profilim', icon: User },
    { id: 'faq', label: 'Yardım / SSS', icon: HelpCircle },
    { id: 'contact', label: 'İletişim', icon: Mail },
  ];

  const greeting = getGreeting();
  const GreetingIcon = greeting.icon;

  return (
    <div className="min-h-screen bg-[#FAF7F5] text-purple-950 font-sans flex flex-col selection:bg-purple-200 select-none">
      {/* ÜST GİZLİLİK VE MOD BİLGİ ŞERİDİ */}
      <div className="bg-purple-900 text-purple-50 text-[11px] sm:text-xs py-1.5 px-4 text-center">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-pink-300 shrink-0" aria-hidden="true" />
          <span>
            <strong>Duygumca:</strong> Kayıtların tarayıcında (localStorage) saklanır.{' '}
            {user.analysisMode === 'local'
              ? 'Şu an Sadece Yerel Analiz modu aktif (hiçbir metin tarayıcıdan çıkmaz).'
              : 'Gemini AI modu açık: analiz ettiğin metin güvenli ara katman üzerinden Google Gemini’ye gönderilir.'}
          </span>
        </span>
      </div>

      {/* ÜST NAVİGASYON ÇUBUĞU */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-purple-300 rounded-xl p-1"
          >
            <DuygumcaLogo className="w-9 h-9 shadow-sm rounded-2xl group-hover:scale-105 transition-transform" />
            <div className="text-left">
              <span className="block text-xl font-extrabold tracking-tight bg-gradient-to-r from-purple-700 to-pink-500 bg-clip-text text-transparent">
                Duygumca
              </span>
            </div>
          </button>

          {/* Masaüstü Ana Menü */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Ana menü">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-purple-100 text-purple-800 shadow-xs'
                      : 'text-purple-900 hover:bg-purple-50 hover:text-purple-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Sağ Aksiyonlar */}
          <div className="hidden lg:flex items-center gap-2">
            {secondaryNav.map(item => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`p-2 rounded-full transition-colors ${
                    isActive ? 'bg-pink-100 text-pink-700' : 'text-purple-800 hover:bg-purple-50 hover:text-purple-900'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
            <button
              onClick={() => navigateTo(user.isLoggedIn ? 'profile' : 'auth')}
              className="ml-1 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-purple-600 text-white hover:bg-purple-700 transition-colors shadow-sm"
            >
              {user.isLoggedIn ? (
                <>
                  <span>{user.avatar}</span>
                  <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Giriş Yap
                </>
              )}
            </button>
          </div>

          {/* Mobil Menü Butonu */}
          <button
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="lg:hidden p-2 rounded-xl text-purple-800 hover:bg-purple-50"
            aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobil Açılır Menü */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-purple-100 px-4 py-3 space-y-1 shadow-lg">
            {[...navItems, ...secondaryNav].map(item => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                    isActive ? 'bg-purple-100 text-purple-900' : 'text-purple-800/80 hover:bg-purple-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={() => navigateTo('auth')}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold text-pink-700 bg-pink-50 hover:bg-pink-100"
            >
              <LogIn className="w-4 h-4" />
              {user.isLoggedIn ? 'Hesap Değiştir / Giriş' : 'Giriş Yap / Kayıt Ol'}
            </button>
          </div>
        )}
      </header>

      {/* ANA İÇERİK ALANI */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8">
        {/* ==================== 1. ANA SAYFA ==================== */}
        {activePage === 'home' && (
          <div className="space-y-8">
            {/* Hero & Hızlı Duygu Girişi */}
            <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-purple-100 via-pink-50 to-amber-50/70 border border-purple-100 p-6 sm:p-10 shadow-sm">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 text-purple-800 text-xs font-semibold mb-4 shadow-xs">
                  <GreetingIcon className="w-4 h-4 text-amber-500" />
                  <span>
                    {greeting.text}
                    {user.isLoggedIn ? `, ${user.name.split(' ')[0]}` : ''}! {greeting.sub}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-purple-950 tracking-tight leading-tight mb-3">
                  Bugün nasıl hissediyorsun?
                </h1>
                <p className="text-purple-900 text-base sm:text-lg mb-6">
                  Ruh hâlini seç veya gününün nasıl geçtiğini birkaç cümleyle anlat; Duygumca sana iyi gelecek öneriler sunsun.
                </p>

                {/* Duygu Seçici */}
                <div className="flex flex-wrap gap-2.5 mb-5" role="radiogroup" aria-label="Duygu seçenekleri">
                  {EMOTIONS.map(emo => {
                    const selected = homeEmotion === emo.id;
                    return (
                      <button
                        key={emo.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setHomeEmotion(prev => (prev === emo.id ? null : emo.id))}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold border transition-all ${
                          selected
                            ? 'bg-purple-700 text-white border-purple-700 shadow-md scale-[1.03]'
                            : 'bg-white/90 text-purple-900 border-purple-200 hover:bg-white hover:border-purple-300'
                        }`}
                      >
                        <span className="text-base">{emo.emoji}</span>
                        {emo.label}
                      </button>
                    );
                  })}
                </div>

                {/* Bugününü Anlat Alanı */}
                <div className="bg-white/95 rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm">
                  <label htmlFor="home-mood-text" className="block text-sm font-bold text-purple-950 mb-2">
                    Bugününü anlat
                  </label>
                  <textarea
                    id="home-mood-text"
                    rows={3}
                    value={homeText}
                    onChange={e => setHomeText(e.target.value)}
                    placeholder="Örnek: Bugün kendimi biraz yalnız hissettim. Akşam yürüyüşe çıktım ve biraz rahatladım..."
                    className="w-full rounded-2xl border border-purple-100 bg-purple-50/40 p-3.5 text-sm text-purple-950 placeholder:text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-300 focus:bg-white resize-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Analiz modu seçimi">
                        <button
                          type="button"
                          onClick={() => setUser(prev => ({ ...prev, analysisMode: 'ai' }))}
                          className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                            user.analysisMode !== 'local'
                              ? 'bg-purple-700 text-white border-purple-700'
                              : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
                          }`}
                        >
                          ✨ Gemini AI
                        </button>
                        <button
                          type="button"
                          onClick={() => setUser(prev => ({ ...prev, analysisMode: 'local' }))}
                          className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                            user.analysisMode === 'local'
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
                          }`}
                        >
                          🔒 Sadece Yerel Analiz
                        </button>
                      </div>
                      <span className="block text-xs text-purple-800">
                        {homeEmotion ? (
                          <>
                            Seçili duygu: <strong>{homeEmotion}</strong> ·{' '}
                          </>
                        ) : null}
                        {user.analysisMode === 'local'
                          ? 'Metnin tarayıcıdan dışarı çıkmaz (çevrimdışı yerel analiz).'
                          : 'Analiz butonuna bastığında yazdığın metin Google Gemini’ye gönderilir.'}
                      </span>
                    </div>
                    <button
                      onClick={() => runAnalysis(homeText, homeEmotion)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-bold shadow-md hover:opacity-95 transition-opacity"
                    >
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      Duygularımı analiz et
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Grafik ve Son Kayıtlar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <MoodTrendChart
                  entries={entries}
                  getDaysAgo={getDaysAgo}
                  formatDateTR={formatDateTR}
                  getEmotionMeta={getEmotionMeta}
                  useAI={false}
                />
              </div>

              <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-purple-950">Son Günlük Kayıtları</h2>
                  <button
                    onClick={() => navigateTo('past')}
                    className="text-xs font-semibold text-purple-700 hover:text-purple-950 inline-flex items-center gap-1"
                  >
                    Tümü <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {entries.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-purple-800">
                    <BookOpen className="w-8 h-8 mb-2 opacity-50" aria-hidden="true" />
                    <p className="text-sm">Henüz kayıt bulunmuyor.</p>
                    <button
                      onClick={() => navigateTo('journal')}
                      className="mt-3 text-xs font-bold text-purple-800 underline"
                    >
                      İlk kaydını oluştur
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {entries.slice(0, 3).map(entry => {
                      const meta = getEmotionMeta(entry.emotion);
                      return (
                        <button
                          key={entry.id}
                          onClick={() => {
                            setDetailEntry(entry);
                            navigateTo('past');
                          }}
                          className="w-full text-left p-3.5 rounded-2xl bg-purple-50/60 hover:bg-purple-50 border border-purple-100 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-bold text-sm text-purple-950 truncate">{entry.title}</span>
                            <span className={`shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full ${meta.badge}`}>
                              <span role="img" aria-label={entry.emotion}>{meta.emoji}</span> {entry.emotion}
                            </span>
                          </div>
                          <p className="text-xs text-purple-900 line-clamp-1">{entry.text}</p>
                          <span className="block text-[11px] font-medium text-purple-700 mt-1.5">{formatDateTR(entry.date)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Ruh Hâline Göre Kişiselleştirilmiş Öneriler */}
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-xl font-bold text-purple-950">
                    {homeEmotion ? `“${homeEmotion}” Ruh Hâline Özel Öneriler` : 'Sana Özel Öneriler'}
                  </h2>
                  <p className="text-sm text-purple-800">Favorilerin ve son kayıtlarınla kişiselleştirilmiş müzik, film, aktivite ve öz bakım fikirleri.</p>
                </div>
                <button
                  onClick={() => {
                    setDiscoverMood(homeEmotion || 'Tümü');
                    navigateTo('discover');
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-800 hover:text-purple-950"
                >
                  Keşfet’te gör <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {rankRecommendations(INITIAL_RECOMMENDATIONS, {
                  favorites,
                  entries,
                  targetMood: homeEmotion,
                })
                  .slice(0, 3)
                  .map(rec => {
                    const isFav = favorites.includes(rec.id);
                    const cat = CATEGORIES.find(c => c.id === rec.category) || CATEGORIES[0];
                    const CatIcon = cat.icon;
                    return (
                      <article
                        key={rec.id}
                        className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm hover:shadow-md transition-shadow flex flex-col"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-purple-50 text-purple-800">
                            <CatIcon className="w-3.5 h-3.5" aria-hidden="true" /> {rec.category}
                          </span>
                          <button
                            onClick={() => toggleFavorite(rec.id)}
                            aria-label={isFav ? `${rec.title} önerisini favorilerden çıkar` : `${rec.title} önerisini favorilere ekle`}
                            className={`p-2 rounded-full transition-colors ${
                              isFav ? 'bg-pink-100 text-pink-700' : 'text-purple-700 hover:bg-pink-50 hover:text-pink-600'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                          </button>
                        </div>
                        {rec.personalizedReason && (
                          <span className="inline-block self-start text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 mb-2">
                            ✨ {rec.personalizedReason}
                          </span>
                        )}
                        <h3 className="font-bold text-purple-950 mb-1.5">{rec.title}</h3>
                        <p className="text-sm text-purple-900 mb-4 flex-1">{rec.shortDesc}</p>
                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-purple-50">
                          <span className="text-xs text-purple-800 font-medium">{rec.duration} · {rec.type}</span>
                          <div className="flex items-center gap-2">
                            {rec.externalUrl && (
                              <a
                                href={rec.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${rec.title} bağlantısını yeni sekmede aç`}
                                className="inline-flex items-center gap-1 text-xs font-bold text-pink-700 hover:text-pink-900"
                              >
                                {rec.platform || 'Aç'} <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                              </a>
                            )}
                            <button
                              onClick={() => setDetailRec(rec)}
                              className="text-xs font-bold text-purple-800 hover:text-purple-950"
                            >
                              Detaylar →
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
              </div>
            </section>
          </div>
        )}

        {/* ==================== 2. DUYGU ANALİZİ ==================== */}
        {activePage === 'analyze' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">Duygu Analizi</h1>
                <p className="text-sm text-purple-800 mt-1">
                  Gününün nasıl geçtiğini özgürce yaz; sana yargılamayan, destekleyici bir özet ve öneriler sunalım.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-purple-100 text-purple-900 border border-purple-200">
                <Sparkles className="w-3.5 h-3.5 text-pink-600" aria-hidden="true" />{' '}
                {user.analysisMode === 'local'
                  ? 'Sadece Yerel Analiz (Çevrimdışı)'
                  : 'Gemini AI Aktif (Sunucu Korumalı)'}
              </span>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm">
              <label htmlFor="analyze-textarea" className="block text-sm font-bold text-purple-950 mb-2">
                Bugün neler yaşadın, nasıl hissediyorsun?
              </label>
              <textarea
                id="analyze-textarea"
                rows={4}
                value={homeText}
                onChange={e => setHomeText(e.target.value)}
                placeholder="Örnek: Bugün işler üst üste geldi ve biraz bunaldım. Yine de akşam yürüyüşe çıkınca nefes alabildim."
                className="w-full rounded-2xl border border-purple-100 bg-purple-50/40 p-4 text-sm text-purple-950 placeholder:text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-300 focus:bg-white"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Analiz modu seçimi">
                    <button
                      type="button"
                      onClick={() => setUser(prev => ({ ...prev, analysisMode: 'ai' }))}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                        user.analysisMode !== 'local'
                          ? 'bg-purple-700 text-white border-purple-700'
                          : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
                      }`}
                    >
                      ✨ Gemini AI
                    </button>
                    <button
                      type="button"
                      onClick={() => setUser(prev => ({ ...prev, analysisMode: 'local' }))}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                        user.analysisMode === 'local'
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
                      }`}
                    >
                      🔒 Sadece Yerel Analiz
                    </button>
                  </div>
                  <p className="text-xs text-purple-800">
                    Duygumca bir terapi veya teşhis uygulaması değildir.{' '}
                    {user.analysisMode === 'local'
                      ? 'Yerel modda metnin tarayıcıdan dışarı çıkmaz.'
                      : 'Gemini AI modunda yazdığın metin analiz için Google Gemini’ye gönderilir.'}
                  </p>
                </div>
                <button
                  onClick={() => runAnalysis(homeText, homeEmotion)}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-60"
                >
                  {isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {isAnalyzing ? 'Analiz ediliyor...' : 'Duygularımı analiz et'}
                </button>
              </div>
            </div>

            {isAnalyzing && (
              <div className="bg-white rounded-3xl p-10 border border-purple-100 text-center">
                <RefreshCw className="w-8 h-8 text-purple-800 animate-spin mx-auto mb-3" />
                <p className="font-semibold text-purple-900">Yazdıkların empatik bir dille değerlendiriliyor...</p>
                <p className="text-xs text-purple-800 mt-1">
                  {user.analysisMode === 'local'
                    ? 'Sadece Yerel Analiz motoru çalışıyor (veriler tarayıcıda kalır)'
                    : 'Gemini AI (sunucu korumalı) ile derin analiz yapılıyor'}
                </p>
              </div>
            )}

            {!isAnalyzing && analysisResult && (
              <div className="space-y-6">
                {/* 1. ÖNCELİK (KRİTİK): Kriz / Güvenlik Destek Kutusu (Önerilerden Önce) */}
                {analysisResult.isCrisis && (
                  <div
                    role="alert"
                    className="bg-rose-50 border-2 border-rose-300 rounded-3xl p-6 sm:p-7 text-rose-950 shadow-sm space-y-4"
                  >
                    <div className="flex items-start gap-3">
                      <ShieldAlert className="w-7 h-7 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="space-y-2">
                        <h2 className="font-extrabold text-lg sm:text-xl text-rose-950">
                          Senin İçin Buradayız — Destek Almak Güçlü Bir Adımdır
                        </h2>
                        <p className="text-sm sm:text-base leading-relaxed font-medium text-rose-950">
                          Şu an zor bir dönemden geçiyor olabilirsin; bunu güvendiğin biriyle ya da bir uzmanla konuşmak iyi gelebilir.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="bg-white rounded-2xl p-4 border border-rose-200 flex items-start gap-3">
                        <Building2 className="w-5 h-5 text-purple-800 shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="text-xs sm:text-sm">
                          <span className="font-bold text-purple-950 block">
                            Üniversite Psikolojik Danışma ve Rehberlik (PDR) Merkezi
                          </span>
                          {user.pdrContact && user.pdrContact.trim() ? (
                            <span className="text-purple-900 block mt-0.5">{user.pdrContact}</span>
                          ) : (
                            <span className="text-purple-900 block mt-0.5">
                              Üniversitenin PDR bilgisini Profil’den ekleyebilirsin.
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => navigateTo('profile')}
                            className="mt-1.5 text-xs font-bold text-purple-800 underline hover:text-purple-950"
                          >
                            {user.pdrContact && user.pdrContact.trim() ? 'Kurum bilgisini düzenle' : 'Profil’den PDR bilgisi ekle'}
                          </button>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl p-4 border border-rose-200 flex items-start gap-3">
                        <PhoneCall className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="text-xs sm:text-sm">
                          <span className="font-bold text-rose-950 block">Acil Durumlar İçin</span>
                          <a
                            href="tel:112"
                            className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 rounded-full bg-rose-700 text-white font-bold text-xs hover:bg-rose-800"
                          >
                            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" /> 112 Acil Çağrı Merkezi
                          </a>
                          <span className="block text-[11px] text-rose-900 mt-1">
                            7/24 ücretsiz acil yardım hattı
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. ÖNCELİK: Seçilen Duygu ile Metin Analizi Çelişkisi Diyaloğu (Kriz anında gösterilmez) */}
                {analysisResult.hasConflict && !analysisResult.conflictResolved && !analysisResult.isCrisis && (
                  <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 sm:p-6 text-amber-950 space-y-3">
                    <p className="text-sm sm:text-base font-bold">
                      Seçtiğin duygu ile yazdıkların biraz farklı görünüyor. Şu an sana hangisi daha yakın geliyor?
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => resolveAnalysisConflict(analysisResult.selectedEmotion)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-amber-300 text-sm font-bold text-purple-950 hover:bg-amber-100 transition-colors"
                      >
                        <span role="img" aria-hidden="true">{getEmotionMeta(analysisResult.selectedEmotion).emoji}</span>
                        Senin Seçimin: {analysisResult.selectedEmotion}
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveAnalysisConflict(analysisResult.textEmotion)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-purple-700 text-white text-sm font-bold hover:bg-purple-800 transition-colors"
                      >
                        <span role="img" aria-hidden="true">{getEmotionMeta(analysisResult.textEmotion).emoji}</span>
                        Metinden Çıkan Duygu: {analysisResult.textEmotion}
                      </button>
                    </div>
                  </div>
                )}

                {/* Analiz Özet Kartı */}
                <div className="bg-gradient-to-br from-purple-50 via-white to-pink-50 rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6">
                  {/* 2. Öncelik: "Senin Seçimin" (yalnızca seçim yapıldıysa gösterilir) vs "Metinden Çıkan Duygu" */}
                  {!analysisResult.isCrisis && (
                  <div className={`grid grid-cols-1 sm:grid-cols-2 ${analysisResult.selectedEmotion ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4`}>
                    {analysisResult.selectedEmotion && (
                      <div className="bg-white rounded-2xl p-4 border border-purple-100">
                        <span className="text-xs font-bold text-purple-800 block mb-1">Senin Seçimin</span>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl" role="img" aria-label={analysisResult.selectedEmotion}>
                            {getEmotionMeta(analysisResult.selectedEmotion).emoji}
                          </span>
                          <span className="text-lg font-extrabold text-purple-950">{analysisResult.selectedEmotion}</span>
                        </div>
                      </div>
                    )}

                    <div className="bg-white rounded-2xl p-4 border border-purple-100">
                      <span className="text-xs font-bold text-purple-800 block mb-1">Metinden Çıkan Duygu</span>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl" role="img" aria-label={analysisResult.textEmotion}>
                          {getEmotionMeta(analysisResult.textEmotion).emoji}
                        </span>
                        <span className="text-lg font-extrabold text-purple-950">{analysisResult.textEmotion}</span>
                      </div>
                      {analysisResult.nuanceLabel && (
                        <span className="inline-block text-[11px] font-bold text-pink-800 bg-pink-50 border border-pink-200 px-2 py-0.5 rounded-full mt-1.5">
                          {analysisResult.nuanceLabel}
                        </span>
                      )}
                      {!analysisResult.textHasSignal && (
                        <span className="text-[11px] text-purple-800 block mt-1">Belirgin anahtar kelime saptanmadı</span>
                      )}
                    </div>

                    <div className="bg-white rounded-2xl p-4 border border-purple-100">
                      <span className="text-xs font-bold text-purple-800 block mb-1">İkincil Duygular</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {analysisResult.secondary.length > 0 ? (
                          analysisResult.secondary.map(s => (
                            <span key={s} className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getEmotionMeta(s).badge}`}>
                              <span role="img" aria-hidden="true">{getEmotionMeta(s).emoji}</span> {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-purple-800">Belirgin ikincil duygu yok</span>
                        )}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-4 border border-purple-100">
                      <span className="text-xs font-bold text-purple-800 block mb-1">
                        Tahmini Yoğunluk ({analysisResult.dominant})
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-extrabold text-purple-950">{analysisResult.intensity}</span>
                        <span className="text-sm text-purple-800">/ 10</span>
                      </div>
                      <div className="w-full h-2 bg-purple-100 rounded-full mt-2 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-600 to-pink-500"
                          style={{ width: `${analysisResult.intensity * 10}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  )}

                  {/* 3. ÖNCELİK: Şeffaf Analiz ve Anahtar Kelime Vurgulama */}
                  <div className="bg-white/90 rounded-2xl p-4 sm:p-5 border border-purple-100 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-purple-950">Bu sonuca şu ifadeler etki etti:</h3>
                      <span className="text-[11px] font-semibold text-purple-800 bg-purple-50 px-2.5 py-1 rounded-full">
                        {analysisResult.engine && analysisResult.engine.startsWith('gemini-api')
                          ? 'Şeffaf Analiz · Gemini AI'
                          : 'Şeffaf Analiz · Otomatik Analiz'}
                      </span>
                    </div>

                    <p className="text-sm text-purple-950 leading-relaxed bg-purple-50/50 p-3.5 rounded-xl border border-purple-100">
                      {getHighlightedTextParts(analysisResult.originalText, analysisResult.matchedKeywords).map((part, idx) =>
                        part.isMatch ? (
                          <mark
                            key={idx}
                            title={`Etkilediği kategori: ${part.emotion}`}
                            className="bg-amber-200 text-purple-950 px-1 py-0.5 rounded font-bold mx-0.5"
                          >
                            {part.text}
                          </mark>
                        ) : (
                          <React.Fragment key={idx}>{part.text}</React.Fragment>
                        )
                      )}
                    </p>

                    {analysisResult.matchedKeywords.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {analysisResult.matchedKeywords.map((kw, idx) => (
                          <span
                            key={`${kw.word}-${idx}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-200"
                          >
                            “{kw.word}” → {kw.emotion}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-purple-800">
                        Metinde doğrudan sözlük eşleşmesi bulunmadığı için seçili duygu referans alındı.
                      </p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-purple-950 mb-2">Empatik Özet</h3>
                    <p className="text-purple-950 leading-relaxed bg-white/85 p-4 rounded-2xl border border-purple-100">
                      {analysisResult.summary}
                    </p>
                    {!analysisResult.isCrisis && analysisResult.microStep && (
                      <div className="mt-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 p-3.5 text-xs sm:text-sm text-emerald-950 flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          <strong>Küçük Adım Önerisi:</strong> {analysisResult.microStep}
                        </span>
                      </div>
                    )}

                    {/* Derin Farkındalık, Düşünce Örüntüsü, İhtiyaçlar ve Öz-Yansıtma */}
                    {!analysisResult.isCrisis &&
                      (analysisResult.cognitivePattern ||
                        analysisResult.emotionalNeeds?.length > 0 ||
                        analysisResult.reflectionQuestion) && (
                        <div className="mt-4 rounded-2xl bg-white/95 border border-purple-200 p-4 sm:p-5 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-extrabold uppercase tracking-wide text-purple-900">
                              Derin Farkındalık ve Duygusal İhtiyaçlar
                            </h4>
                            <span className="text-[11px] font-semibold text-purple-800 bg-purple-50 px-2.5 py-0.5 rounded-full">
                              Tanı Değildir · Öz-Farkındalık
                            </span>
                          </div>

                          {analysisResult.cognitivePattern && (
                            <p className="text-xs sm:text-sm text-purple-950 leading-relaxed">
                              <strong className="text-purple-900">Farkındalık Yansıması:</strong> {analysisResult.cognitivePattern}
                            </p>
                          )}

                          {analysisResult.emotionalNeeds?.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-bold text-purple-900 mr-1">Öne Çıkan İhtiyaçlar:</span>
                              {analysisResult.emotionalNeeds.map((need, idx) => (
                                <span
                                  key={idx}
                                  className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-100 text-purple-950"
                                >
                                  {need}
                                </span>
                              ))}
                            </div>
                          )}

                          {analysisResult.reflectionQuestion && (
                            <div className="rounded-xl bg-purple-50/70 border border-purple-100 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="text-xs sm:text-sm text-purple-950">
                                <strong className="block text-purple-900 mb-0.5">Öz-Yansıtma Sorusu:</strong>
                                “{analysisResult.reflectionQuestion}”
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingEntryId(null);
                                  setJournalForm({
                                    title: analysisResult.suggestedTitle || `${analysisResult.dominant} Yansıması`,
                                    date: getDaysAgo(0),
                                    emotion: analysisResult.dominant,
                                    intensity: analysisResult.intensity,
                                    text: `Soru: ${analysisResult.reflectionQuestion}\n\nCevabım: `,
                                    tags: (analysisResult.suggestedTags || []).join(', '),
                                  });
                                  navigateTo('journal');
                                }}
                                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-purple-700 text-white text-xs font-bold hover:bg-purple-800 transition-colors"
                              >
                                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" /> Bu Soruyla Günlük Yaz
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={saveAnalysisToJournal}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 transition-colors"
                    >
                      <Bookmark className="w-4 h-4" aria-hidden="true" /> Günlüğüme kaydet
                    </button>
                    {!analysisResult.isCrisis && (
                      <button
                        onClick={() => {
                          setDiscoverMood(analysisResult.dominant);
                          navigateTo('discover');
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-pink-100 text-pink-900 text-sm font-semibold hover:bg-pink-200 transition-colors"
                      >
                        <Compass className="w-4 h-4" aria-hidden="true" /> Önerileri görüntüle
                      </button>
                    )}
                    <button
                      onClick={() => runAnalysis(homeText, homeEmotion, true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-purple-900 border border-purple-200 text-sm font-semibold hover:bg-purple-50 transition-colors"
                    >
                      <RefreshCw className="w-4 h-4" aria-hidden="true" /> Yeniden analiz et
                    </button>
                  </div>
                </div>

                {/* Duyguya Özel Öneriler (Kriz durumunda gizlenir; Keşfet ile birebir aynı filtreyi kullanır) */}
                {!analysisResult.isCrisis && (
                  <div>
                    <h3 className="text-lg font-bold text-purple-950 mb-3">
                      Sana İyi Gelebilecek Öneriler ({analysisResult.dominant})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {rankRecommendations(
                        INITIAL_RECOMMENDATIONS.filter(r => r.mood === analysisResult.dominant),
                        { favorites, entries, targetMood: analysisResult.dominant }
                      ).map(rec => {
                        const cat = CATEGORIES.find(c => c.id === rec.category) || CATEGORIES[0];
                        const CatIcon = cat.icon;
                        const isFav = favorites.includes(rec.id);
                        return (
                          <div key={rec.id} className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-800">
                                <CatIcon className="w-4 h-4" aria-hidden="true" /> {cat.label}
                              </span>
                              <button
                                onClick={() => toggleFavorite(rec.id)}
                                aria-label={isFav ? `${rec.title} önerisini favorilerden çıkar` : `${rec.title} önerisini favorilere ekle`}
                                className={`p-1.5 rounded-full ${isFav ? 'text-pink-700 bg-pink-50' : 'text-purple-700 hover:text-pink-600'}`}
                              >
                                <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                              </button>
                            </div>
                            <h4 className="font-bold text-purple-950">{rec.title}</h4>
                            <p className="text-sm text-purple-900 mt-1 mb-3 flex-1">{rec.shortDesc}</p>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-purple-800">{rec.duration}</span>
                              <div className="flex items-center gap-3">
                                {rec.externalUrl && (
                                  <a
                                    href={rec.externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-bold text-pink-700 hover:underline"
                                  >
                                    {rec.platform || 'Aç'} <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                  </a>
                                )}
                                <button
                                  onClick={() => setDetailRec(rec)}
                                  className="text-xs font-bold text-purple-800 hover:underline"
                                >
                                  Detayı gör
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== 3. DUYGU GÜNLÜĞÜM ==================== */}
        {activePage === 'journal' && (
          <div className="max-w-3xl mx-auto space-y-6">
            {pinConfig.enabled && !isJournalUnlocked ? (
              <div className="bg-white rounded-3xl p-8 border border-purple-100 shadow-sm text-center max-w-md mx-auto space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center mx-auto">
                  <Lock className="w-7 h-7" aria-hidden="true" />
                </div>
                <h1 className="text-2xl font-extrabold text-purple-950">Günlük Kilitli</h1>
                <p className="text-sm text-purple-800">
                  Duygu Günlüğüm ve Geçmiş kayıtlarına erişmek için 4 haneli PIN kodunu gir.
                </p>
                <form onSubmit={handlePinUnlock} className="space-y-3">
                  <label htmlFor="pin-unlock-journal" className="sr-only">4 Haneli PIN Kodu</label>
                  <input
                    id="pin-unlock-journal"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinUnlockInput}
                    onChange={e => {
                      setPinUnlockInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setPinUnlockError('');
                    }}
                    placeholder="••••"
                    className="w-40 mx-auto block text-center tracking-[0.6em] text-xl font-extrabold rounded-2xl border border-purple-200 bg-purple-50/50 px-4 py-3 text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                  {pinUnlockError && <p className="text-xs font-semibold text-rose-700">{pinUnlockError}</p>}
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-purple-700 text-white text-sm font-bold hover:bg-purple-800"
                  >
                    <Unlock className="w-4 h-4" aria-hidden="true" /> Kilidi Aç
                  </button>
                </form>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">
                      {editingEntryId ? 'Günlük Kaydını Düzenle' : 'Duygu Günlüğüm'}
                    </h1>
                    <p className="text-sm text-purple-800 mt-1">
                      Duygularını ve gün içindeki küçük notlarını güvenle kaydet. Kayıtların yalnızca senin tarayıcında saklanır.
                    </p>
                  </div>
                  {pinConfig.enabled && (
                    <button
                      type="button"
                      onClick={() => setIsJournalUnlocked(false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-purple-100 text-purple-900 text-xs font-bold hover:bg-purple-200"
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" /> Kilitle
                    </button>
                  )}
                </div>

            <form onSubmit={handleJournalSubmit} noValidate className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="j-title" className="block text-sm font-bold text-purple-950 mb-1.5">
                    Başlık <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="j-title"
                    type="text"
                    value={journalForm.title}
                    onChange={e => setJournalForm({ ...journalForm, title: e.target.value })}
                    placeholder="Örn: Sahilde sakin bir akşam"
                    className={`w-full rounded-2xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 ${
                      journalErrors.title ? 'border-rose-400 bg-rose-50/40' : 'border-purple-200 bg-purple-50/30'
                    }`}
                  />
                  {journalErrors.title && <p className="text-xs text-rose-600 mt-1">{journalErrors.title}</p>}
                </div>

                <div>
                  <label htmlFor="j-date" className="block text-sm font-bold text-purple-950 mb-1.5">
                    Tarih <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="j-date"
                    type="date"
                    value={journalForm.date}
                    onChange={e => setJournalForm({ ...journalForm, date: e.target.value })}
                    className={`w-full rounded-2xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 ${
                      journalErrors.date ? 'border-rose-400 bg-rose-50/40' : 'border-purple-200 bg-purple-50/30'
                    }`}
                  />
                  {journalErrors.date && <p className="text-xs text-rose-600 mt-1">{journalErrors.date}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="j-emotion" className="block text-sm font-bold text-purple-950 mb-1.5">
                    Duygu
                  </label>
                  <select
                    id="j-emotion"
                    value={journalForm.emotion}
                    onChange={e => setJournalForm({ ...journalForm, emotion: e.target.value })}
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  >
                    {EMOTIONS.map(e => (
                      <option key={e.id} value={e.id}>
                        {e.emoji} {e.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="j-intensity" className="flex justify-between text-sm font-bold text-purple-950 mb-1.5">
                    <span>Duygu Yoğunluğu</span>
                    <span className="text-purple-600">{journalForm.intensity} / 10</span>
                  </label>
                  <input
                    id="j-intensity"
                    type="range"
                    min="1"
                    max="10"
                    value={journalForm.intensity}
                    onChange={e => setJournalForm({ ...journalForm, intensity: e.target.value })}
                    className="w-full accent-purple-600 mt-2"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="j-text" className="block text-sm font-bold text-purple-950">
                    Günlük Metni <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleJournalAISuggest}
                    disabled={isSuggestingJournal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-100 text-purple-900 text-xs font-bold hover:bg-purple-200 transition-colors disabled:opacity-60"
                  >
                    {isSuggestingJournal ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-pink-600" aria-hidden="true" />
                    )}
                    {isSuggestingJournal ? 'AI Öneriyor...' : 'AI ile Başlık, Duygu & Etiket Öner'}
                  </button>
                </div>
                <textarea
                  id="j-text"
                  rows={5}
                  value={journalForm.text}
                  onChange={e => setJournalForm({ ...journalForm, text: e.target.value })}
                  placeholder="Bugün seni ne mutlu etti, ne zorladı? İstediğin kadar yazabilirsin..."
                  className={`w-full rounded-2xl border p-4 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 ${
                    journalErrors.text ? 'border-rose-400 bg-rose-50/40' : 'border-purple-200 bg-purple-50/30'
                  }`}
                />
                {journalErrors.text && <p className="text-xs text-rose-600 mt-1">{journalErrors.text}</p>}
              </div>

              <div>
                <label htmlFor="j-tags" className="block text-sm font-bold text-purple-950 mb-1.5">
                  Etiketler (virgülle ayırın)
                </label>
                <input
                  id="j-tags"
                  type="text"
                  value={journalForm.tags}
                  onChange={e => setJournalForm({ ...journalForm, tags: e.target.value })}
                  placeholder="Örn: yürüyüş, kampüs, kahve"
                  className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 shadow-sm transition-colors"
                >
                  <Check className="w-4 h-4" />
                  {editingEntryId ? 'Değişiklikleri Kaydet' : 'Günlüğe Kaydet'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingEntryId(null);
                    setJournalForm({ title: '', date: getDaysAgo(0), emotion: 'Mutlu', intensity: 7, text: '', tags: '' });
                    setJournalErrors({});
                    addToast('Form temizlendi.', 'info');
                  }}
                  className="px-5 py-3 rounded-full text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors"
                >
                  İptal / Temizle
                </button>
              </div>
            </form>
              </>
            )}
          </div>
        )}

        {/* ==================== 4. GEÇMİŞ KAYITLARIM ==================== */}
        {activePage === 'past' && (
          <div className="space-y-6">
            {pinConfig.enabled && !isJournalUnlocked ? (
              <div className="bg-white rounded-3xl p-8 border border-purple-100 shadow-sm text-center max-w-md mx-auto space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center mx-auto">
                  <Lock className="w-7 h-7" aria-hidden="true" />
                </div>
                <h1 className="text-2xl font-extrabold text-purple-950">Geçmiş Kayıtlar Kilitli</h1>
                <p className="text-sm text-purple-800">
                  Geçmiş günlük kayıtlarını görüntülemek için 4 haneli PIN kodunu gir.
                </p>
                <form onSubmit={handlePinUnlock} className="space-y-3">
                  <label htmlFor="pin-unlock-past" className="sr-only">4 Haneli PIN Kodu</label>
                  <input
                    id="pin-unlock-past"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinUnlockInput}
                    onChange={e => {
                      setPinUnlockInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setPinUnlockError('');
                    }}
                    placeholder="••••"
                    className="w-40 mx-auto block text-center tracking-[0.6em] text-xl font-extrabold rounded-2xl border border-purple-200 bg-purple-50/50 px-4 py-3 text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                  {pinUnlockError && <p className="text-xs font-semibold text-rose-700">{pinUnlockError}</p>}
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-purple-700 text-white text-sm font-bold hover:bg-purple-800"
                  >
                    <Unlock className="w-4 h-4" aria-hidden="true" /> Kilidi Aç
                  </button>
                </form>
              </div>
            ) : (
              <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">Geçmiş Kayıtlarım</h1>
                <p className="text-sm text-purple-800 mt-1">
                  Toplam {entries.length} kayıt bulundu. Özel kayıtlarınız izniniz olmadan paylaşılmaz.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingEntryId(null);
                  navigateTo('journal');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 shadow-sm"
              >
                <Plus className="w-4 h-4" /> Yeni Kayıt
              </button>
            </div>

            {/* Arama ve Filtre Çubuğu */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-purple-700 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={pastSearch}
                  onChange={e => setPastSearch(e.target.value)}
                  placeholder="Başlık, metin, duygu veya etiket ara..."
                  aria-label="Geçmiş kayıtlarda ara"
                  className="w-full pl-10 pr-10 py-2.5 rounded-2xl border border-purple-100 bg-purple-50/40 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
                {pastSearch && (
                  <button
                    onClick={() => setPastSearch('')}
                    aria-label="Aramayı temizle"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-700 hover:text-purple-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="md:col-span-3">
                <select
                  value={pastEmotionFilter}
                  onChange={e => setPastEmotionFilter(e.target.value)}
                  aria-label="Duyguya göre filtrele"
                  className="w-full py-2.5 px-3 rounded-2xl border border-purple-100 bg-purple-50/40 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                >
                  <option value="Tümü">Tüm Duygular</option>
                  {EMOTIONS.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.emoji} {e.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <select
                  value={pastSort}
                  onChange={e => setPastSort(e.target.value)}
                  aria-label="Tarihe göre sırala"
                  className="w-full py-2.5 px-3 rounded-2xl border border-purple-100 bg-purple-50/40 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                >
                  <option value="newest">En Yeni Tarihli</option>
                  <option value="oldest">En Eski Tarihli</option>
                </select>
              </div>
            </div>

            {/* Kayıt Listesi */}
            {filteredPastEntries.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 border border-purple-100 text-center">
                <History className="w-10 h-10 text-purple-700 mx-auto mb-3" />
                <h3 className="font-bold text-purple-950 mb-1">Kayıt bulunamadı</h3>
                <p className="text-sm text-purple-800 mb-4">
                  Arama veya filtre kriterlerinize uygun bir günlük kaydı yok.
                </p>
                <button
                  onClick={() => {
                    setPastSearch('');
                    setPastEmotionFilter('Tümü');
                  }}
                  className="px-5 py-2 rounded-full text-sm font-semibold bg-purple-100 text-purple-800 hover:bg-purple-200"
                >
                  Filtreleri Temizle
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPastEntries.map(entry => {
                  const meta = getEmotionMeta(entry.emotion);
                  return (
                    <article
                      key={entry.id}
                      className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm hover:shadow-md transition-shadow flex flex-col"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${meta.badge}`}>
                          {meta.emoji} {entry.emotion} · {entry.intensity}/10
                        </span>
                        <span className="text-xs text-purple-800 font-medium flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {formatDateTR(entry.date)}
                        </span>
                      </div>
                      <h3 className="font-bold text-lg text-purple-950 mb-1.5">{entry.title}</h3>
                      <p className="text-sm text-purple-900 line-clamp-2 mb-3 flex-1">{entry.text}</p>
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {(entry.tags || []).map(tag => (
                          <span key={tag} className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700">
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-purple-50">
                        <span className="text-[11px] text-purple-700 font-semibold">{entry.source || 'Günlük'}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setDetailEntry(entry)}
                            className="p-2 rounded-full text-purple-600 hover:bg-purple-50"
                            aria-label="Detayı görüntüle"
                            title="Detay"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => startEditEntry(entry)}
                            className="p-2 rounded-full text-purple-600 hover:bg-purple-50"
                            aria-label="Kaydı düzenle"
                            title="Düzenle"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => requestDeleteEntry(entry)}
                            className="p-2 rounded-full text-rose-500 hover:bg-rose-50"
                            aria-label="Kaydı sil"
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Günlük Detay Modalı */}
            {detailEntry && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-purple-950/30 backdrop-blur-sm p-4"
                role="dialog"
                aria-modal="true"
                onClick={() => setDetailEntry(null)}
              >
                <div
                  className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-purple-100 relative"
                  onClick={e => e.stopPropagation()}
                >
                  <button
                    onClick={() => setDetailEntry(null)}
                    aria-label="Kapat"
                    className="absolute top-5 right-5 p-2 rounded-full text-purple-800 hover:bg-purple-50"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getEmotionMeta(detailEntry.emotion).badge}`}>
                      {getEmotionMeta(detailEntry.emotion).emoji} {detailEntry.emotion} ({detailEntry.intensity}/10)
                    </span>
                    <span className="text-xs text-purple-800">{formatDateTR(detailEntry.date)}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-purple-950 mb-4 pr-8">{detailEntry.title}</h3>
                  <p className="text-purple-900/85 leading-relaxed whitespace-pre-line mb-5 bg-purple-50/50 p-4 rounded-2xl">
                    {detailEntry.text}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-purple-600 mb-6">
                    <Lock className="w-3.5 h-3.5" /> Özel kayıt — yalnızca sizin cihazınızda görünür.
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => startEditEntry(detailEntry)}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700"
                    >
                      <Edit3 className="w-4 h-4" /> Düzenle
                    </button>
                    <button
                      onClick={() => requestDeleteEntry(detailEntry)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-rose-50 text-rose-700 text-sm font-semibold hover:bg-rose-100"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" /> Sil
                    </button>
                  </div>
                </div>
              </div>
            )}
              </>
            )}
          </div>
        )}

        {/* ==================== 5. KEŞFET ==================== */}
        {activePage === 'discover' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">Keşfet</h1>
              <p className="text-sm text-purple-800 mt-1">
                Ruh hâline uygun müzik, film, aktivite ve öz bakım önerileri ara; dilersen günlüklerinde de arama yap.
              </p>
            </div>

            {/* Arama ve Çoklu Filtre */}
            <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-4">
              <form onSubmit={handleDiscoverSearchSubmit} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-purple-700 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={discoverQuery}
                    onChange={e => setDiscoverQuery(e.target.value)}
                    placeholder="Müzik, film, aktivite, duygu veya günlük kaydı ara..."
                    aria-label="Sitede ara"
                    className="w-full pl-10 pr-10 py-3 rounded-2xl border border-purple-100 bg-purple-50/40 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                  {discoverQuery && (
                    <button
                      type="button"
                      onClick={() => setDiscoverQuery('')}
                      aria-label="Aramayı temizle"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-700 hover:text-purple-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors shrink-0"
                >
                  Ara
                </button>
                <button
                  type="button"
                  onClick={handleDiscoverAIMatch}
                  disabled={isMatchingDiscover}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-pink-100 text-pink-900 text-sm font-bold hover:bg-pink-200 transition-colors shrink-0 disabled:opacity-60"
                >
                  {isMatchingDiscover ? (
                    <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-pink-700" aria-hidden="true" />
                  )}
                  {isMatchingDiscover ? 'Eşleştiriliyor...' : 'AI ile Eşleştir'}
                </button>
              </form>

              {discoverAIMatch && (
                <div className="rounded-2xl bg-purple-50 border border-purple-200 px-4 py-2.5 text-xs text-purple-950 flex items-center justify-between gap-2">
                  <span>
                    <Sparkles className="w-3.5 h-3.5 inline mr-1 text-pink-600" aria-hidden="true" />
                    <strong>Gemini AI Eşleştirmesi ({discoverAIMatch.mood}):</strong> {discoverAIMatch.reason}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDiscoverAIMatch(null)}
                    aria-label="AI eşleştirme bilgisini kapat"
                    className="text-purple-800 hover:text-purple-950 font-bold"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {searchHistory.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-purple-800 font-medium">Arama geçmişi:</span>
                  {searchHistory.map(h => (
                    <button
                      key={h}
                      onClick={() => setDiscoverQuery(h)}
                      className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 hover:bg-purple-100"
                    >
                      {h}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setSearchHistory([]);
                      addToast('Arama geçmişi temizlendi.', 'info');
                    }}
                    className="text-rose-500 hover:underline ml-auto font-semibold"
                  >
                    Geçmişi temizle
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-purple-50">
                <select
                  value={discoverCategory}
                  onChange={e => setDiscoverCategory(e.target.value)}
                  aria-label="Kategoriye göre filtrele"
                  className="py-2 px-3 rounded-xl border border-purple-100 bg-purple-50/30 text-sm"
                >
                  <option value="Tümü">Kategori: Tümü</option>
                  {CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>{c.id}</option>
                  ))}
                </select>
                <select
                  value={discoverMood}
                  onChange={e => setDiscoverMood(e.target.value)}
                  aria-label="Ruh hâline göre filtrele"
                  className="py-2 px-3 rounded-xl border border-purple-100 bg-purple-50/30 text-sm"
                >
                  <option value="Tümü">Ruh Hâli: Tümü</option>
                  {EMOTIONS.map(e => (
                    <option key={e.id} value={e.id}>{e.emoji} {e.label}</option>
                  ))}
                </select>
                <select
                  value={discoverDuration}
                  onChange={e => setDiscoverDuration(e.target.value)}
                  aria-label="Süreye göre filtrele"
                  className="py-2 px-3 rounded-xl border border-purple-100 bg-purple-50/30 text-sm"
                >
                  <option value="Tümü">Süre: Tümü</option>
                  <option value="Kısa">Kısa (≤ 20 dk)</option>
                  <option value="Orta">Orta (21–60 dk)</option>
                  <option value="Uzun">Uzun (60+ dk)</option>
                </select>
                <select
                  value={discoverType}
                  onChange={e => setDiscoverType(e.target.value)}
                  aria-label="Türe göre filtrele"
                  className="py-2 px-3 rounded-xl border border-purple-100 bg-purple-50/30 text-sm"
                >
                  {discoverTypes.map(t => (
                    <option key={t} value={t}>{t === 'Tümü' ? 'Tür: Tümü' : t}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Günlük Kayıtlarında Eşleşen Sonuçlar (Arama Varsa) */}
            {discoverQuery.trim() && matchingJournalInDiscover.length > 0 && (
              <div className="bg-pink-50/60 border border-pink-100 rounded-3xl p-5">
                <h2 className="text-sm font-bold text-purple-950 mb-3">
                  Günlük Kayıtlarında Eşleşenler ({matchingJournalInDiscover.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matchingJournalInDiscover.map(e => (
                    <button
                      key={e.id}
                      onClick={() => {
                        setDetailEntry(e);
                        navigateTo('past');
                      }}
                      className="text-left bg-white p-3.5 rounded-2xl border border-pink-100 hover:shadow-xs"
                    >
                      <span className="font-bold text-sm text-purple-950 block">{e.title}</span>
                      <span className="text-xs text-purple-800 line-clamp-1">{e.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Öneri Kartları */}
            {filteredRecs.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 border border-purple-100 text-center">
                <Compass className="w-10 h-10 text-purple-700 mx-auto mb-3" />
                <h3 className="font-bold text-purple-950 mb-1">Sonuç bulunamadı</h3>
                <p className="text-sm text-purple-800 mb-4">
                  Seçtiğiniz filtrelere veya arama terimine uygun bir öneri bulunamadı.
                </p>
                <button
                  onClick={() => {
                    setDiscoverQuery('');
                    setDiscoverCategory('Tümü');
                    setDiscoverMood('Tümü');
                    setDiscoverDuration('Tümü');
                    setDiscoverType('Tümü');
                  }}
                  className="px-5 py-2 rounded-full text-sm font-semibold bg-purple-100 text-purple-800 hover:bg-purple-200"
                >
                  Tüm Filtreleri Sıfırla
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredRecs.map(rec => {
                  const isFav = favorites.includes(rec.id);
                  const emo = getEmotionMeta(rec.mood);
                  const cat = CATEGORIES.find(c => c.id === rec.category) || CATEGORIES[0];
                  const CatIcon = cat.icon;
                  return (
                    <article
                      key={rec.id}
                      className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm hover:shadow-md transition-all flex flex-col"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-purple-50 text-purple-700">
                          <CatIcon className="w-3.5 h-3.5" /> {rec.category}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => shareRecommendation(rec)}
                            aria-label="Öneriyi paylaş"
                            className="p-2 rounded-full text-purple-700 hover:bg-purple-50 hover:text-purple-700"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toggleFavorite(rec.id)}
                            aria-label={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                            className={`p-2 rounded-full transition-colors ${
                              isFav ? 'bg-pink-100 text-pink-600' : 'text-purple-700 hover:bg-pink-50 hover:text-pink-500'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-bold text-lg text-purple-950 mb-1.5">{rec.title}</h3>
                      <p className="text-sm text-purple-900 mb-4 flex-1">{rec.shortDesc}</p>
                      <div className="flex items-center justify-between pt-3 border-t border-purple-50">
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${emo.badge}`}>
                          {emo.emoji} {rec.mood}
                        </span>
                        <button
                          onClick={() => setDetailRec(rec)}
                          className="text-xs font-bold text-purple-700 hover:text-purple-950"
                        >
                          Detay & Öneri →
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== 6. FAVORİLERİM ==================== */}
        {activePage === 'favorites' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">Favorilerim</h1>
                <p className="text-sm text-purple-800 mt-1">
                  Beğendiğin müzik, film, aktivite ve öz bakım önerileri burada toplanır.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['Tümü', ...CATEGORIES.map(c => c.id)].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFavCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      favCategory === cat
                        ? 'bg-purple-700 text-white'
                        : 'bg-white text-purple-700 border border-purple-200 hover:bg-purple-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {favItems.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 border border-purple-100 text-center">
                <Heart className="w-10 h-10 text-pink-300 mx-auto mb-3" />
                <h3 className="font-bold text-purple-950 mb-1">Henüz favori içeriğiniz yok</h3>
                <p className="text-sm text-purple-800 mb-4">
                  Keşfet sayfasından beğendiğiniz içeriklere kalp ikonuna tıklayarak ekleyebilirsiniz.
                </p>
                <button
                  onClick={() => navigateTo('discover')}
                  className="px-6 py-2.5 rounded-full text-sm font-semibold bg-purple-600 text-white hover:bg-purple-700"
                >
                  Keşfet’e Git
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {favItems.map(rec => {
                  const cat = CATEGORIES.find(c => c.id === rec.category) || CATEGORIES[0];
                  const CatIcon = cat.icon;
                  return (
                    <article key={rec.id} className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex flex-col">
                      <div className="flex items-center justify-between mb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-purple-50 text-purple-700">
                          <CatIcon className="w-3.5 h-3.5" /> {rec.category}
                        </span>
                        <button
                          onClick={() => toggleFavorite(rec.id)}
                          className="text-xs font-semibold text-rose-500 hover:bg-rose-50 px-3 py-1 rounded-full inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Çıkar
                        </button>
                      </div>
                      <h3 className="font-bold text-lg text-purple-950 mb-1">{rec.title}</h3>
                      <p className="text-sm text-purple-900 mb-4 flex-1">{rec.shortDesc}</p>
                      <div className="flex items-center justify-between pt-3 border-t border-purple-50">
                        <button
                          onClick={() => shareRecommendation(rec)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-600 hover:text-purple-900"
                        >
                          <Share2 className="w-3.5 h-3.5" /> Paylaş
                        </button>
                        <button
                          onClick={() => setDetailRec(rec)}
                          className="text-xs font-bold text-purple-700 hover:underline"
                        >
                          Detaylar →
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== 7. PROFİLİM ==================== */}
        {activePage === 'profile' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">Profilim</h1>
              <p className="text-sm text-purple-800 mt-1">
                Kişisel bilgilerini, avatarını, bildirim ve gizlilik tercihlerini buradan yönetebilirsin.
              </p>
            </div>

            <form onSubmit={handleProfileSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6">
              {/* Avatar Seçimi */}
              <div>
                <span className="block text-sm font-bold text-purple-950 mb-2">Avatarını Seç</span>
                <div className="flex flex-wrap gap-2.5">
                  {AVATARS.map(av => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setProfileForm({ ...profileForm, avatar: av })}
                      className={`w-12 h-12 rounded-2xl text-2xl flex items-center justify-center border transition-all ${
                        profileForm.avatar === av
                          ? 'bg-purple-100 border-purple-500 scale-105 shadow-xs'
                          : 'bg-purple-50/40 border-purple-100 hover:bg-purple-50'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="p-name" className="block text-sm font-bold text-purple-950 mb-1.5">Ad Soyad</label>
                  <input
                    id="p-name"
                    type="text"
                    value={profileForm.name}
                    onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
                <div>
                  <label htmlFor="p-username" className="block text-sm font-bold text-purple-950 mb-1.5">Kullanıcı Adı</label>
                  <input
                    id="p-username"
                    type="text"
                    value={profileForm.username}
                    onChange={e => setProfileForm({ ...profileForm, username: e.target.value })}
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="p-email" className="block text-sm font-bold text-purple-950 mb-1.5">E-posta</label>
                <input
                  id="p-email"
                  type="email"
                  value={profileForm.email}
                  onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>

              {/* Bildirim ve Gizlilik Tercihleri */}
              <div className="space-y-3 pt-4 border-t border-purple-100">
                <h3 className="text-sm font-bold text-purple-950 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-purple-700" aria-hidden="true" /> Bildirim ve Gizlilik Tercihleri
                </h3>
                <div className="p-3.5 rounded-2xl bg-purple-50/50 space-y-3">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm font-medium text-purple-950">Günlük duygu kontrolü hatırlatıcısı</span>
                    <input
                      type="checkbox"
                      checked={profileForm.dailyReminder}
                      onChange={e => setProfileForm({ ...profileForm, dailyReminder: e.target.checked })}
                      className="w-4 h-4 accent-purple-700"
                    />
                  </label>
                  {profileForm.dailyReminder && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-purple-100">
                      <div className="flex items-center gap-2">
                        <label htmlFor="p-reminder-time" className="text-xs font-bold text-purple-900">
                          Hatırlatma Saati:
                        </label>
                        <input
                          id="p-reminder-time"
                          type="time"
                          value={profileForm.dailyReminderTime || '20:00'}
                          onChange={e => setProfileForm({ ...profileForm, dailyReminderTime: e.target.value })}
                          className="rounded-xl border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleTestReminderNotification}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-100 text-purple-900 text-xs font-bold hover:bg-purple-200 transition-colors"
                      >
                        <Bell className="w-3.5 h-3.5" aria-hidden="true" /> Bildirim İzni / Test Et
                      </button>
                    </div>
                  )}
                </div>
                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-purple-50/50 cursor-pointer">
                  <span className="text-sm font-medium text-purple-950">Uygulama içi öneri bildirimleri</span>
                  <input
                    type="checkbox"
                    checked={profileForm.notifications}
                    onChange={e => setProfileForm({ ...profileForm, notifications: e.target.checked })}
                    className="w-4 h-4 accent-purple-700"
                  />
                </label>
                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-purple-50/50 cursor-pointer">
                  <span className="text-sm font-medium text-purple-950">Özel günlüklerimi her zaman gizli tut</span>
                  <input
                    type="checkbox"
                    checked={!profileForm.privacyPublicProfile}
                    onChange={e => setProfileForm({ ...profileForm, privacyPublicProfile: !e.target.checked })}
                    className="w-4 h-4 accent-purple-700"
                  />
                </label>

                <div className="pt-2">
                  <label htmlFor="p-pdr" className="block text-xs font-bold text-purple-900 mb-1.5">
                    Üniversite PDR Merkezi İletişim Bilgisi (Kriz destek kutusunda gösterilir)
                  </label>
                  <input
                    id="p-pdr"
                    type="text"
                    value={profileForm.pdrContact || ''}
                    onChange={e => setProfileForm({ ...profileForm, pdrContact: e.target.value })}
                    placeholder="Örn: pdr@universite.edu.tr · (0212) 000 00 00"
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-purple-700 text-white text-sm font-bold hover:bg-purple-800 shadow-sm"
                >
                  <Check className="w-4 h-4" aria-hidden="true" /> Değişiklikleri Kaydet
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-purple-50 text-purple-900 text-sm font-semibold hover:bg-purple-100"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" /> Çıkış Yap
                  </button>
                  <button
                    type="button"
                    onClick={requestDeleteAccount}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-50 text-rose-700 text-sm font-semibold hover:bg-rose-100"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" /> Hesabı Sil
                  </button>
                </div>
              </div>
            </form>

            {/* 7. ÖNCELİK: GİZLİLİK, VERİ YÖNETİMİ VE GÜNLÜK PIN KİLİDİ */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-6">
              <div>
                <h2 className="text-lg font-extrabold text-purple-950 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-purple-700" aria-hidden="true" /> Gizlilik ve Veri Güvenliği
                </h2>
                <p className="text-xs text-purple-800 mt-1">
                  Günlük kayıtların, favorilerin ve PIN kilidin yalnızca tarayıcında (localStorage) saklanır. Gemini AI modu açıkken yalnızca o an analiz ettiğin metin sunucudaki güvenli ara katman üzerinden Google Gemini’ye gönderilir; "Sadece Yerel Analiz" seçeneğiyle bunu tamamen kapatabilirsin.
                </p>
              </div>

              {/* Analiz Modu & Harici AI Veri Paylaşım Tercihi */}
              <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-purple-950">Duygu Analizi Modu & Veri Paylaşımı</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-900">
                    {user.analysisMode === 'local' ? 'Sadece Yerel Analiz' : 'Gemini AI Aktif'}
                  </span>
                </div>
                <p className="text-xs text-purple-900">
                  "Sadece Yerel Analiz" seçildiğinde hiçbir metin Google Gemini’ye gönderilmez; analiz tamamen tarayıcında çalışır.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setUser(prev => ({ ...prev, analysisMode: 'ai' }));
                      addToast('Gemini AI modu etkinleştirildi.');
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      user.analysisMode !== 'local'
                        ? 'bg-purple-700 text-white border-purple-700'
                        : 'bg-white text-purple-900 border-purple-200 hover:bg-purple-100'
                    }`}
                  >
                    ✨ Gemini AI (Metin Google’a gönderilir)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUser(prev => ({ ...prev, analysisMode: 'local' }));
                      addToast('Sadece Yerel Analiz modu açıldı. Veriler tarayıcıdan çıkmaz.', 'info');
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                      user.analysisMode === 'local'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-purple-900 border-purple-200 hover:bg-purple-100'
                    }`}
                  >
                    🔒 Sadece Yerel Analiz (Çevrimdışı)
                  </button>
                </div>
              </div>

              {/* 4 Haneli Günlük PIN Kilidi */}
              <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/60 border border-purple-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-purple-800" aria-hidden="true" />
                    <span className="text-sm font-bold text-purple-950">Günlük Şifre Kilidi (4 Haneli PIN)</span>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      pinConfig.enabled ? 'bg-emerald-100 text-emerald-900' : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {pinConfig.enabled ? 'Aktif' : 'Kapalı'}
                  </span>
                </div>
                <p className="text-xs text-purple-900">
                  Etkinleştirildiğinde Duygu Günlüğüm ve Geçmiş sekmelerine erişim için 4 haneli yerel PIN istenir.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <label htmlFor="p-pin-input" className="sr-only">4 Haneli PIN</label>
                  <input
                    id="p-pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinDraft}
                    onChange={e => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="4 haneli PIN (ör. 1234)"
                    className="w-44 rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-sm font-bold text-purple-950 placeholder:text-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                  <button
                    type="button"
                    onClick={handlePinSave}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-purple-700 text-white text-xs font-bold hover:bg-purple-800"
                  >
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" /> {pinConfig.enabled ? 'PIN’i Güncelle' : 'PIN Kilidini Aç'}
                  </button>
                  {pinConfig.enabled && (
                    <button
                      type="button"
                      onClick={handlePinDisable}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-purple-200 text-purple-900 text-xs font-bold hover:bg-purple-100"
                    >
                      <Unlock className="w-3.5 h-3.5" aria-hidden="true" /> Kilidi Kapat
                    </button>
                  )}
                </div>
              </div>

              {/* Veri Dışa Aktarma ve Sıfırlama */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleExportAllData}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-purple-100 text-purple-950 text-sm font-bold hover:bg-purple-200 transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" /> Tüm Verilerimi İndir (JSON)
                </button>
                <button
                  type="button"
                  onClick={requestDeleteAllData}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-rose-50 text-rose-800 border border-rose-200 text-sm font-bold hover:bg-rose-100 transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" /> Tüm Verilerimi Sil
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ==================== 8. YARDIM / SSS ==================== */}
        {activePage === 'faq' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">Yardım / Sık Sorulan Sorular</h1>
              <p className="text-sm text-purple-800 mt-1">
                Duygumca’nın nasıl çalıştığı, gizlilik ve demo modu hakkında merak edilenler.
              </p>
            </div>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="bg-white rounded-3xl border border-purple-100 overflow-hidden shadow-sm">
                    <button
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between p-5 text-left font-bold text-purple-950 hover:bg-purple-50/50 transition-colors"
                    >
                      <span>{item.q}</span>
                      {isOpen ? <ChevronUp className="w-5 h-5 text-purple-800 shrink-0" /> : <ChevronDown className="w-5 h-5 text-purple-800 shrink-0" />}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-sm text-purple-900 leading-relaxed border-t border-purple-50 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 9. İLETİŞİM ==================== */}
        {activePage === 'contact' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-purple-950">İletişim</h1>
              <p className="text-sm text-purple-800 mt-1">
                Görüş, öneri veya kullanılabilirlik testi geri bildirimlerinizi bize iletebilirsiniz.
              </p>
            </div>

            {contactSubmitted ? (
              <div className="bg-white rounded-3xl p-8 border border-purple-100 shadow-sm text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h3 className="text-xl font-bold text-purple-950 mb-2">Mesajınız Alındı (Demo Modu)</h3>
                <p className="text-sm text-purple-800/80 mb-6">
                  Bu bir frontend demo uygulaması olduğu için mesajınız gerçek bir e-posta sunucusuna iletilmemiştir. Form doğrulama akışı başarıyla tamamlandı.
                </p>
                <button
                  onClick={() => {
                    setContactSubmitted(false);
                    setContactForm({ name: '', email: '', subject: '', message: '' });
                  }}
                  className="px-6 py-2.5 rounded-full bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700"
                >
                  Yeni Mesaj Yaz
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} noValidate className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm space-y-4">
                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-3 text-xs text-amber-900">
                  <strong>Not:</strong> İletişim formu demo modundadır; gönderilen mesajlar harici bir sunucuya iletilmez.
                </div>
                <div>
                  <label htmlFor="c-name" className="block text-sm font-bold text-purple-950 mb-1">Ad Soyad *</label>
                  <input
                    id="c-name"
                    type="text"
                    value={contactForm.name}
                    onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm"
                  />
                  {contactErrors.name && <p className="text-xs text-rose-600 mt-1">{contactErrors.name}</p>}
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-sm font-bold text-purple-950 mb-1">E-posta *</label>
                  <input
                    id="c-email"
                    type="email"
                    value={contactForm.email}
                    onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm"
                  />
                  {contactErrors.email && <p className="text-xs text-rose-600 mt-1">{contactErrors.email}</p>}
                </div>
                <div>
                  <label htmlFor="c-subject" className="block text-sm font-bold text-purple-950 mb-1">Konu *</label>
                  <input
                    id="c-subject"
                    type="text"
                    value={contactForm.subject}
                    onChange={e => setContactForm({ ...contactForm, subject: e.target.value })}
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm"
                  />
                  {contactErrors.subject && <p className="text-xs text-rose-600 mt-1">{contactErrors.subject}</p>}
                </div>
                <div>
                  <label htmlFor="c-message" className="block text-sm font-bold text-purple-950 mb-1">Mesaj *</label>
                  <textarea
                    id="c-message"
                    rows={4}
                    value={contactForm.message}
                    onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 p-4 text-sm"
                  />
                  {contactErrors.message && <p className="text-xs text-rose-600 mt-1">{contactErrors.message}</p>}
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 shadow-sm"
                >
                  Mesajı Gönder (Demo)
                </button>
              </form>
            )}
          </div>
        )}

        {/* ==================== 10. GİRİŞ YAP / KAYIT OL ==================== */}
        {activePage === 'auth' && (
          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-sm">
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-400 text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h1 className="text-2xl font-extrabold text-purple-950">
                  {authTab === 'login' ? 'Duygumca’ya Giriş Yap' : 'Demo Hesap Oluştur'}
                </h1>
                <p className="text-xs text-purple-800 mt-1">
                  Kimlik doğrulama demo modundadır ve tarayıcınızda (localStorage) tutulur.
                </p>
              </div>

              <div className="flex bg-purple-50 p-1 rounded-full mb-6">
                <button
                  onClick={() => {
                    setAuthTab('login');
                    setAuthError('');
                  }}
                  className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${
                    authTab === 'login' ? 'bg-white text-purple-900 shadow-xs' : 'text-purple-600'
                  }`}
                >
                  Giriş Yap
                </button>
                <button
                  onClick={() => {
                    setAuthTab('register');
                    setAuthError('');
                  }}
                  className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all ${
                    authTab === 'register' ? 'bg-white text-purple-900 shadow-xs' : 'text-purple-600'
                  }`}
                >
                  Kayıt Ol
                </button>
              </div>

              {authError && (
                <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authTab === 'register' && (
                  <div>
                    <label htmlFor="a-name" className="block text-sm font-bold text-purple-950 mb-1">Ad Soyad</label>
                    <input
                      id="a-name"
                      type="text"
                      value={authForm.name}
                      onChange={e => setAuthForm({ ...authForm, name: e.target.value })}
                      placeholder="Örn: Deniz Kaya"
                      className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm"
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="a-email" className="block text-sm font-bold text-purple-950 mb-1">E-posta</label>
                  <input
                    id="a-email"
                    type="email"
                    value={authForm.email}
                    onChange={e => setAuthForm({ ...authForm, email: e.target.value })}
                    placeholder="ornek@mail.com"
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="a-pass" className="block text-sm font-bold text-purple-950 mb-1">Şifre</label>
                  <input
                    id="a-pass"
                    type="password"
                    value={authForm.password}
                    onChange={e => setAuthForm({ ...authForm, password: e.target.value })}
                    placeholder="En az 4 karakter"
                    className="w-full rounded-2xl border border-purple-200 bg-purple-50/30 px-4 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white text-sm font-bold shadow-md hover:opacity-95"
                >
                  {authTab === 'login' ? 'Giriş Yap' : 'Kayıt Ol ve Başla'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* ALT BİLGİ */}
      <footer className="bg-white border-t border-purple-100 mt-12 pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-purple-800">
          <div className="flex items-center gap-2">
            <DuygumcaLogo className="w-6 h-6 rounded-lg shrink-0" />
            <span>
              <strong>Duygumca</strong> — İBE Final Projesi · Psikolojik tanı veya terapi uygulaması değildir.
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => navigateTo('faq')} className="hover:text-purple-950 font-semibold">Yardım / SSS</button>
            <button onClick={() => navigateTo('contact')} className="hover:text-purple-950 font-semibold">İletişim</button>
            <button onClick={() => navigateTo('profile')} className="hover:text-purple-950 font-semibold">Gizlilik</button>
          </div>
        </div>
      </footer>

      {/* 6. ÖNCELİK: MOBİL ALT NAVİGASYON MENÜSÜ (max-width: 768px) */}
      <nav
        aria-label="Mobil alt navigasyon"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-purple-200 px-2 py-1.5 shadow-[0_-4px_16px_rgba(88,28,135,0.08)]"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            { id: 'home', label: 'Ana Sayfa', icon: Home },
            { id: 'analyze', label: 'Analiz', icon: Sparkles },
            { id: 'journal', label: 'Günlük', icon: BookOpen },
            { id: 'past', label: 'Geçmiş', icon: History },
            { id: 'discover', label: 'Keşfet', icon: Compass },
          ].map(item => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl text-[11px] font-bold transition-colors ${
                  isActive
                    ? 'bg-purple-100 text-purple-950'
                    : 'text-purple-800 hover:bg-purple-50'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" aria-hidden="true" />
                <span className="truncate max-w-full">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MODALLAR VE BİLDİRİMLER */}
      <RecommendationModal
        item={detailRec}
        isFav={detailRec ? favorites.includes(detailRec.id) : false}
        onToggleFav={toggleFavorite}
        onShare={shareRecommendation}
        onClose={() => setDetailRec(null)}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        danger={confirmState.danger}
        onConfirm={confirmState.onConfirm}
        onCancel={confirmState.onCancel}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}