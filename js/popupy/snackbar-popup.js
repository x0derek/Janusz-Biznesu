let timer = null;

export function pokazSnackbar(komunikat) {
    const popup = document.getElementById('snackbar-popup');
    const tytul = document.getElementById('snackbar-tytul');
    if (!popup || !tytul) {
        throw new Error('Nie znaleziono elementów snackbara.');
    }

    window.clearTimeout(timer);
    tytul.textContent = komunikat;
    popup.setAttribute('aria-hidden', 'false');
    popup.classList.add('pokazany');

    timer = window.setTimeout(() => {
        popup.classList.remove('pokazany');
        popup.setAttribute('aria-hidden', 'true');
        timer = null;
    }, 2800);
}