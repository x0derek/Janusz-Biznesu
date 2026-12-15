const KLUCZ_SUCCESSBARA = 'JanuszBiznesu-Successbar';
let timer = null;

export function pokazSuccessbar(komunikat, czas = 3500) {
    const popup = document.getElementById('successbar-popup');
    const tytul = document.getElementById('successbar-tytul');
    if (!popup || !tytul) {
        throw new Error('Nie znaleziono elementów successbara.');
    }

    window.clearTimeout(timer);
    tytul.textContent = komunikat;
    popup.setAttribute('aria-hidden', 'false');
    popup.classList.add('pokazany');

    timer = window.setTimeout(() => {
        popup.classList.remove('pokazany');
        popup.setAttribute('aria-hidden', 'true');
        timer = null;
    }, czas);
}

export function pokazSuccessbarPoOdswiezeniu(komunikat) {
    sessionStorage.setItem(KLUCZ_SUCCESSBARA, komunikat);
}

function pokazOczekujacySuccessbar() {
    const komunikat = sessionStorage.getItem(KLUCZ_SUCCESSBARA);
    if (!komunikat) return;

    sessionStorage.removeItem(KLUCZ_SUCCESSBARA);
    pokazSuccessbar(komunikat);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', pokazOczekujacySuccessbar, { once: true });
} else {
    pokazOczekujacySuccessbar();
}