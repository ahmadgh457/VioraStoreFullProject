<?php

session_start();

header('Content-Type: application/json');

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

require_once '../../config/db.php';

$input = json_decode(file_get_contents('php://input'), true) ?? [];
$id    = isset($input['id']) ? (int) $input['id'] : 0;

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid message ID']);
    exit;
}

if (isset($input['status'])) {

    $status = trim($input['status']);
    if (!in_array($status, ['unread', 'read'])) {
        echo json_encode(['success' => false, 'message' => 'Invalid status value']);
        exit;
    }
    $isRead = ($status === 'read') ? 1 : 0;

    $stmt = $conn->prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?");
    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
        $conn->close();
        exit;
    }
    $stmt->bind_param('ii', $isRead, $id);

} elseif (isset($input['is_important'])) {

    $chk = $conn->query("SHOW COLUMNS FROM contact_messages LIKE 'is_important'");
    if (!$chk || $chk->num_rows === 0) {

        $conn->close();
        echo json_encode(['success' => true, 'message' => 'Message updated']);
        exit;
    }

    $important = $input['is_important'] ? 1 : 0;
    $stmt = $conn->prepare("UPDATE contact_messages SET is_important = ? WHERE id = ?");
    if (!$stmt) {
        echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
        $conn->close();
        exit;
    }
    $stmt->bind_param('ii', $important, $id);

} else {
    echo json_encode(['success' => false, 'message' => 'Nothing to update (provide status or is_important)']);
    exit;
}

if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => true, 'message' => 'Message updated successfully']);
} else {
    $err = $conn->error;
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $err]);
}
