<?php

session_start();

header('Content-Type: application/json');

if (($_SESSION['admin_logged_in'] ?? false) !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

require_once '../../../config/db.php';

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    echo json_encode(['success' => false, 'message' => 'Invalid JSON body']);
    exit;
}

$id            = isset($input['id'])    ? (int) $input['id']           : 0;
$name          = trim($input['name']          ?? '');
$brand         = trim($input['brand']         ?? '');
$category_slug = trim($input['category_slug'] ?? '');
$price         = isset($input['price'])    ? (float) $input['price']    : 0;
$old_price     = (isset($input['old_price']) && $input['old_price'] !== '' && $input['old_price'] !== null)
                 ? (float) $input['old_price'] : null;
$description   = trim($input['description']   ?? '');
$stock         = isset($input['stock'])    ? (int)   $input['stock']    : 0;
$image         = trim($input['image']         ?? '');
$featured      = !empty($input['featured']) ? 1 : 0;
$badge         = trim($input['badge']         ?? '');

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid product ID']);
    exit;
}
if ($name === '' || strlen($name) < 2) {
    echo json_encode(['success' => false, 'message' => 'Product name is required (min 2 characters)']);
    exit;
}
if ($brand === '') {
    echo json_encode(['success' => false, 'message' => 'Brand is required']);
    exit;
}
if ($category_slug === '') {
    echo json_encode(['success' => false, 'message' => 'Category is required']);
    exit;
}
if ($price <= 0) {
    echo json_encode(['success' => false, 'message' => 'Price must be greater than 0']);
    exit;
}
if ($description === '' || strlen($description) < 10) {
    echo json_encode(['success' => false, 'message' => 'Description is required (min 10 characters)']);
    exit;
}
if ($stock < 0) {
    echo json_encode(['success' => false, 'message' => 'Stock cannot be negative']);
    exit;
}
if ($image === '') {
    echo json_encode(['success' => false, 'message' => 'Image URL or path is required']);
    exit;
}

$catStmt = $conn->prepare("SELECT id FROM categories WHERE slug = ?");
if (!$catStmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    exit;
}
$catStmt->bind_param('s', $category_slug);
$catStmt->execute();
$catStmt->store_result();

if ($catStmt->num_rows === 0) {
    $catStmt->close();
    echo json_encode(['success' => false, 'message' => 'Invalid category: ' . $category_slug]);
    exit;
}

$catStmt->bind_result($category_id);
$catStmt->fetch();
$catStmt->close();

$stmt = $conn->prepare(
    "UPDATE products
     SET name=?, brand=?, category_id=?, price=?, old_price=?,
         description=?, stock=?, image=?, featured=?, badge=?
     WHERE id=?"
);
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare error: ' . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param('ssiddsisisi',
    $name, $brand, $category_id,
    $price, $old_price,
    $description, $stock, $image,
    $featured, $badge,
    $id
);

if ($stmt->execute()) {
    $affected = $stmt->affected_rows;
    $stmt->close();
    $conn->close();

    if ($affected === 0) {

        echo json_encode(['success' => true, 'message' => 'Product updated (no changes detected)']);
    } else {
        echo json_encode(['success' => true, 'message' => 'Product updated successfully']);
    }
} else {
    $err = $conn->error;
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $err]);
}
