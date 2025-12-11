<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    $id_number = sanitizeInput($_POST['id_number']);

    if (empty($id_number)) {
        echo json_encode(['success' => false, 'message' => 'ID Number is required']);
        exit;
    }

    try {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE id_no = ?");
        $stmt->execute([$id_number]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'ID Number not found']);
        }
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
} else {
    header("HTTP/1.1 404 Not Found");
    echo 'Page not Found';
}
?>
