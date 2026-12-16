import { utworzPopup } from './popup.js';
import { podepnijWyborMotywu } from '../motyw.js';
import { pokazSnackbar } from './snackbar-popup.js';
import { pokazSuccessbar, pokazSuccessbarPoOdswiezeniu } from './successbar-popup.js';
import { pobierzWalute, ustawWalute } from '../waluta.js';
import { pokazPotwierdzenie } from './porwierdzenie.js';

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

    document.getElementById('resetuj-gre')?.addEventListener('click', async () => {
        const potwierdzono = await pokazPotwierdzenie('Czy na pewno chcesz zresetować swój postęp?', {
            opis: 'Klikając tak usuniesz swój cały postęp i zaczniesz od nowa.',
            potwierdzTekst: 'Tak',
            anulujTekst: 'Nie',
        });

        if (!potwierdzono) return;

        ['Portfel', 'Pracownicy', 'Mieszkania', 'JanuszBiznesu-Nazwa']
            .forEach(klucz => localStorage.removeItem(klucz));
        pokazSuccessbarPoOdswiezeniu('Postęp gry został zresetowany.');
        window.location.reload();
    });

    document.getElementById('usun-konto')?.addEventListener('click', async () => {
        const potwierdzono = await pokazPotwierdzenie('Czy na pewno chcesz usunąć swoje konto?', {
            opis: 'Klikając tak usuniesz swój cały postęp i stracisz dostęp do konta.',
            potwierdzTekst: 'Tak',
            anulujTekst: 'Nie',
        });

        if (!potwierdzono) return;

        pokazSuccessbarPoOdswiezeniu('Konto zostało usunięte.');
        window.location.reload();
    });
})();