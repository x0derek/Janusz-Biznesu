<?php
session_start();
header('Content-Type: application/json');
echo json_encode([
    'zalogowany' => isset($_SESSION['id']),
    'nazwa' => $_SESSION['nazwa'] ?? null,
]);