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
if (mb_strlen($nazwa) > 50 || mb_strlen($email) > 50 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    die('Nieprawidłowa nazwa lub e-mail.');
}
if ($haslo !== $powtorz) {
    http_response_code(400);
    die('Hasła się różnią.');
}
if (mb_strlen($haslo) < 8
    || !preg_match('/\p{Ll}/u', $haslo)
    || !preg_match('/\p{Lu}/u', $haslo)
    || !preg_match('/\d/', $haslo)
    || !preg_match('/[^\p{L}\p{N}]/u', $haslo)) {
    http_response_code(400);
    die('Hasło musi mieć min. 8 znaków, małą i wielką literę, cyfrę oraz znak specjalny.');
}

$hash = password_hash($haslo, PASSWORD_DEFAULT);

try {
    $pytanie = mysqli_prepare(
        $polaczenie,
        'INSERT INTO uzytkownicy (nazwa, email, haslo) VALUES (?, ?, ?)'
    );
    if (!$pytanie) {
        throw new mysqli_sql_exception('Nie udało się przygotować zapytania.', 500);
    }
    mysqli_stmt_bind_param($pytanie, 'sss', $nazwa, $email, $hash);
    mysqli_stmt_execute($pytanie);
    mysqli_stmt_close($pytanie);
    session_regenerate_id(true);
    $_SESSION['id'] = $nazwa;
    $_SESSION['nazwa'] = $nazwa;
    $_SESSION['zdjecie_profilowe'] = 'w-man-brown.svg';
    echo 'OK';
} catch (mysqli_sql_exception $e) {
    http_response_code(400);
    echo ($e->getCode() === 1062)
        ? 'Taka nazwa lub e-mail już istnieje.'
        : 'Błąd serwera.';
}