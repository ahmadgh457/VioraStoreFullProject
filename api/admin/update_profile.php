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

$profileCols = [
    'first_name' => "VARCHAR(100) NULL DEFAULT NULL",
    'last_name'  => "VARCHAR(100) NULL DEFAULT NULL",
    'phone'      => "VARCHAR(30)  NULL DEFAULT NULL",
    'bio'        => "TEXT         NULL DEFAULT NULL",
    'avatar'     => "VARCHAR(255) NULL DEFAULT NULL",
];
foreach ($profileCols as $col => $def) {
    $safe = $conn->real_escape_string($col);
    $r    = $conn->query("SHOW COLUMNS FROM `admins` LIKE '{$safe}'");
    if ($r && $r->num_rows === 0) {
        $conn->query("ALTER TABLE `admins` ADD COLUMN `{$col}` {$def}");
    }
}

$body      = json_decode(file_get_contents('php://input'), true) ?? [];
$firstName = trim($body['first_name'] ?? '');
$lastName  = trim($body['last_name']  ?? '');
$phone     = trim($body['phone']      ?? '');
$bio       = trim($body['bio']        ?? '');

$sessionEmail = $_SESSION['admin_email'] ?? '';

if ($sessionEmail !== '') {
    $sel = $conn->prepare("SELECT id FROM admins WHERE email = ? LIMIT 1");
    $sel->bind_param("s", $sessionEmail);
} else {
    $sel = $conn->prepare("SELECT id FROM admins ORDER BY id LIMIT 1");
}
$sel->execute();
$admin = $sel->get_result()->fetch_assoc();
$sel->close();

if (!$admin) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'No admin account found in the database.']);
    $conn->close();
    exit;
}

$adminId = (int)$admin['id'];
$upd = $conn->prepare(
    "UPDATE admins
     SET    first_name = ?,
            last_name  = ?,
            phone      = ?,
            bio        = ?
     WHERE  id = ?"
);
$upd->bind_param("ssssi", $firstName, $lastName, $phone, $bio, $adminId);
$upd->execute();
$upd->close();
$conn->close();

echo json_encode(['success' => true, 'message' => 'Profile updated successfully.']);
