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
        p.id      AS id,
        p.name    AS name,
        p.brand   AS brand,
        p.price   AS price,
        p.image   AS image,
        p.rating  AS rating,
        p.stock   AS stock
    FROM   wishlist w
    JOIN   products p ON w.product_id = p.id
    WHERE  w.user_id = ?
    ORDER  BY w.added_at DESC
");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

$items = [];
while ($row = $result->fetch_assoc()) {
    $items[] = [
        'id'     => (int)  $row['id'],
        'name'   =>        $row['name'],
        'brand'  =>        $row['brand'],
        'price'  => (float)$row['price'],
        'image'  =>        $row['image'],
        'rating' => (float)$row['rating'],
        'stock'  => (int)  $row['stock'],
    ];
}

$stmt->close();
$conn->close();

echo json_encode(['success' => true, 'items' => $items]);
