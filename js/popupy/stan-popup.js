import { utworzPopup } from './popup.js';
import { bank } from '../pieniadze.js';

(() => {
    let staraKwota = bank.gotowka;
    const popup = document.getElementById('stan-popup');
    const przyciskStan = document.getElementById('balans-open');
    const przyciskZamknij = document.getElementById('stan-popup-close');
    if (!popup || !przyciskStan || !przyciskZamknij) return;

    const stanKonta = document.getElementById('stan-popup-wartosc');
    const stanProcent = document.getElementById('stan-procent');
    stanKonta.textContent = `${bank.gotowka.toLocaleString('pl-PL', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })} PLN`;

    function aktualizujProcent() {
        const StaraWartosc = document.getElementById('stan-popup-zysk-stare');
        const NowaWartosc = document.getElementById('stan-popup-zysk-nowe');
        const Roznica = document.getElementById('stan-popup-zysk-roznica');
        const RoznicaContainer = document.getElementById('roznica-wiersz');
        const RoznicaTag = document.getElementById('roznica');
        if (!StaraWartosc || !NowaWartosc || !Roznica || !RoznicaContainer || !RoznicaTag) return;

        StaraWartosc.textContent = `${staraKwota.toLocaleString('pl-PL', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })} PLN`;
        NowaWartosc.textContent = `${bank.gotowka.toLocaleString('pl-PL', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })} PLN`;
        const roznica = bank.gotowka - staraKwota;
        Roznica.textContent = `${roznica.toLocaleString('pl-PL', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })} PLN`;
        RoznicaTag.textContent = roznica < 0 ? 'Strata:' : roznica > 0 ? 'Zysk:' : 'Różnica:';

        const procent = staraKwota > 0
            ? ((bank.gotowka - staraKwota) / staraKwota) * 100
            : 0;

        stanProcent.textContent = `${procent.toFixed(1)}%`;
        const pozytywnaZmiana = roznica >= 0;
        stanProcent.classList.toggle('pozytywny', pozytywnaZmiana);
        stanProcent.classList.toggle('negatywny', !pozytywnaZmiana);
        RoznicaContainer.classList.add('stan-status');
        RoznicaContainer.classList.toggle('pozytywny-kontener', pozytywnaZmiana);
        RoznicaContainer.classList.toggle('negatywny-kontener', !pozytywnaZmiana);
    }

    function odswiezStanKonta() {

        stanKonta.textContent = `${bank.gotowka.toLocaleString('pl-PL', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })} PLN`;
    }

    utworzPopup({ popup, otworz: [przyciskStan], zamknij: [przyciskZamknij] });
    odswiezStanKonta();
    aktualizujProcent();
    bank.onAktualizacja(() => {
        odswiezStanKonta();
        aktualizujProcent();
    });
    setInterval(() => {
        aktualizujProcent();
        staraKwota = bank.gotowka;
    }, 5000);
})();