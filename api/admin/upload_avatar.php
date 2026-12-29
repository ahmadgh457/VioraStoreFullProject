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

$r = $conn->query("SHOW COLUMNS FROM `admins` LIKE 'avatar'");
if ($r && $r->num_rows === 0) {
    $conn->query(
        "ALTER TABLE `admins`
         ADD COLUMN `avatar` VARCHAR(255) NULL DEFAULT NULL"
    );
}

$sessionEmail = $_SESSION['admin_email'] ?? '';

if ($sessionEmail !== '') {
    $sel = $conn->prepare("SELECT id, avatar FROM admins WHERE email = ? LIMIT 1");
    $sel->bind_param("s", $sessionEmail);
} else {
    $sel = $conn->prepare("SELECT id, avatar FROM admins ORDER BY id LIMIT 1");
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

if (!isset($_FILES['avatar']) || $_FILES['avatar']['error'] !== UPLOAD_ERR_OK) {
    $code = isset($_FILES['avatar']) ? (int)$_FILES['avatar']['error'] : -1;
    if ($code === UPLOAD_ERR_INI_SIZE || $code === UPLOAD_ERR_FORM_SIZE) {
        $msg = 'File exceeds the server\'s maximum upload size.';
    } elseif ($code === UPLOAD_ERR_NO_FILE) {
        $msg = 'No file was uploaded.';
    } else {
        $msg = 'Upload failed (PHP error code ' . $code . ').';
    }
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $msg]);
    $conn->close();
    exit;
}

$file     = $_FILES['avatar'];
$maxBytes = 2 * 1024 * 1024;

if ($file['size'] > $maxBytes) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'File exceeds the 2 MB limit.']);
    $conn->close();
    exit;
}

$finfo   = new finfo(FILEINFO_MIME_TYPE);
$mime    = $finfo->file($file['tmp_name']);
$allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

if (!array_key_exists($mime, $allowed)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Only JPG, PNG and WebP images are allowed.']);
    $conn->close();
    exit;
}

$ext = $allowed[$mime];

$uploadDir = __DIR__ . '/../../assets/images/admin/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$adminId    = (int)$admin['id'];
$filename   = 'admin_' . $adminId . '_' . uniqid('', true) . '.' . $ext;
$targetPath = $uploadDir . $filename;
$publicPath = 'assets/images/admin/' . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not save the file. Check directory permissions.']);
    $conn->close();
    exit;
}

$oldAvatar = $admin['avatar'] ?? '';
if ($oldAvatar !== '' && strpos($oldAvatar, 'assets/images/admin/') === 0) {
    $oldPath = __DIR__ . '/../../' . $oldAvatar;
    if (file_exists($oldPath)) {
        @unlink($oldPath);
    }
}

$upd = $conn->prepare("UPDATE admins SET avatar = ? WHERE id = ?");
$upd->bind_param("si", $publicPath, $adminId);
$upd->execute();
$upd->close();
$conn->close();

echo json_encode(['success' => true, 'avatar_url' => $publicPath]);
