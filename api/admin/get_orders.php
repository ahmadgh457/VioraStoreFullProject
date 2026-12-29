<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized.', 'orders' => []]);
    exit;
}

require_once '../../config/db.php';

$search  = trim($_GET['search']   ?? '');
$status  = trim($_GET['status']   ?? '');
$date    = trim($_GET['date']     ?? '');
$page    = max(1,    (int)($_GET['page']     ?? 1));
$perPage = min(200, max(1, (int)($_GET['per_page'] ?? 25)));
$offset  = ($page - 1) * $perPage;

$whereParts = [];
$params     = [];
$types      = '';

if ($search !== '') {
    $like = "%{$search}%";
    $whereParts[] = "(o.full_name LIKE ? OR o.email LIKE ? OR CAST(o.id AS CHAR) LIKE ?)";
    $params[] = $like; $params[] = $like; $params[] = $like;
    $types   .= 'sss';
}
if ($status !== '') {
    $whereParts[] = "o.status = ?";
    $params[] = $status;
    $types   .= 's';
}
if ($date !== '') {
    $whereParts[] = "DATE(o.order_date) = ?";
    $params[] = $date;
    $types   .= 's';
}

$whereSQL = $whereParts ? ('WHERE ' . implode(' AND ', $whereParts)) : '';

$countStmt = $conn->prepare("SELECT COUNT(*) AS cnt FROM orders o $whereSQL");
if ($params) $countStmt->bind_param($types, ...$params);
$countStmt->execute();
$totalRows = (int)$countStmt->get_result()->fetch_assoc()['cnt'];
$countStmt->close();

$sql = "
    SELECT o.id, o.full_name, o.email, o.phone, o.city,
           o.payment_method, o.total_amount, o.status, o.order_date,
           COUNT(oi.id) AS items_count
    FROM   orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    $whereSQL
    GROUP  BY o.id
    ORDER  BY o.order_date DESC
    LIMIT  ? OFFSET ?
";

$allParams = array_merge($params, [$perPage, $offset]);
$allTypes  = $types . 'ii';

$stmt = $conn->prepare($sql);
$stmt->bind_param($allTypes, ...$allParams);
$stmt->execute();
$result = $stmt->get_result();

$orders = [];
while ($row = $result->fetch_assoc()) {
    $orders[] = [
        'id'             => (int)  $row['id'],
        'full_name'      =>        $row['full_name'],
        'email'          =>        $row['email'],
        'phone'          =>        $row['phone'],
        'city'           =>        $row['city'],
        'payment_method' =>        $row['payment_method'],
        'total_amount'   => (float)$row['total_amount'],
        'status'         =>        $row['status'],
        'order_date'     =>        $row['order_date'],
        'items_count'    => (int)  $row['items_count'],
    ];
}
$stmt->close();

$sc = ['pending' => 0, 'processing' => 0, 'shipped' => 0, 'delivered' => 0, 'cancelled' => 0];
$r  = $conn->query("SELECT status, COUNT(*) AS cnt FROM orders GROUP BY status");
while ($row = $r->fetch_assoc()) {
    $sc[$row['status']] = (int)$row['cnt'];
}

$conn->close();

echo json_encode([
    'success'       => true,
    'orders'        => $orders,
    'total'         => $totalRows,
    'page'          => $page,
    'per_page'      => $perPage,
    'total_pages'   => (int)ceil($totalRows / max($perPage, 1)),
    'status_counts' => $sc,
]);
