import { bank } from '../pieniadze.js';

const KLUCZ_ZAPISU = 'Zadania';
const CEL_ZAKUPOW = 10;
const CEL_ZAROBKU = 100;
const NAGRODA_ZADANIA = 50;

const stan = {
    zakupy: 0,
    zarobiono: 0,
    zadanieOdebrane: false,
    osiagniecieOdblokowane: false
};

const zapisanyStan = localStorage.getItem(KLUCZ_ZAPISU);
if (zapisanyStan) {
    const dane = JSON.parse(zapisanyStan);
    stan.zakupy = Number.isFinite(dane.zakupy) ? Math.min(CEL_ZAKUPOW, Math.max(0, Math.floor(dane.zakupy))) : 0;
    stan.zarobiono = Number.isFinite(dane.zarobiono) ? Math.max(0, dane.zarobiono) : 0;
    stan.zadanieOdebrane = dane.zadanieOdebrane === true;
    stan.osiagniecieOdblokowane = dane.osiagniecieOdblokowane === true || stan.zarobiono >= CEL_ZAROBKU;
}

function zapiszStan() {
    localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify(stan));
}

function ustawPostep(pasek, etykieta, postep, cel) {
    const procent = Math.min(100, (postep / cel) * 100);
    pasek.style.width = `${procent}%`;
    pasek.parentElement.setAttribute('aria-valuenow', String(Math.min(cel, postep)));
    etykieta.textContent = `${postep.toLocaleString('pl-PL', {
        minimumFractionDigits: cel === CEL_ZAROBKU ? 2 : 0,
        maximumFractionDigits: cel === CEL_ZAROBKU ? 2 : 0
    })} / ${cel.toLocaleString('pl-PL', {
        minimumFractionDigits: cel === CEL_ZAROBKU ? 2 : 0,
        maximumFractionDigits: cel === CEL_ZAROBKU ? 2 : 0
    })} ${cel === CEL_ZAROBKU ? 'PLN' : 'zakupów'}`;
}

function odswiezWidok() {
    const osiagnieciePasek = document.getElementById('osiagniecie-pasek');
    const osiagnieciePostep = document.getElementById('osiagniecie-postep-tekst');
    const osiagniecieStatus = document.getElementById('osiagniecie-status');
    const zadaniePasek = document.getElementById('zadanie-pasek');
    const zadaniePostep = document.getElementById('zadanie-postep-tekst');
    const przyciskOdbioru = document.getElementById('zadanie-odbierz');

    if (!osiagnieciePasek || !osiagnieciePostep || !osiagniecieStatus
        || !zadaniePasek || !zadaniePostep || !przyciskOdbioru) return;

    ustawPostep(osiagnieciePasek, osiagnieciePostep, stan.zarobiono, CEL_ZAROBKU);
    osiagniecieStatus.textContent = stan.osiagniecieOdblokowane ? 'Odblokowane' : 'W trakcie';
    ustawPostep(zadaniePasek, zadaniePostep, stan.zakupy, CEL_ZAKUPOW);

    przyciskOdbioru.disabled = stan.zakupy < CEL_ZAKUPOW || stan.zadanieOdebrane;
    przyciskOdbioru.textContent = stan.zadanieOdebrane
        ? 'Nagroda odebrana'
        : `Odbierz ${NAGRODA_ZADANIA} PLN`;
}

function ustawZakladke(nazwa) {
    const osiagnieciaAktywne = nazwa === 'osiagniecia';
    document.getElementById('zakladka-osiagniecia').classList.toggle('active', osiagnieciaAktywne);
    document.getElementById('zakladka-osiagniecia').setAttribute('aria-selected', String(osiagnieciaAktywne));
    document.getElementById('panel-osiagniecia').hidden = !osiagnieciaAktywne;
    document.getElementById('zakladka-zadania').classList.toggle('active', !osiagnieciaAktywne);
    document.getElementById('zakladka-zadania').setAttribute('aria-selected', String(!osiagnieciaAktywne));
    document.getElementById('panel-zadania').hidden = osiagnieciaAktywne;
}

export function zarejestrujZakup() {
    if (stan.zakupy >= CEL_ZAKUPOW) return;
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

document.addEventListener('DOMContentLoaded', () => {
    const popup = document.getElementById('zadania-popup');
    const stronaGlowna = document.getElementById('strona-glowna');
    const przyciskOtwarcia = document.getElementById('zadania-open');
    const przyciskZamkniecia = document.getElementById('zadania-popup-close');
    const przyciskOdbioru = document.getElementById('zadanie-odbierz');
    const komunikat = document.getElementById('zadania-komunikat');

    if (!popup || !stronaGlowna || !przyciskOtwarcia || !przyciskZamkniecia
        || !przyciskOdbioru || !komunikat) return;

    function otworzPopup() {
        odswiezWidok();
        popup.style.display = 'flex';
        popup.setAttribute('aria-hidden', 'false');
        stronaGlowna.inert = true;
        przyciskZamkniecia.focus();
    }

    function zamknijPopup() {
        popup.style.display = 'none';
        popup.setAttribute('aria-hidden', 'true');
        stronaGlowna.inert = false;
        stronaGlowna.style.filter = 'none';
        przyciskOtwarcia.focus();
    }

    przyciskOtwarcia.addEventListener('click', otworzPopup);
    przyciskZamkniecia.addEventListener('click', zamknijPopup);
    popup.addEventListener('click', event => {
        if (event.target === popup) zamknijPopup();
    });

    document.getElementById('zakladka-osiagniecia')
        .addEventListener('click', () => ustawZakladke('osiagniecia'));
    document.getElementById('zakladka-zadania')
        .addEventListener('click', () => ustawZakladke('zadania'));

    przyciskOdbioru.addEventListener('click', () => {
        if (stan.zakupy < CEL_ZAKUPOW || stan.zadanieOdebrane) return;

        stan.zadanieOdebrane = true;
        zapiszStan();
        bank.dodaj(NAGRODA_ZADANIA, null, false);
        komunikat.textContent = `Odebrano: ${NAGRODA_ZADANIA} PLN.`;
        odswiezWidok();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && popup.getAttribute('aria-hidden') === 'false') {
            zamknijPopup();
        }
    });

    odswiezWidok();
});
