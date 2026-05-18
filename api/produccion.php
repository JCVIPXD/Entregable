<?php
/**
 * Producción API - Plan diario
 * GET  /api/produccion.php          -> plan del día
 * POST /api/produccion.php          -> registrar cantidad producida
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
    $fecha = $_GET['fecha'] ?? date('Y-m-d');

    // Plan del día
    $query = "SELECT pp.id, p.id as product_id, p.nombre, pp.cantidad_planificada, pp.cantidad_producida,
              pp.estado, pp.fecha,
              ROUND((pp.cantidad_producida / pp.cantidad_planificada) * 100, 1) AS porcentaje
              FROM production_plan pp
              JOIN products p ON pp.product_id = p.id
              WHERE pp.fecha = ? ORDER BY p.nombre";

    $stmt = $conn->prepare($query);
    $stmt->bind_param('s', $fecha);
    $stmt->execute();
    $result = $stmt->get_result();
    $plan = [];
    while ($row = $result->fetch_assoc()) {
        $plan[] = $row;
    }

    // Si no hay plan para hoy, crear uno con todos los productos
    if (empty($plan)) {
        $productos = $conn->query("SELECT id, nombre FROM products WHERE estado = 'activo'");
        while ($p = $productos->fetch_assoc()) {
            $conn->query("INSERT IGNORE INTO production_plan (product_id, fecha, cantidad_planificada) VALUES ({$p['id']}, '$fecha', 0)");
        }
        $stmt->execute();
        $result = $stmt->get_result();
        $plan = [];
        while ($row = $result->fetch_assoc()) {
            $plan[] = $row;
        }
    }

    // Métricas resumen
    $total_planificado = array_sum(array_column($plan, 'cantidad_planificada'));
    $total_producido   = array_sum(array_column($plan, 'cantidad_producida'));
    $porcentaje_general = $total_planificado > 0
        ? round(($total_producido / $total_planificado) * 100, 1) : 0;

    echo json_encode([
        'plan' => $plan,
        'resumen' => [
            'total_planificado' => $total_planificado,
            'total_producido'   => $total_producido,
            'porcentaje'        => $porcentaje_general,
            'fecha'             => $fecha
        ]
    ]);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    $plan_id  = intval($data['plan_id'] ?? 0);
    $cantidad = intval($data['cantidad_producida'] ?? 0);

    if (!$plan_id || $cantidad < 0) {
        http_response_code(400);
        echo json_encode(['error' => 'Datos inválidos']);
        exit();
    }

    // Obtener plan para comparar
    $res = $conn->query("SELECT cantidad_planificada FROM production_plan WHERE id = $plan_id");
    if ($res->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Plan no encontrado']);
        exit();
    }
    $plan = $res->fetch_assoc();
    $estado = $cantidad >= $plan['cantidad_planificada'] ? 'completado' : 'en_curso';

    $stmt = $conn->prepare("UPDATE production_plan SET cantidad_producida = ?, estado = ? WHERE id = ?");
    $stmt->bind_param('isi', $cantidad, $estado, $plan_id);
    $stmt->execute();

    echo json_encode([
        'success' => true,
        'message' => 'Producción actualizada',
        'estado'  => $estado
    ]);
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido']);
?>
