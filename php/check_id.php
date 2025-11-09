<?php
require_once 'config.php';

header('Content-Type: application/json');

$response = ['exists' => false];

if (isset($_GET['id_no'])) {
    $id_no = sanitizeInput($_GET['id_no']);

    try {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE id_no = ?");
        $stmt->execute([$id_no]);

        if ($stmt->rowCount() > 0) {
            $response['exists'] = true;
        }
    } catch (PDOException $e) {
        // You might want to log the error instead of outputting it
        // For simplicity, we'll just ignore it in the response
    }
}

echo json_encode($response);
?>
