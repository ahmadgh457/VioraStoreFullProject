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
    echo json_encode(['success' => false, 'message' => 'Invalid user ID']);
    exit;
}

$chkStmt = $conn->prepare("SELECT id, name FROM users WHERE id = ?");
if (!$chkStmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}
$chkStmt->bind_param('i', $id);
$chkStmt->execute();
$chkStmt->store_result();

if ($chkStmt->num_rows === 0) {
    $chkStmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'User not found']);
    exit;
}
$chkStmt->close();

$ordStmt = $conn->prepare("SELECT COUNT(*) AS cnt FROM orders WHERE user_id = ?");
if (!$ordStmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}
$ordStmt->bind_param('i', $id);
$ordStmt->execute();
$ordStmt->bind_result($orderCount);
$ordStmt->fetch();
$ordStmt->close();

if ($orderCount > 0) {
    $conn->close();
    echo json_encode([
        'success' => false,
        'message' => "Cannot delete: this user has {$orderCount} order(s). "
                   . "Set status to 'Suspended' instead to disable the account.",
    ]);
    exit;
}

$delStmt = $conn->prepare("DELETE FROM users WHERE id = ?");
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
        echo json_encode(['success' => true, 'message' => 'User deleted successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'User not found or already deleted']);
    }
} else {
    $err = $conn->error;
    $delStmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $err]);
}
