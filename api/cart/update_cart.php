<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'POST only.']);
    exit;
}

require_once '../../config/db.php';

$body      = json_decode(file_get_contents("php://input"), true) ?? [];
$userId    = (int)($_SESSION['user_id'] ?? ($body['user_id']    ?? 0));
$productId = (int)($body['product_id'] ?? 0);
$quantity  = (int)($body['quantity']   ?? 1);

if (!$userId) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in.']);
    exit;
}

if ($quantity < 1) {
    $del = $conn->prepare("DELETE FROM cart WHERE user_id = ? AND product_id = ?");
    $del->bind_param("ii", $userId, $productId);
    $del->execute();
    $del->close();
    $conn->close();
    echo json_encode(['success' => true, 'removed' => true]);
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

if ($quantity > $stock) {
    echo json_encode(['success' => false, 'message' => "Only {$stock} item(s) in stock."]);
    exit;
}

$stmt = $conn->prepare("UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?");
$stmt->bind_param("iii", $quantity, $userId, $productId);
$stmt->execute();
$stmt->close();
$conn->close();

echo json_encode(['success' => true, 'new_quantity' => $quantity]);
