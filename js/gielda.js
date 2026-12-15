import { bank } from './pieniadze.js';
import { mnoznikiWydarzen } from './wydarzenia.js';
import { zarejestrujZakup } from './popupy/zadania-popup.js';
import { pokazSnackbar } from './popupy/snackbar-popup.js';

document.addEventListener('DOMContentLoaded', () => {
    let aktualnyRynek = 'KRYPTO';
    const aktywa = {
        KRYPTO: { ilosc: 0, sredniaCena: 0 },
        ZLOTO: { ilosc: 0, sredniaCena: 0 },
        KGHM: { ilosc: 0, sredniaCena: 0 }
    };

    const rynki = {
        KRYPTO: {
            etykieta: 'KRYPTO (PLN)',
            cena: 10,
            wzrost: 0,
            zmiennosc: 0.025
        },
        ZLOTO: {
            etykieta: 'ZŁOTO (PLN/oz)',
            cena: 250,
            wzrost: 0,
            zmiennosc: 0.035
        },
        KGHM: {
            etykieta: 'KGHM (PLN)',
            cena: 50,
            wzrost: 0,
            zmiennosc: 0.065
        }
    };

    const teraz = Date.now();
    const daneRynkow = {};

    Object.entries(rynki).forEach(([nazwa, rynek]) => {
        daneRynkow[nazwa] = [];
        let cena = rynek.cena;

        for (let i = 25; i >= 0; i--) {
            const otwarcie = cena;
            const zmiana = rynek.wzrost + (Math.random() - 0.5) * rynek.zmiennosc;
            cena = Math.max(1, Number((otwarcie * (1 + zmiana)).toFixed(2)));

            daneRynkow[nazwa].push({
                x: teraz - i * 250,
                o: otwarcie,
                h: Math.max(otwarcie, cena) * 1.01,
                l: Math.min(otwarcie, cena) * 0.99,
                c: cena
            });
        }
    });

    const kanwa = document.getElementById('gieldaCanvas');
    if (!kanwa) return;

    const pobierzKolorZmiennej = nazwa => {
        const kolor = getComputedStyle(document.documentElement)
            .getPropertyValue(nazwa)
            .trim();
        return kolor;
    };

    const kolorTekstu = pobierzKolorZmiennej('--biały');

    const wykres = new Chart(kanwa.getContext('2d'), {
        type: 'candlestick',
        data: {
            datasets: [{
                label: rynki[aktualnyRynek].etykieta,
                data: daneRynkow[aktualnyRynek],
                color: {
                    up: '#48bb78',
                    down: '#f56565',
                    unchanged: '#cbd5e0'
                }
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: { legend: { display: false } },
            scales: {
                x: {
                    type: 'time',
                    time: { unit: 'second', displayFormats: { second: 'HH:mm:ss' } },
                    ticks: { color: kolorTekstu, font: { size: 10 } }
                },
                y: {
                    ticks: { color: kolorTekstu, font: { size: 10 } }
                }
            }
        }
    });

    document.getElementById('kolory-motywu')?.addEventListener('load', () => {
        const kolorTekstu = pobierzKolorZmiennej('--biały');
        wykres.options.scales.x.ticks.color = kolorTekstu;
        wykres.options.scales.y.ticks.color = kolorTekstu;
        wykres.update('none');
    });

    function aktualnaCena() {
        const dane = daneRynkow[aktualnyRynek];
        return dane[dane.length - 1].c;
    }

    function aktualizujInterfejs() {
        const cena = document.getElementById('user-price');
        const ilosc = document.getElementById('user-has');
        if (cena) cena.textContent = aktualnaCena().toFixed(2);
        if (ilosc) ilosc.textContent = aktywa[aktualnyRynek].ilosc;
    }

    document.querySelectorAll('.zakladka-przyciskow').forEach(zakladka => {
        zakladka.addEventListener('click', () => {
            document.querySelector('.zakladka-przyciskow.active')?.classList.remove('active');
            zakladka.classList.add('active');
            aktualnyRynek = zakladka.dataset.market;

            wykres.data.datasets[0].label = rynki[aktualnyRynek].etykieta;
            wykres.data.datasets[0].data = daneRynkow[aktualnyRynek];
            wykres.update('none');
            aktualizujInterfejs();
        });
    });

    setInterval(() => {
        Object.entries(rynki).forEach(([nazwa, rynek]) => {
            const dane = daneRynkow[nazwa];
            const ostatnia = dane[dane.length - 1];
            const otwarcie = ostatnia.c;
            const zmiana = rynek.wzrost + (Math.random() - 0.5) * rynek.zmiennosc;
            const zamkniecie = Math.max(1, Number((otwarcie * (1 + zmiana)).toFixed(2)));

            dane.push({
                x: ostatnia.x + 250,
                o: otwarcie,
                h: Math.max(otwarcie, zamkniecie) * 1.01,
                l: Math.min(otwarcie, zamkniecie) * 0.99,
                c: zamkniecie
            });
            if (dane.length > 40) dane.shift();
        });

        wykres.update('none');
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
