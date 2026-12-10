const TLO = ['strona-glowna', 'gorny-panel', 'boczny-panel'];

export function utworzPopup({ popup, otworz = [], zamknij = [], otwarte, otwarteFocus }) {
    if (!popup) return null;

    const tlo = TLO.map(id => document.getElementById(id)).filter(Boolean);
    const stronaGlowna = document.getElementById('strona-glowna');
    let ostatnieOtwarte = null;

    function otworzPopup(event) {
        ostatnieOtwarte = event?.currentTarget ?? document.activeElement;
        otwarte?.();
        popup.style.display = 'flex';
        popup.setAttribute('aria-hidden', 'false');
        tlo.forEach(el => (el.inert = true));
        if (stronaGlowna) stronaGlowna.style.filter = 'blur(0.2rem)';
        otwarteFocus?.focus();
    }

    function zamknijPopup() {
        popup.style.display = 'none';
        popup.setAttribute('aria-hidden', 'true');
        tlo.forEach(el => (el.inert = false));
        if (stronaGlowna) stronaGlowna.style.filter = 'none';
        ostatnieOtwarte?.focus();
    }

    otworz.forEach(el => el.addEventListener('click', otworzPopup));
    zamknij.forEach(el => el.addEventListener('click', zamknijPopup));
    popup.addEventListener('click', event => { if (event.target === popup) zamknijPopup(); });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && popup.getAttribute('aria-hidden') === 'false') {
            zamknijPopup();
        }
    });

    return { otworzPopup, zamknijPopup };
}