<?php
require_once 'config.php';
session_start();

header('Content-Type: application/json');

if (isset($_SESSION['reset_user_id'])) {
    echo json_encode(['valid' => true, 'user_id' => $_SESSION['reset_user_id']]);
} else {
    echo json_encode(['valid' => false]);
}
exit;