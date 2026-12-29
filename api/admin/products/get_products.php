<?php

session_start();

header('Content-Type: application/json');

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

require_once '../../../config/db.php';

$search   = trim($_GET['search']   ?? '');
$category = trim($_GET['category'] ?? '');
$brand    = trim($_GET['brand']    ?? '');

$sql = "SELECT p.id, p.name, p.brand, p.price, p.old_price, p.image,
               p.rating, p.review_count, p.description, p.stock,
               p.featured, p.badge, p.created_at,
               c.name AS category, c.slug AS category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE 1=1";

$params = [];
$types  = '';

if ($search !== '') {
    $sql   .= " AND (p.name LIKE ? OR p.brand LIKE ? OR p.description LIKE ?)";
    $like   = "%$search%";
    $params = array_merge($params, [$like, $like, $like]);
    $types .= 'sss';
}

if ($category !== '') {
    $sql   .= " AND c.slug = ?";
    $params[] = $category;
    $types   .= 's';
}

if ($brand !== '') {
    $sql   .= " AND p.brand = ?";
    $params[] = $brand;
    $types   .= 's';
}

$sql .= " ORDER BY p.created_at DESC, p.id DESC";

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

$products = [];
while ($row = $result->fetch_assoc()) {
    $row['id']           = (int)   $row['id'];
    $row['price']        = (float) $row['price'];
    $row['old_price']    = $row['old_price'] !== null ? (float) $row['old_price'] : null;
    $row['rating']       = (float) $row['rating'];
    $row['review_count'] = (int)   $row['review_count'];
    $row['stock']        = (int)   $row['stock'];
    $row['featured']     = (bool)  $row['featured'];
    $products[] = $row;
}

$stmt->close();
$conn->close();

echo json_encode([
    'success'  => true,
    'count'    => count($products),
    'products' => $products,
]);
