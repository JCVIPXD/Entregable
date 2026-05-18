<?php
/**
 * Reportes API
 * GET /api/reportes.php?from=YYYY-MM-DD&to=YYYY-MM-DD
 */

require_once 'config.php';

$token = getAuthHeader();
if (!$token || !verifyJWT($token)) {
    http_response_code(401);
    echo json_encode(['error' => 'No autenticado']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Metodo no permitido']);
    exit();
}

$from = $_GET['from'] ?? date('Y-m-d', strtotime('-6 days'));
$to   = $_GET['to'] ?? date('Y-m-d');

if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $from) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $to)) {
    http_response_code(400);
    echo json_encode(['error' => 'Formato de fecha invalido']);
    exit();
}

if ($from > $to) {
    http_response_code(400);
    echo json_encode(['error' => 'Rango de fechas invalido']);
    exit();
}

// Resumen de ventas en rango
$stmt = $conn->prepare(
    "SELECT
        COUNT(*) AS num_ventas,
        COALESCE(SUM(total), 0) AS total_ventas,
        COALESCE(AVG(total), 0) AS ticket_promedio
     FROM sales
     WHERE DATE(created_at) BETWEEN ? AND ?
       AND estado = 'completada'"
);
$stmt->bind_param('ss', $from, $to);
$stmt->execute();
$resumenVentas = $stmt->get_result()->fetch_assoc();

// Pedidos en rango
$stmt = $conn->prepare(
    "SELECT
        COUNT(*) AS num_pedidos,
        COALESCE(SUM(precio_total), 0) AS total_pedidos,
        COALESCE(SUM(anticipo), 0) AS total_anticipos
     FROM orders
     WHERE DATE(created_at) BETWEEN ? AND ?"
);
$stmt->bind_param('ss', $from, $to);
$stmt->execute();
$resumenPedidos = $stmt->get_result()->fetch_assoc();

// Produccion en rango
$stmt = $conn->prepare(
    "SELECT
        COALESCE(SUM(cantidad_planificada), 0) AS planificado,
        COALESCE(SUM(cantidad_producida), 0) AS producido
     FROM production_plan
     WHERE fecha BETWEEN ? AND ?"
);
$stmt->bind_param('ss', $from, $to);
$stmt->execute();
$resumenProduccion = $stmt->get_result()->fetch_assoc();

$porcentajeProduccion = 0;
if (floatval($resumenProduccion['planificado']) > 0) {
    $porcentajeProduccion = round((floatval($resumenProduccion['producido']) / floatval($resumenProduccion['planificado'])) * 100, 1);
}

// Ventas por dia
$stmt = $conn->prepare(
    "SELECT DATE(created_at) as fecha, COUNT(*) as ventas, COALESCE(SUM(total), 0) as total
     FROM sales
     WHERE DATE(created_at) BETWEEN ? AND ?
       AND estado = 'completada'
     GROUP BY DATE(created_at)
     ORDER BY fecha ASC"
);
$stmt->bind_param('ss', $from, $to);
$stmt->execute();
$result = $stmt->get_result();
$ventasPorDia = [];
while ($row = $result->fetch_assoc()) {
    $ventasPorDia[] = $row;
}

// Top productos vendidos
$stmt = $conn->prepare(
    "SELECT p.nombre, SUM(sd.cantidad) as unidades, COALESCE(SUM(sd.subtotal), 0) as ingreso
     FROM sale_details sd
     INNER JOIN sales s ON s.id = sd.sale_id
     INNER JOIN products p ON p.id = sd.product_id
     WHERE DATE(s.created_at) BETWEEN ? AND ?
       AND s.estado = 'completada'
     GROUP BY p.id, p.nombre
     ORDER BY unidades DESC
     LIMIT 8"
);
$stmt->bind_param('ss', $from, $to);
$stmt->execute();
$result = $stmt->get_result();
$topProductos = [];
while ($row = $result->fetch_assoc()) {
    $topProductos[] = $row;
}

// Estado de pedidos
$stmt = $conn->prepare(
    "SELECT estado, COUNT(*) as total
     FROM orders
     WHERE DATE(created_at) BETWEEN ? AND ?
     GROUP BY estado"
);
$stmt->bind_param('ss', $from, $to);
$stmt->execute();
$result = $stmt->get_result();
$pedidosEstado = [];
while ($row = $result->fetch_assoc()) {
    $pedidosEstado[$row['estado']] = intval($row['total']);
}

// Stock critico actual
$stockCritico = $conn->query("SELECT id, nombre, stock_actual, stock_minimo, unidad FROM insumos WHERE stock_actual <= stock_minimo ORDER BY stock_actual ASC LIMIT 10");
$insumosCriticos = [];
while ($row = $stockCritico->fetch_assoc()) {
    $insumosCriticos[] = $row;
}

echo json_encode([
    'range' => ['from' => $from, 'to' => $to],
    'kpis' => [
        'ventas_total' => number_format(floatval($resumenVentas['total_ventas']), 2, '.', ''),
        'num_ventas' => intval($resumenVentas['num_ventas']),
        'ticket_promedio' => number_format(floatval($resumenVentas['ticket_promedio']), 2, '.', ''),
        'pedidos_total' => number_format(floatval($resumenPedidos['total_pedidos']), 2, '.', ''),
        'num_pedidos' => intval($resumenPedidos['num_pedidos']),
        'anticipos_total' => number_format(floatval($resumenPedidos['total_anticipos']), 2, '.', ''),
        'produccion_pct' => $porcentajeProduccion,
        'produccion_planificada' => intval($resumenProduccion['planificado']),
        'produccion_real' => intval($resumenProduccion['producido']),
        'stock_critico' => count($insumosCriticos)
    ],
    'ventas_por_dia' => $ventasPorDia,
    'top_productos' => $topProductos,
    'pedidos_estado' => $pedidosEstado,
    'insumos_criticos' => $insumosCriticos
]);
?>
