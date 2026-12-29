<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'POST only.']);
    exit;
}

require_once '../../config/db.php';

$body   = json_decode(file_get_contents("php://input"), true) ?? [];
$userId = (int)($_SESSION['user_id'] ?? ($body['user_id'] ?? 0));

if (!$userId) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in.']);
    exit;
}

$stmt = $conn->prepare("DELETE FROM cart WHERE user_id = ?");
$stmt->bind_param("i", $userId);
$stmt->execute();
$deleted = $stmt->affected_rows;
$stmt->close();
$conn->close();

echo json_encode(['success' => true, 'deleted' => $deleted]);
