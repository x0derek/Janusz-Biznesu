<?php
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Nieprawidłowa metoda żądania.');
}

if (!isset($_SESSION['id'])) {
    http_response_code(401);
    exit('Zaloguj się, aby zapisać zdjęcie na koncie.');
}

$dozwoloneZdjecia = [
    'w-man-black.svg',
    'w-woman-black.svg',
    'b-man-black.svg',
    'b-woman-black.svg',
    'w-man-blonde.svg',
    'w-woman-blonde.svg',
    'b-man-blonde.svg',
    'b-woman-blonde.svg',
    'w-man-brown.svg',
    'w-woman-brown.svg',
    'b-man-brown.svg',
    'b-woman-brown.svg',
    'w-man-ginger.svg',
    'w-woman-ginger.svg',
    'b-man-ginger.svg',
    'b-woman-ginger.svg',
];
$zdjecie = $_POST['zdjecie_profilowe'] ?? '';

if (!in_array($zdjecie, $dozwoloneZdjecia, true)) {
    http_response_code(400);
    exit('Wybrano nieprawidłowe zdjęcie.');
}

require_once __DIR__ . '/polaczenie.php';

$pytanie = mysqli_prepare(
    $polaczenie,
    'UPDATE uzytkownicy SET zdjecie_profilowe = ? WHERE nazwa = ?'
);
if (!$pytanie) {
    http_response_code(500);
    exit('Nie udało się zapisać zdjęcia.');
}

$nazwa = $_SESSION['id'];
mysqli_stmt_bind_param($pytanie, 'ss', $zdjecie, $nazwa);
if (!mysqli_stmt_execute($pytanie)) {
    mysqli_stmt_close($pytanie);
    http_response_code(500);
    exit('Nie udało się zapisać zdjęcia.');
}

mysqli_stmt_close($pytanie);
$_SESSION['zdjecie_profilowe'] = $zdjecie;
echo 'OK';
