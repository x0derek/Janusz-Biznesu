import { bank } from './pieniadze.js';

const KLUCZ = 'JanuszBiznesu-BankSpłata';

document.addEventListener('DOMContentLoaded', () => {
    const kafelek = document.getElementById('bank-open');
    const status = document.getElementById('bank-kafelek-status');
    const kwotaDlugu = document.getElementById('bank-kafelek-dlug');
    const pasek = document.getElementById('bank-kafelek-pasek');
    const procentTekst = document.getElementById('bank-kafelek-procent');
    const dostepneTekst = document.getElementById('bank-kafelek-dostepne');

    if (!kafelek || !status || !kwotaDlugu || !pasek || !procentTekst || !dostepneTekst) return;

    function formatujKwote(kwota) {
        return `${kwota.toLocaleString('pl-PL', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })} PLN`;
    }

    function wczytaj() {
        try {
            const dane = JSON.parse(localStorage.getItem(KLUCZ));
            return { szczyt: Number(dane?.szczyt) || 0, ostatni: Number(dane?.ostatni) || 0 };
        } catch {
            return { szczyt: 0, ostatni: 0 };
        }
    }

    let { szczyt, ostatni } = wczytaj();

    function odswiez() {
        const dlug = bank.pobierzSumePozyczek();
        const maDlug = dlug > 0.005;

        if (!maDlug) {
            szczyt = 0;
        } else if (dlug > ostatni) {
            szczyt += dlug - ostatni;
        }
        ostatni = maDlug ? dlug : 0;
        localStorage.setItem(KLUCZ, JSON.stringify({ szczyt, ostatni }));

        const procent = maDlug && szczyt > 0
            ? Math.min(100, Math.max(0, (1 - dlug / szczyt) * 100))
            : 0;

        kafelek.classList.toggle('bank--dlug', maDlug);
        status.textContent = maDlug ? 'Masz dług' : 'Bez długu';
        kwotaDlugu.textContent = formatujKwote(maDlug ? dlug : 0);
        pasek.style.width = `${procent}%`;
        procentTekst.textContent = maDlug ? `Spłacono ${procent.toFixed(0)}%` : 'Brak pożyczek';
        dostepneTekst.textContent = formatujKwote(bank.pobierzDostepnyLimitPozyczek());
    }

    odswiez();
    bank.onAktualizacja(odswiez);
    window.setInterval(odswiez, 30_000);
});