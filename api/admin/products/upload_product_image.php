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

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    $code = isset($_FILES['image']) ? (int)$_FILES['image']['error'] : -1;
    if ($code === UPLOAD_ERR_INI_SIZE || $code === UPLOAD_ERR_FORM_SIZE) {
        $msg = 'File exceeds the server\'s maximum upload size.';
    } elseif ($code === UPLOAD_ERR_NO_FILE) {
        $msg = 'No file was uploaded.';
    } else {
        $msg = 'Upload failed (PHP error code ' . $code . ').';
    }
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $msg]);
    exit;
}

$file     = $_FILES['image'];
$maxBytes = 3 * 1024 * 1024;

if ($file['size'] > $maxBytes) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'File exceeds the 3 MB limit.']);
    exit;
}

$finfo   = new finfo(FILEINFO_MIME_TYPE);
$mime    = $finfo->file($file['tmp_name']);
$allowed = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
];

if (!array_key_exists($mime, $allowed)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Only JPG, PNG and WebP images are allowed.']);
    exit;
}

$ext = $allowed[$mime];

$uploadDir  = __DIR__ . '/../../../assets/images/products/';
if (!is_dir($uploadDir)) {
    if (!mkdir($uploadDir, 0755, true)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Could not create upload directory.']);
        exit;
    }
}

$filename   = 'product_' . uniqid('', true) . '.' . $ext;
$targetPath = $uploadDir . $filename;
$publicPath = 'assets/images/products/' . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not save the file. Check directory permissions.']);
    exit;
}

echo json_encode(['success' => true, 'image_path' => $publicPath]);
