<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");

require_once '../../config/db.php';

$userId  = (int)($_SESSION['user_id'] ?? ($_GET['user_id']  ?? 0));
$orderId = (int)($_GET['order_id'] ?? 0);

if (!$userId) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in.']);
    exit;
}
if (!$orderId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'order_id is required.']);
    exit;
}

$orderStmt = $conn->prepare("
    SELECT id, full_name, email, phone, city, address,
           payment_method, total_amount, status, order_date
    FROM   orders
    WHERE  id = ? AND user_id = ?
    LIMIT  1
");
$orderStmt->bind_param("ii", $orderId, $userId);
$orderStmt->execute();
$orderResult = $orderStmt->get_result();

if ($orderResult->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'Order not found.']);
    $orderStmt->close();
    $conn->close();
    exit;
}

$order = $orderResult->fetch_assoc();
$orderStmt->close();

$itemsStmt = $conn->prepare("
    SELECT
        oi.product_id,
        oi.quantity,
        oi.price_at_purchase,
        p.name,
        p.brand,
        p.image
    FROM   order_items oi
    JOIN   products    p  ON oi.product_id = p.id
    WHERE  oi.order_id = ?
");
$itemsStmt->bind_param("i", $orderId);
$itemsStmt->execute();
$itemsResult = $itemsStmt->get_result();

$items = [];
while ($row = $itemsResult->fetch_assoc()) {
    $items[] = [
        'product_id'        => (int)  $row['product_id'],
        'name'              =>        $row['name'],
        'brand'             =>        $row['brand'],
        'image'             =>        $row['image'],
        'quantity'          => (int)  $row['quantity'],
        'price_at_purchase' => (float)$row['price_at_purchase'],
        'line_total'        => (float)($row['price_at_purchase'] * $row['quantity']),
    ];
}
$itemsStmt->close();
$conn->close();

echo json_encode([
    'success' => true,
    'order'   => [
        'id'             => (int)  $order['id'],
        'full_name'      =>        $order['full_name'],
        'email'          =>        $order['email'],
        'phone'          =>        $order['phone'],
        'city'           =>        $order['city'],
        'address'        =>        $order['address'],
        'payment_method' =>        $order['payment_method'],
        'total_amount'   => (float)$order['total_amount'],
        'status'         =>        $order['status'],
        'order_date'     =>        $order['order_date'],
        'items'          =>        $items,
    ],
]);
