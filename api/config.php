<?php
/**
 * API Configuration
 * c:/xampp/htdocs/EntregableFullstack/api/config.php
 */

define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'panaderia_db');
define('APP_URL', 'http://localhost/EntregableFullstack');
define('JWT_SECRET', 'tu_clave_super_secreta_123456789');

// Crear conexión
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Verificar conexión
if ($conn->connect_error) {
    die(json_encode(['error' => 'Conexión a base de datos fallida: ' . $conn->connect_error]));
}

// Set charset
$conn->set_charset("utf8");

// Headers CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

function generateJWT($user_id, $email, $role) {
    $header = json_encode(['alg' => 'HS256', 'typ' => 'JWT']);
    $payload = json_encode([
        'sub' => $user_id,
        'email' => $email,
        'role' => $role,
        'iat' => time(),
        'exp' => time() + (24 * 60 * 60) // 24 horas
    ]);
    
    $header_encoded = rtrim(strtr(base64_encode($header), '+/', '-_'), '=');
    $payload_encoded = rtrim(strtr(base64_encode($payload), '+/', '-_'), '=');
    
    $signature = hash_hmac(
        'sha256',
        $header_encoded . '.' . $payload_encoded,
        JWT_SECRET,
        true
    );
    $signature_encoded = rtrim(strtr(base64_encode($signature), '+/', '-_'), '=');
    
    return $header_encoded . '.' . $payload_encoded . '.' . $signature_encoded;
}

function verifyJWT($token) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    
    list($header_encoded, $payload_encoded, $signature_encoded) = $parts;
    
    $signature = hash_hmac(
        'sha256',
        $header_encoded . '.' . $payload_encoded,
        JWT_SECRET,
        true
    );
    $expected_signature_encoded = rtrim(strtr(base64_encode($signature), '+/', '-_'), '=');
    
    if ($signature_encoded !== $expected_signature_encoded) return null;
    
    $payload_json = base64_decode(strtr($payload_encoded, '-_', '+/'));
    $payload = json_decode($payload_json, true);
    
    if (isset($payload['exp']) && $payload['exp'] < time()) return null;
    
    return $payload;
}

function getAuthHeader() {
    $headers = null;
    if (isset($_SERVER['Authorization'])) {
        $headers = trim($_SERVER['Authorization']);
    } elseif (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
    } elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        $headers = isset($requestHeaders['Authorization']) ? trim($requestHeaders['Authorization']) : null;
    }
    
    if ($headers && preg_match('/Bearer\s+(.*)$/i', $headers, $matches)) {
        return $matches[1];
    }
    
    return null;
}
?>
