<?php

session_start();

header('Content-Type: application/json');

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

require_once '../../../config/db.php';

$input = json_decode(file_get_contents('php://input'), true);
$id    = isset($input['id']) ? (int) $input['id'] : 0;

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid product ID']);
    exit;
}

$checkStmt = $conn->prepare("SELECT id, name FROM products WHERE id = ?");
if (!$checkStmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}
$checkStmt->bind_param('i', $id);
$checkStmt->execute();
$checkStmt->store_result();

if ($checkStmt->num_rows === 0) {
    $checkStmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Product not found']);
    exit;
}
$checkStmt->close();

$orderStmt = $conn->prepare(
    "SELECT COUNT(*) AS cnt FROM order_items WHERE product_id = ?"
);
if (!$orderStmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}
$orderStmt->bind_param('i', $id);
$orderStmt->execute();
$orderStmt->bind_result($orderCount);
$orderStmt->fetch();
$orderStmt->close();

if ($orderCount > 0) {
    $conn->close();
    echo json_encode([
        'success' => false,
        'message' => "Cannot delete: this product is referenced by {$orderCount} order(s). "
                   . "Consider setting stock to 0 instead.",
    ]);
    exit;
}

$delStmt = $conn->prepare("DELETE FROM products WHERE id = ?");
if (!$delStmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}
$delStmt->bind_param('i', $id);

if ($delStmt->execute()) {
    $affected = $delStmt->affected_rows;
    $delStmt->close();
    $conn->close();

    if ($affected > 0) {
        echo json_encode(['success' => true, 'message' => 'Product deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Product not found or already deleted']);
    }
} else {
    $err = $conn->error;
    $delStmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $err]);
}
