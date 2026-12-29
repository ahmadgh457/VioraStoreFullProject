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

$chk = $conn->prepare("SELECT id FROM products WHERE id = ? LIMIT 1");
$chk->bind_param("i", $productId);
$chk->execute();
$chk->store_result();
if ($chk->num_rows === 0) {
    $chk->close();
    echo json_encode(['success' => false, 'message' => 'Product not found.']);
    exit;
}
$chk->close();

$stmt = $conn->prepare("INSERT IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)");
$stmt->bind_param("ii", $userId, $productId);
$stmt->execute();
$affected = $stmt->affected_rows;
$stmt->close();
$conn->close();

if ($affected === 0) {

    echo json_encode([
        'success'       => false,
        'already_exists' => true,
        'message'       => 'Already in wishlist.',
    ]);
} else {
    echo json_encode(['success' => true, 'message' => 'Added to wishlist.']);
}
