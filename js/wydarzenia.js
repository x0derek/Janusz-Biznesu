import { bank } from './pieniadze.js';
import { formatujWalute } from './waluta.js';

const MIN_ODSTEPU_WYDARZEN = 180_000;
const MAX_ODSTEPU_WYDARZEN = 420_000;
const CZAS_TRWANIA_BOOSTU = 30_000;

export const mnoznikiWydarzen = {
    zakup: 1,
    sprzedaz: 1
};

const timeryBoostow = {};

function ustawBoost(nazwa, mnoznik) {
    window.clearTimeout(timeryBoostow[nazwa]);
    mnoznikiWydarzen[nazwa] = mnoznik;
    timeryBoostow[nazwa] = window.setTimeout(() => {
        mnoznikiWydarzen[nazwa] = 1;
        delete timeryBoostow[nazwa];
    }, CZAS_TRWANIA_BOOSTU);
}

const mozliweWydarzenia = [
    {
        klasa: 'wydarzenie-gielda',
        uruchom() {
            ustawBoost('sprzedaz', 2);
            return 'STONKS! Sprzedaż x2 📈';
        }
    },
    {
        klasa: 'wydarzenie-gielda',
        uruchom() {
            ustawBoost('zakup', 0.5);
            return 'Sigma Deal: Zakupy -50% 🏷️';
        }
    },
    {
        klasa: 'wydarzenie-bank',
        uruchom() {
            bank.dodaj(1000);
            return `+${formatujWalute(1000)}! Czysty zysk 🗿`;
        }
    },
    {
        klasa: 'wydarzenie-bank',
        uruchom() {
            const strata = Math.min(1000, bank.gotowka);
            if (strata > 0) bank.odejmij(strata);
            return strata
                ? `NOT STONKS! -${formatujWalute(strata)} 📉`
                : 'BIDOK Z CIEBIE ZARÓB MENELIKU';
        }
    }
];

function dodajDoDziennika(klasa, opis) {
    const lista = document.getElementById('wydarzenia-lista');
    const licznik = document.getElementById('ilosc-wydarzen');
    if (!lista || !licznik) return;

    const wpis = document.createElement('span');
    wpis.className = `opis ${klasa}`;
    wpis.textContent = opis;
    lista.prepend(wpis);
    licznik.textContent = String(lista.children.length);
}

function renderujBlokadeWydarzen() {
    const wydarzenia = document.getElementById('wydarzenia-kontener');
    if (!wydarzenia) return;

    if (!bank.osiagnietePoziomy[2]) {
        if (!wydarzenia.querySelector('.wydarzenia-blokada')) {
            wydarzenia.innerHTML = `
                <div class="wydarzenia-blokada" aria-label="Wydarzenia odblokują się na poziomie 2">
                    <span class="wydarzenia-etykieta">Wydarzenia odblokują się na poziomie 2</span>
                </div>
            `;
        }
        return;
    }

    if (!wydarzenia.querySelector('#wydarzenia-naglowek')
        || !wydarzenia.querySelector('#wydarzenia-lista')
        || !wydarzenia.querySelector('#ilosc-wydarzen')) {
        wydarzenia.innerHTML = `
                <div id="wydarzenia-naglowek">
                    <span class="wydarzenia-etykieta">Wydarzenia</span>
                    <div id="licznik-przycisk">
                        <button id="wyczysc-tablice" type="button" aria-label="Wyczyść wydarzenia">🗑️</button>
                        <span id="ilosc-wydarzen">0</span>
                    </div>   
                </div>
                <div id="wydarzenia-lista" aria-live="polite"></div>
            `;
    }
}

function wylosujWydarzenie() {
    if (!bank.osiagnietePoziomy[2]) return;

    const wydarzenie = mozliweWydarzenia[
        Math.floor(Math.random() * mozliweWydarzenia.length)
    ];
    dodajDoDziennika(wydarzenie.klasa, wydarzenie.uruchom());
}

document.addEventListener('DOMContentLoaded', () => {
    let timerUruchomiony = false;
    const kontenerWydarzen = document.getElementById('wydarzenia-kontener');

    if (!kontenerWydarzen) {
        console.error('Nie można uruchomić wydarzeń: brakuje kontenera wydarzeń.');
        return;
    }

    kontenerWydarzen.addEventListener('click', event => {
        if (!(event.target instanceof Element) || !event.target.closest('#wyczysc-tablice')) return;

        const lista = document.getElementById('wydarzenia-lista');
        const licznik = document.getElementById('ilosc-wydarzen');
        if (!lista || !licznik) return;

        lista.replaceChildren();
        licznik.textContent = '0';
    });

    function aktualizujWydarzenia() {
        renderujBlokadeWydarzen();

        if (bank.osiagnietePoziomy[2] && !timerUruchomiony) {
            timerUruchomiony = true;
            zaplanujWydarzenie();
        }
    }

    function zaplanujWydarzenie() {
        if (!bank.osiagnietePoziomy[2]) return;

        const odstep = MIN_ODSTEPU_WYDARZEN
            + Math.floor(Math.random() * (MAX_ODSTEPU_WYDARZEN - MIN_ODSTEPU_WYDARZEN + 1));
        const termin = Date.now() + odstep;

        function odliczaj() {
            const pozostalo = termin - Date.now();
            if (pozostalo > 0) {
                window.setTimeout(odliczaj, Math.min(1000, pozostalo));
                return;
            }

            wylosujWydarzenie();
            zaplanujWydarzenie();
        }

        odliczaj();
    }

    aktualizujWydarzenia();
    bank.onAktualizacja(aktualizujWydarzenia);
});
