<?php

session_start();
header('Content-Type: application/json');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false]);
    exit;
}

unset($_SESSION['admin_logged_in'], $_SESSION['admin_email']);
session_regenerate_id(true);
echo json_encode(['success' => true]);
