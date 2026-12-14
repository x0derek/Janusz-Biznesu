import { utworzPopup } from './popup.js';
import { podepnijWyborMotywu } from '../motyw.js';
import './porwierdzenie-resetu.js';

(() => {
    const popup = document.getElementById('uzytkownik-popup');
    const przyciskUstawien = document.querySelector('.uzytkownik-ustawienia');
    const inputNazwy = document.getElementById('ustaw-pracownik-nazwa');
    const nazwaGracza = document.querySelector('.uzytkownik-nazwa');

    if (!popup) return;
    podepnijWyborMotywu(document.getElementById('ustaw-motyw'));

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
            await fetch('php/wyloguj.php');
            window.location.reload();
        });
    }
})();