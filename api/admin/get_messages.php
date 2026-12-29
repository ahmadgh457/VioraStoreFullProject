<?php

session_start();

header('Content-Type: application/json');

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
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

$statusFilter = trim($_GET['status'] ?? '');
$search       = trim($_GET['search'] ?? '');

$sql    = "SELECT id, name, email, subject, message, is_read, submitted_at
           FROM contact_messages
           WHERE 1=1";
$params = [];
$types  = '';

if ($statusFilter === 'read') {
    $sql .= " AND is_read = 1";
} elseif ($statusFilter === 'unread') {
    $sql .= " AND is_read = 0";
}

if ($search !== '') {
    $sql     .= " AND (name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)";
    $like     = "%$search%";
    $params   = [$like, $like, $like, $like];
    $types   .= 'ssss';
}

$sql .= " ORDER BY submitted_at DESC";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}

if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$result   = $stmt->get_result();
$messages = [];

while ($row = $result->fetch_assoc()) {
    $isRead     = (bool) $row['is_read'];
    $messages[] = [
        'id'           => (int)  $row['id'],
        'name'         =>        $row['name'],
        'email'        =>        $row['email'],
        'subject'      =>        $row['subject']      ?? '',
        'message'      =>        $row['message'],
        'is_read'      => (int)  $row['is_read'],
        'submitted_at' =>        $row['submitted_at'],

        'read'         => $isRead,
        'important'    => false,
        'date'         =>        $row['submitted_at'],
        'status'       => $isRead ? 'read' : 'unread',
    ];
}

$stmt->close();
$conn->close();

$today     = date('Y-m-d');
$unread    = 0;
$important = 0;
$sentToday = 0;

foreach ($messages as $m) {
    if (!$m['read'])     $unread++;
    if ($m['important']) $important++;
    if (substr($m['submitted_at'], 0, 10) === $today) $sentToday++;
}

echo json_encode([
    'success'  => true,
    'count'    => count($messages),
    'messages' => $messages,
    'stats'    => [
        'total'     => count($messages),
        'unread'    => $unread,
        'important' => $important,
        'sentToday' => $sentToday,
    ],
]);
