import { utworzPopup } from './popup.js';
import { pokazSuccessbarPoOdswiezeniu } from './successbar-popup.js';
import { resetujGre } from '../reset-gry.js';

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
        pokazSuccessbarPoOdswiezeniu('Postęp gry został zresetowany.');
        resetujGre();
    });
})();