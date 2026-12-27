import { utworzPopup } from './popup.js';
import { podepnijWyborMotywu } from '../motyw.js';
import { pokazSnackbar } from './snackbar-popup.js';
import { pokazSuccessbar, pokazSuccessbarPoOdswiezeniu } from './successbar-popup.js';
import { pobierzWalute, ustawWalute } from '../waluta.js';
import { pokazPotwierdzenie } from './porwierdzenie.js';
import {
    gotowyZapis,
    zapiszTeraz,
    wyczyscZapisLokalny,
    wyczyscZapisSerwerowy
} from '../zapis.js';

await gotowyZapis;

(() => {
    const popup = document.getElementById('uzytkownik-popup');
    const przyciskUstawien = document.querySelector('.uzytkownik-ustawienia');
    const przyciskZmianyZdjecia = document.getElementById('zdjecie-profilowe-zmien');
    const popupWyboruZdjecia = document.getElementById('zdjecie-profilowe-popup');
    const przyciskZamknieciaWyboruZdjecia = document.getElementById('zdjecie-profilowe-zamknij');
    const zdjecieGracza = document.querySelector('.uzytkownik > img');
    const inputNazwy = document.getElementById('ustaw-pracownik-nazwa');
    const nazwaGracza = document.querySelector('.uzytkownik-nazwa');

    if (!popup) return;
    if (zdjecieGracza) {
        const zapisane = localStorage.getItem('JanuszBiznesu-ZdjecieProfilowe');
        if (zapisane) zdjecieGracza.src = `obrazy/pracownicy/${zapisane}`;

        fetch('php/status.php', { cache: 'no-store' })
            .then(odpowiedz => {
                if (!odpowiedz.ok) throw new Error(`status.php: ${odpowiedz.status}`);
                return odpowiedz.json();
            })
            .then(sesja => {
                if (sesja.zalogowany) {
                    zdjecieGracza.src = `obrazy/pracownicy/${sesja.zdjecie_profilowe}`;
                }
            })
            .catch(console.error);
    }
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

    if (przyciskZmianyZdjecia && popupWyboruZdjecia && przyciskZamknieciaWyboruZdjecia) {
        function zamknijWyborZdjecia() {
            popup.style.display = 'flex'
            popupWyboruZdjecia.style.display = 'none';
            popupWyboruZdjecia.setAttribute('aria-hidden', 'true');
            przyciskZmianyZdjecia.focus();
        }

        przyciskZmianyZdjecia.addEventListener('click', () => {
            popup.style.display = 'none'
            popupWyboruZdjecia.style.display = 'flex';
            popupWyboruZdjecia.setAttribute('aria-hidden', 'false');
            przyciskZamknieciaWyboruZdjecia.focus();
        });
        przyciskZamknieciaWyboruZdjecia.addEventListener('click', zamknijWyborZdjecia);
        popupWyboruZdjecia.querySelectorAll('.przycisk-zdjecia').forEach(przycisk => {
            przycisk.addEventListener('click', async () => {
                const obrazek = przycisk.querySelector('img');
                const plik = obrazek?.getAttribute('src')?.split('/').pop();
                if (!plik || !zdjecieGracza) return;

                const sciezka = `obrazy/pracownicy/${plik}`;
                zdjecieGracza.src = sciezka;
                localStorage.setItem('JanuszBiznesu-ZdjecieProfilowe', plik);
                zamknijWyborZdjecia();

                try {
                    const odpowiedz = await fetch('php/zmien-zdjecie-profilowe.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body: new URLSearchParams({ zdjecie_profilowe: plik }),
                    });
                    const tekst = (await odpowiedz.text()).trim();
                    console.log('Zapis zdjęcia:', odpowiedz.status, tekst);
                    pokazSuccessbar('Zmieniono zdjęcie profilowe.');
                    if (!odpowiedz.ok || tekst !== 'OK') throw new Error(tekst);
                } catch (_) {
                    pokazSnackbar('Zdjęcie zmieniono lokalnie, ale nie udało się zapisać go na koncie.');
                }
            });
        });
        popupWyboruZdjecia.addEventListener('click', event => {
            if (event.target === popupWyboruZdjecia) zamknijWyborZdjecia();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && popupWyboruZdjecia.getAttribute('aria-hidden') === 'false') {
                event.stopImmediatePropagation();
                zamknijWyborZdjecia();
            }
        }, true);
    }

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
                await zapiszTeraz();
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

        try {
            await wyczyscZapisSerwerowy();
            wyczyscZapisLokalny();
            pokazSuccessbarPoOdswiezeniu('Postęp gry został zresetowany.');
            window.location.reload();
        } catch (blad) {
            console.error('Nie udało się zresetować zapisu gry.', blad);
            pokazSnackbar('Nie udało się zresetować gry. Spróbuj ponownie.');
        }
    });

    document.getElementById('usun-konto')?.addEventListener('click', async () => {
        const potwierdzono = await pokazPotwierdzenie('Czy na pewno chcesz usunąć swoje konto?', {
            opis: 'Klikając tak usuniesz swój cały postęp i stracisz dostęp do konta.',
            potwierdzTekst: 'Tak',
            anulujTekst: 'Nie',
        });

        if (!potwierdzono) return;

        try {
            const odpowiedz = await fetch('php/usun-konto.php', { method: 'POST' });
            const tekst = (await odpowiedz.text()).trim();
            if (!odpowiedz.ok || tekst !== 'OK') throw new Error(tekst);
            wyczyscZapisLokalny();
            localStorage.removeItem('JanuszBiznesu-ZdjecieProfilowe');
            pokazSuccessbarPoOdswiezeniu('Konto zostało usunięte.');
            window.location.reload();
        } catch (blad) {
            console.error(blad);
            pokazSnackbar('Nie udało się usunąć konta.');
        }
    });
})();