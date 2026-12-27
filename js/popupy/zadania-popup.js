import { bank } from '../pieniadze.js';
import { utworzPopup } from './popup.js';
import { formatujWalute } from '../waluta.js';
import { gotowyZapis, zapiszStanLokalnie } from '../zapis.js';

await gotowyZapis;

const KLUCZ_ZAPISU = 'Zadania';
const CEL_ZAKUPOW = 10;
const CEL_ZAROBKU = 100;
const NAGRODA_ZADANIA = 50;

const stan = {
    zakupy: 0,
    zarobiono: 0,
    odebrane: {},
    przypiete: {},
    osiagniecieOdblokowane: false
};

const zapisanyStan = localStorage.getItem(KLUCZ_ZAPISU);
if (zapisanyStan) {
    try {
        const dane = JSON.parse(zapisanyStan);
        stan.zakupy = Number.isFinite(dane.zakupy) ? Math.max(0, Math.floor(dane.zakupy)) : 0;
        stan.zarobiono = Number.isFinite(dane.zarobiono) ? Math.max(0, dane.zarobiono) : 0;
        stan.odebrane = dane.odebrane && typeof dane.odebrane === 'object' ? dane.odebrane : {};
        stan.przypiete = dane.przypiete && typeof dane.przypiete === 'object' ? dane.przypiete : {};
        stan.osiagniecieOdblokowane = dane.osiagniecieOdblokowane === true || stan.zarobiono >= CEL_ZAROBKU;

        if (dane.zadanieOdebrane) {
            stan.odebrane['gieldowy-gracz-1'] = true;
        }
        if (dane.zadaniePrzypiete) {
            stan.przypiete['gieldowy-gracz-1'] = true;
        }
    } catch {
        console.error('Nie udało się odczytać zapisanych danych zadań.');
    }
}

function zapiszStan() {
    localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify(stan));
    zapiszStanLokalnie();
}

function ustawPostep(pasek, postep, cel) {
    const procent = Math.min(100, (postep / cel) * 100);
    pasek.style.width = `${procent}%`;
    const obiektPostepu = pasek.parentElement;
    obiektPostepu.setAttribute('aria-valuemax', String(cel));
    obiektPostepu.setAttribute('aria-valuenow', String(Math.min(cel, postep)));
}

function pobierzPostep(karta) {
    return karta.dataset.progressKey === 'zarobiono' ? stan.zarobiono : stan.zakupy;
}

function odswiezOsiagniecie() {
    const pasek = document.getElementById('osiagniecie-pasek');
    const tekst = document.getElementById('osiagniecie-postep-tekst');
    const status = document.getElementById('osiagniecie-status');
    const opis = document.getElementById('osiagniecie-zadanie-opis');

    if (!pasek || !tekst || !status) return;

    ustawPostep(pasek, stan.zarobiono, CEL_ZAROBKU);
    tekst.textContent = `${formatujWalute(stan.zarobiono)} / ${formatujWalute(CEL_ZAROBKU)}`;
    status.textContent = stan.osiagniecieOdblokowane ? 'Odblokowane' : 'W trakcie';
    if (opis) {
        opis.textContent = `Zarób łącznie ${formatujWalute(CEL_ZAROBKU)}, aby odblokować to osiągnięcie.`;
    }
}

function odswiezZadania() {
    document.querySelectorAll('.zadania-karta[data-task-id]').forEach(karta => {
        const taskId = karta.dataset.taskId;
        if (!taskId) return;

        const cel = Math.max(1, Number(karta.dataset.goal) || CEL_ZAKUPOW);
        const nagroda = Math.max(0, Number(karta.dataset.reward) || NAGRODA_ZADANIA);
        const postep = Math.min(cel, pobierzPostep(karta));
        const odebrane = stan.odebrane[taskId] === true;
        const przypiete = stan.przypiete[taskId] === true;

        const pasek = karta.querySelector('.zadanie-pasek');
        const tekst = karta.querySelector('.zadanie-postep-tekst');
        const przyciskOdbioru = karta.querySelector('.zadanie-odbierz');
        const przyciskPrzypiecia = karta.querySelector('.zadanie-przypnij');

        if (pasek) {
            ustawPostep(pasek, postep, cel);
        }
        if (tekst) {
            tekst.textContent = `${postep} / ${cel} zakupów`;
        }
        if (przyciskOdbioru) {
            przyciskOdbioru.disabled = postep < cel || odebrane;
            przyciskOdbioru.textContent = odebrane
                ? 'Nagroda odebrana'
                : `Odbierz ${formatujWalute(nagroda)}`;
        }
        if (przyciskPrzypiecia) {
            przyciskPrzypiecia.setAttribute('aria-pressed', String(przypiete));
            przyciskPrzypiecia.title = przypiete ? 'Odepnij zadanie' : 'Przypnij zadanie';
            przyciskPrzypiecia.setAttribute(
                'aria-label',
                `${przypiete ? 'Odepnij' : 'Przypnij'} zadanie: ${karta.querySelector('.popup-naglowek')?.textContent.trim() || taskId}`
            );
        }
    });

    odswiezPrzypieteZadania();
}

