import { bank } from './pieniadze.js';
import { formatujWalute } from './waluta.js';
import { gotowyZapis, zapiszStanLokalnie } from './zapis.js';

const KLUCZ_PRACOWNICY = "Pracownicy";
const KLUCZ_ZARZAD = "Zarzad";
const MNOZNIK_DOCHODU = 0.1;

const listaPracownikow = [
    {
        id: 'amanda',
        nazwa: 'Amanda Ryc',
        obrazek: 'obrazy/pracownicy/b-woman-ginger.svg',
        kosztBazowy: 100,
        zarobekBazowy: 5,
        poziom: 0
    },
    {
        id: 'bartosz',
        nazwa: 'Bartosz Kowalski',
        obrazek: 'obrazy/pracownicy/b-man-brown.svg',
        kosztBazowy: 200,
        zarobekBazowy: 10,
        poziom: 0
    }
];

const listaZarzadu = [
    {
        id: 'dyrektor',
        nazwa: 'Dyrektor',
        obrazek: 'obrazy/pracownicy/w-man-brown.svg',
        kosztBazowy: 1000,
        bonusNaPoziom: 0.1,
        poziom: 0
    },
    {
        id: 'ksiegowa',
        nazwa: 'Księgowa',
        obrazek: 'obrazy/pracownicy/w-woman-brown.svg',
        kosztBazowy: 1500,
        bonusNaPoziom: 0.15,
        poziom: 0
    }
];

let aktywnaKategoria = 'pracownicy';

function wczytajPracownikow() {
    const zapisane = localStorage.getItem(KLUCZ_PRACOWNICY);
    if (zapisane) {
        const dane = JSON.parse(zapisane);
        listaPracownikow.forEach(p => {
            if (dane[p.id] !== undefined) {
                p.poziom = dane[p.id];
            }
        });
    }
}

function wczytajZarzad() {
    const zapisane = localStorage.getItem(KLUCZ_ZARZAD);
    if (!zapisane) return;

    const dane = JSON.parse(zapisane);
    listaZarzadu.forEach(osoba => {
        const poziom = dane[osoba.id];
        if (Number.isInteger(poziom) && poziom >= 0) osoba.poziom = poziom;
    });
}

function zapiszPracownikow() {
    const doZapisu = {};
    listaPracownikow.forEach(p => {
        doZapisu[p.id] = p.poziom;
    });
    localStorage.setItem(KLUCZ_PRACOWNICY, JSON.stringify(doZapisu));
    zapiszStanLokalnie();
}

function zapiszZarzad() {
    const doZapisu = {};
    listaZarzadu.forEach(osoba => {
        doZapisu[osoba.id] = osoba.poziom;
    });
    localStorage.setItem(KLUCZ_ZARZAD, JSON.stringify(doZapisu));
    zapiszStanLokalnie();
}

function obliczKoszt(pracownik) {
    if (pracownik.poziom === 0) return pracownik.kosztBazowy;
    return Math.round(pracownik.kosztBazowy * Math.pow(5, pracownik.poziom));
}

function obliczBonusZarzadu() {
    return listaZarzadu.reduce((suma, osoba) => suma + osoba.poziom * osoba.bonusNaPoziom, 0);
}

function obliczKosztZarzadu(osoba) {
    return osoba.poziom === 0
        ? osoba.kosztBazowy
        : Math.round(osoba.kosztBazowy * Math.pow(5, osoba.poziom));
}

