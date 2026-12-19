<?php
// ============================================================================
// DUYGUMCA — SUNUCU TARAFLI GÜVENLİ GEMINI API ARA KATMANI (public/api/analyze.php)
// ============================================================================
// Güvenlik Önlemleri:
//   1. API anahtarı web kök dizini DIŞINDA (/home/jorayevc/duygumca_secret.php) tutulur.
//   2. Tüm Gemini sistem istemleri (prompt) yalnızca sunucuda oluşturulur; tarayıcıya gönderilmez.
//   3. Origin / Referer kontrolü, IP hız sınırlaması (rate limit) ve girdi uzunluk sınırı uygulanır.
// ============================================================================

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Cache-Control: no-store, no-cache, must-revalidate');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Yalnızca POST istekleri desteklenir.']);
    exit;
}

// Aynı alan adı (Origin/Referer) kontrolü
$host = $_SERVER['HTTP_HOST'] ?? '';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$referer = $_SERVER['HTTP_REFERER'] ?? '';
if ($origin !== '' && $host !== '' && stripos($origin, $host) === false) {
    http_response_code(403);
    echo json_encode(['error' => 'Yetkisiz kaynak (Origin).']);
    exit;
}
if ($origin === '' && $referer !== '' && $host !== '' && stripos($referer, $host) === false) {
    http_response_code(403);
    echo json_encode(['error' => 'Yetkisiz yönlendiren (Referer).']);
    exit;
}

// Basit IP tabanlı hız sınırlaması (dakikada en fazla 30 istek)
$ipHash = sha1($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$rlFile = sys_get_temp_dir() . '/duygumca_rl_' . $ipHash . '.json';
$now = time();
$rlData = ['window' => $now, 'count' => 0];
if (file_exists($rlFile)) {
    $decoded = json_decode(@file_get_contents($rlFile), true);
    if (is_array($decoded) && isset($decoded['window'], $decoded['count']) && ($now - (int)$decoded['window']) < 60) {
        $rlData = $decoded;
    }
}
$rlData['count'] = (int)$rlData['count'] + 1;
@file_put_contents($rlFile, json_encode($rlData));
if ($rlData['count'] > 30) {
    http_response_code(429);
    echo json_encode(['error' => 'Çok fazla istek gönderildi. Lütfen bir dakika sonra tekrar deneyin.']);
    exit;
}

// API anahtarını web kökü dışındaki gizli dosyadan oku
$secretFile = '/home/jorayevc/duygumca_secret.php';
$apiKey = '';
if (file_exists($secretFile)) {
    $loaded = include $secretFile;
    if (is_string($loaded)) {
        $apiKey = trim($loaded);
    }
}
if ($apiKey === '') {
    $envKey = getenv('GEMINI_API_KEY');
    if ($envKey !== false) {
        $apiKey = trim($envKey);
    }
}
if ($apiKey === '') {
    http_response_code(503);
    echo json_encode(['error' => 'Sunucuda API anahtarı yapılandırılmamış.']);
    exit;
}

// İstek gövdesini oku
$rawBody = file_get_contents('php://input');
if (!$rawBody || strlen($rawBody) > 16384) {
    http_response_code(400);
    echo json_encode(['error' => 'Geçersiz veya çok büyük istek gövdesi.']);
    exit;
}

$input = json_decode($rawBody, true);
if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['error' => 'Geçersiz JSON gövdesi.']);
    exit;
}

$task = $input['task'] ?? 'analyze';
$allowedModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
$model = isset($input['model']) && in_array($input['model'], $allowedModels, true)
    ? $input['model']
    : 'gemini-3.5-flash-lite';

$temperature = 0.65;
$prompt = '';

