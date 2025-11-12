<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    $username = sanitizeInput($_POST['username']);
    $question = sanitizeInput($_POST['question']);
    $answer = sanitizeInput($_POST['answer']);
    $re_answer = isset($_POST['re_answer']) ? sanitizeInput($_POST['re_answer']) : '';

    if (empty($username) || empty($question) || empty($answer) || empty($re_answer)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        exit;
    }
    if (strtolower($answer) !== strtolower($re_answer)) {
        echo json_encode(['success' => false, 'message' => 'Answers do not match']);
        exit;
    }

    // Whitelist allowed columns to prevent SQL errors/injection
    $allowedQuestions = [
        'question1' => 'question1',
        'question2' => 'question2',
        'question3' => 'question3'
    ];
    if (!isset($allowedQuestions[$question])) {
        echo json_encode(['success' => false, 'message' => 'Invalid security question']);
        exit;
    }
    $questionColumn = $allowedQuestions[$question];
    
    try {
        $stmt = $pdo->prepare("SELECT id, $questionColumn AS q FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user && strtolower($user['q']) === strtolower($answer)) {
            session_start();
            $_SESSION['reset_user_id'] = $user['id'];
            echo json_encode(['success' => true, 'message' => 'Verification successful']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Incorrect answer']);
        }
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Verification failed: ' . $e->getMessage()]);
    }
} else {
    header("HTTP/1.1 404 Not Found");
    echo 'Page not Found';
}
?>
