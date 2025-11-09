<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // ensure responses are JSON
    header('Content-Type: application/json; charset=utf-8');

    // Validate inputs
    $errors = [];

    $id_no = sanitizeInput($_POST['id_no']);
    if (!preg_match('/^\d{4}-\d{4}$/', $id_no)) $errors['id_no'] = "ID Number must be in format xxxx-xxxx";

    $first_name = sanitizeInput($_POST['first_name']);
    if (empty($first_name)) $errors['first_name'] = "First name is required";

    $middle_name = sanitizeInput($_POST['middle_name']);

    $last_name = sanitizeInput($_POST['last_name']);
    if (empty($last_name)) $errors['last_name'] = "Last name is required";

    $extension_name = sanitizeInput($_POST['extension_name']);
    $other_extension = sanitizeInput($_POST['other_extension']);
    if ($extension_name === 'Other') {
        $extension_name = $other_extension;
    }

    $birthdate = sanitizeInput($_POST['birthdate']);
    if (empty($birthdate)) $errors['birthdate'] = "Birthdate is required";

    $age = (int)sanitizeInput($_POST['age']);
    if ($age < 18) $errors['age'] = "Must be 18 or older";

    $sex = sanitizeInput($_POST['sex']);
    if (empty($sex)) $errors['sex'] = "Sex is required";

    $street = sanitizeInput($_POST['street']);
    if (empty($street)) $errors['street'] = "Street is required";

    $barangay = sanitizeInput($_POST['barangay']);
    if (empty($barangay)) $errors['barangay'] = "Barangay is required";

    $city = sanitizeInput($_POST['city']);
    if (empty($city)) $errors['city'] = "City/Municipality is required";

    $province = sanitizeInput($_POST['province']);
    if (empty($province)) $errors['province'] = "Province is required";

    $country = sanitizeInput($_POST['country']);
    if (empty($country)) $errors['country'] = "Country is required";

    $zipcode = sanitizeInput($_POST['zipcode']);
    if (!preg_match('/^\d{4,6}$/', $zipcode)) $errors['zipcode'] = "Zip code must be 4-6 digits";

    $email = sanitizeInput($_POST['email']);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = "Invalid email format";

    $username = sanitizeInput($_POST['username']);
    if (empty($username)) $errors['username'] = "Username is required";

    $password = $_POST['password'];
    if (strlen($password) < 8) $errors['password'] = "Password must be at least 8 characters";

    $re_password = $_POST['re_password'];
    if ($password !== $re_password) $errors['re_password'] = "Passwords do not match";

    $question1 = sanitizeInput($_POST['question1']);
    if (empty($question1)) $errors['question1'] = "Answer to question 1 is required";

    $question2 = sanitizeInput($_POST['question2']);
    if (empty($question2)) $errors['question2'] = "Answer to question 2 is required";
    
    $question3 = sanitizeInput($_POST['question3']);
    if (empty($question3)) $errors['question3'] = "Answer to question 3 is required";

    if (!empty($errors)) {
        echo json_encode(['success' => false, 'message' => 'Validation errors', 'errors' => $errors]);
        exit;
    }
    
    $hashed_password = hashPassword($password);

    try {
        // Check if ID, username, or email already exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE id_no = ? OR username = ? OR email = ?");
        $stmt->execute([$id_no, $username, $email]);
        if ($stmt->rowCount() > 0) {
            echo json_encode(['success' => false, 'message' => 'ID Number, Username, or Email already exists']);
            exit;
        }
        
        // Insert user
        $stmt = $pdo->prepare("
            INSERT INTO users (
                id_no, first_name, middle_name, last_name, extension_name, 
                birthdate, age, sex, street, barangay, city, province, 
                country, zipcode, email, username, password, 
                question1, question2, question3, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        ");
        
        $stmt->execute([
            $id_no, $first_name, $middle_name, $last_name, $extension_name,
            $birthdate, $age, $sex, $street, $barangay, $city, $province,
            $country, $zipcode, $email, $username, $hashed_password,
            $question1, $question2, $question3
        ]);
        
        echo json_encode(['success' => true, 'message' => 'Registration successful']);
        
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Registration failed: ' . $e->getMessage()]);
    }
}
?>
