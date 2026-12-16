import { bank } from '../pieniadze.js';
import { utworzPopup } from './popup.js';
import { formatujWalute, przewalutowanie, przeliczZWaluty, pobierzWalute } from '../waluta.js';

(() => {
    const popup = document.getElementById('bank-popup');
    const przyciskBanku = document.getElementById('bank-open');
    const przyciskZamknij = document.getElementById('bank-popup-close');
    const formularzPozyczki = document.getElementById('bank-borrow-form');
    const formularzSplaty = document.getElementById('bank-repay-form');
    const inputPozyczki = document.getElementById('bank-borrow-amount');
    const inputSplaty = document.getElementById('bank-repay-amount');

    if (!popup || !przyciskBanku || !formularzPozyczki || !formularzSplaty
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
    const statusKafelka = document.getElementById('bank-kafelek-status');
    const dlugKafelka = document.getElementById('bank-kafelek-dlug');
    const pasekKafelka = document.getElementById('bank-kafelek-pasek');
    const procentKafelka = document.getElementById('bank-kafelek-procent');
    const dostepneKafelka = document.getElementById('bank-kafelek-dostepne');

    if (!statusKafelka || !dlugKafelka || !pasekKafelka || !procentKafelka || !dostepneKafelka) {
        console.error('Nie można zaktualizować kafelka banku: brakuje wymaganych elementów.');
        return;
    }

    function formatujKwote(kwota) {
        return formatujWalute(kwota);
    }

    function pobierzKwoteBazowa(kwota) {
        return przeliczZWaluty(kwota);
    }

    function aktualizujEtykietyWaluty() {
        const symbol = pobierzWalute();
        const etykietaPozyczki = document.querySelector('label[for="bank-borrow-amount"]');
        const etykietaSplaty = document.querySelector('label[for="bank-repay-amount"]');
        if (etykietaPozyczki) etykietaPozyczki.textContent = `Kwota (${symbol})`;
        if (etykietaSplaty) etykietaSplaty.textContent = `Kwota spłaty (${symbol})`;
    }

    function odswiez() {
        const calyDlug = bank.pobierzSumePozyczek();
        const dostepnyLimit = bank.pobierzDostepnyLimitPozyczek();
        const limitCalkowity = bank.pobierzLimitPozyczek();
        const procentWykorzystania = limitCalkowity > 0
            ? Math.min(100, (calyDlug / limitCalkowity) * 100)
            : 0;

        aktualizujEtykietyWaluty();
        saldo.textContent = formatujKwote(bank.gotowka);
        limit.innerHTML = `<span class="limit-etykieta">Twój limit</span><span class="hajs">${formatujKwote(limitCalkowity)}</span><small>tyle bank maksymalnie Ci pożyczy</small>`;
        dostepne.innerHTML = `<span class="limit-etykieta">Możesz pożyczyć</span><span class="hajs">${formatujKwote(dostepnyLimit)}</span><small>limit minus to, co już jesteś winien</small>`;
        pasekLimitu.style.width = `${procentWykorzystania}%`;
        pasekTekst.textContent = `Wykorzystano ${procentWykorzystania.toFixed(0)}% limitu`;
        dlug.textContent = formatujKwote(calyDlug);
        liczbaPozyczek.textContent = String(bank.pozyczki.length);
        inputPozyczki.max = String(przewalutowanie(dostepnyLimit));
        inputSplaty.max = String(przewalutowanie(Math.min(calyDlug, bank.gotowka)));

        statusKafelka.textContent = calyDlug > 0 ? 'Zadłużenie' : 'Bez długu';
        przyciskBanku.classList.toggle('bank--dlug', calyDlug > 0);
        dlugKafelka.textContent = formatujKwote(calyDlug);
        pasekKafelka.style.width = `${procentWykorzystania}%`;
        procentKafelka.textContent = calyDlug > 0
            ? `Wykorzystano ${procentWykorzystania.toFixed(0)}% limitu`
            : 'Brak pożyczek';
        dostepneKafelka.textContent = formatujKwote(dostepnyLimit);
    }

    utworzPopup({
        popup,
        otworz: [przyciskBanku],
        zamknij: [przyciskZamknij],
        otwarte: odswiez,
        otwarteFocus: inputPozyczki,
    });

    formularzPozyczki.addEventListener('submit', event => {
        event.preventDefault();
        const kwotaWyswietlana = Number(inputPozyczki.value);
        const kwota = pobierzKwoteBazowa(kwotaWyswietlana);
        const dostepnyLimit = bank.pobierzDostepnyLimitPozyczek();

        if (!Number.isFinite(kwotaWyswietlana) || kwotaWyswietlana <= 0) {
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
        const kwotaWyswietlana = Number(inputSplaty.value);
        const kwota = pobierzKwoteBazowa(kwotaWyswietlana);
        const calyDlug = bank.pobierzSumePozyczek();

        if (!Number.isFinite(kwotaWyswietlana) || kwotaWyswietlana <= 0) {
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
    window.addEventListener('waluta-zmieniona', odswiez);
    window.setInterval(odswiez, 30_000);
})();
