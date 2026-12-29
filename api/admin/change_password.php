<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");
error_reporting(0);
ini_set('display_errors', '0');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'POST only.']);
    exit;
}

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Forbidden.']);
    exit;
}

require_once '../../config/db.php';

$body       = json_decode(file_get_contents('php://input'), true) ?? [];
$currentPwd = $body['current_password']  ?? '';
$newPwd     = $body['new_password']      ?? '';
$confirmPwd = $body['confirm_password']  ?? '';

if ($currentPwd === '' || $newPwd === '' || $confirmPwd === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'All three password fields are required.']);
    exit;
}
if ($newPwd !== $confirmPwd) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'New passwords do not match.']);
    exit;
}
if (strlen($newPwd) < 8) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'New password must be at least 8 characters.']);
    exit;
}
if ($currentPwd === $newPwd) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'New password must differ from the current password.']);
    exit;
}

$sessionEmail = $_SESSION['admin_email'] ?? '';

if ($sessionEmail !== '') {
    $stmt = $conn->prepare("SELECT id, password FROM admins WHERE email = ? LIMIT 1");
    $stmt->bind_param("s", $sessionEmail);
} else {
    $stmt = $conn->prepare("SELECT id, password FROM admins ORDER BY id LIMIT 1");
}
$stmt->execute();
$admin = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$admin) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'No admin account found in the database.']);
    $conn->close();
    exit;
}

if (!password_verify($currentPwd, $admin['password'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Current password is incorrect.']);
    $conn->close();
    exit;
}

$newHash = password_hash($newPwd, PASSWORD_DEFAULT);
$adminId = (int)$admin['id'];

$upd = $conn->prepare("UPDATE admins SET password = ? WHERE id = ?");
$upd->bind_param("si", $newHash, $adminId);
$upd->execute();
$upd->close();
$conn->close();

echo json_encode(['success' => true, 'message' => 'Password updated successfully.']);
