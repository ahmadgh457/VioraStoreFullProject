<?php

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

require_once '../../config/db.php';

$conn->query("
    CREATE TABLE IF NOT EXISTS contact_messages (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        name         VARCHAR(100)  NOT NULL,
        email        VARCHAR(150)  NOT NULL,
        subject      VARCHAR(200)  NOT NULL DEFAULT '',
        message      TEXT          NOT NULL,
        newsletter   TINYINT(1)    NOT NULL DEFAULT 0,
        is_read      TINYINT(1)    NOT NULL DEFAULT 0,
        submitted_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");

$input   = json_decode(file_get_contents('php://input'), true) ?? [];
$name    = trim($input['name']    ?? '');
$email   = trim($input['email']   ?? '');
$subject = trim($input['subject'] ?? '');
$message = trim($input['message'] ?? '');

if ($name === '' || strlen($name) < 2) {
    echo json_encode(['success' => false, 'message' => 'Name is required (min 2 characters)']);
    exit;
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'A valid email address is required']);
    exit;
}
if ($message === '' || strlen($message) < 10) {
    echo json_encode(['success' => false, 'message' => 'Message is required (min 10 characters)']);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)"
);
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param('ssss', $name, $email, $subject, $message);

if ($stmt->execute()) {
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => true, 'message' => 'Message sent successfully']);
} else {
    $err = $conn->error;
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $err]);
}
