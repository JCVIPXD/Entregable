<?php
/**
 * Inventario API - Insumos y Movimientos
 * GET  /api/inventario.php         -> listar insumos
 * POST /api/inventario.php         -> registrar movimiento
 */

require_once 'config.php';

$token = getAuthHeader();
if (!$token || !verifyJWT($token)) {
    http_response_code(401);
    echo json_encode(['error' => 'No autenticado']);
    exit();
}

$payload = verifyJWT($token);
$user_id = $payload['sub'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Listar insumos con estado de stock
    $query = "SELECT id, nombre, unidad, stock_actual, stock_minimo,
              CASE 
                WHEN stock_actual < stock_minimo * 0.5 THEN 'critico'
                WHEN stock_actual <= stock_minimo THEN 'bajo'
                ELSE 'normal'
              END AS stock_status
              FROM insumos WHERE estado = 'activo' ORDER BY nombre";

    $result = $conn->query($query);
    $insumos = [];
    while ($row = $result->fetch_assoc()) {
        $insumos[] = $row;
    }

    // Últimos movimientos
    $mov_query = "SELECT m.id, i.nombre as insumo, m.tipo, m.cantidad, m.observaciones, m.created_at, u.nombre as usuario
                  FROM inventory_movements m
                  JOIN insumos i ON m.insumo_id = i.id
                  LEFT JOIN users u ON m.user_id = u.id
                  ORDER BY m.created_at DESC LIMIT 20";

    $mov_result = $conn->query($mov_query);
    $movimientos = [];
    while ($row = $mov_result->fetch_assoc()) {
        $movimientos[] = $row;
    }

    echo json_encode(['insumos' => $insumos, 'movimientos' => $movimientos]);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    $insumo_id = intval($data['insumo_id'] ?? 0);
    $tipo = $data['tipo'] ?? '';
    $cantidad = floatval($data['cantidad'] ?? 0);
    $observaciones = trim($data['observaciones'] ?? '');

    if (!$insumo_id || !in_array($tipo, ['entrada', 'salida', 'ajuste']) || $cantidad <= 0) {
        http_response_code(400);
        echo json_encode(['error' => 'Datos inválidos']);
        exit();
    }

    // Insertar movimiento
    $stmt = $conn->prepare("INSERT INTO inventory_movements (insumo_id, tipo, cantidad, observaciones, user_id) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param('isdsi', $insumo_id, $tipo, $cantidad, $observaciones, $user_id);
    $stmt->execute();

    // Actualizar stock del insumo
    if ($tipo === 'entrada') {
        $conn->query("UPDATE insumos SET stock_actual = stock_actual + $cantidad WHERE id = $insumo_id");
    } elseif ($tipo === 'salida') {
        $conn->query("UPDATE insumos SET stock_actual = GREATEST(0, stock_actual - $cantidad) WHERE id = $insumo_id");
    } elseif ($tipo === 'ajuste') {
        $conn->query("UPDATE insumos SET stock_actual = $cantidad WHERE id = $insumo_id");
    }

    // Obtener insumo actualizado
    $res = $conn->query("SELECT stock_actual FROM insumos WHERE id = $insumo_id");
    $updated = $res->fetch_assoc();

    echo json_encode([
        'success' => true,
        'message' => 'Movimiento registrado correctamente',
        'nuevo_stock' => $updated['stock_actual']
    ]);
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido']);
?>
