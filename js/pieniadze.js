import { pobierzSymbolWaluty, pobierzWalute, przewalutowanie } from './waluta.js';
import { gotowyZapis, zapiszStanLokalnie } from './zapis.js';

const KLUCZ_ZAPISU = "Portfel"
const OKRES_ODSETEK = 10 * 60 * 1000;
const MNOZNIK_ODSETEK = 1.025;
const MAKSYMALNY_DLUG = Number.MAX_SAFE_INTEGER;
const ZAOKRAGLIJ = kwota => Math.round(kwota * 100) / 100;

const nasluchiwaczeZarobku = [];

export const progiPoziomow = [
    { poziom: 1, wymaganaKwota: 0 },
    { poziom: 2, wymaganaKwota: 1000 },
    { poziom: 3, wymaganaKwota: 5000 },
    { poziom: 4, wymaganaKwota: 10000 },
    { poziom: 5, wymaganaKwota: 50000 },
    { poziom: 6, wymaganaKwota: 250000 },
    { poziom: 7, wymaganaKwota: 1000000 }
];

export function pobierzProgPoziomu(poziom) {
    const progZapisany = progiPoziomow.find(prog => prog.poziom === poziom);
    if (progZapisany) return progZapisany;

    const ostatniProg = progiPoziomow[progiPoziomow.length - 1];
    if (poziom > ostatniProg.poziom) {
        return {
            poziom,
            wymaganaKwota: ostatniProg.wymaganaKwota * 5 ** (poziom - ostatniProg.poziom)
        };
    }

    return null;
}

const nasluchiwacze = [];

