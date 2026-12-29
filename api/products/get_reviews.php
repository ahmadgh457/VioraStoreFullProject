<?php

header('Content-Type: application/json; charset=UTF-8');

require_once '../../config/db.php';

$productId = isset($_GET['product_id']) ? (int) $_GET['product_id'] : 0;

if ($productId <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'product_id is required.']);
    exit;
}

$stmt = $conn->prepare("
    SELECT id, name, rating, review, created_at, user_id
    FROM   reviews
    WHERE  product_id = ?
    ORDER  BY created_at DESC
");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error.']);
    exit;
}

$stmt->bind_param('i', $productId);
$stmt->execute();
$result = $stmt->get_result();

$reviews    = [];
$ratingSum  = 0;

while ($row = $result->fetch_assoc()) {
    $rating      = (int) $row['rating'];
    $ratingSum  += $rating;
    $reviews[]   = [
        'id'         => (int) $row['id'],
        'name'       =>       $row['name'],
        'rating'     =>       $rating,
        'review'     =>       $row['review'] ?? '',
        'created_at' =>       $row['created_at'],
        'user_id'    =>       $row['user_id'] !== null ? (int) $row['user_id'] : null,
    ];
}

$stmt->close();
$conn->close();

$count     = count($reviews);
$avgRating = $count > 0 ? round($ratingSum / $count, 1) : 0.0;

echo json_encode([
    'success'    => true,
    'count'      => $count,
    'avg_rating' => $avgRating,
    'reviews'    => $reviews,
]);
