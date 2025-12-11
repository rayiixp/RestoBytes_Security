<?php
require_once 'config.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    
    $id_number = $_POST['id_number'] ?? '';
    $answer1 = $_POST['answer1'] ?? '';
    $answer2 = $_POST['answer2'] ?? '';
    $answer3 = $_POST['answer3'] ?? '';

    if (empty($id_number) || empty($answer1) || empty($answer2) || empty($answer3)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        exit;
    }

    try {
        // Get user's security answers
        $stmt = $pdo->prepare("
            SELECT id, question1, question2, question3 
            FROM users 
            WHERE id_no = ?
        ");
        $stmt->execute([$id_number]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            // Check answers with proper case handling
            $correctCount = 0;
            
            // Function to verify answer with multiple case variations
            $verifyAnswer = function($provided, $storedHash) {
                // Trim whitespace
                $provided = trim($provided);
                
                // Try exact match first
                if (password_verify($provided, $storedHash)) {
                    return true;
                }
                
                // Try lowercase version
                if (password_verify(strtolower($provided), $storedHash)) {
                    return true;
                }
                
                // Try uppercase version
                if (password_verify(strtoupper($provided), $storedHash)) {
                    return true;
                }
                
                // Try with first letter capitalized
                if (password_verify(ucfirst(strtolower($provided)), $storedHash)) {
                    return true;
                }
                
                return false;
            };
            
            // Check each answer
            if ($verifyAnswer($answer1, $user['question1'])) $correctCount++;
            if ($verifyAnswer($answer2, $user['question2'])) $correctCount++;
            if ($verifyAnswer($answer3, $user['question3'])) $correctCount++;
            
            // Debug information (remove in production)
            error_log("Answer verification results - Q1: " . ($verifyAnswer($answer1, $user['question1']) ? 'correct' : 'incorrect'));
            error_log("Answer verification results - Q2: " . ($verifyAnswer($answer2, $user['question2']) ? 'correct' : 'incorrect'));
            error_log("Answer verification results - Q3: " . ($verifyAnswer($answer3, $user['question3']) ? 'correct' : 'incorrect'));
            
            // Require at least 2 correct answers
            if ($correctCount >= 2) {
                $_SESSION['reset_user_id'] = $user['id'];
                echo json_encode([
                    'success' => true, 
                    'message' => 'Verification successful. Redirecting to password reset...'
                ]);
            } else {
                echo json_encode([
                    'success' => false, 
                    'message' => 'You need at least 2 correct answers to proceed. Please try again.'
                ]);
            }
        } else {
            echo json_encode([
                'success' => false, 
                'message' => 'User not found'
            ]);
        }
    } catch(PDOException $e) {
        error_log('Forgot Password Error: ' . $e->getMessage());
        echo json_encode([
            'success' => false, 
            'message' => 'An error occurred. Please try again later.'
        ]);
    }
} else {
    header("HTTP/1.1 404 Not Found");
    echo 'Page not Found';
}