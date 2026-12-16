import { utworzPopup } from './popup.js';

const popup = document.getElementById('potwierdzenie-popup');
const tytul = document.getElementById('potwierdzenie-tytul');
const opis = document.getElementById('potwierdzenie-opis');
const anuluj = document.getElementById('nie');
const potwierdz = document.getElementById('tak');

let rozwiazResultat = null;

const controller = popup && potwierdz && anuluj
    ? utworzPopup({
        popup,
        zamknij: [anuluj],
        otwarteFocus: potwierdz,
    })
    : null;

if (popup && potwierdz && anuluj) {
    potwierdz.addEventListener('click', (event) => {
        event.preventDefault();
        const resolve = rozwiazResultat;
        rozwiazResultat = null;
        controller?.zamknijPopup();
        resolve?.(true);
    });

    anuluj.addEventListener('click', () => {
        const resolve = rozwiazResultat;
        rozwiazResultat = null;
        resolve?.(false);
    });

    new MutationObserver(() => {
        if (popup.getAttribute('aria-hidden') === 'true' && rozwiazResultat) {
            const resolve = rozwiazResultat;
            rozwiazResultat = null;
            resolve(false);
        }
    }).observe(popup, { attributes: true, attributeFilter: ['aria-hidden'] });
}

export function pokazPotwierdzenie(komunikat, opcje = {}) {
    if (!popup || !tytul || !opis || !potwierdz || !anuluj || !controller) {
        return Promise.resolve(false);
    }

    tytul.textContent = komunikat;
    opis.textContent = opcje.opis || '';
    potwierdz.textContent = opcje.potwierdzTekst || 'Tak';
    anuluj.textContent = opcje.anulujTekst || 'Nie';

    return new Promise((resolve) => {
        rozwiazResultat = resolve;
        controller.otworzPopup();
    });
}