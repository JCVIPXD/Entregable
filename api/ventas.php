<?php
/**
 * Ventas (POS) API
 * GET  /api/ventas.php              -> productos disponibles
 * POST /api/ventas.php              -> registrar venta y descontar stock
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
    $action = $_GET['action'] ?? 'products';

    if ($action === 'products') {
        // Listar productos activos para el POS
        $result = $conn->query("SELECT id, nombre, categoria, precio FROM products WHERE estado = 'activo' ORDER BY nombre");
        $products = [];
        while ($row = $result->fetch_assoc()) {
            $products[] = $row;
        }
        echo json_encode(['products' => $products]);
        exit();
    }

    if ($action === 'recent') {
        // Últimas ventas
        $query = "SELECT s.id, s.total, s.metodo_pago, s.estado, s.created_at, u.nombre as cajero,
                  COUNT(sd.id) as num_productos
                  FROM sales s
                  LEFT JOIN users u ON s.user_id = u.id
                  LEFT JOIN sale_details sd ON s.id = sd.sale_id
                  WHERE DATE(s.created_at) = CURDATE()
                  GROUP BY s.id ORDER BY s.created_at DESC LIMIT 20";

        $result = $conn->query($query);
        $sales = [];
        while ($row = $result->fetch_assoc()) {
            $sales[] = $row;
        }

        // KPI del día
        $kpi = $conn->query("SELECT COUNT(*) as num_ventas, COALESCE(SUM(total), 0) as total_dia
                             FROM sales WHERE DATE(created_at) = CURDATE() AND estado = 'completada'")->fetch_assoc();

        echo json_encode(['sales' => $sales, 'kpi' => $kpi]);
        exit();
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true) ?? [];

    $items      = $data['items'] ?? [];
    $metodo     = $data['metodo_pago'] ?? 'efectivo';
    $descuento  = floatval($data['descuento'] ?? 0);

    if (empty($items)) {
        http_response_code(400);
        echo json_encode(['error' => 'No hay productos en la venta']);
        exit();
    }

    // Calcular total
    $subtotal = 0;
    foreach ($items as $item) {
        $subtotal += floatval($item['precio']) * intval($item['qty']);
    }
    $total = $subtotal - $descuento;

    if ($total < 0) {
        http_response_code(400);
        echo json_encode(['error' => 'El descuento no puede ser mayor al total']);
        exit();
    }

    // Iniciar transacción
    $conn->begin_transaction();

    try {
        // Insertar venta
        $stmt = $conn->prepare("INSERT INTO sales (user_id, metodo_pago, total, descuento) VALUES (?, ?, ?, ?)");
        $stmt->bind_param('isdd', $user_id, $metodo, $total, $descuento);
        $stmt->execute();
        $sale_id = $conn->insert_id;

        // Insertar detalles y descontar stock (si hubiera relación directa)
        foreach ($items as $item) {
            $product_id    = intval($item['product_id']);
            $qty           = intval($item['qty']);
            $precio        = floatval($item['precio']);
            $subtotal_item = $precio * $qty;

            $stmt2 = $conn->prepare("INSERT INTO sale_details (sale_id, product_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)");
            $stmt2->bind_param('iiidd', $sale_id, $product_id, $qty, $precio, $subtotal_item);
            $stmt2->execute();
        }

        $conn->commit();

        echo json_encode([
            'success'    => true,
            'message'    => 'Venta registrada correctamente',
            'sale_id'    => $sale_id,
            'total'      => $total
        ]);

    } catch (Exception $e) {
        $conn->rollback();
        http_response_code(500);
        echo json_encode(['error' => 'Error al registrar venta: ' . $e->getMessage()]);
    }
    exit();
}

http_response_code(405);
echo json_encode(['error' => 'Método no permitido']);
?>