export const bank = {
    poczatkowaGotowka: 100.00,
    gotowka: 100.00,
    najwyzszaGotowka: 100.00,
    poziom: 1,
    pozyczki: [],
    limitPozyczek: null,

    osiagnietePoziomy: {
        1: true,
        2: false,
        3: false,
        4: false,
        5: false,
        6: false,
        7: false
    },

    mnozniki: {
        globalny: 1.0,
        gieldaZysk: 1.0,
        pasywny: 1.0
    },

    onAktualizacja(funkcja) {
        nasluchiwacze.push(funkcja);
    },

    onZarobek(funkcja) {
        nasluchiwaczeZarobku.push(funkcja);
    },

    pobierzMnoznik(typ = 'globalny') {
        if (typ === 'globalny') return this.mnozniki.globalny;
        return this.mnozniki.globalny * (this.mnozniki[typ] || 1.0);
    },

    sprawdzPoziom() {
        if (this.gotowka > this.najwyzszaGotowka) {
            this.najwyzszaGotowka = this.gotowka;
        }

        let kolejnyPoziom = this.poziom + 1;
        let kolejnyProg = pobierzProgPoziomu(kolejnyPoziom);
        while (kolejnyProg
            && Number.isFinite(kolejnyProg.wymaganaKwota)
            && this.najwyzszaGotowka >= kolejnyProg.wymaganaKwota) {
            this.poziom = kolejnyPoziom;
            this.osiagnietePoziomy[kolejnyPoziom] = true;
            kolejnyPoziom += 1;
            kolejnyProg = pobierzProgPoziomu(kolejnyPoziom);
        }
    },

    dodaj(kwota, typMnoznika = 'globalny', liczJakoZarobek = true) {
        if (kwota <= 0) return;
        const mnoznik = typMnoznika ? this.pobierzMnoznik(typMnoznika) : 1;
        const zarobionaKwota = kwota * mnoznik;
        this.gotowka += zarobionaKwota;

        if (liczJakoZarobek) {
            nasluchiwaczeZarobku.forEach(fn => fn(zarobionaKwota));
        }
        this.sprawdzPoziom();
        this.zapisz();
        this.odswiezUI();
    },

    odejmij(kwota) {
        if (kwota <= 0) return true;
        if (this.gotowka >= kwota) {
            this.gotowka -= kwota;
            this.zapisz();
            this.odswiezUI();
            return true;
        }
        return false;
    },

    aktualizujOdsetkiPozyczek() {
        const teraz = Date.now();
        let zmieniono = false;

        this.pozyczki.forEach(pozyczka => {
            const okresy = Math.floor((teraz - pozyczka.ostatnieOdsetki) / OKRES_ODSETEK);
            if (okresy < 1) return;

            pozyczka.pozostalo = ZAOKRAGLIJ(Math.min(
                MAKSYMALNY_DLUG,
                pozyczka.pozostalo * Math.pow(MNOZNIK_ODSETEK, okresy)
            ));
            pozyczka.ostatnieOdsetki += okresy * OKRES_ODSETEK;
            zmieniono = true;
        });

        if (zmieniono) this.zapisz();
    },

    pobierzSumePozyczek() {
        this.aktualizujOdsetkiPozyczek();
        return ZAOKRAGLIJ(Math.min(
            MAKSYMALNY_DLUG,
            this.pozyczki.reduce((suma, pozyczka) => suma + pozyczka.pozostalo, 0)
        ));
    },

    pobierzLimitPozyczek() {
        if (this.pozyczki.length > 0) return this.limitPozyczek ?? 0;
        return ZAOKRAGLIJ(Math.max(0, this.gotowka * 5));
    },

    pobierzDostepnyLimitPozyczek() {
        const wykorzystanyLimit = this.pozyczki.reduce((suma, pozyczka) => suma + pozyczka.kwota, 0);
        return ZAOKRAGLIJ(Math.max(0, this.pobierzLimitPozyczek() - wykorzystanyLimit));
    },

    wezPozyczke(kwota) {
        const nowaPozyczka = ZAOKRAGLIJ(kwota);
        const dostepnyLimit = this.pobierzDostepnyLimitPozyczek();
        if (!Number.isFinite(nowaPozyczka) || nowaPozyczka <= 0 || nowaPozyczka > dostepnyLimit) {
            return false;
        }

        if (this.pozyczki.length === 0) {
            this.limitPozyczek = this.pobierzLimitPozyczek();
        }

        this.pozyczki.push({
            kwota: nowaPozyczka,
            pozostalo: ZAOKRAGLIJ(nowaPozyczka * 1.01),
            ostatnieOdsetki: Date.now()
        });

        this.gotowka = ZAOKRAGLIJ(this.gotowka + nowaPozyczka);
        this.zapisz();
        this.odswiezUI();
        return true;
    },

    splacPozyczki(kwota) {
        const doSplaty = ZAOKRAGLIJ(kwota);
        if (!Number.isFinite(doSplaty) || doSplaty <= 0) return false;

        const calyDlug = this.pobierzSumePozyczek();
        if (doSplaty > calyDlug || this.gotowka < doSplaty) return false;
        if (!this.odejmij(doSplaty)) return false;

        let pozostalaSplata = doSplaty;
        while (pozostalaSplata > 0 && this.pozyczki.length > 0) {
            const pozyczka = this.pozyczki[0];
            const splata = Math.min(pozostalaSplata, pozyczka.pozostalo);
            pozyczka.pozostalo = ZAOKRAGLIJ(pozyczka.pozostalo - splata);
            pozostalaSplata = ZAOKRAGLIJ(pozostalaSplata - splata);

            if (pozyczka.pozostalo <= 0) this.pozyczki.shift();
        }

        if (this.pozyczki.length === 0) this.limitPozyczek = null;
        this.zapisz();
        this.odswiezUI();
        return true;
    },

    ustawMnoznik(typ, nowaWartosc) {
        if (this.mnozniki.hasOwnProperty(typ)) {
            this.mnozniki[typ] = nowaWartosc;
            this.zapisz();
        }
    },

    ustawGotowke(kwota) {
        if (!Number.isFinite(kwota) || kwota < 0) return false;
        this.gotowka = ZAOKRAGLIJ(kwota);
        this.sprawdzPoziom();
        this.zapisz();
        this.odswiezUI();
        return true;
    },

    odblokujWszystkiePoziomy() {
        Object.keys(this.osiagnietePoziomy).forEach(poziom => {
            this.osiagnietePoziomy[poziom] = true;
        });
        this.najwyzszaGotowka = Math.max(this.najwyzszaGotowka, progiPoziomow[progiPoziomow.length - 1].wymaganaKwota);
        this.poziom = progiPoziomow[progiPoziomow.length - 1].poziom;
        this.zapisz();
        this.odswiezUI();
    },

    resetujPozyczki() {
        this.pozyczki = [];
        this.limitPozyczek = null;
        this.zapisz();
        this.odswiezUI();
    },

    odswiezUI() {
        const cashEl = document.getElementById('player-cash');
        const walutaEl = document.querySelector('.waluta');
        if (walutaEl) {
            const maMaloMiejsca = window.innerWidth <= 700;
            walutaEl.textContent = pobierzSymbolWaluty(pobierzWalute(), maMaloMiejsca);
        }
        if (cashEl) {
            const gotowkaWaluta = przewalutowanie(this.gotowka);
            if (gotowkaWaluta >= 1000 && gotowkaWaluta < 1000000) {
                cashEl.textContent = (gotowkaWaluta / 1000).toLocaleString('pl-PL', {
                    maximumFractionDigits: 0
                }) + ' tys.';
            } else if (gotowkaWaluta > 1000000 && gotowkaWaluta < 1000000000) {
                cashEl.textContent = (gotowkaWaluta / 1000000).toLocaleString('pl-PL', {
                    maximumFractionDigits: 0
                }) + ' mln';
            } else if (gotowkaWaluta >= 1000000000) {
                cashEl.textContent = (gotowkaWaluta / 1000000000).toLocaleString('pl-PL', {
                    maximumFractionDigits: 0
                }) + ' mld';
            }
            else {
                cashEl.textContent = gotowkaWaluta.toLocaleString('pl-PL', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                });
            }

        }

        const levelEl = document.getElementById('player-level');
        if (levelEl) {
            levelEl.innerText = this.poziom;
        }

        nasluchiwacze.forEach(fn => fn());
    },

    zapisz() {
        localStorage.setItem(KLUCZ_ZAPISU, JSON.stringify({
            gotowka: this.gotowka,
            najwyzszaGotowka: this.najwyzszaGotowka,
            poziom: this.poziom,
            osiagnietePoziomy: this.osiagnietePoziomy,
            mnozniki: this.mnozniki,
            pozyczki: this.pozyczki,
            limitPozyczek: this.limitPozyczek
        }));
        zapiszStanLokalnie();
    },

    wczytaj() {
        const zapisane = localStorage.getItem(KLUCZ_ZAPISU);
        if (zapisane) {
            const dane = JSON.parse(zapisane);
            this.gotowka = dane.gotowka ?? this.poczatkowaGotowka;
            this.najwyzszaGotowka = dane.najwyzszaGotowka ?? this.gotowka;
            this.poziom = dane.poziom ?? 1;
            this.osiagnietePoziomy = { ...this.osiagnietePoziomy, ...dane.osiagnietePoziomy };
            this.mnozniki = { ...this.mnozniki, ...dane.mnozniki };
            this.pozyczki = Array.isArray(dane.pozyczki)
                ? dane.pozyczki.filter(pozyczka =>
                    pozyczka
                    && Number.isFinite(pozyczka.kwota)
                    && pozyczka.kwota > 0
                    && Number.isFinite(pozyczka.pozostalo)
                    && pozyczka.pozostalo > 0
                    && Number.isFinite(pozyczka.ostatnieOdsetki))
                : [];
            this.limitPozyczek = this.pozyczki.length > 0
                ? (Number.isFinite(dane.limitPozyczek)
                    ? dane.limitPozyczek
                    : this.pozyczki.reduce((suma, pozyczka) => suma + pozyczka.kwota, 0))
                : null;
        }
        this.aktualizujOdsetkiPozyczek();
        this.sprawdzPoziom();
        this.odswiezUI();
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    await gotowyZapis;
    bank.wczytaj();
});

window.addEventListener('waluta-zmieniona', () => bank.odswiezUI());
window.addEventListener('resize', () => bank.odswiezUI());

import('./komendy.js').catch(error => {
    console.error('Nie udało się wczytać komend:', error);
});