function odswiezPrzypieteZadania() {
    const etykieta = document.getElementById('zadania-przypiete');
    if (!etykieta) return;

    const przypieteKarty = Array.from(document.querySelectorAll('.zadania-karta[data-task-id]'))
        .filter(karta => stan.przypiete[karta.dataset.taskId] === true);

    if (przypieteKarty.length === 0) {
        etykieta.textContent = 'Osiągnięcia i zadania';
    } else if (przypieteKarty.length === 1) {
        const karta = przypieteKarty[0];
        etykieta.textContent = `${karta.querySelector('.popup-naglowek')?.textContent.trim() || 'Zadanie'} — ${pobierzPostep(karta)}/${karta.dataset.goal || CEL_ZAKUPOW}`;
    } else {
        etykieta.textContent = `${przypieteKarty.length} przypięte zadania`;
    }
}

function odswiezWidok() {
    odswiezOsiagniecie();
    odswiezZadania();
}

function ustawZakladke(nazwa) {
    const osiagnieciaAktywne = nazwa === 'osiagniecia';
    const zakladkaOsiagniecia = document.getElementById('zakladka-osiagniecia');
    const zakladkaZadania = document.getElementById('zakladka-zadania');
    const panelOsiagniecia = document.getElementById('panel-osiagniecia');
    const panelZadan = document.getElementById('panel-zadania');
    if (!zakladkaOsiagniecia || !zakladkaZadania || !panelOsiagniecia || !panelZadan) return;

    zakladkaOsiagniecia.classList.toggle('active', osiagnieciaAktywne);
    zakladkaOsiagniecia.setAttribute('aria-selected', String(osiagnieciaAktywne));
    panelOsiagniecia.hidden = !osiagnieciaAktywne;
    zakladkaZadania.classList.toggle('active', !osiagnieciaAktywne);
    zakladkaZadania.setAttribute('aria-selected', String(!osiagnieciaAktywne));
    panelZadan.hidden = osiagnieciaAktywne;
}

export function zarejestrujZakup() {
    stan.zakupy += 1;
    zapiszStan();
    odswiezWidok();
}

bank.onZarobek(kwota => {
    stan.zarobiono = Math.round((stan.zarobiono + kwota) * 100) / 100;
    if (stan.zarobiono >= CEL_ZAROBKU) stan.osiagniecieOdblokowane = true;
    zapiszStan();
    odswiezWidok();
});

export function inicjalizujPopupZadan() {
    const popup = document.getElementById('zadania-popup');
    const przyciskOtwarcia = document.getElementById('zadania-open');
    const przyciskZamkniecia = document.getElementById('zadania-popup-close');
    const panelZadan = document.getElementById('panel-zadania');

    if (!popup || !przyciskOtwarcia || !przyciskZamkniecia || !panelZadan) {
        console.error('Nie można zainicjalizować popupu zadań: brakuje wymaganych elementów.');
        return;
    }

    utworzPopup({
        popup,
        otworz: [przyciskOtwarcia],
        zamknij: [przyciskZamkniecia],
        otwarte: odswiezWidok,
        otwarteFocus: przyciskZamkniecia
    });

    document.getElementById('zakladka-osiagniecia')
        ?.addEventListener('click', () => ustawZakladke('osiagniecia'));
    document.getElementById('zakladka-zadania')
        ?.addEventListener('click', () => ustawZakladke('zadania'));

    panelZadan.addEventListener('click', event => {
        if (!(event.target instanceof Element)) return;

        const karta = event.target.closest('.zadania-karta[data-task-id]');
        if (!karta) return;
        const taskId = karta.dataset.taskId;

        const przyciskOdbioru = event.target.closest('.zadanie-odbierz');
        if (przyciskOdbioru) {
            const cel = Math.max(1, Number(karta.dataset.goal) || CEL_ZAKUPOW);
            const nagroda = Math.max(0, Number(karta.dataset.reward) || NAGRODA_ZADANIA);
            if (pobierzPostep(karta) < cel || stan.odebrane[taskId]) return;

            stan.odebrane[taskId] = true;
            zapiszStan();
            bank.dodaj(nagroda, null, false);
            const komunikat = karta.querySelector('.zadania-komunikat');
            if (komunikat) komunikat.textContent = `Odebrano: ${formatujWalute(nagroda)}.`;
            odswiezZadania();
            return;
        }

        if (event.target.closest('.zadanie-przypnij')) {
            stan.przypiete[taskId] = !stan.przypiete[taskId];
            zapiszStan();
            odswiezZadania();
        }
    });

    window.addEventListener('waluta-zmieniona', odswiezWidok);
    odswiezWidok();
}
