<?php
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Nieprawidłowa metoda żądania.');
}

if (!isset($_SESSION['id'])) {
    http_response_code(401);
    exit('Zaloguj się, aby usunąć konto.');
}

require_once __DIR__ . '/polaczenie.php';

$pytanie = mysqli_prepare(
    $polaczenie,
    'DELETE FROM uzytkownicy WHERE nazwa = ?'
);
if (!$pytanie) {
    http_response_code(500);
    exit('Nie udało się usunąć konta.');
}

$nazwa = $_SESSION['id'];
mysqli_stmt_bind_param($pytanie, 's', $nazwa);
if (!mysqli_stmt_execute($pytanie)) {
    http_response_code(500);
    exit('Nie udało się usunąć konta.');
}
mysqli_stmt_close($pytanie);

$_SESSION = [];
session_destroy();
echo 'OK';
