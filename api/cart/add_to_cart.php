<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'POST only.']);
    exit;
}

require_once '../../config/db.php';

$body      = json_decode(file_get_contents("php://input"), true) ?? [];
$userId    = (int)($_SESSION['user_id'] ?? ($body['user_id']    ?? 0));
$productId = (int)($body['product_id'] ?? 0);
$quantity  = max(1, (int)($body['quantity'] ?? 1));

if (!$userId) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in.']);
    exit;
}
if (!$productId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid product_id.']);
    exit;
}

$check = $conn->prepare("SELECT stock FROM products WHERE id = ? LIMIT 1");
$check->bind_param("i", $productId);
$check->execute();
$check->store_result();

if ($check->num_rows === 0) {
    $check->close();
    echo json_encode(['success' => false, 'message' => 'Product not found.']);
    exit;
}

$check->bind_result($stock);
$check->fetch();
$check->close();

$cur = $conn->prepare("SELECT quantity FROM cart WHERE user_id = ? AND product_id = ? LIMIT 1");
$cur->bind_param("ii", $userId, $productId);
$cur->execute();
$cur->store_result();
$currentQty = 0;
if ($cur->num_rows > 0) {
    $cur->bind_result($currentQty);
    $cur->fetch();
}
$cur->close();

$newQty = $currentQty + $quantity;
if ($newQty > $stock) {
    echo json_encode(['success' => false, 'message' => "Only {$stock} item(s) available (you already have {$currentQty} in cart)."]);
    exit;
}

$stmt = $conn->prepare("
    INSERT INTO cart (user_id, product_id, quantity)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)
");
$stmt->bind_param("iii", $userId, $productId, $quantity);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'DB error: ' . $stmt->error]);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();
$conn->close();

echo json_encode([
    'success'      => true,
    'message'      => 'Added to cart.',
    'new_quantity' => $newQty,
]);
