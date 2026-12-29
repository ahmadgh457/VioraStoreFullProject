<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once '../../config/db.php';

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id <= 0) {

    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Product ID is required. Usage: get_product.php?id=1'
    ]);
    exit;
}

$stmt = $conn->prepare("
    SELECT
        p.id,
        p.name,
        p.brand,
        p.price,
        p.old_price,
        p.image,
        p.rating,
        p.review_count,
        p.description,
        p.stock,
        p.featured,
        p.badge,
        p.created_at,
        c.name AS category,
        c.slug AS category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = ?
    LIMIT 1
");

if (!$stmt) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database query failed.']);
    exit;
}

$stmt->bind_param('i', $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode([
        'success' => false,
        'message' => 'No product found with that ID.'
    ]);
    $stmt->close();
    $conn->close();
    exit;
}

$product = $result->fetch_assoc();
$stmt->close();

$product['id']           = (int)   $product['id'];
$product['price']        = (float) $product['price'];
$product['old_price']    = $product['old_price'] !== null ? (float) $product['old_price'] : null;
$product['rating']       = (float) $product['rating'];
$product['review_count'] = (int)   $product['review_count'];
$product['stock']        = (int)   $product['stock'];
$product['featured']     = (bool)  $product['featured'];

echo json_encode([
    'success' => true,
    'product' => $product
]);

$conn->close();
