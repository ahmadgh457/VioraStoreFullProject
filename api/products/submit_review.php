<?php

session_start();
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'POST only.']);
    exit;
}

require_once '../../config/db.php';

$body       = json_decode(file_get_contents('php://input'), true) ?? [];
$productId  = isset($body['product_id']) ? (int)   $body['product_id'] : 0;
$rating     = isset($body['rating'])     ? (int)   $body['rating']     : 0;
$reviewText = trim($body['review']       ?? '');
$name       = trim($body['name']         ?? '');

$userId = isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null;

if ($userId) {

    $uStmt = $conn->prepare("SELECT name FROM users WHERE id = ? LIMIT 1");
    $uStmt->bind_param('i', $userId);
    $uStmt->execute();
    $uResult = $uStmt->get_result();
    if ($row = $uResult->fetch_assoc()) {
        $name = $row['name'];
    }
    $uStmt->close();
}

if ($productId <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid product ID.']);
    exit;
}
if ($rating < 1 || $rating > 5) {
    echo json_encode(['success' => false, 'message' => 'Rating must be between 1 and 5.']);
    exit;
}
if ($name === '' || mb_strlen($name) < 2) {
    echo json_encode(['success' => false, 'message' => 'Name is required (min 2 characters).']);
    exit;
}
if (mb_strlen($reviewText) < 10) {
    echo json_encode(['success' => false, 'message' => 'Review must be at least 10 characters.']);
    exit;
}

$pStmt = $conn->prepare("SELECT id FROM products WHERE id = ? LIMIT 1");
$pStmt->bind_param('i', $productId);
$pStmt->execute();
$pStmt->store_result();
if ($pStmt->num_rows === 0) {
    $pStmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Product not found.']);
    exit;
}
$pStmt->close();

if ($userId) {
    $dupStmt = $conn->prepare(
        "SELECT id FROM reviews WHERE product_id = ? AND user_id = ? LIMIT 1"
    );
    $dupStmt->bind_param('ii', $productId, $userId);
    $dupStmt->execute();
    $dupStmt->store_result();
    if ($dupStmt->num_rows > 0) {
        $dupStmt->close();
        $conn->close();
        echo json_encode([
            'success' => false,
            'message' => 'You have already reviewed this product.',
        ]);
        exit;
    }
    $dupStmt->close();
}

$stmt = $conn->prepare(
    "INSERT INTO reviews (product_id, user_id, name, rating, review)
     VALUES (?, ?, ?, ?, ?)"
);
if (!$stmt) {
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Database error.']);
    exit;
}

$stmt->bind_param('iisis', $productId, $userId, $name, $rating, $reviewText);

if (!$stmt->execute()) {
    $err = $conn->error;
    $stmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Could not save review.']);
    exit;
}

$newId        = $conn->insert_id;
$createdAt    = date('Y-m-d H:i:s');
$stmt->close();

$avgStmt = $conn->prepare(
    "SELECT ROUND(AVG(rating), 1) AS avg_r, COUNT(*) AS cnt
     FROM   reviews
     WHERE  product_id = ?"
);
if (!$avgStmt) {
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Recalc prepare error: ' . $conn->error]);
    exit;
}
$avgStmt->bind_param('i', $productId);
$avgStmt->execute();
$avgRow      = $avgStmt->get_result()->fetch_assoc();
$avgStmt->close();

$newAvgRating   = (float) ($avgRow['avg_r'] ?? 0.0);
$newReviewCount = (int)   ($avgRow['cnt']   ?? 0);

$updStmt = $conn->prepare(
    "UPDATE products SET rating = ?, review_count = ? WHERE id = ?"
);
if (!$updStmt) {
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Update prepare error: ' . $conn->error]);
    exit;
}
$updStmt->bind_param('dii', $newAvgRating, $newReviewCount, $productId);

if (!$updStmt->execute()) {
    $updErr = $conn->error;
    $updStmt->close();
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Could not update product rating: ' . $updErr]);
    exit;
}
$updStmt->close();
$conn->close();

echo json_encode([
    'success'          => true,
    'message'          => 'Review submitted successfully.',
    'new_avg_rating'   => $newAvgRating,
    'new_review_count' => $newReviewCount,
    'review'           => [
        'id'         => $newId,
        'name'       => $name,
        'rating'     => $rating,
        'review'     => $reviewText,
        'created_at' => $createdAt,
        'user_id'    => $userId,
    ],
]);
