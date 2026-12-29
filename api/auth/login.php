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

session_start();

require_once '../../config/db.php';

$body = json_decode(file_get_contents("php://input"), true);

if (!$body) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Request body must be valid JSON.']);
    exit;
}

$email    = trim($body['email']    ?? '');
$password = trim($body['password'] ?? '');

$errors = [];

if ($email === '') {
    $errors['email'] = 'Email address is required.';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid email address.';
}

if ($password === '') {
    $errors['password'] = 'Password is required.';
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please fix the errors below.',
        'errors'  => $errors
    ]);
    exit;
}

$stmt = $conn->prepare(
    "SELECT id, name, email, phone, password FROM users WHERE email = ? LIMIT 1"
);
$stmt->bind_param("s", $email);
$stmt->execute();

$stmt->store_result();

if ($stmt->num_rows === 0) {

    $stmt->close();
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Incorrect email or password.'
    ]);
    exit;
}

$stmt->bind_result($userId, $userName, $userEmail, $userPhone, $hashedPassword);
$stmt->fetch();
$stmt->close();

if (!password_verify($password, $hashedPassword)) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Incorrect email or password.'
    ]);
    exit;
}

$_SESSION['user_id']    = $userId;
$_SESSION['user_name']  = $userName;
$_SESSION['user_email'] = $userEmail;
$_SESSION['logged_in']  = true;
$_SESSION['login_time'] = time();

session_regenerate_id(true);

http_response_code(200);
echo json_encode([
    'success'    => true,
    'message'    => 'Logged in successfully.',
    'session_id' => session_id(),
    'user'       => [
        'id'    => $userId,
        'name'  => $userName,
        'email' => $userEmail,
        'phone' => $userPhone
    ]
]);

$conn->close();
