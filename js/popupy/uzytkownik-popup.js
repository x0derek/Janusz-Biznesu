import { utworzPopup } from './popup.js';

(() => {
    const popup = document.getElementById('uzytkownik-popup');
    const przyciskUstawien = document.querySelector('.uzytkownik-ustawienia');
    const przyciskResetuj = document.getElementById('resetuj-gre');
    const inputNazwy = document.getElementById('ustaw-pracownik-nazwa');
    const nazwaGracza = document.querySelector('.uzytkownik-nazwa');

    if (!popup) return;

    utworzPopup({
        popup,
        otworz: [przyciskUstawien],
        zamknij: [document.getElementById('uzytkownik-wyjdz'), przyciskResetuj],
        otwarteFocus: inputNazwy,
    })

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

    przyciskResetuj?.addEventListener('click', () => {
        if (!window.confirm('Czy na pewno zresetować całą grę?')) return;

        ['Portfel', 'Pracownicy', 'Mieszkania', 'JanuszBiznesu-Nazwa']
            .forEach(klucz => localStorage.removeItem(klucz));
        window.location.reload();
    });
})();