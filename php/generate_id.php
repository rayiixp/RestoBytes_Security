<?php
require_once 'config.php';

header('Content-Type: application/json');

function generateNextId($pdo) {
    try {
        // Get the highest existing ID number
        $stmt = $pdo->prepare("SELECT id_no FROM users ORDER BY CAST(REPLACE(id_no, '-', '') AS UNSIGNED) DESC LIMIT 1");
        $stmt->execute();
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        $currentYear = date('Y');
        
        if ($result && $result['id_no']) {
            // Extract the current year from the last ID
            $lastId = $result['id_no'];
            $lastIdParts = explode('-', $lastId);
            $lastYear = $lastIdParts[0];
            
            if ($lastYear == $currentYear) {
                // If it's the same year, increment the sequence number
                $nextSequence = intval($lastIdParts[1]) + 1;
            } else {
                // If it's a new year, start sequence from 1
                $nextSequence = 1;
            }
        } else {
            // First record of the year
            $nextSequence = 1;
        }
        
        // Format as YYYY-XXXX where XXXX is the sequence number
        $firstPart = $currentYear;
        $secondPart = sprintf('%04d', $nextSequence);
        
        $formattedId = $firstPart . '-' . $secondPart;
        
        return $formattedId;
        
    } catch (PDOException $e) {
        throw new Exception('Database error: ' . $e->getMessage());
    }
}

try {
    $nextId = generateNextId($pdo);
    echo json_encode(['success' => true, 'id' => $nextId]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
