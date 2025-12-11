<?php
require_once 'config.php';

// Get ID number from query string or use a default
$id_number = $_GET['id'] ?? '2025-0002'; // Change this to the ID you're testing with

// Fetch the user's security answers
try {
    $stmt = $pdo->prepare("SELECT id, username, question1, question2, question3 FROM users WHERE id_no = ?");
    $stmt->execute([$id_number]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($user) {
        echo "User: " . htmlspecialchars($user['username']) . "<br>";
        echo "Question 1 hash: " . htmlspecialchars($user['question1']) . "<br>";
        echo "Question 2 hash: " . htmlspecialchars($user['question2']) . "<br>";
        echo "Question 3 hash: " . htmlspecialchars($user['question3']) . "<br>";
        
        // Test password_verify with a test value
        $test_value = 'test';
        $test_hash = password_hash($test_value, PASSWORD_DEFAULT);
        echo "Test verify (should be 1): " . password_verify($test_value, $test_hash) . "<br>";
    } else {
        echo "User not found with ID: " . htmlspecialchars($id_number);
    }
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