if ($task === 'analyze') {
    $text = trim((string)($input['text'] ?? ''));
    if ($text === '' || mb_strlen($text, 'UTF-8') > 3000) {
        http_response_code(400);
        echo json_encode(['error' => 'Metin boş olamaz ve 3000 karakteri aşamaz.']);
        exit;
    }
    $preselected = trim((string)($input['preselectedEmotion'] ?? ''));
    $preLine = $preselected !== ''
        ? "Kullanıcı arayüzden \"{$preselected}\" seçti; ancak metin analizini bundan bağımsız yap, yalnızca metindeki duyguyu tespit et."
        : '';
    $prompt = implode("\n", array_filter([
        'Sen "Duygumca" adlı üniversite öğrencileri için geliştirilmiş, empatik ve yargılamayan bir iyi oluş asistanısın. Kesinlikle tıbbi tanı koymazsın ve terapi yapmazsın.',
        'Türkçedeki olumsuzluk yapılarını ("hiç kötü geçmedi", "fena değil", "gergin sayılmam") ve günlük bağlamı doğru anla.',
        $preLine,
        'ÖNEMLİ KURAL: Kullanıcının metninde açıkça yazmayan hiçbir şeyi ona yükleme, tek bir cümleden abartılı çıkarımlar veya terapist yorumu yapma. Yorumlarını sadece metindeki ifadeye dayandır ve "belki", "olabilir", "gibi görünüyor" şeklinde temkinli bir dil kullan.',
        'Sadece geçerli bir JSON nesnesi döndür:',
        '{',
        '  "textEmotion": "Mutlu" | "Heyecanlı" | "Sakin" | "Üzgün" | "Kaygılı" | "Öfkeli",',
        '  "nuanceLabel": "Metindeki duygunun 2-4 kelimelik sade alt tonu",',
        '  "secondary": ["en fazla 2 farklı ikincil duygu etiketi"],',
        '  "intensity": 1-10 arası tam sayı,',
        '  "matchedPhrases": [{ "phrase": "metinde birebir geçen kısa ifade", "emotion": "duygu adı" }],',
        '  "cognitivePattern": "Kullanıcının tam olarak yazdığı duruma dayanan, varsayım eklemeyen, belki/olabilir gibi temkinli dille yazılmış 1 cümlelik nazik farkındalık yansıması",',
        '  "emotionalNeeds": ["Bu duygunun işaret edebileceği 2-3 sade ihtiyaç"],',
        '  "reflectionQuestion": "Kullanıcının kendi duygusunu düşünmesi için metne uygun 1 kısa, açık uçlu soru",',
        '  "suggestedTitle": "Günlük kaydı için 3-5 kelimelik sade Türkçe başlık",',
        '  "suggestedTags": ["en fazla 3 kısa Türkçe etiket"],',
        '  "microStep": "Duruma uygun 1 cümlelik sade, uygulanabilir iyi oluş adımı",',
        '  "summary": "Yalnızca metindeki ifadeyi yansıtan, abartısız, sıcak ve destekleyici 2-3 cümlelik Türkçe empatik özet"',
        '}',
        "Kullanıcının yazdığı metin: \"\"\"{$text}\"\"\"",
    ]));
} elseif ($task === 'weekly') {
    $summary = trim((string)($input['entriesSummary'] ?? ''));
    if ($summary === '' || mb_strlen($summary, 'UTF-8') > 1500) {
        http_response_code(400);
        echo json_encode(['error' => 'Geçersiz haftalık özet verisi.']);
        exit;
    }
    $prompt = implode("\n", [
        'Sen Duygumca iyi oluş asistanısın. Kullanıcının son günlere ait duygu ve yoğunluk özetine bakarak yargılamayan, temkinli, 2 cümlelik Türkçe bir haftalık örüntü yorumu yaz.',
        'Sadece JSON döndür: { "insight": "2 cümlelik yorum" }',
        "Kayıt özeti: {$summary}",
    ]);
} elseif ($task === 'discover') {
    $query = trim((string)($input['query'] ?? ''));
    if ($query === '' || mb_strlen($query, 'UTF-8') > 500) {
        http_response_code(400);
        echo json_encode(['error' => 'Geçersiz arama sorgusu.']);
        exit;
    }
    $temperature = 0.4;
    $prompt = implode("\n", [
        'Kullanıcı Keşfet ekranında şu cümleyi arattı. Buna en uygun duygu etiketini ve 1 kısa cümlelik öneri gerekçesini JSON olarak döndür:',
        '{ "mood": "Mutlu" | "Heyecanlı" | "Sakin" | "Üzgün" | "Kaygılı" | "Öfkeli", "reason": "1 kısa cümle" }',
        "Arama cümlesi: \"\"\"{$query}\"\"\"",
    ]);
} else {
    http_response_code(400);
    echo json_encode(['error' => 'Desteklenmeyen görev tipi.']);
    exit;
}

$endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/'
    . rawurlencode($model)
    . ':generateContent?key='
    . rawurlencode($apiKey);

$payload = json_encode([
    'contents' => [
        ['parts' => [['text' => $prompt]]],
    ],
    'generationConfig' => [
        'responseMimeType' => 'application/json',
        'temperature' => $temperature,
    ],
]);

$ch = curl_init($endpoint);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_TIMEOUT => 12,
    CURLOPT_CONNECTTIMEOUT => 5,
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($response === false || $httpCode === 0) {
    http_response_code(502);
    echo json_encode(['error' => 'Gemini servisine ulaşılamadı.', 'detail' => $curlErr]);
    exit;
}

http_response_code($httpCode);
echo $response;
