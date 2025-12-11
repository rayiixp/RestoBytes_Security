<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');

    $id_number = sanitizeInput($_POST['id_number']);
    $question = sanitizeInput($_POST['question']);
    $answer = sanitizeInput($_POST['answer']);
    $re_answer = sanitizeInput($_POST['re_answer']);

    if ($answer !== $re_answer) {
        echo json_encode(['success' => false, 'message' => 'Answers do not match']);
        exit;
    }

    try {
        $stmt = $pdo->prepare("SELECT id, $question FROM users WHERE id_no = ?");
        $stmt->execute([$id_number]);
        $user = $stmt->fetch();

        if ($user && strtolower($user[$question]) === strtolower($answer)) {
            echo json_encode(['success' => true, 'id_number' => $id_number]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Invalid ID Number or answer']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
?>
