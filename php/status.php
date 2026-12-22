<?php
session_start();
header('Content-Type: application/json');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
echo json_encode([
    'zalogowany' => isset($_SESSION['id']),
    'nazwa' => $_SESSION['nazwa'] ?? null,
    'zdjecie_profilowe' => $_SESSION['zdjecie_profilowe'] ?? 'w-man-brown.svg',
]);