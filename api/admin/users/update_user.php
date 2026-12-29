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
if (!$input) {
    echo json_encode(['success' => false, 'message' => 'Invalid JSON body']);
    exit;
}

$id     = isset($input['id'])     ? (int)   $input['id']     : 0;
$name   = trim($input['name']     ?? '');
$email  = trim($input['email']    ?? '');
$role   = trim($input['role']     ?? 'customer');
$status = trim($input['status']   ?? 'active');

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid user ID']);
    exit;
}
if ($name === '' || strlen($name) < 2) {
    echo json_encode(['success' => false, 'message' => 'Name is required (min 2 characters)']);
    exit;
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'A valid email address is required']);
    exit;
}

$allowedRoles    = ['customer', 'admin', 'moderator'];
$allowedStatuses = ['active', 'inactive', 'suspended'];

if (!in_array($role, $allowedRoles)) {
    echo json_encode(['success' => false, 'message' => 'Invalid role value']);
    exit;
}
if (!in_array($status, $allowedStatuses)) {
    echo json_encode(['success' => false, 'message' => 'Invalid status value']);
    exit;
}

$emailStmt = $conn->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
if (!$emailStmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}
$emailStmt->bind_param('si', $email, $id);
$emailStmt->execute();
$emailStmt->store_result();

if ($emailStmt->num_rows > 0) {
    $emailStmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'This email is already used by another account']);
    exit;
}
$emailStmt->close();

$colRole = $conn->query("SHOW COLUMNS FROM users LIKE 'role'");
if ($colRole && $colRole->num_rows === 0) {
    $conn->query("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'customer'");
}
$colStatus = $conn->query("SHOW COLUMNS FROM users LIKE 'status'");
if ($colStatus && $colStatus->num_rows === 0) {
    $conn->query("ALTER TABLE users ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'active'");
}

$stmt = $conn->prepare(
    "UPDATE users SET name = ?, email = ?, role = ?, status = ? WHERE id = ?"
);
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param('ssssi', $name, $email, $role, $status, $id);

if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => true, 'message' => 'User updated successfully']);
} else {
    $err = $conn->error;
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $err]);
}
