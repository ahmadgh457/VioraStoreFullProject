<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");
error_reporting(0);
ini_set('display_errors', '0');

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

$sessionEmail = $_SESSION['admin_email'] ?? '';

if ($sessionEmail !== '') {
    $stmt = $conn->prepare(
        "SELECT id, email, first_name, last_name, phone, bio, avatar
         FROM   admins
         WHERE  email = ?
         LIMIT  1"
    );
    $stmt->bind_param("s", $sessionEmail);
} else {

    $stmt = $conn->prepare(
        "SELECT id, email, first_name, last_name, phone, bio, avatar
         FROM   admins
         ORDER  BY id
         LIMIT  1"
    );
}

$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();
$conn->close();

if (!$row) {
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'No admin account found in the database.']);
    exit;
}

echo json_encode([
    'success' => true,
    'profile' => [
        'id'         => (int)($row['id']),
        'email'      => $row['email']      ?? '',
        'first_name' => $row['first_name'] ?? '',
        'last_name'  => $row['last_name']  ?? '',
        'phone'      => $row['phone']      ?? '',
        'bio'        => $row['bio']        ?? '',
        'avatar'     => $row['avatar']     ?? '',
    ],
]);
