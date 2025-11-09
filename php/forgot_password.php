<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');

    $username = sanitizeInput($_POST['username']);
    $question = sanitizeInput($_POST['question']);
    $answer = sanitizeInput($_POST['answer']);
    $re_answer = sanitizeInput($_POST['re_answer']);

    if ($answer !== $re_answer) {
        echo json_encode(['success' => false, 'message' => 'Answers do not match']);
        exit;
    }

    try {
        $stmt = $pdo->prepare("SELECT id, $question FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if ($user && strtolower($user[$question]) === strtolower($answer)) {
            echo json_encode(['success' => true, 'username' => $username]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Invalid username or answer']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
?>
