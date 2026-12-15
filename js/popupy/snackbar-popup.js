let timer = null;
let cleanupTimer = null;

export function pokazSnackbar(komunikat, opcje = {}) {
    const popup = document.getElementById('snackbar-popup');
    const tytul = document.getElementById('snackbar-tytul');
    if (!popup || !tytul) {
        throw new Error('Nie znaleziono elementów snackbara.');
    }

    window.clearTimeout(timer);
    window.clearTimeout(cleanupTimer);
    popup.classList.remove('snackbar-gielda-wzrost', 'snackbar-gielda-spadek');
    const kierunek = opcje.kierunek === 'wzrost' || opcje.kierunek === 'spadek'
        ? opcje.kierunek
        : null;
    if (kierunek) popup.classList.add(`snackbar-gielda-${kierunek}`);
    tytul.textContent = komunikat;
    popup.setAttribute('aria-hidden', 'false');
    popup.classList.add('pokazany');

    timer = window.setTimeout(() => {
        popup.classList.remove('pokazany');
        popup.setAttribute('aria-hidden', 'true');
        timer = null;
        cleanupTimer = window.setTimeout(() => {
            if (!popup.classList.contains('pokazany')) {
                popup.classList.remove('snackbar-gielda-wzrost', 'snackbar-gielda-spadek');
            }
            cleanupTimer = null;
        }, 220);
    }, Number.isFinite(opcje.czas) && opcje.czas > 0 ? opcje.czas : 2800);
}