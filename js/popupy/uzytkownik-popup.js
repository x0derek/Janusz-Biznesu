document.addEventListener('DOMContentLoaded', () => {
    const popup = document.getElementById('uzytkownik-popup');
    const stronaGlowna = document.getElementById('strona-glowna');
    const przyciskUstawien = document.querySelector('.uzytkownik-ustawienia');
    const przyciskZamknij = document.getElementById('uzytkownik-wyjdz');
    const przyciskResetuj = document.getElementById('resetuj-gre');
    const inputNazwy = document.getElementById('ustaw-pracownik-nazwa');
    const nazwaGracza = document.querySelector('.uzytkownik-nazwa');

    if (!popup || !stronaGlowna) return;

    function otworzPopup() {
        popup.style.display = 'flex';
        popup.setAttribute('aria-hidden', 'false');
        stronaGlowna.inert = true;
        stronaGlowna.style.filter = 'blur(0.2rem)';
        inputNazwy?.focus();
    }

    function zamknijPopup() {
        popup.style.display = 'none';
        popup.setAttribute('aria-hidden', 'true');
        stronaGlowna.inert = false;
        stronaGlowna.style.filter = 'none';
        przyciskUstawien?.focus();
    }

    if (inputNazwy && nazwaGracza) {
        inputNazwy.value = localStorage.getItem('JanuszBiznesu-Nazwa')
            || nazwaGracza.textContent.trim();

        inputNazwy.addEventListener('input', () => {
            const nazwa = inputNazwy.value.trim() || 'Janusz Karaś';
            nazwaGracza.textContent = nazwa;
            localStorage.setItem('JanuszBiznesu-Nazwa', nazwa);
        });
    }

    przyciskUstawien?.addEventListener('click', otworzPopup);
    przyciskZamknij?.addEventListener('click', zamknijPopup);
    przyciskResetuj?.addEventListener('click', () => {
        if (!window.confirm('Czy na pewno zresetować całą grę?')) return;

        ['Portfel', 'Pracownicy', 'Mieszkania', 'JanuszBiznesu-Nazwa', 'Zadania']
            .forEach(klucz => localStorage.removeItem(klucz));
        window.location.reload();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && popup.style.display !== 'none') {
            zamknijPopup();
        }
    });
});