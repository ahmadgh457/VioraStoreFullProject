<?php

session_start();
header('Content-Type: application/json');
header('Cache-Control: no-store');

echo json_encode(['active' => ($_SESSION['admin_logged_in'] ?? false) === true]);
