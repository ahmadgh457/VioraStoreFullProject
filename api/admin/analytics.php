<?php

session_start();

header('Content-Type: application/json');

error_reporting(0);
ini_set('display_errors', '0');

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

require_once '../../config/db.php';

$days = max(1, (int)($_GET['days'] ?? 30));

$r = $conn->query("SELECT COALESCE(SUM(total_amount),0) AS rev FROM orders WHERE status != 'cancelled'");
$totalRevenue = ($r !== false) ? (float)($r->fetch_assoc()['rev'] ?? 0) : 0.0;

$r = $conn->query("
    SELECT COALESCE(SUM(total_amount),0) AS rev
    FROM orders
    WHERE status != 'cancelled'
      AND DATE_FORMAT(order_date,'%Y-%m') = DATE_FORMAT(NOW(),'%Y-%m')
");
$monthlyRevenue = ($r !== false) ? (float)($r->fetch_assoc()['rev'] ?? 0) : 0.0;

$r = $conn->query("
    SELECT COUNT(*) AS cnt FROM orders
    WHERE DATE_FORMAT(order_date,'%Y-%m') = DATE_FORMAT(NOW(),'%Y-%m')
");
$monthlyOrders = ($r !== false) ? (int)($r->fetch_assoc()['cnt'] ?? 0) : 0;

$r = $conn->query("
    SELECT c.name, COALESCE(SUM(oi.quantity),0) AS sold
    FROM categories c
    JOIN products p ON p.category_id = c.id
    JOIN order_items oi ON oi.product_id = p.id
    JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
    GROUP BY c.id
    ORDER BY sold DESC
    LIMIT 1
");
$topCategory = $r ? ($r->fetch_assoc()['name'] ?? 'N/A') : 'N/A';

$monthlyTrend = [];
$stmt = $conn->prepare("
    SELECT DATE_FORMAT(order_date,'%b %Y') AS label,
           COALESCE(SUM(total_amount),0)   AS revenue,
           COUNT(*)                         AS orders
    FROM orders
    WHERE status != 'cancelled'
      AND order_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
    GROUP BY DATE_FORMAT(order_date,'%Y-%m')
    ORDER BY MIN(order_date) ASC
");
if ($stmt) {
    $stmt->execute();
    $result = $stmt->get_result();
    while ($row = $result->fetch_assoc()) {
        $monthlyTrend[] = [
            'label'   => $row['label'],
            'revenue' => (float) $row['revenue'],
            'orders'  => (int)   $row['orders'],
        ];
    }
    $stmt->close();
}

if (count($monthlyTrend) < 2) {

    $filledTrend = [];
    for ($i = 5; $i >= 0; $i--) {
        $dt = new DateTime();
        $dt->modify("-{$i} months");
        $lbl = $dt->format('M Y');
        $found = null;
        foreach ($monthlyTrend as $m) {
            if ($m['label'] === $lbl) { $found = $m; break; }
        }
        $filledTrend[] = $found ?? ['label' => $lbl, 'revenue' => 0, 'orders' => 0];
    }
    $monthlyTrend = $filledTrend;
}

$ordersByStatus = ['pending'=>0,'processing'=>0,'shipped'=>0,'delivered'=>0,'cancelled'=>0];
$r = $conn->query("SELECT status, COUNT(*) AS cnt FROM orders GROUP BY status");
if ($r) {
    while ($row = $r->fetch_assoc()) {
        $ordersByStatus[$row['status']] = (int)$row['cnt'];
    }
}

$topProducts = [];
$r = $conn->query("
    SELECT p.name, p.brand, p.image,
           COALESCE(SUM(oi.quantity),0)                        AS total_sold,
           COALESCE(SUM(oi.quantity * oi.price_at_purchase),0) AS revenue
    FROM products p
    LEFT JOIN order_items oi ON oi.product_id = p.id
    LEFT JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
    GROUP BY p.id
    ORDER BY total_sold DESC
    LIMIT 5
");
if ($r) {
    while ($row = $r->fetch_assoc()) {
        $topProducts[] = [
            'name'       => $row['name'],
            'brand'      => $row['brand'],
            'image'      => $row['image'],
            'total_sold' => (int)   $row['total_sold'],
            'revenue'    => (float) $row['revenue'],
        ];
    }
}

$salesByCategory = [];
$r = $conn->query("
    SELECT c.name,
           COALESCE(SUM(oi.quantity),0)                        AS total_sold,
           COALESCE(SUM(oi.quantity * oi.price_at_purchase),0) AS revenue
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    LEFT JOIN order_items oi ON oi.product_id = p.id
    LEFT JOIN orders o ON o.id = oi.order_id AND o.status != 'cancelled'
    GROUP BY c.id
    ORDER BY revenue DESC
    LIMIT 5
");
if ($r) {
    while ($row = $r->fetch_assoc()) {
        $salesByCategory[] = [
            'name'       => $row['name'],
            'total_sold' => (int)   $row['total_sold'],
            'revenue'    => (float) $row['revenue'],
        ];
    }
}

$conn->close();

echo json_encode([
    'success'            => true,
    'key_metrics'        => [
        'total_revenue'   => $totalRevenue,
        'monthly_revenue' => $monthlyRevenue,
        'monthly_orders'  => $monthlyOrders,
        'top_category'    => $topCategory,
    ],
    'monthly_trend'      => $monthlyTrend,
    'orders_by_status'   => $ordersByStatus,
    'top_products'       => $topProducts,
    'sales_by_category'  => $salesByCategory,
]);
