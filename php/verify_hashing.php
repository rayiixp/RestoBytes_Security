<?php
require_once 'config.php';

// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Test password hashing and verification
$test_values = ['a', 'b', 'c'];

echo "<h2>Password Hashing Test</h2>";
foreach ($test_values as $value) {
    // Hash the value
    $hash = password_hash($value, PASSWORD_DEFAULT);
    
    // Verify the value
    $result = password_verify($value, $hash) ? '✅' : '❌';
    
    echo "Value: '$value'<br>";
    echo "Hash: $hash<br>";
    echo "Verification: $result<br><br>";
}

// Check specific user
$id_number = '2025-0003';

try {
    // Get user data
    $stmt = $pdo->prepare("SELECT id, username, question1, question2, question3 FROM users WHERE id_no = ?");
    $stmt->execute([$id_number]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($user) {
        echo "<h2>User: " . htmlspecialchars($user['username']) . " (ID: $id_number)</h2>";
        
        // Test each answer
        $test_values = ['a', 'b', 'c'];
        
        for ($i = 1; $i <= 3; $i++) {
            $hash = $user["question$i"];
            $test_value = $test_values[$i-1];
            $result = password_verify($test_value, $hash) ? '✅' : '❌';
            
            echo "<h3>Question $i</h3>";
            echo "Stored hash: " . htmlspecialchars($hash) . "<br>";
            echo "Test value: '" . htmlspecialchars($test_value) . "' $result<br>";
            
            // Try different case variations
            echo "Case variations:<br>";
            $variations = [
                'Original' => $test_value,
                'Uppercase' => strtoupper($test_value),
                'Lowercase' => strtolower($test_value),
                'Ucfirst' => ucfirst($test_value)
            ];
            
            foreach ($variations as $name => $value) {
                $result = password_verify($value, $hash) ? '✅' : '❌';
                echo "- $name ('$value'): $result<br>";
            }
            echo "<br>";
        }
        
    } else {
        echo "User not found with ID: " . htmlspecialchars($id_number);
    }
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
