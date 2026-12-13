<?php
    $adres = 'localhost';
    $uzytkownik = 'root';
    $haslo = '';
    $nazwa = 'januszebiznesu';

    $polaczenie = mysqli_connect($adres, $uzytkownik, $haslo, $nazwa);

    if (!$polaczenie){
        die('Błąd połączenia z bazą danych: '. mysqli_connect_error());
    }

    mysqli_set_charset($polaczenie, 'utf8mb4');
?>