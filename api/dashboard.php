<?php
/**
 * Dashboard KPI API
 * GET /api/dashboard.php  -> ventas del día, producción, stock crítico y últimos registros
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

// Últimos registros unificados (ventas, inventario, pedidos)
$recentSql = "
    SELECT tipo, descripcion, monto, created_at FROM (
        SELECT
            'venta' AS tipo,
            CONCAT('Venta #', s.id, ' (', IFNULL(u.nombre, 'Usuario'), ')') AS descripcion,
            s.total AS monto,
            s.created_at
        FROM sales s
        LEFT JOIN users u ON s.user_id = u.id

        UNION ALL

        SELECT
            CONCAT('inventario_', im.tipo) AS tipo,
            CONCAT(UPPER(LEFT(im.tipo, 1)), SUBSTRING(im.tipo, 2), ' ', i.nombre, ' (', im.cantidad, ' ', i.unidad, ')') AS descripcion,
            NULL AS monto,
            im.created_at
        FROM inventory_movements im
        INNER JOIN insumos i ON i.id = im.insumo_id

        UNION ALL

        SELECT
            CONCAT('pedido_', o.estado) AS tipo,
            CONCAT('Pedido #', o.id, ' ', o.tipo_producto, ' x', o.cantidad) AS descripcion,
            o.anticipo AS monto,
            o.created_at
        FROM orders o
    ) t
    ORDER BY created_at DESC
    LIMIT 12
";

$recentResult = $conn->query($recentSql);
$recent = [];
if ($recentResult) {
    while ($row = $recentResult->fetch_assoc()) {
        $recent[] = [
            'tipo' => $row['tipo'],
            'descripcion' => $row['descripcion'],
            'monto' => $row['monto'] !== null ? number_format((float) $row['monto'], 2) : null,
            'created_at' => $row['created_at']
        ];
    }
}

echo json_encode([
    'ventas_hoy'       => number_format(floatval($ventasRow['total_dia']), 2),
    'num_ventas'       => intval($ventasRow['num_ventas']),
    'produccion_pct'   => $porcentaje,
    'stock_critico'    => intval($criticoRow['num']),
    'pedidos_pendientes' => intval($pedidosRow['num']),
    'recent' => $recent
]);
?>
