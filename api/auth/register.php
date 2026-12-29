<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Only POST requests are accepted.']);
    exit;
}

require_once '../../config/db.php';

$rawBody = file_get_contents("php://input");
$body    = json_decode($rawBody, true);

if (!$body) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Request body must be valid JSON.',
    ]);
    exit;
}

$name     = trim($body['name']     ?? '');
$email    = trim($body['email']    ?? '');
$phone    = trim($body['phone']    ?? '');
$password = trim($body['password'] ?? '');

$errors = [];

if ($name === '') {
    $errors['name'] = 'Full name is required.';
} elseif (mb_strlen($name) < 2) {
    $errors['name'] = 'Name must be at least 2 characters.';
} elseif (mb_strlen($name) > 100) {
    $errors['name'] = 'Name must not exceed 100 characters.';
}

if ($email === '') {
    $errors['email'] = 'Email address is required.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {

    $errors['email'] = 'Please enter a valid email address.';
} elseif (mb_strlen($email) > 150) {
    $errors['email'] = 'Email must not exceed 150 characters.';
}

if ($phone !== '') {

    $phone = preg_replace('/[\s\-]/', '', $phone);
    if (!preg_match('/^\+?[0-9]{7,15}$/', $phone)) {
        $errors['phone'] = 'Phone number must contain 7–15 digits.';
    }
}

if ($password === '') {
    $errors['password'] = 'Password is required.';
} elseif (mb_strlen($password) < 6) {
    $errors['password'] = 'Password must be at least 6 characters.';
} elseif (mb_strlen($password) > 100) {
    $errors['password'] = 'Password must not exceed 100 characters.';
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please fix the errors below.',
        'errors'  => $errors,
    ]);
    exit;
}

$checkStmt = $conn->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
$checkStmt->bind_param("s", $email);
$checkStmt->execute();
$checkStmt->store_result();

if ($checkStmt->num_rows > 0) {
    $checkStmt->close();
    http_response_code(409);
    echo json_encode([
        'success' => false,
        'message' => 'An account with this email already exists.',
        'errors'  => ['email' => 'This email is already registered.'],
    ]);
    exit;
}
$checkStmt->close();

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$insertStmt = $conn->prepare(
    "INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)"
);
$insertStmt->bind_param("ssss", $name, $email, $phone, $hashedPassword);

if (!$insertStmt->execute()) {

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Could not create account. Please try again later.',
    ]);
    $insertStmt->close();
    exit;
}

$newUserId = $insertStmt->insert_id;
$insertStmt->close();

http_response_code(201);
echo json_encode([
    'success' => true,
    'message' => 'Account created successfully. You can now log in.',
    'user'    => [
        'id'    => $newUserId,
        'name'  => $name,
        'email' => $email,
        'phone' => $phone
    ]
]);

$conn->close();
