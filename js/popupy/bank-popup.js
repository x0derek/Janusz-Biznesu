import { bank } from '../pieniadze.js';

document.addEventListener('DOMContentLoaded', () => {
    const popup = document.getElementById('bank-popup');
    const stronaGlowna = document.getElementById('strona-glowna');
    const przyciskBanku = document.getElementById('bank-open');
    const przyciskZamknij = document.getElementById('bank-popup-close');
    const formularzPozyczki = document.getElementById('bank-borrow-form');
    const formularzSplaty = document.getElementById('bank-repay-form');
    const inputPozyczki = document.getElementById('bank-borrow-amount');
    const inputSplaty = document.getElementById('bank-repay-amount');

    if (!popup || !stronaGlowna || !przyciskBanku || !formularzPozyczki || !formularzSplaty
        || !inputPozyczki || !inputSplaty) return;

    const statusPozyczki = document.getElementById('bank-borrow-status');
    const statusSplaty = document.getElementById('bank-repay-status');
    const saldo = document.getElementById('bank-popup-balance');
    const limit = document.getElementById('bank-popup-limit');
    const pasekLimitu = document.getElementById('bank-limit-wypelnienie');
    const dostepne = document.getElementById('bank-popup-dostepne');
    const pasekTekst = document.getElementById('bank-limit-tekst');
    const dlug = document.getElementById('bank-popup-debt');
    const liczbaPozyczek = document.getElementById('bank-popup-loan-count');

    function formatujKwote(kwota) {
        return `${kwota.toLocaleString('pl-PL', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })} PLN`;
    }

    function odswiez() {
        const calyDlug = bank.pobierzSumePozyczek();
        const dostepnyLimit = bank.pobierzDostepnyLimitPozyczek();
        const limitCalkowity = bank.pobierzLimitPozyczek();
        const procentWykorzystania = limitCalkowity > 0
            ? Math.min(100, (calyDlug / limitCalkowity) * 100)
            : 0;

        saldo.textContent = formatujKwote(bank.gotowka);
        limit.innerHTML = `<span class="limit-etykieta">Twój limit</span><span class="hajs">${formatujKwote(limitCalkowity)}</span><small>tyle bank maksymalnie Ci pożyczy</small>`;
        dostepne.innerHTML = `<span class="limit-etykieta">Możesz pożyczyć</span><span class="hajs">${formatujKwote(dostepnyLimit)}</span><small>limit minus to, co już jesteś winien</small>`;
        pasekLimitu.style.width = `${procentWykorzystania}%`;
        pasekTekst.textContent = `Wykorzystano ${procentWykorzystania.toFixed(0)}% limitu`;
        dlug.textContent = formatujKwote(calyDlug);
        liczbaPozyczek.textContent = String(bank.pozyczki.length);
        inputPozyczki.max = String(dostepnyLimit);
        inputSplaty.max = String(Math.min(calyDlug, bank.gotowka));
    }

    function otworzPopup() {
        odswiez();
        popup.style.display = 'flex';
        popup.setAttribute('aria-hidden', 'false');
        stronaGlowna.inert = true;
        stronaGlowna.style.filter = 'blur(0.2rem)';
        inputPozyczki.focus();
    }

    function zamknijPopup() {
        popup.style.display = 'none';
        popup.setAttribute('aria-hidden', 'true');
        stronaGlowna.inert = false;
        stronaGlowna.style.filter = 'none';
        przyciskBanku.focus();
    }

    przyciskBanku.addEventListener('click', otworzPopup);
    przyciskZamknij?.addEventListener('click', zamknijPopup);
    popup.addEventListener('click', event => {
        if (event.target === popup) zamknijPopup();
    });

    formularzPozyczki.addEventListener('submit', event => {
        event.preventDefault();
        const kwota = Number(inputPozyczki.value);
        const dostepnyLimit = bank.pobierzDostepnyLimitPozyczek();

        if (!Number.isFinite(kwota) || kwota <= 0) {
            statusPozyczki.textContent = 'Podaj poprawną kwotę pożyczki.';
            return;
        }
        if (kwota > dostepnyLimit) {
            statusPozyczki.textContent = `Możesz pożyczyć maksymalnie ${formatujKwote(dostepnyLimit)}.`;
            return;
        }
        if (!bank.wezPozyczke(kwota)) {
            statusPozyczki.textContent = 'Nie udało się udzielić pożyczki. Spróbuj ponownie.';
            return;
        }

        statusPozyczki.textContent = `Wypłacono ${formatujKwote(kwota)}.`;
        inputPozyczki.value = '';
        odswiez();
    });

    formularzSplaty.addEventListener('submit', event => {
        event.preventDefault();
        const kwota = Number(inputSplaty.value);
        const calyDlug = bank.pobierzSumePozyczek();

        if (!Number.isFinite(kwota) || kwota <= 0) {
            statusSplaty.textContent = 'Podaj poprawną kwotę spłaty.';
            return;
        }
        if (kwota > calyDlug) {
            statusSplaty.textContent = `Cały dług wynosi ${formatujKwote(calyDlug)}.`;
            return;
        }
        if (kwota > bank.gotowka) {
            statusSplaty.textContent = 'Nie masz wystarczających środków.';
            return;
        }
        if (!bank.splacPozyczki(kwota)) {
            statusSplaty.textContent = 'Nie udało się spłacić pożyczki. Spróbuj ponownie.';
            return;
        }

        statusSplaty.textContent = `Spłacono ${formatujKwote(kwota)}.`;
        inputSplaty.value = '';
        odswiez();
    });

    bank.onAktualizacja(odswiez);
    window.setInterval(odswiez, 30_000);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && popup.getAttribute('aria-hidden') === 'false') zamknijPopup();
    });
});
