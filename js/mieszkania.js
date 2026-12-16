import { bank } from './pieniadze.js';
import { formatujWalute } from './waluta.js';

const KLUCZ_MIESZKAN = 'Mieszkania';
const mieszkania = [
    { id: 'kawalerka', nazwa: 'Kawalerka', koszt: 1000, czynsz: 100, standard: 0 },
    { id: 'mieszkanie', nazwa: 'Mieszkanie', koszt: 5000, czynsz: 500, standard: 0 },
    { id: 'dom', nazwa: 'Dom', koszt: 20000, czynsz: 2000, standard: 0 }
];

function kosztUlepszenia(mieszkanie) {
    return Math.round(mieszkanie.koszt * 1.5 ** mieszkanie.standard);
}

function zapiszMieszkania() {
    const zapis = {};
    mieszkania.forEach(mieszkanie => {
        zapis[mieszkanie.id] = mieszkanie.standard;
    });
    localStorage.setItem(KLUCZ_MIESZKAN, JSON.stringify(zapis));
}

function renderujMieszkania() {
    const kontener = document.getElementById('mieszkania-kontener');
    if (!kontener) return;

    if (!bank.osiagnietePoziomy[4]) {
        kontener.innerHTML = `
            <div class="mieszkania-blokada" aria-label="Mieszkania odblokują się na poziomie 4">
                <span class="mieszkania-etykieta">Mieszkania odblokują się na poziomie 4</span>
            </div>
        `;
        return;
    }

    kontener.innerHTML = mieszkania.map(mieszkanie => {
        const koszt = kosztUlepszenia(mieszkanie);
        const czynsz = mieszkanie.standard * mieszkanie.czynsz;
        const opisStandardu = mieszkanie.standard
            ? `Standard: ${mieszkanie.standard} (${formatujWalute(czynsz, { minimalneMiejsca: 0, maksymalneMiejsca: 2 })}/s)`
            : 'Nie posiadasz';

        return `
    <div class="mieszkanie">
        <img src="obrazy/pieniadze/prop-stack.svg" alt="${mieszkanie.nazwa}">
        <div class="mieszkanie-info">
            <div class="mieszkanie-nazwa">${mieszkanie.nazwa}</div>
            <div class="mieszkanie-poziom">${opisStandardu}</div>
        </div>
        <div class="mieszkanie-akcja">
            <button
                class="btn-kup-mieszkania"
                data-id="${mieszkanie.id}"
                ${bank.gotowka < koszt ? 'disabled' : ''}>
                ${mieszkanie.standard ? 'Ulepsz' : 'Kup'}
            </button>
            <span class="cena-mieszkania">${formatujWalute(koszt, { minimalneMiejsca: 0, maksymalneMiejsca: 2 })}</span>
        </div>
    </div>
`;
    }).join('');

    kontener.querySelectorAll('.btn-kup-mieszkania').forEach(przycisk => {
        przycisk.addEventListener('click', () => {
            const mieszkanie = mieszkania.find(element => element.id === przycisk.dataset.id);
            if (!mieszkanie || !bank.odejmij(kosztUlepszenia(mieszkanie))) return;

            mieszkanie.standard++;
            zapiszMieszkania();
            renderujMieszkania();
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const zapisane = JSON.parse(localStorage.getItem(KLUCZ_MIESZKAN) || '{}');
    mieszkania.forEach(mieszkanie => {
        const standard = zapisane[mieszkanie.id];
        if (Number.isInteger(standard) && standard > 0) mieszkanie.standard = standard;
    });

    renderujMieszkania();
    bank.onAktualizacja(renderujMieszkania);
    window.addEventListener('waluta-zmieniona', renderujMieszkania);

    window.setInterval(() => {
        const czynsz = mieszkania.reduce(
            (suma, mieszkanie) => suma + mieszkanie.standard * mieszkanie.czynsz,
            0
        );
        if (czynsz > 0) bank.dodaj(czynsz, 'pasywny');
    }, 1000);
});
