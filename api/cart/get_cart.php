<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");

require_once '../../config/db.php';

$userId = (int)($_SESSION['user_id'] ?? ($_GET['user_id'] ?? 0));

if (!$userId) {
    echo json_encode(['success' => false, 'message' => 'Not logged in.', 'items' => []]);
    exit;
}

$stmt = $conn->prepare("
    SELECT
        p.id         AS id,
        p.name       AS name,
        p.brand      AS brand,
        p.price      AS price,
        p.image      AS image,
        p.stock      AS stock,
        p.rating     AS rating,
        c.quantity   AS quantity
    FROM   cart     c
    JOIN   products p ON c.product_id = p.id
    WHERE  c.user_id = ?
    ORDER  BY c.added_at DESC
");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

$items    = [];
$total_qty = 0;

while ($row = $result->fetch_assoc()) {
    $qty        = (int)$row['quantity'];
    $total_qty += $qty;
    $items[]    = [
        'id'       => (int)  $row['id'],
        'name'     =>        $row['name'],
        'brand'    =>        $row['brand'],
        'price'    => (float)$row['price'],
        'image'    =>        $row['image'],
        'stock'    => (int)  $row['stock'],
        'rating'   => (float)$row['rating'],
        'quantity' => $qty,
    ];
}

$stmt->close();
$conn->close();

echo json_encode([
    'success' => true,
    'items'   => $items,
    'count'   => $total_qty,
]);
