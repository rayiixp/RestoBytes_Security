<?php
require_once 'config.php';
session_start();

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$id_number = $_POST['id_number'] ?? '';
$question_number = (int)($_POST['question_number'] ?? 0);
$answer = trim($_POST['answer'] ?? '');

if (empty($id_number) || $question_number < 1 || $question_number > 3 || empty($answer)) {
    echo json_encode(['success' => false, 'message' => 'Invalid request']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT question1, question2, question3 
        FROM users 
        WHERE id_no = ?
    ");
    $stmt->execute([$id_number]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'User not found']);
        exit;
    }
    
    $question_field = 'question' . $question_number;
    // Normalize both answers by trimming whitespace and converting to lowercase for case-insensitive comparison
    $stored_answer = trim($user[$question_field]);
    $user_answer = trim($answer);

    $verifyAnswer = function($provided, $hash) {
        $variants = [
            $provided,
            strtolower($provided),
            strtoupper($provided),
            ucfirst(strtolower($provided))
        ];

        foreach ($variants as $variant) {
            if (password_verify($variant, $hash)) {
                return true;
            }
        }

        return false;
    };

    $is_correct = $verifyAnswer($user_answer, $stored_answer);
    
    echo json_encode([
        'success' => true,
        'correct' => $is_correct
    ]);
    
} catch (PDOException $e) {
    error_log('Validation Error: ' . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred while validating your answer.'
    ]);
}
