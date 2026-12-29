<?php

define('DB_HOST', 'localhost');
define('DB_USER', 'viora_app');
define('DB_PASS', 'REPLACE_WITH_LOCAL_PASSWORD');
define('DB_NAME', 'viora_store');

$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed. Check config/db.php settings.'
    ]);
    exit;
}

$conn->set_charset("utf8mb4");
