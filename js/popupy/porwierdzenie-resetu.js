import { utworzPopup } from './popup.js';
import { pokazSuccessbarPoOdswiezeniu } from './successbar-popup.js';

(() => {
    const popup = document.getElementById('potwierdzenie-resetu-popup');
    const przyciskResetuj = document.getElementById('resetuj-gre');
    const anuluj = document.getElementById('reset-nie');
    const potwierdz = document.getElementById('reset-tak');

    if (!popup || !przyciskResetuj || !anuluj || !potwierdz) return;

    utworzPopup({
        popup,
        otworz: [przyciskResetuj],
        zamknij: [anuluj],
        otwarteFocus: potwierdz,
    });

    potwierdz.addEventListener('click', (event) => {
        event.preventDefault();
        ['Portfel', 'Pracownicy', 'Mieszkania', 'JanuszBiznesu-Nazwa']
            .forEach(klucz => localStorage.removeItem(klucz));
        pokazSuccessbarPoOdswiezeniu('Postęp gry został zresetowany.');
        window.location.reload();
    });
})();