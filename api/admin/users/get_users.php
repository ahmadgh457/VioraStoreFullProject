<?php

session_start();

header('Content-Type: application/json');

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

require_once '../../../config/db.php';

$colRole = $conn->query("SHOW COLUMNS FROM users LIKE 'role'");
if ($colRole && $colRole->num_rows === 0) {
    $conn->query("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'customer'");
    error_log('[Viora] users.role column added');
}

$colStatus = $conn->query("SHOW COLUMNS FROM users LIKE 'status'");
if ($colStatus && $colStatus->num_rows === 0) {
    $conn->query("ALTER TABLE users ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'active'");
    error_log('[Viora] users.status column added');
}

$search = trim($_GET['search'] ?? '');
$role   = trim($_GET['role']   ?? '');
$status = trim($_GET['status'] ?? '');

$sql    = "SELECT id, name, email, phone, role, status, created_at
           FROM users
           WHERE 1=1";

$params = [];
$types  = '';

if ($search !== '') {
    $sql   .= " AND (name LIKE ? OR email LIKE ?)";
    $like   = "%$search%";
    $params = array_merge($params, [$like, $like]);
    $types .= 'ss';
}

if ($role !== '') {
    $sql   .= " AND role = ?";
    $params[] = $role;
    $types   .= 's';
}

if ($status !== '') {
    $sql   .= " AND status = ?";
    $params[] = $status;
    $types   .= 's';
}

$sql .= " ORDER BY created_at DESC, id DESC";

$stmt = $conn->prepare($sql);
if ($stmt === false) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}

if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();

$users = [];
while ($row = $result->fetch_assoc()) {
    $row['id'] = (int) $row['id'];

    $row['fullName']  = $row['name'];
    $row['createdAt'] = $row['created_at'];
    $users[] = $row;
}

$stmt->close();
$conn->close();

$now          = new DateTime();
$thisMonth    = $now->format('Y-m');
$activeCount  = 0;
$newCount     = 0;
$inactiveCount = 0;

foreach ($users as $u) {
    if ($u['status'] === 'active')   $activeCount++;
    if ($u['status'] === 'inactive') $inactiveCount++;
    if (substr($u['created_at'], 0, 7) === $thisMonth) $newCount++;
}

echo json_encode([
    'success' => true,
    'count'   => count($users),
    'users'   => $users,
    'stats'   => [
        'total'    => count($users),
        'active'   => $activeCount,
        'new'      => $newCount,
        'inactive' => $inactiveCount,
    ],
]);
