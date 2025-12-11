<?php
require_once 'config.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    
    if (!isset($_SESSION['reset_user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Session expired. Please try again.']);
        exit;
    }

    $new_password = $_POST['new_password'] ?? '';
    $confirm_password = $_POST['confirm_password'] ?? '';
    $user_id = $_POST['user_id'] ?? '';
    
    // Validate passwords match
    if ($new_password !== $confirm_password) {
        echo json_encode(['success' => false, 'message' => 'Passwords do not match']);
        exit;
    }
    
    // Validate password strength
    if (strlen($new_password) < 8) {
        echo json_encode(['success' => false, 'message' => 'Password must be at least 8 characters long']);
        exit;
    }

    try {
        $hashed_password = password_hash($new_password, PASSWORD_DEFAULT);
        
        // Update the password
        $stmt = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
        $stmt->execute([$hashed_password, $user_id]);
        
        // Clear the reset session
        unset($_SESSION['reset_user_id']);
        session_destroy();
        
        echo json_encode([
            'success' => true, 
            'message' => 'Password changed successfully. You will be redirected to login page.'
        ]);
        
    } catch(PDOException $e) {
        error_log('Password Change Error: ' . $e->getMessage());
        echo json_encode([
            'success' => false, 
            'message' => 'An error occurred while changing your password. Please try again.'
        ]);
    }
} else {
    header("HTTP/1.1 404 Not Found");
    echo 'Page not Found';
}