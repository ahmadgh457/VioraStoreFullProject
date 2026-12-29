<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");

require_once '../../config/db.php';

$sessionUserId = (int)($_SESSION['user_id'] ?? 0);

if (!$sessionUserId) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in.', 'orders' => []]);
    exit;
}

$userId = $sessionUserId;

$stmt = $conn->prepare("
    SELECT
        o.id,
        o.total_amount,
        o.status,
        o.payment_method,
        o.order_date,
        COUNT(oi.id) AS items_count
    FROM   orders      o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    WHERE  o.user_id = ?
    GROUP  BY o.id
    ORDER  BY o.order_date DESC
");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

$orders = [];
while ($row = $result->fetch_assoc()) {
    $orders[] = [
        'id'             => (int)  $row['id'],
        'total_amount'   => (float)$row['total_amount'],
        'status'         =>        $row['status'],
        'payment_method' =>        $row['payment_method'],
        'order_date'     =>        $row['order_date'],
        'items_count'    => (int)  $row['items_count'],
    ];
}

$stmt->close();
$conn->close();

echo json_encode(['success' => true, 'orders' => $orders]);
