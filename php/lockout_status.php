<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header("HTTP/1.1 404 Not Found");
    echo 'Page not Found';
    exit;
}

header('Content-Type: application/json');

$now = time();
$lockoutUntil = isset($_SESSION['lockout_until']) ? intval($_SESSION['lockout_until']) : 0;
$remaining = $lockoutUntil > $now ? ($lockoutUntil - $now) : 0;

echo json_encode([
    'success' => true,
    'lockout_remaining' => $remaining
]);
