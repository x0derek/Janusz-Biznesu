import { bank } from './pieniadze.js';
import { mnoznikiWydarzen } from './wydarzenia.js';
import { zarejestrujZakup } from './popupy/zadania-popup.js';
import { pokazSnackbar } from './popupy/snackbar-popup.js';
import { pobierzSymbolWaluty, pobierzWalute, przewalutowanie } from './waluta.js';

document.addEventListener('DOMContentLoaded', () => {
    let aktualnyRynek = 'KRYPTO';
    const aktywa = {
        KRYPTO: { ilosc: 0, sredniaCena: 0 },
        ZLOTO: { ilosc: 0, sredniaCena: 0 },
        KGHM: { ilosc: 0, sredniaCena: 0 }
    };

    const rynki = {
        KRYPTO: {
            etykieta: 'KRYPTO',
            cena: 10,
            zmiennosc: 0.035,
            silaTrendu: 0.004,
            szansaSzoku: 0.0025,
            spadekSzoku: [0.14, 0.28],
            wzrostSzoku: [0.18, 0.38]
        },
        ZLOTO: {
            etykieta: 'ZŁOTO',
            cena: 250,
            zmiennosc: 0.014,
            silaTrendu: 0.001,
            szansaSzoku: 0.0015,
            spadekSzoku: [0.08, 0.15],
            wzrostSzoku: [0.08, 0.18]
        },
        KGHM: {
            etykieta: 'KGHM',
            cena: 50,
            zmiennosc: 0.022,
            silaTrendu: 0.0022,
            szansaSzoku: 0.002,
            spadekSzoku: [0.1, 0.2],
            wzrostSzoku: [0.12, 0.25]
        }
    };

    const trendyRynkow = Object.fromEntries(
        Object.keys(rynki).map(nazwa => [nazwa, { kierunek: 0, pozostaleKroki: 0, sila: 1 }])
    );

    function wygenerujZmiane(rynek, trend) {
        if (trend.pozostaleKroki <= 0) {
            const los = Math.random();
            trend.kierunek = los < 0.4 ? -1 : los < 0.85 ? 1 : 0;
            trend.pozostaleKroki = 8 + Math.floor(Math.random() * 25);
            trend.sila = 0.5 + Math.random();
        }

        trend.pozostaleKroki -= 1;
        let zmiana = trend.kierunek * rynek.silaTrendu * trend.sila
            + (Math.random() - 0.5) * rynek.zmiennosc;

        if (Math.random() < rynek.szansaSzoku) {
            const wzrost = Math.random() < 0.5;
            const zakres = wzrost ? rynek.wzrostSzoku : rynek.spadekSzoku;
            const wielkosc = zakres[0] + Math.random() * (zakres[1] - zakres[0]);
            zmiana += wzrost ? wielkosc : -wielkosc;
        }

        return zmiana;
    }

    const teraz = Date.now();
    const daneRynkow = {};

    Object.entries(rynki).forEach(([nazwa, rynek]) => {
        daneRynkow[nazwa] = [];
        let cena = rynek.cena;

        for (let i = 25; i >= 0; i--) {
            const otwarcie = cena;
            const zmiana = wygenerujZmiane(rynek, trendyRynkow[nazwa]);
            cena = Math.max(1, Number((otwarcie * (1 + zmiana)).toFixed(2)));

            daneRynkow[nazwa].push({
                x: teraz - i * 3000,
                o: otwarcie,
                h: Math.max(otwarcie, cena) * 1.01,
                l: Math.min(otwarcie, cena) * 0.99,
                c: cena
            });
        }
    });

    const kanwa = document.getElementById('gieldaCanvas');
    if (!kanwa) return;
    const context = kanwa.getContext('2d');
    let szerokoscCanvas = 0;
    let wysokoscCanvas = 0;
    let liczbaWidocznychSwiec = pobierzBazowaLiczbeSwiec();
    let podgladSwiecy = null;
    let ostatniaOdlegloscPincza = null;
    const formatCeny = new Intl.NumberFormat('pl-PL', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    function pobierzBazowaLiczbeSwiec() {
        if (window.innerWidth <= 480) return 12;
        if (window.innerWidth <= 700) return 20;
        if (window.innerWidth <= 1024) return 28;
        if (window.innerWidth <= 1440) return 36;
        return 40;
    }

    function pobierzLiczbeWidocznychSwiec() {
        return liczbaWidocznychSwiec;
    }

    function pobierzKolorZmiennej(nazwa) {
        return getComputedStyle(document.documentElement)
            .getPropertyValue(nazwa)
            .trim();
    }

    function narysujGielde() {
        const prostokat = kanwa.getBoundingClientRect();
        if (prostokat.width < 1 || prostokat.height < 1) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        szerokoscCanvas = Math.round(prostokat.width);
        wysokoscCanvas = Math.round(prostokat.height);

        if (kanwa.width !== Math.round(szerokoscCanvas * dpr)
            || kanwa.height !== Math.round(wysokoscCanvas * dpr)) {
            kanwa.width = Math.round(szerokoscCanvas * dpr);
            kanwa.height = Math.round(wysokoscCanvas * dpr);
        }

        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        context.clearRect(0, 0, szerokoscCanvas, wysokoscCanvas);

        const dane = daneRynkow[aktualnyRynek]
            .slice(-pobierzLiczbeWidocznychSwiec());
        if (dane.length === 0) return;

        const jestMalyEkran = window.innerWidth <= 480;
        const lewyMargines = jestMalyEkran ? 54 : 48;
        const prawyMargines = jestMalyEkran ? 52 : 8;
        const gornyMargines = 8;
        const dolnyMargines = jestMalyEkran ? 22 : 22;
        const wykresLewo = lewyMargines;
        const wykresPrawo = szerokoscCanvas - prawyMargines;
        const wykresGora = gornyMargines;
        const wykresDol = wysokoscCanvas - dolnyMargines;
        const wykresSzerokosc = wykresPrawo - wykresLewo;
        const wykresWysokosc = wykresDol - wykresGora;

        const najmniejszaCena = Math.min(...dane.map(swieca => swieca.l));
        const najwiekszaCena = Math.max(...dane.map(swieca => swieca.h));
        const zakres = Math.max(najwiekszaCena - najmniejszaCena, najmniejszaCena * 0.01, 0.01);
        const dolSkali = najmniejszaCena - zakres * 0.08;
        const goraSkali = najwiekszaCena + zakres * 0.08;
        const zakresSkali = goraSkali - dolSkali;

        const skalaY = cena => wykresDol
            - ((cena - dolSkali) / zakresSkali) * wykresWysokosc;

        const kolorTekstu = pobierzKolorZmiennej('--biały');
        const kolorSiatki = pobierzKolorZmiennej('--popup-linia');

        context.font = `${jestMalyEkran ? 10 : 9}px Quicksand, sans-serif`;
        context.textAlign = 'right';
        context.textBaseline = 'middle';
        for (let i = 0; i < 4; i++) {
            const y = wykresGora + (wykresWysokosc * i / 3);
            const cena = goraSkali - (zakresSkali * i / 3);

            context.beginPath();
            context.strokeStyle = kolorSiatki;
            context.globalAlpha = 0.45;
            context.lineWidth = 1;
            context.moveTo(wykresLewo, Math.round(y) + 0.5);
            context.lineTo(wykresPrawo, Math.round(y) + 0.5);
            context.stroke();
            context.globalAlpha = 1;

            context.fillStyle = kolorTekstu;
            context.fillText(formatCeny.format(przewalutowanie(cena)), wykresLewo - 7, y);
        }

        const slot = wykresSzerokosc / dane.length;
        const szerokoscSlupka = jestMalyEkran
            ? Math.max(7, Math.min(16, slot * 0.72))
            : Math.max(5, Math.min(12, slot * 0.52));

        dane.forEach((swieca, index) => {
            const x = wykresLewo + slot * (index + 0.5);
            const yOpen = skalaY(swieca.o);
            const yClose = skalaY(swieca.c);
            const yHigh = skalaY(swieca.h);
            const yLow = skalaY(swieca.l);
            const jestWzrost = swieca.c >= swieca.o;
            const kolor = jestWzrost ? pobierzKolorZmiennej('--pozytywny') : pobierzKolorZmiennej('--negatywny');

            if (podgladSwiecy === index) {
                context.beginPath();
                context.strokeStyle = kolorTekstu;
                context.globalAlpha = 0.45;
                context.setLineDash([3, 3]);
                context.moveTo(Math.round(x) + 0.5, wykresGora);
                context.lineTo(Math.round(x) + 0.5, wykresDol);
                context.stroke();
                context.setLineDash([]);
                context.globalAlpha = 1;
            }

            context.beginPath();
            context.strokeStyle = kolor;
            context.lineWidth = jestMalyEkran ? 1.5 : 1;
            context.moveTo(Math.round(x) + 0.5, yHigh);
            context.lineTo(Math.round(x) + 0.5, yLow);
            context.stroke();

            const gorny = Math.min(yOpen, yClose);
            let wysokosc = Math.abs(yClose - yOpen);
            if (wysokosc < 2) wysokosc = 2;

            context.fillStyle = kolor;
            context.fillRect(
                Math.round(x - szerokoscSlupka / 2),
                Math.round(gorny),
                Math.round(szerokoscSlupka),
                Math.round(wysokosc)
            );
        });

        const ostatniaSwieca = dane[dane.length - 1];
        if (ostatniaSwieca) {
            const cenaY = skalaY(ostatniaSwieca.c);
            const kolorCeny = ostatniaSwieca.c >= ostatniaSwieca.o
                ? pobierzKolorZmiennej('--pozytywny')
                : pobierzKolorZmiennej('--negatywny');
            context.beginPath();
            context.strokeStyle = kolorCeny;
            context.globalAlpha = 0.55;
            context.setLineDash([3, 3]);
            context.moveTo(wykresLewo, Math.round(cenaY) + 0.5);
            context.lineTo(wykresPrawo, Math.round(cenaY) + 0.5);
            context.stroke();
            context.setLineDash([]);
            context.globalAlpha = 1;

            if (jestMalyEkran) {
                const etykietaSzerokosc = 47;
                const etykietaWysokosc = 18;
                const etykietaX = wykresPrawo + 3;
                const etykietaY = Math.max(wykresGora,
                    Math.min(wykresDol - etykietaWysokosc, cenaY - etykietaWysokosc / 2));

                context.fillStyle = kolorCeny;
                context.beginPath();
                if (context.roundRect) {
                    context.roundRect(etykietaX, etykietaY, etykietaSzerokosc, etykietaWysokosc, 4);
                } else {
                    context.rect(etykietaX, etykietaY, etykietaSzerokosc, etykietaWysokosc);
                }
                context.fill();
                context.fillStyle = pobierzKolorZmiennej('--biały');
                context.font = '600 9px Quicksand, sans-serif';
                context.textAlign = 'center';
                context.textBaseline = 'middle';
                context.fillText(
                    formatCeny.format(przewalutowanie(ostatniaSwieca.c)),
                    etykietaX + etykietaSzerokosc / 2,
                    etykietaY + etykietaWysokosc / 2
                );
            }
        }

        if (podgladSwiecy !== null && !jestMalyEkran) {
            const index = Math.max(0, Math.min(dane.length - 1, podgladSwiecy));
            const swieca = dane[index];
            const x = wykresLewo + slot * (index + 0.5);
            const szerokoscRamki = 190;
            const wysokoscRamki = 72;
            const xRamki = Math.max(4,
                Math.min(szerokoscCanvas - szerokoscRamki - 4, x + 8));
            const yRamki = wykresGora + 4;

            context.beginPath();
            context.fillStyle = pobierzKolorZmiennej('--popup-bg');
            context.strokeStyle = swieca.c >= swieca.o ? pobierzKolorZmiennej('--pozytywny') : pobierzKolorZmiennej('--negatywny');
            context.lineWidth = 1;
            context.roundRect
                ? context.roundRect(xRamki, yRamki, szerokoscRamki, wysokoscRamki, 7)
                : context.rect(xRamki, yRamki, szerokoscRamki, wysokoscRamki);
            context.fill();
            context.stroke();

            context.fillStyle = pobierzKolorZmiennej('--biały');
            context.textAlign = 'left';
            context.textBaseline = 'top';
            context.font = '600 12px Quicksand, sans-serif';
            context.fillText(
                new Date(swieca.x).toLocaleTimeString('pl-PL', {
                    hour: '2-digit',
                    minute: '2-digit'
                }),
                xRamki + 8,
                yRamki + 8,
                szerokoscRamki - 16
            );

            context.font = '11px Quicksand, sans-serif';
            context.fillText(
                `Otw. ${formatCeny.format(przewalutowanie(swieca.o))}  Zam. ${formatCeny.format(przewalutowanie(swieca.c))}`,
                xRamki + 8,
                yRamki + 28,
                szerokoscRamki - 16
            );
            context.fillText(
                `Max. ${formatCeny.format(przewalutowanie(swieca.h))}  Min. ${formatCeny.format(przewalutowanie(swieca.l))}`,
                xRamki + 8,
                yRamki + 49,
                szerokoscRamki - 16
            );
        }

        const liczbaEtykiet = jestMalyEkran ? 3 : 5;
        context.fillStyle = kolorTekstu;
        context.textAlign = 'center';
        context.textBaseline = 'bottom';

        for (let i = 0; i < liczbaEtykiet; i++) {
            const index = liczbaEtykiet === 1
                ? 0
                : Math.round(i * (dane.length - 1) / (liczbaEtykiet - 1));
            const swieca = dane[index];
            if (!swieca) continue;
            const x = wykresLewo + slot * (index + 0.5);
            const time = new Date(swieca.x).toLocaleTimeString('pl-PL', {
                hour: '2-digit',
                minute: '2-digit'
            });
            context.fillText(time, x, wysokoscCanvas - 2);
        }
    }

    narysujGielde();

    function aktualizujPodgladZPozycji(clientX, pokazPodglad = true) {
        const prostokat = kanwa.getBoundingClientRect();
        if (!prostokat.width) return;

        const dane = daneRynkow[aktualnyRynek]
            .slice(-liczbaWidocznychSwiec);
        const jestMalyEkran = window.innerWidth <= 480;
        const lewyMargines = jestMalyEkran ? 54 : 48;
        const prawyMargines = jestMalyEkran ? 52 : 8;
        const wykresSzerokosc = prostokat.width - lewyMargines - prawyMargines;
        const slot = wykresSzerokosc / dane.length;
        const x = clientX - prostokat.left - lewyMargines;
        if (x < 0 || x > wykresSzerokosc) return null;

        const index = Math.max(0,
            Math.min(dane.length - 1, Math.floor((x - slot * 0.5) / slot)));
        if (pokazPodglad) {
            podgladSwiecy = index;
            narysujGielde();
        }
        return dane[index];
    }

    kanwa.addEventListener('pointermove', event => {
        if (event.pointerType === 'mouse' && window.innerWidth > 480) {
            aktualizujPodgladZPozycji(event.clientX);
        }
    });

    kanwa.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse' && podgladSwiecy !== null) {
            podgladSwiecy = null;
            narysujGielde();
        }
    });

    kanwa.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'mouse' && window.innerWidth > 480) {
            aktualizujPodgladZPozycji(event.clientX);
        }
    });

    kanwa.addEventListener('click', event => {
        if (window.innerWidth > 480) return;
        const swieca = aktualizujPodgladZPozycji(event.clientX, false);
        if (!swieca) return;

        const kierunek = swieca.c >= swieca.o ? 'wzrost' : 'spadek';
        const czas = new Date(swieca.x).toLocaleTimeString('pl-PL', {
            hour: '2-digit',
            minute: '2-digit'
        });
        const ruch = kierunek === 'wzrost' ? 'Wzrost ↑' : 'Spadek ↓';

        pokazSnackbar(
            `${rynki[aktualnyRynek].etykieta} · ${czas} · ${ruch}\n`
            + `Otwarcie: ${formatCeny.format(przewalutowanie(swieca.o))} ${pobierzSymbolWaluty()} | Zamknięcie: ${formatCeny.format(przewalutowanie(swieca.c))} ${pobierzSymbolWaluty()}\n`
            + `Maksimum: ${formatCeny.format(przewalutowanie(swieca.h))} ${pobierzSymbolWaluty()} | Minimum: ${formatCeny.format(przewalutowanie(swieca.l))} ${pobierzSymbolWaluty()}`,
            { kierunek, czas: 5000 }
        );
    });

    kanwa.addEventListener('touchstart', event => {
        if (event.touches.length === 2) {
            const [pierwszy, drugi] = event.touches;
            ostatniaOdlegloscPincza = Math.hypot(
                drugi.clientX - pierwszy.clientX,
                drugi.clientY - pierwszy.clientY
            );
        }
    }, { passive: true });

    kanwa.addEventListener('touchmove', event => {
        if (event.touches.length !== 2) return;
        event.preventDefault();

        const [pierwszy, drugi] = event.touches;
        const odleglosc = Math.hypot(
            drugi.clientX - pierwszy.clientX,
            drugi.clientY - pierwszy.clientY
        );

        if (!ostatniaOdlegloscPincza) {
            ostatniaOdlegloscPincza = odleglosc;
            return;
        }

        const zmiana = odleglosc / ostatniaOdlegloscPincza;
        if (zmiana > 1.08 || zmiana < 0.92) {
            const nowaLiczba = zmiana > 1
                ? liczbaWidocznychSwiec - 2
                : liczbaWidocznychSwiec + 2;
            liczbaWidocznychSwiec = Math.max(6,
                Math.min(40, nowaLiczba));
            ostatniaOdlegloscPincza = odleglosc;
            podgladSwiecy = null;
            narysujGielde();
        }
    }, { passive: false });

    kanwa.addEventListener('touchend', () => {
        ostatniaOdlegloscPincza = null;
    }, { passive: true });

    kanwa.addEventListener('dblclick', () => {
        liczbaWidocznychSwiec = liczbaWidocznychSwiec > 8
            ? 8
            : 16;
        podgladSwiecy = null;
        narysujGielde();
    });

    const obserwatorRozmiaru = new ResizeObserver(narysujGielde);
    obserwatorRozmiaru.observe(kanwa);
    window.addEventListener('resize', () => {
        liczbaWidocznychSwiec = pobierzBazowaLiczbeSwiec();
        podgladSwiecy = null;
        narysujGielde();
    });

    document.getElementById('kolory-motywu')?.addEventListener('load', narysujGielde);

    function aktualnaCena() {
        const dane = daneRynkow[aktualnyRynek];
        return dane[dane.length - 1].c;
    }

    function aktualizujInterfejs() {
        const cena = document.getElementById('user-price');
        const ilosc = document.getElementById('user-has');
        const waluta = document.getElementById('gielda-waluta');
        if (cena) {
            cena.textContent = przewalutowanie(aktualnaCena()).toLocaleString('pl-PL', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
        if (waluta) waluta.textContent = pobierzSymbolWaluty(pobierzWalute(), false);
        if (ilosc) ilosc.textContent = aktywa[aktualnyRynek].ilosc;
    }

    window.addEventListener('waluta-zmieniona', () => {
        narysujGielde();
        aktualizujInterfejs();
    });

    document.querySelectorAll('.zakladka-przyciskow').forEach(zakladka => {
        zakladka.addEventListener('click', () => {
            document.querySelector('.zakladka-przyciskow.active')?.classList.remove('active');
            zakladka.classList.add('active');
            aktualnyRynek = zakladka.dataset.market;
            narysujGielde();
            aktualizujInterfejs();
        });
    });

    setInterval(() => {
        Object.entries(rynki).forEach(([nazwa, rynek]) => {
            const dane = daneRynkow[nazwa];
            const ostatnia = dane[dane.length - 1];
            const otwarcie = ostatnia.c;
            const zmiana = wygenerujZmiane(rynek, trendyRynkow[nazwa]);
            const zamkniecie = Math.max(1, Number((otwarcie * (1 + zmiana)).toFixed(2)));

            dane.push({
                x: ostatnia.x + 3000,
                o: otwarcie,
                h: Math.max(otwarcie, zamkniecie) * 1.01,
                l: Math.min(otwarcie, zamkniecie) * 0.99,
                c: zamkniecie
            });
            if (dane.length > 40) dane.shift();
        });

        narysujGielde();
        aktualizujInterfejs();
    }, 3000);

    document.getElementById('action-buy')?.addEventListener('click', () => {
        const input = document.getElementById('wymiana-amount');
        const ilosc = Number.parseInt(input?.value ?? '1');
        if (!Number.isInteger(ilosc) || ilosc <= 0) return;

        const koszt = ilosc * aktualnaCena() * mnoznikiWydarzen.zakup;
        if (!bank.odejmij(koszt)) {
            pokazSnackbar('Nie masz wystarczająco środków na koncie');
            return;
        }

        const aktywo = aktywa[aktualnyRynek];
        const nowaIlosc = aktywo.ilosc + ilosc;
        aktywo.sredniaCena =
            (aktywo.ilosc * aktywo.sredniaCena + koszt) / nowaIlosc;
        aktywo.ilosc = nowaIlosc;
        zarejestrujZakup();
        aktualizujInterfejs();
    });

    document.getElementById('action-sell')?.addEventListener('click', () => {
        const input = document.getElementById('wymiana-amount');
        const ilosc = Number.parseInt(input?.value ?? '1');
        if (!Number.isInteger(ilosc) || ilosc <= 0) return;

        const aktywo = aktywa[aktualnyRynek];
        if (aktywo.ilosc < ilosc) {
            pokazSnackbar('Nie masz wystarczająco aktywów');
            return;
        }

        bank.dodaj(ilosc * aktualnaCena() * mnoznikiWydarzen.sprzedaz);
        aktywo.ilosc -= ilosc;
        if (aktywo.ilosc === 0) aktywo.sredniaCena = 0;
        aktualizujInterfejs();
    });

    aktualizujInterfejs();
});
