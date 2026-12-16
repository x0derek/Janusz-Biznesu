import { bank, progiPoziomow } from '../pieniadze.js';
import { utworzPopup } from './popup.js';
import { formatujWalute } from '../waluta.js';

const NAGRODY_POZIOMOW = {
    2: 'Odblokowanie wydarzeń',
    3: 'Odblokowanie pracowników',
    4: 'Odblokowanie mieszkań',
};

(() => {
    const popup = document.getElementById('poziom-popup')
    const przyciskPoziom = document.getElementById('poziom-open')
    const przyciskZamknij = document.getElementById('poziom-popup-close')
    const pasekMaly = document.getElementById('pasek-poziomu')
    const wypelnienieMale = document.getElementById('wypelnienie-poziomu')
    const biezacyPoziom = document.getElementById('poziom-popup-biezacy')
    const wartoscPostepu = document.getElementById('poziom-popup-wartosc')
    const pasekDuzy = document.getElementById('poziom-popup-pasek')
    const wypelnienieDuze = document.getElementById('poziom-popup-wypelnienie')
    const informacjaBrakuje = document.getElementById('poziom-popup-brakuje')
    const celPoziomu = document.getElementById('poziom-popup-cel')
    const nagrodaPoziomu = document.getElementById('poziom-popup-nagroda')

    if (!popup || !przyciskPoziom || !przyciskZamknij || !pasekMaly || !wypelnienieMale
        || !biezacyPoziom || !wartoscPostepu || !pasekDuzy || !wypelnienieDuze
        || !informacjaBrakuje || !celPoziomu || !nagrodaPoziomu) {
        console.error('Nie można zainicjalizować postępu poziomu: brakuje wymaganych elementów.');
        return;
    }

    function formatujKwote(kwota) {
        return formatujWalute(kwota);
    }

    function odswiezPostep() {
        const kolejnyProg = progiPoziomow.find(prog => prog.poziom > bank.poziom);
        const wymaganyRekord = kolejnyProg?.wymaganaKwota
            ?? progiPoziomow[progiPoziomow.length - 1].wymaganaKwota;
        const progObecnegoPoziomu = progiPoziomow.find(prog => prog.poziom === bank.poziom);
        const poczatkowyRekord = progObecnegoPoziomu?.wymaganaKwota ?? 0;
        const rekord = bank.najwyzszaGotowka;
        const zakres = wymaganyRekord - poczatkowyRekord;
        const postep = Math.max(0, Math.min(zakres, rekord - poczatkowyRekord));
        const procent = kolejnyProg
            ? (postep / zakres) * 100
            : 100;

        wypelnienieMale.style.width = `${procent}%`;
        wypelnienieDuze.style.width = `${procent}%`;
        pasekMaly.setAttribute('aria-valuenow', String(Math.round(procent)));
        pasekDuzy.setAttribute('aria-valuenow', String(Math.round(procent)));

        if (!kolejnyProg) {
            biezacyPoziom.textContent = `Poziom ${bank.poziom} — maksymalny`;
            wartoscPostepu.textContent = `${formatujKwote(rekord)} / ${formatujKwote(wymaganyRekord)}`;
            informacjaBrakuje.textContent = 'Osiągnięto maksymalny poziom.';
            celPoziomu.textContent = 'Maksymalny poziom osiągnięty';
            nagrodaPoziomu.textContent = 'Wszystkie dostępne poziomy zdobyte';
            return;
        }

        const brakuje = Math.max(0, kolejnyProg.wymaganaKwota - rekord);
        biezacyPoziom.textContent = `Poziom ${bank.poziom} → ${kolejnyProg.poziom}`;
        wartoscPostepu.textContent = `${formatujKwote(postep)} / ${formatujKwote(zakres)}`;
        informacjaBrakuje.textContent = `Brakuje ${formatujKwote(brakuje)} do poziomu ${kolejnyProg.poziom}.`;
        celPoziomu.textContent = `Poziom ${kolejnyProg.poziom} — cel: ${formatujKwote(kolejnyProg.wymaganaKwota)}`;
        nagrodaPoziomu.textContent = NAGRODY_POZIOMOW[kolejnyProg.poziom]
            ?? 'Awans poziomu — bez dodatkowego odblokowania';
    }

    utworzPopup({
        popup,
        otworz: [przyciskPoziom],
        zamknij: [przyciskZamknij],
    });

    bank.onAktualizacja(odswiezPostep);
    window.addEventListener('waluta-zmieniona', odswiezPostep);
    odswiezPostep();
})();