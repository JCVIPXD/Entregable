<?php
/**
 * Dashboard KPI API
 * GET /api/dashboard.php  -> ventas del día, producción y stock crítico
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
    echo json_encode(['error' => 'Método no permitido']);
    exit();
}

// Ventas del día
$ventasRow = $conn->query(
    "SELECT COALESCE(SUM(total), 0) as total_dia, COUNT(*) as num_ventas
     FROM sales WHERE DATE(created_at) = CURDATE() AND estado = 'completada'"
)->fetch_assoc();

// Producción del día (porcentaje completado)
$produccionRow = $conn->query(
    "SELECT
        SUM(cantidad_planificada) as planificado,
        SUM(cantidad_producida) as producido
     FROM production_plan
     WHERE fecha = CURDATE()"
)->fetch_assoc();

$porcentaje = 0;
if ($produccionRow && $produccionRow['planificado'] > 0) {
    $porcentaje = round(($produccionRow['producido'] / $produccionRow['planificado']) * 100);
}

// Insumos con stock crítico
$criticoRow = $conn->query(
    "SELECT COUNT(*) as num FROM insumos WHERE stock_actual < stock_minimo"
)->fetch_assoc();

// Pedidos pendientes
$pedidosRow = $conn->query(
    "SELECT COUNT(*) as num FROM orders WHERE estado = 'pendiente'"
)->fetch_assoc();

echo json_encode([
    'ventas_hoy'       => number_format(floatval($ventasRow['total_dia']), 2),
    'num_ventas'       => intval($ventasRow['num_ventas']),
    'produccion_pct'   => $porcentaje,
    'stock_critico'    => intval($criticoRow['num']),
    'pedidos_pendientes' => intval($pedidosRow['num'])
]);
?>
