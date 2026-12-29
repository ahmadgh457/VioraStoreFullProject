<?php

session_start();

header('Content-Type: application/json');

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

require_once '../../../config/db.php';

$result = $conn->query("SELECT id, name, slug FROM categories ORDER BY name ASC");

if (!$result) {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $conn->error]);
    $conn->close();
    exit;
}

$categories = [];
while ($row = $result->fetch_assoc()) {
    $row['id'] = (int) $row['id'];
    $categories[] = $row;
}

$conn->close();
echo json_encode(['success' => true, 'categories' => $categories]);
