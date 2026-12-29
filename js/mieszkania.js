import { bank } from './pieniadze.js';
import { formatujWalute } from './waluta.js';
import { gotowyZapis, zapiszStanLokalnie } from './zapis.js';

const KLUCZ_MIESZKAN = 'Mieszkania';
const OBRAZ_PRODUKTU = 'obrazy/pieniadze/prop-stack.svg';
const KURCZAK = 'obrazy/produkty/kurczak.svg';
const MASLO = 'obrazy/produkty/maslo.svg';
const CHLEB = 'obrazy/produkty/chleb.svg';
const BANAN = 'obrazy/produkty/banan.svg';
const DOM = 'obrazy/produkty/dom.svg';
const MIESZKANIE = 'obrazy/produkty/mieszkanie.svg';
const KAWALERKA = 'obrazy/produkty/kawalerka.svg';
const WILLA = 'obrazy/produkty/willa.svg';
const KOMPUTER = 'obrazy/produkty/komputer.svg';
const LAPTOP = 'obrazy/produkty/laptop.svg';
const MONITOR = 'obrazy/produkty/monitor.svg';
const SERWER = 'obrazy/produkty/serwer.svg';
const MNOZNIK_DOCHODU = 0.1;
const kategorie = {
    mieszkania: [
        { id: 'kawalerka', nazwa: 'Kawalerka', koszt: 1000, dochod: 10, poziom: 0, obraz: KAWALERKA },
        { id: 'mieszkanie', nazwa: 'Mieszkanie', koszt: 5000, dochod: 75, poziom: 0, obraz: MIESZKANIE },
        { id: 'dom', nazwa: 'Dom', koszt: 25000, dochod: 450, poziom: 0, obraz: DOM },
        { id: 'willa', nazwa: 'Willa', koszt: 125000, dochod: 3000, poziom: 0, obraz: WILLA }
    ],
    spozywcze: [
        { id: 'kurczak', nazwa: 'Kurczak', koszt: 10, dochod: 0.1, poziom: 0, obraz: KURCZAK },
        { id: 'maslo', nazwa: 'Masło', koszt: 25, dochod: 0.2, poziom: 0, obraz: MASLO },
        { id: 'chleb', nazwa: 'Chleb', koszt: 50, dochod: 0.5, poziom: 0, obraz: CHLEB },
        { id: 'banan', nazwa: 'Banan', koszt: 150, dochod: 2, poziom: 0, obraz: BANAN }
    ],
    elektronika: [
        { id: 'komputer', nazwa: 'Komputer', koszt: 500, dochod: 5, poziom: 0, obraz: KOMPUTER },
        { id: 'laptop', nazwa: 'Laptop', koszt: 3000, dochod: 40, poziom: 0, obraz: LAPTOP },
        { id: 'monitor', nazwa: 'Monitor', koszt: 15000, dochod: 300, poziom: 0, obraz: MONITOR },
        { id: 'serwerownia', nazwa: 'Serwerownia', koszt: 100000, dochod: 2500, poziom: 0, obraz: SERWER }
    ]
};

let aktywnaKategoria = 'spozywcze';

function wszystkieProdukty() {
    return Object.values(kategorie).flat();
}

function kosztUlepszenia(produkt) {
    return Math.round(produkt.koszt * 5 ** (produkt.poziom || 0));
}

function obliczDochod(produkt) {
    if (produkt.poziom < 1) return 0;
    return produkt.dochod * 5 ** (produkt.poziom - 1) * MNOZNIK_DOCHODU;
}

function wczytajProdukty() {
    const zapisane = localStorage.getItem(KLUCZ_MIESZKAN);
    if (!zapisane) return;

    try {
        const dane = JSON.parse(zapisane);
        wszystkieProdukty().forEach(produkt => {
            const poziom = dane[produkt.id];
            if (Number.isInteger(poziom) && poziom > 0) produkt.poziom = poziom;
        });
    } catch (error) {
        console.error('Nie udało się odczytać zapisanych produktów.', error);
    }
}

function zapiszProdukty() {
    const zapis = {};
    wszystkieProdukty().forEach(produkt => {
        zapis[produkt.id] = produkt.poziom;
    });
    localStorage.setItem(KLUCZ_MIESZKAN, JSON.stringify(zapis));
    zapiszStanLokalnie();
}

function renderujProdukty() {
    const kontener = document.getElementById('mieszkania-kontener');
    if (!kontener) return;

    if (!bank.osiagnietePoziomy[4]) {
        kontener.innerHTML = `
            <div class="mieszkania-blokada" aria-label="Produkty odblokują się na poziomie 4">
                <span class="mieszkania-etykieta">Produkty odblokują się na poziomie 4</span>
            </div>
        `;
        return;
    }

    kontener.innerHTML = kategorie[aktywnaKategoria].map(produkt => {
        const koszt = kosztUlepszenia(produkt);
        const dochod = obliczDochod(produkt);
        const opisPoziomu = produkt.poziom
            ? `Poziom ${produkt.poziom} · ${formatujWalute(dochod, { minimalneMiejsca: 0, maksymalneMiejsca: 2 })}/s`
            : 'Nie posiadasz';

        return `
    <div class="mieszkanie">
        <img src="${produkt.obraz}" alt="">
        <div class="mieszkanie-info">
            <div class="mieszkanie-nazwa">${produkt.nazwa}</div>
            <div class="mieszkanie-poziom">${opisPoziomu}</div>
        </div>
        <div class="mieszkanie-akcja">
            <button class="btn-kup-mieszkania" type="button" data-id="${produkt.id}"
                ${bank.gotowka < koszt ? 'disabled' : ''}>
                ${produkt.poziom ? 'Ulepsz' : 'Kup'}
            </button>
            <span class="cena-mieszkania">${formatujWalute(koszt, { minimalneMiejsca: 0, maksymalneMiejsca: 2 })}</span>
        </div>
    </div>
`;
    }).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
    await gotowyZapis;
    wczytajProdukty();
    renderujProdukty();

    document.querySelectorAll('#zakladki-mieszkania [data-kategoria]').forEach(przycisk => {
        przycisk.addEventListener('click', () => {
            aktywnaKategoria = przycisk.dataset.kategoria;
            document.querySelectorAll('#zakladki-mieszkania [data-kategoria]').forEach(zakladka => {
                const aktywna = zakladka === przycisk;
                zakladka.classList.toggle('active', aktywna);
                zakladka.setAttribute('aria-selected', String(aktywna));
            });
            renderujProdukty();
        });
    });

    document.getElementById('mieszkania-kontener')?.addEventListener('click', event => {
        if (!(event.target instanceof Element)) return;
        const przycisk = event.target.closest('.btn-kup-mieszkania');
        if (!przycisk || przycisk.disabled) return;

        const produkt = wszystkieProdukty().find(element => element.id === przycisk.dataset.id);
        if (!produkt || !bank.odejmij(kosztUlepszenia(produkt))) return;
        produkt.poziom += 1;
        zapiszProdukty();
        renderujProdukty();
    });

    bank.onAktualizacja(renderujProdukty);
    window.addEventListener('waluta-zmieniona', renderujProdukty);

    window.setInterval(() => {
        const dochod = wszystkieProdukty().reduce(
            (suma, produkt) => suma + obliczDochod(produkt),
            0
        );
        if (dochod > 0) bank.dodaj(dochod, 'pasywny');
    }, 1000);
});
