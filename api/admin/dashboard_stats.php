<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized.']);
    exit;
}

require_once '../../config/db.php';

$stats = [];

$r = $conn->query("SELECT COUNT(*) AS cnt FROM products");
$stats['total_products'] = (int)$r->fetch_assoc()['cnt'];

$r = $conn->query("SELECT COUNT(*) AS cnt FROM orders");
$stats['total_orders'] = (int)$r->fetch_assoc()['cnt'];

$r = $conn->query("SELECT COUNT(*) AS cnt FROM users");
$stats['total_users'] = (int)$r->fetch_assoc()['cnt'];

$r = $conn->query("
    SELECT COALESCE(SUM(total_amount), 0) AS rev
    FROM   orders
    WHERE  status != 'cancelled'
");
$stats['total_revenue'] = (float)$r->fetch_assoc()['rev'];

$r = $conn->query("SELECT status, COUNT(*) AS cnt FROM orders GROUP BY status");
$stats['status_counts'] = [
    'pending'    => 0,
    'processing' => 0,
    'shipped'    => 0,
    'delivered'  => 0,
    'cancelled'  => 0,
];
while ($row = $r->fetch_assoc()) {
    $stats['status_counts'][$row['status']] = (int)$row['cnt'];
}

$r = $conn->query("
    SELECT o.id, o.full_name, o.total_amount, o.status, o.order_date,
           COUNT(oi.id) AS items_count
    FROM   orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    GROUP  BY o.id
    ORDER  BY o.order_date DESC
    LIMIT  10
");
$stats['recent_orders'] = [];
while ($row = $r->fetch_assoc()) {
    $stats['recent_orders'][] = [
        'id'           => (int)  $row['id'],
        'full_name'    =>        $row['full_name'],
        'total_amount' => (float)$row['total_amount'],
        'status'       =>        $row['status'],
        'order_date'   =>        $row['order_date'],
        'items_count'  => (int)  $row['items_count'],
    ];
}

$r = $conn->query("
    SELECT p.id, p.name, p.brand, p.image, p.price,
           COALESCE(SUM(oi.quantity), 0) AS total_sold
    FROM   products p
    LEFT JOIN order_items oi ON oi.product_id = p.id
    GROUP  BY p.id
    ORDER  BY total_sold DESC
    LIMIT  5
");
$stats['top_products'] = [];
while ($row = $r->fetch_assoc()) {
    $stats['top_products'][] = [
        'id'         => (int)  $row['id'],
        'name'       =>        $row['name'],
        'brand'      =>        $row['brand'],
        'image'      =>        $row['image'],
        'price'      => (float)$row['price'],
        'total_sold' => (int)  $row['total_sold'],
    ];
}

$conn->close();

echo json_encode(['success' => true, 'stats' => $stats]);
