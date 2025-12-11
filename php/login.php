<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');

    // Lockout check
    $now = time();
    if (isset($_SESSION['lockout_until']) && intval($_SESSION['lockout_until']) > $now) {
        echo json_encode([
            'success' => false,
            'message' => 'Too many failed attempts. Please try again later.',
            'lockout_remaining' => intval($_SESSION['lockout_until']) - $now
        ]);
        exit;
    }

    $username = sanitizeInput($_POST['username']);
    $password = $_POST['password'];

    try {
        $stmt = $pdo->prepare("SELECT id, password FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if ($user && verifyPassword($password, $user['password'])) {
            // Successful login
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $username;
            // reset counters
            unset($_SESSION['failed_attempts']);
            unset($_SESSION['lockout_until']);
            echo json_encode(['success' => true]);
        } else {
            // Invalid credentials with rate limiting
            $failed = isset($_SESSION['failed_attempts']) ? intval($_SESSION['failed_attempts']) : 0;
            $failed++;
            $_SESSION['failed_attempts'] = $failed;

            $lockoutSeconds = 0;
            if ($failed % 3 === 0) {
                $group = intdiv($failed, 3);
                if ($group === 1) $lockoutSeconds = 15;
                else if ($group === 2) $lockoutSeconds = 30;
                else if ($group >= 3) $lockoutSeconds = 60;
            }

            if ($lockoutSeconds > 0) {
                $_SESSION['lockout_until'] = time() + $lockoutSeconds;
            }

            // Determine if username exists
            $userExists = $user !== false;
            
            echo json_encode([
                'success' => false,
                'error_type' => $userExists ? 'invalid_password' : 'invalid_username',
                'message' => $userExists ? 'Incorrect password' : 'Username not found',
                'failed_attempts' => $failed,
                'lockout_seconds' => $lockoutSeconds
            ]);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
}
?>
