import { bank } from './pieniadze.js';

function pobierzLiczbe(tekst) {
    const wartosc = Number(tekst.replace(',', '.'));
    return Number.isFinite(wartosc) ? wartosc : null;
}

function wykonajKomende(wpis) {
    const czesci = wpis.trim().split(/\s+/);
    const nazwa = (czesci.shift() || '').toLowerCase();

    if (!nazwa) return '';

    if (nazwa === 'dp') {
        const kwota = pobierzLiczbe(czesci[0] || '');
        if (kwota === null || kwota <= 0) return '';
        bank.dodaj(kwota, null);
    }

    if (nazwa === 'op') {
        const kwota = pobierzLiczbe(czesci[0] || '');
        if (kwota === null || kwota <= 0) return '';
        bank.odejmij(kwota)
    }

    if (nazwa === 'sp') {
        const kwota = pobierzLiczbe(czesci[0] || '');
        if (kwota === null || kwota < 0) return '';
        bank.ustawGotowke(kwota)
    }

    if (nazwa === 'of') {
        bank.odblokujWszystkiePoziomy();
    }

    if (nazwa === 'rp') {
        bank.resetujPozyczki();
    }
}

window.komendy = Object.freeze({
    wykonaj: wykonajKomende
});
window.bank = bank;

function inicjalizujPanelKomend() {
    if (document.getElementById('panel-komend')) return;

    const panel = document.createElement('div');
    panel.id = 'panel-komend';
    panel.setAttribute('aria-hidden', 'true');
    panel.style.cssText = [
        'display:none',
        'position:fixed',
        'left:50%',
        'bottom:24px',
        'z-index:10000',
        'width:min(560px, calc(100vw - 32px))',
        'transform:translateX(-50%)',
        'padding:8px',
        'border-radius:8px',
        'background:var(--konsola-border)',
        'box-shadow:0 12px 40px var(--kafelek-shadow)'
    ].join(';');

    const pole = document.createElement('input');
    pole.type = 'text';
    pole.style.cssText =
        'box-sizing:border-box;width:100%;padding:12px;border:0;border-radius:6px;' +
        'background:var(--input-bg);color:var(--konsola-text);font:16px monospace;outline:none';

    panel.appendChild(pole);
    document.body.appendChild(panel);

    function zamknijPanel() {
        panel.style.display = 'none';
        panel.setAttribute('aria-hidden', 'true');
        pole.value = '';
    }

    document.addEventListener('keydown', event => {
        const wcisnietoBacktick = event.code === 'Backquote' || event.key === '`';
        if (wcisnietoBacktick && panel.style.display === 'none') {
            event.preventDefault();
            panel.style.display = 'block';
            panel.setAttribute('aria-hidden', 'false');
            pole.focus();
        }

        if (event.key === 'Escape' && panel.style.display !== 'none') {
            zamknijPanel();
        }
    });

    pole.addEventListener('keydown', event => {
        if (event.key !== 'Enter') return;
        wykonajKomende(pole.value);
        zamknijPanel();
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicjalizujPanelKomend, { once: true });
} else {
    inicjalizujPanelKomend();
}
