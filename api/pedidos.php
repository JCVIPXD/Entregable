<?php
/**
 * Pedidos Especiales API
 * GET  /api/pedidos.php             -> listar pedidos
 * POST /api/pedidos.php             -> crear pedido
 * PUT  /api/pedidos.php             -> cambiar estado
 */

require_once 'config.php';

$token = getAuthHeader();
if (!$token || !verifyJWT($token)) {
    http_response_code(401);
    echo json_encode(['error' => 'No autenticado']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $estado = $_GET['estado'] ?? '';

    $where = $estado ? "WHERE estado = '" . $conn->real_escape_string($estado) . "'" : '';

    $query = "SELECT * FROM orders $where ORDER BY fecha_entrega ASC";
    $result = $conn->query($query);
    $pedidos = [];
    while ($row = $result->fetch_assoc()) {
        $pedidos[] = $row;
    }

    // Conteo por estado
    $counts_result = $conn->query("SELECT estado, COUNT(*) as total FROM orders GROUP BY estado");
    $counts = [];
    while ($row = $counts_result->fetch_assoc()) {
        $counts[$row['estado']] = intval($row['total']);
    }

    echo json_encode(['pedidos' => $pedidos, 'counts' => $counts]);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    $campos = ['cliente_nombre', 'cliente_telefono', 'tipo_producto', 'cantidad', 'fecha_entrega', 'precio_total'];
    foreach ($campos as $campo) {
        if (empty($data[$campo])) {
            http_response_code(400);
            echo json_encode(['error' => "Campo requerido: $campo"]);
            exit();
        }
    }

    $stmt = $conn->prepare("INSERT INTO orders 
        (cliente_nombre, cliente_telefono, cliente_email, tipo_producto, cantidad, detalles, fecha_entrega, precio_total, anticipo)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");

    $nombre   = trim($data['cliente_nombre']);
    $telefono = trim($data['cliente_telefono']);
    $email    = trim($data['cliente_email'] ?? '');
    $producto = trim($data['tipo_producto']);
    $cantidad = intval($data['cantidad']);
    $detalles = trim($data['detalles'] ?? '');
    $fecha    = $data['fecha_entrega'];
    $total    = floatval($data['precio_total']);
    $anticipo = floatval($data['anticipo'] ?? 0);

    $stmt->bind_param('ssssissdd', $nombre, $telefono, $email, $producto, $cantidad, $detalles, $fecha, $total, $anticipo);
    $stmt->execute();
    $new_id = $conn->insert_id;

    echo json_encode([
        'success'    => true,
        'message'    => 'Pedido registrado correctamente',
        'pedido_id'  => $new_id
    ]);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true) ?? [];

    $id     = intval($data['id'] ?? 0);
    $estado = $data['estado'] ?? '';
    $estados_validos = ['pendiente', 'en_produccion', 'listo', 'entregado', 'cancelado'];

    if (!$id || !in_array($estado, $estados_validos)) {
        http_response_code(400);
        echo json_encode(['error' => 'ID o estado inválido']);
        exit();
    }

    $stmt = $conn->prepare("UPDATE orders SET estado = ?, updated_at = NOW() WHERE id = ?");
    $stmt->bind_param('si', $estado, $id);
    $stmt->execute();

    echo json_encode(['success' => true, 'message' => 'Estado actualizado', 'nuevo_estado' => $estado]);
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido']);
?>
