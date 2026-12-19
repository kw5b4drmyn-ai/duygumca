<?php
// ============================================================================
// DUYGUMCA — SUNUCU TARAFLI GEMINI API ARA KATMANI (public/api/analyze.php)
// ============================================================================
// Amaç: Gemini API anahtarını tarayıcıya (JavaScript paketine) asla göndermeden
// yalnızca sunucu tarafında güvenli biçimde tutarak istekleri iletmek.
// ============================================================================

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// Yalnızca POST isteklerine izin ver
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Yalnızca POST istekleri desteklenir.']);
    exit;
}

// API anahtarını web kök dizini DIŞINDAKİ gizli dosyadan veya ortam değişkeninden oku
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
    echo json_encode(['error' => 'Sunucuda Gemini API anahtarı yapılandırılmamış.']);
    exit;
}

// İstek gövdesini oku ve doğrula
$rawBody = file_get_contents('php://input');
if (!$rawBody || strlen($rawBody) > 16384) {
    http_response_code(400);
    echo json_encode(['error' => 'Geçersiz veya çok büyük istek gövdesi.']);
    exit;
}

$input = json_decode($rawBody, true);
if (!is_array($input) || empty($input['prompt']) || !is_string($input['prompt'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Geçerli bir prompt alanı gereklidir.']);
    exit;
}

$prompt = trim($input['prompt']);
if (mb_strlen($prompt, 'UTF-8') > 4000) {
    http_response_code(400);
    echo json_encode(['error' => 'Metin uzunluğu sınırı (4000 karakter) aşıldı.']);
    exit;
}

// Yalnızca izin verilen modeller
$allowedModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
$model = isset($input['model']) && in_array($input['model'], $allowedModels, true)
    ? $input['model']
    : 'gemini-3.5-flash-lite';

$temperature = isset($input['temperature']) && is_numeric($input['temperature'])
    ? max(0.0, min(1.0, (float)$input['temperature']))
    : 0.7;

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
