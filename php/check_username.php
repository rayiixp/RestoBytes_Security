<?php
require_once 'config.php';

if (isset($_GET['username'])) {
    $username = sanitizeInput($_GET['username']);

    try {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $exists = $stmt->rowCount() > 0;

        echo json_encode(['exists' => $exists]);

    } catch(PDOException $e) {
        echo json_encode(['error' => 'Database query failed']);
    }
}
?>
