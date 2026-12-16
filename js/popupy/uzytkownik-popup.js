import { utworzPopup } from './popup.js';
import { podepnijWyborMotywu } from '../motyw.js';
import { pokazSnackbar } from './snackbar-popup.js';
import { pokazSuccessbarPoOdswiezeniu } from './successbar-popup.js';
import { pobierzWalute, ustawWalute } from '../waluta.js';
import './porwierdzenie-resetu.js';

(() => {
    const popup = document.getElementById('uzytkownik-popup');
    const przyciskUstawien = document.querySelector('.uzytkownik-ustawienia');
    const inputNazwy = document.getElementById('ustaw-pracownik-nazwa');
    const nazwaGracza = document.querySelector('.uzytkownik-nazwa');

    if (!popup) return;
    podepnijWyborMotywu(document.getElementById('ustaw-motyw'));

    const wyborWaluty = document.getElementById('ustaw-waluta');
    if (wyborWaluty) {
        wyborWaluty.value = pobierzWalute();
        wyborWaluty.addEventListener('change', () => {
            ustawWalute(wyborWaluty.value);
            pokazSuccessbarPoOdswiezeniu(`Zmieniono walutę na ${wyborWaluty.value}.`);
        });
    }

    utworzPopup({
        popup,
        otworz: [przyciskUstawien],
        zamknij: [document.getElementById('uzytkownik-wyjdz')],
        otwarteFocus: inputNazwy,
    });

    if (inputNazwy && nazwaGracza) {
        inputNazwy.value = localStorage.getItem('JanuszBiznesu-Nazwa')
            || nazwaGracza.textContent.trim();

        inputNazwy.addEventListener('input', () => {
            const nazwa = inputNazwy.value.trim() || 'Janusz Karaś';
            nazwaGracza.textContent = nazwa;
            localStorage.setItem('JanuszBiznesu-Nazwa', nazwa);
        });
        
        document.getElementById('wyloguj')?.addEventListener('click', async () => {
            try {
                const odpowiedz = await fetch('php/wyloguj.php');
                if (!odpowiedz.ok) throw new Error('Nie udało się wylogować.');
                pokazSuccessbarPoOdswiezeniu('Wylogowano pomyślnie.');
                window.location.reload();
            } catch {
                pokazSnackbar('Nie udało się wylogować. Spróbuj ponownie.');
            }
        });
    }
})();