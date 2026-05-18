<?php
/**
 * Login API Endpoint
 * c:/xampp/htdocs/EntregableFullstack/api/login.php
 */

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit();
}

// Obtener datos del POST
$data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

$email = trim($data['email'] ?? '');
$password = trim($data['password'] ?? '');

if (!$email || !$password) {
    http_response_code(400);
    echo json_encode(['error' => 'Email y contraseña requeridos']);
    exit();
}

// Buscar usuario
$query = "SELECT id, email, password, nombre, role, estado FROM users WHERE email = ? AND estado = 'activo'";
$stmt = $conn->prepare($query);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(['error' => 'Error en la consulta: ' . $conn->error]);
    exit();
}

$stmt->bind_param('s', $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(401);
    echo json_encode(['error' => 'Credenciales inválidas']);
    exit();
}

$user = $result->fetch_assoc();

// Verificar contraseña (para demo usamos comparación simple)
if ($password !== 'demo123') { // En producción usar password_verify()
    http_response_code(401);
    echo json_encode(['error' => 'Credenciales inválidas']);
    exit();
}

// Generar JWT
$token = generateJWT($user['id'], $user['email'], $user['role']);

// Respuesta exitosa
http_response_code(200);
echo json_encode([
    'success' => true,
    'token' => $token,
    'user' => [
        'id' => $user['id'],
        'email' => $user['email'],
        'nombre' => $user['nombre'],
        'role' => $user['role']
    ]
]);

$stmt->close();
$conn->close();
?>
