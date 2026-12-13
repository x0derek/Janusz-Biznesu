<?php
session_start();
require_once __DIR__ . '/polaczenie.php';

$nazwa = trim($_POST['nazwa'] ?? '');
$email = trim($_POST['email'] ?? '');
$haslo = $_POST['haslo'] ?? '';
$powtorz = $_POST['powtorz-haslo'] ?? '';

if ($nazwa === '' || $email === '' || $haslo === '') {
    http_response_code(400);
    die('Wypełnij wszystkie pola.');
}
if ($haslo !== $powtorz) {
    http_response_code(400);
    die('Hasła się różnią.');
}

$hash = password_hash($haslo, PASSWORD_DEFAULT);

try {
    $pytanie = mysqli_prepare(
        $polaczenie,
        'INSERT INTO uzytkownicy (nazwa, email, haslo) VALUES (?, ?, ?)'
    );
    mysqli_stmt_bind_param($pytanie, 'sss', $nazwa, $email, $hash);
    mysqli_stmt_execute($pytanie);
    session_regenerate_id(true);
    $_SESSION['id'] = mysqli_insert_id($polaczenie);
    $_SESSION['nazwa'] = $nazwa;
    echo 'OK';
} catch (mysqli_sql_exception $e) {
    http_response_code(400);
    echo ($e->getCode() === 1062)
        ? 'Taka nazwa lub e-mail już istnieje.'
        : 'Błąd serwera.';
}
