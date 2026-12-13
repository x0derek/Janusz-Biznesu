<?php
session_start();
require_once __DIR__ . '/polaczenie.php';

$nazwa = trim($_POST['nazwa'] ?? '');
$haslo = $_POST['haslo'] ?? '';

$pytanie = mysqli_prepare($polaczenie,
    'SELECT id, haslo FROM uzytkownicy WHERE nazwa = ?');
mysqli_stmt_bind_param($pytanie, 's', $nazwa);
mysqli_stmt_execute($pytanie);
$wynik = mysqli_stmt_get_result($pytanie);
$u = mysqli_fetch_assoc($wynik);

if ($u && password_verify($haslo, $u['haslo'])) {
    session_regenerate_id(true);
    $_SESSION['id'] = $u['id'];
    $_SESSION['nazwa'] = $nazwa;
    echo 'OK';
} else {
    http_response_code(400);
    echo 'Błędna nazwa lub hasło.';
}