function renderujPracownikow() {
    const kontener = document.getElementById('pracownicy-kontener');
    if (!kontener) return;

    if (aktywnaKategoria === 'pracownicy' && !bank.osiagnietePoziomy[3]) {
        kontener.innerHTML = `
            <div class="pracownicy-blokada" aria-label="Pracownicy odblokują się na poziomie 3">
                <span class="pracownicy-etykieta">Pracownicy odblokują się na poziomie 3</span>
            </div>
        `;
        return;
    }

    if (aktywnaKategoria === 'zarzad' && !bank.osiagnietePoziomy[3]) {
        kontener.innerHTML = `
            <div class="pracownicy-blokada" aria-label="Zarząd odblokuje się na poziomie 3">
                <span class="pracownicy-etykieta">Zarząd odblokuje się na poziomie 3</span>
            </div>
        `;
        return;
    }

    if (aktywnaKategoria === 'zarzad') {
        const bonus = obliczBonusZarzadu();
        kontener.innerHTML = listaZarzadu.map(osoba => {
            const koszt = obliczKosztZarzadu(osoba);
            const bonusProcentowy = osoba.poziom * osoba.bonusNaPoziom * 100;
            return `
    <div class="pracownik">
        <img src="${osoba.obrazek}" alt="">
        <div class="pracownik-info">
            <div class="pracownik-nazwa">${osoba.nazwa}</div>
            <div class="pracownik-poziom">Poziom: ${osoba.poziom} (+${bonusProcentowy}% do pracowników)</div>
        </div>
        <div class="pracownik-akcja">
            <button class="btn-kup-pracownika" type="button" data-zarzad-id="${osoba.id}"
                ${bank.gotowka < koszt ? 'disabled' : ''}>
                ${osoba.poziom === 0 ? 'Zatrudnij' : 'Ulepsz'}
            </button>
            <span class="cena-pracownika">${formatujWalute(koszt, { minimalneMiejsca: 0, maksymalneMiejsca: 2 })}</span>
        </div>
    </div>
`;
        }).join('') + `
            <div class="zarzad-premia">Premia zarządu: +${(bonus * 100).toLocaleString('pl-PL')}% do zarobków pracowników</div>
        `;
        return;
    }

    kontener.innerHTML = listaPracownikow.map(p => {
        const koszt = obliczKoszt(p);
        const stacGracza = bank.gotowka >= koszt;
        const obecnyZarobek = p.poziom > 0
            ? p.zarobekBazowy ** p.poziom
                * (1 + obliczBonusZarzadu()) * MNOZNIK_DOCHODU
            : 0;

        return `
    <div class="pracownik">
        <img src="${p.obrazek}" alt="pracownik_pp">
        <div class="pracownik-info">
            <div class="pracownik-nazwa">${p.nazwa}</div>
            <div class="pracownik-poziom">Poziom: ${p.poziom} (${formatujWalute(obecnyZarobek, { minimalneMiejsca: 0, maksymalneMiejsca: 2 })}/s)</div>
        </div>
        <div class="pracownik-akcja">
            <button
                class="btn-kup-pracownika"
                data-id="${p.id}"
                ${stacGracza ? '' : 'disabled'}>
                ${p.poziom === 0 ? 'Zatrudnij' : 'Ulepsz'}
            </button>
            <span class="cena-pracownika">${formatujWalute(koszt, { minimalneMiejsca: 0, maksymalneMiejsca: 2 })}</span>
        </div>
    </div>
`;
    }).join('');

}

document.addEventListener('DOMContentLoaded', async () => {
    await gotowyZapis;
    wczytajPracownikow();
    wczytajZarzad();
    renderujPracownikow();
    document.querySelectorAll('#zakladki-pracownicy [data-kategoria]').forEach(przycisk => {
        przycisk.addEventListener('click', () => {
            aktywnaKategoria = przycisk.dataset.kategoria;
            document.querySelectorAll('#zakladki-pracownicy [data-kategoria]').forEach(zakladka => {
                const aktywna = zakladka === przycisk;
                zakladka.classList.toggle('active', aktywna);
                zakladka.setAttribute('aria-selected', String(aktywna));
            });
            renderujPracownikow();
        });
    });

    document.getElementById('pracownicy-kontener')?.addEventListener('click', event => {
        if (!(event.target instanceof Element)) return;
        const przycisk = event.target.closest('.btn-kup-pracownika');
        if (!przycisk || przycisk.disabled) return;

        const idZarzadu = przycisk.dataset.zarzadId;
        if (idZarzadu) {
            const osoba = listaZarzadu.find(element => element.id === idZarzadu);
            if (!osoba || !bank.odejmij(obliczKosztZarzadu(osoba))) return;
            osoba.poziom += 1;
            zapiszZarzad();
            renderujPracownikow();
            return;
        }

        const idPracownika = przycisk.dataset.id;
        const pracownik = listaPracownikow.find(element => element.id === idPracownika);
        if (!pracownik || !bank.odejmij(obliczKoszt(pracownik))) return;
        pracownik.poziom += 1;
        zapiszPracownikow();
        renderujPracownikow();
    });

    bank.onAktualizacja(renderujPracownikow);
    window.addEventListener('waluta-zmieniona', renderujPracownikow);

    setInterval(() => {
        let sumaZarobku = 0;
        listaPracownikow.forEach(p => {
            if (p.poziom > 0) {
                sumaZarobku += p.zarobekBazowy ** p.poziom
                    * (1 + obliczBonusZarzadu()) * MNOZNIK_DOCHODU;
            }
        });

        if (sumaZarobku > 0) {
            bank.dodaj(sumaZarobku, 'pasywny');
        }
    }, 1000);
});