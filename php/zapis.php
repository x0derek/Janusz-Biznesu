<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

if (!isset($_SESSION['id'])) {
    http_response_code(401);
    echo json_encode(['blad' => 'Wymagane jest zalogowanie.']);
    exit;
}

require_once __DIR__ . '/polaczenie.php';

$nazwa = $_SESSION['id'];

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $pytanie = mysqli_prepare($polaczenie, 'SELECT `save` FROM `zapis` WHERE `Nazwa` = ? LIMIT 1');
    if (!$pytanie) {
        http_response_code(500);
        echo json_encode(['blad' => 'Nie udało się przygotować odczytu zapisu.']);
        exit;
    }

    mysqli_stmt_bind_param($pytanie, 's', $nazwa);
    if (!mysqli_stmt_execute($pytanie)) {
        mysqli_stmt_close($pytanie);
        http_response_code(500);
        echo json_encode(['blad' => 'Nie udało się pobrać zapisu gry.']);
        exit;
    }

    $wynik = mysqli_stmt_get_result($pytanie);
    if (!$wynik) {
        mysqli_stmt_close($pytanie);
        http_response_code(500);
        echo json_encode(['blad' => 'Nie udało się odczytać zapisu gry.']);
        exit;
    }
    $wiersz = mysqli_fetch_assoc($wynik);
    mysqli_stmt_close($pytanie);
    echo json_encode(['zapis' => $wiersz['save'] ?? null]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    http_response_code(405);
    echo json_encode(['blad' => 'Niedozwolona metoda.']);
    exit;
}

$wejscie = file_get_contents('php://input');
if ($wejscie === false || strlen($wejscie) > 60000) {
    http_response_code(413);
    echo json_encode(['blad' => 'Zapis gry jest zbyt duży.']);
    exit;
}

$dane = json_decode($wejscie, true);
$zapis = is_array($dane) ? ($dane['zapis'] ?? null) : null;
$stan = is_string($zapis) ? json_decode($zapis, true) : null;
if (!is_array($stan) || ($stan['wersja'] ?? null) !== 1 || !is_array($stan['dane'] ?? null)) {
    http_response_code(400);
    echo json_encode(['blad' => 'Zapis gry ma nieprawidłowy format.']);
    exit;
}

$dozwoloneKlucze = [
    'Portfel',
    'Pracownicy',
    'Zarzad',
    'Mieszkania',
    'Zadania',
    'Aktywa',
    'Wydarzenia',
    'JanuszBiznesu-Nazwa'
];
foreach ($stan['dane'] as $klucz => $wartosc) {
    if (!in_array($klucz, $dozwoloneKlucze, true) || !is_string($wartosc)) {
        http_response_code(400);
        echo json_encode(['blad' => 'Zapis gry zawiera nieprawidłowe dane.']);
        exit;
    }
}

$usun = mysqli_prepare($polaczenie, 'DELETE FROM `zapis` WHERE `Nazwa` = ?');
$dodaj = mysqli_prepare($polaczenie, 'INSERT INTO `zapis` (`Nazwa`, `save`) VALUES (?, ?)');
if (!$usun || !$dodaj) {
    if ($usun) mysqli_stmt_close($usun);
    if ($dodaj) mysqli_stmt_close($dodaj);
    http_response_code(500);
    echo json_encode(['blad' => 'Nie udało się przygotować zapisu gry.']);
    exit;
}

if (!mysqli_begin_transaction($polaczenie)) {
    mysqli_stmt_close($usun);
    mysqli_stmt_close($dodaj);
    http_response_code(500);
    echo json_encode(['blad' => 'Nie udało się rozpocząć zapisu gry.']);
    exit;
}

mysqli_stmt_bind_param($usun, 's', $nazwa);
mysqli_stmt_bind_param($dodaj, 'ss', $nazwa, $zapis);
$zapisano = mysqli_stmt_execute($usun) && mysqli_stmt_execute($dodaj);
if (!$zapisano) {
    mysqli_rollback($polaczenie);
    mysqli_stmt_close($usun);
    mysqli_stmt_close($dodaj);
    http_response_code(500);
    echo json_encode(['blad' => 'Nie udało się zapisać gry.']);
    exit;
}

if (!mysqli_commit($polaczenie)) {
    mysqli_rollback($polaczenie);
    mysqli_stmt_close($usun);
    mysqli_stmt_close($dodaj);
    http_response_code(500);
    echo json_encode(['blad' => 'Nie udało się zatwierdzić zapisu gry.']);
    exit;
}

mysqli_stmt_close($usun);
mysqli_stmt_close($dodaj);
echo json_encode(['zapisano' => true]);
