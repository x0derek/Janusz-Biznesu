<?php
session_start();
require_once __DIR__ . '/polaczenie.php';

$nazwa = trim($_POST['nazwa'] ?? '');
$haslo = $_POST['haslo'] ?? '';

$pytanie = mysqli_prepare($polaczenie,
    'SELECT nazwa, haslo, zdjecie_profilowe FROM uzytkownicy WHERE nazwa = ?');
if (!$pytanie) {
    http_response_code(500);
    die('Błąd serwera.');
}
mysqli_stmt_bind_param($pytanie, 's', $nazwa);
if (!mysqli_stmt_execute($pytanie)) {
    http_response_code(500);
    die('Błąd serwera.');
}
$wynik = mysqli_stmt_get_result($pytanie);
$u = mysqli_fetch_assoc($wynik);
mysqli_stmt_close($pytanie);

if ($u && password_verify($haslo, $u['haslo'])) {
    session_regenerate_id(true);
    $_SESSION['id'] = $u['nazwa'];
    $_SESSION['nazwa'] = $u['nazwa'];
    $_SESSION['zdjecie_profilowe'] = $u['zdjecie_profilowe'] ?: 'w-man-brown.svg';
    echo 'OK';
} else {
    http_response_code(400);
    echo 'Błędna nazwa lub hasło.';
}