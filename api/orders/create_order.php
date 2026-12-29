<?php

session_start();
header("Content-Type: application/json; charset=UTF-8");

error_reporting(0);
ini_set('display_errors', '0');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'POST only.']);
    exit;
}

require_once '../../config/db.php';

function ensureOrderPaymentColumns(mysqli $conn): void {

    $r = $conn->query("SHOW COLUMNS FROM `orders` LIKE 'payment_last4'");
    if ($r && $r->num_rows === 0) {
        $conn->query(
            "ALTER TABLE `orders`
             ADD COLUMN `payment_last4` VARCHAR(4) NULL DEFAULT NULL
             AFTER `payment_method`"
        );
    }

    $r = $conn->query("SHOW COLUMNS FROM `orders` LIKE 'payment_status'");
    if ($r && $r->num_rows === 0) {
        $conn->query(
            "ALTER TABLE `orders`
             ADD COLUMN `payment_status` VARCHAR(30) NOT NULL DEFAULT 'pending'
             AFTER `payment_last4`"
        );
    }
}
ensureOrderPaymentColumns($conn);

$body   = json_decode(file_get_contents("php://input"), true) ?? [];
$userId = (int)($_SESSION['user_id'] ?? ($body['user_id'] ?? 0));

if (!$userId) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'You must be logged in to place an order.']);
    exit;
}

$fullName      = trim($body['full_name']      ?? '');
$email         = trim($body['email']          ?? '');
$phone         = trim($body['phone']          ?? '');
$city          = trim($body['city']           ?? '');
$address       = trim($body['address']        ?? '');
$paymentMethod = trim($body['payment_method'] ?? 'cash-on-delivery');

$paymentLast4  = substr(preg_replace('/[^0-9]/', '', $body['payment_last4'] ?? ''), 0, 4);
$paymentStatus = trim($body['payment_status'] ?? 'pending');

$allowedPaymentStatuses = ['pending', 'simulated_paid', 'cod'];
if (!in_array($paymentStatus, $allowedPaymentStatuses)) {
    $paymentStatus = 'pending';
}

$errors = [];
if ($fullName === '')
    $errors['full_name'] = 'Full name is required.';
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL))
    $errors['email']     = 'A valid email is required.';
if ($phone === '')
    $errors['phone']     = 'Phone number is required.';
if ($city === '')
    $errors['city']      = 'City is required.';
if ($address === '')
    $errors['address']   = 'Address is required.';

$allowed = ['credit-card', 'paypal', 'cash-on-delivery'];
if (!in_array($paymentMethod, $allowed)) $paymentMethod = 'cash-on-delivery';

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Please fix the errors below.', 'errors' => $errors]);
    exit;
}

$cartStmt = $conn->prepare("
    SELECT
        c.product_id,
        c.quantity,
        p.name,
        p.brand,
        p.image,
        p.price,
        p.stock
    FROM   cart     c
    JOIN   products p ON c.product_id = p.id
    WHERE  c.user_id = ?
");
$cartStmt->bind_param("i", $userId);
$cartStmt->execute();
$cartResult = $cartStmt->get_result();

$cartItems = [];
while ($row = $cartResult->fetch_assoc()) {
    $cartItems[] = $row;
}
$cartStmt->close();

if (empty($cartItems)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Your cart is empty.']);
    exit;
}

foreach ($cartItems as $item) {
    if ((int)$item['quantity'] > (int)$item['stock']) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => "Sorry, only {$item['stock']} unit(s) of \"{$item['name']}\" are available."
        ]);
        exit;
    }
}

$subtotal    = array_sum(array_map(fn($i) => $i['price'] * $i['quantity'], $cartItems));
$shipping    = $subtotal > 100 ? 0.00 : 10.00;
$discount    = $subtotal > 500 ? round($subtotal * 0.10, 2) : 0.00;
$totalAmount = round($subtotal + $shipping - $discount, 2);

$conn->begin_transaction();

try {

    $orderStmt = $conn->prepare("
        INSERT INTO orders
            (user_id, full_name, email, phone, city, address,
             payment_method, payment_last4, payment_status, total_amount, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    ");
    $orderStmt->bind_param(
        "issssssssd",
        $userId, $fullName, $email, $phone,
        $city, $address, $paymentMethod,
        $paymentLast4, $paymentStatus, $totalAmount
    );
    $orderStmt->execute();
    $orderId = $conn->insert_id;
    $orderStmt->close();

    $itemStmt = $conn->prepare("
        INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
        VALUES (?, ?, ?, ?)
    ");
    foreach ($cartItems as $item) {
        $pid = (int)$item['product_id'];
        $qty = (int)$item['quantity'];
        $prc = (float)$item['price'];
        $itemStmt->bind_param("iiid", $orderId, $pid, $qty, $prc);
        $itemStmt->execute();
    }
    $itemStmt->close();

    $stockStmt = $conn->prepare("
        UPDATE products
        SET    stock = stock - ?
        WHERE  id = ? AND stock >= ?
    ");
    foreach ($cartItems as $item) {
        $qty = (int)$item['quantity'];
        $pid = (int)$item['product_id'];
        $stockStmt->bind_param("iii", $qty, $pid, $qty);
        $stockStmt->execute();

        if ($conn->affected_rows === 0) {
            throw new Exception(
                "Stock ran out for \"{$item['name']}\" — please remove it from your cart and try again."
            );
        }
    }
    $stockStmt->close();

    $clearStmt = $conn->prepare("DELETE FROM cart WHERE user_id = ?");
    $clearStmt->bind_param("i", $userId);
    $clearStmt->execute();
    $clearStmt->close();

    $conn->commit();

} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    $conn->close();
    exit;
}

$conn->close();

http_response_code(201);
echo json_encode([
    'success'  => true,
    'message'  => 'Order placed successfully.',
    'order_id' => $orderId,
    'order'    => [
        'id'             => $orderId,
        'status'         => 'pending',
        'payment_method' => $paymentMethod,
        'payment_last4'  => $paymentLast4,
        'payment_status' => $paymentStatus,
        'subtotal'       => $subtotal,
        'shipping'       => $shipping,
        'discount'       => $discount,
        'total_amount'   => $totalAmount,
        'items_count'    => count($cartItems),
    ],
]);
