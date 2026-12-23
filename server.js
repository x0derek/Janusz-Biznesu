const fs = require('fs');
const http = require('http');
const path = require('path');

const KROK_MS = 3000;
const LIMIT_SWIEC = 40;
const MAKSYMALNA_CENA_SREBRA = 100;
const MAKSYMALNA_CENA_ZLOTA = 1000;
const PLIK_DANYCH = process.env.GIELDA_DATA_FILE
    || path.join(__dirname, 'data', 'gielda.json');

const RYNKI = {
    XAG: {
        cena: 50,
        zmiennosc: 0.014,
        silaTrendu: 0.001,
        szansaSzoku: 0.0015,
        spadekSzoku: [0.08, 0.15],
        wzrostSzoku: [0.08, 0.18]
    },
    XAU: {
        cena: 250,
        zmiennosc: 0.014,
        silaTrendu: 0.001,
        szansaSzoku: 0.0015,
        spadekSzoku: [0.08, 0.15],
        wzrostSzoku: [0.08, 0.18]
    },
    KRYPTO: {
        cena: 10,
        zmiennosc: 0.035,
        silaTrendu: 0.004,
        szansaSzoku: 0.0025,
        spadekSzoku: [0.14, 0.28],
        wzrostSzoku: [0.18, 0.38]
    },
    ETH: {
        cena: 8,
        zmiennosc: 0.035,
        silaTrendu: 0.004,
        szansaSzoku: 0.0025,
        spadekSzoku: [0.14, 0.28],
        wzrostSzoku: [0.18, 0.38]
    },
    LTC: {
        cena: 5,
        zmiennosc: 0.035,
        silaTrendu: 0.004,
        szansaSzoku: 0.0025,
        spadekSzoku: [0.14, 0.28],
        wzrostSzoku: [0.18, 0.38]
    },
    XAU: {
        cena: 4,
        zmiennosc: 0.035,
        silaTrendu: 0.004,
        szansaSzoku: 0.0025,
        spadekSzoku: [0.14, 0.28],
        wzrostSzoku: [0.18, 0.38]
    },
    XAG: {
        cena: 2,
        zmiennosc: 0.035,
        silaTrendu: 0.004,
        szansaSzoku: 0.0025,
        spadekSzoku: [0.14, 0.28],
        wzrostSzoku: [0.18, 0.38]
    }
};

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

function ograniczCeneAktywa(nazwa, cena) {
    if (nazwa === 'XAG') {
        return Math.min(MAKSYMALNA_CENA_SREBRA, Math.max(1, cena));
    }
    if (nazwa === 'XAU') {
        return Math.min(MAKSYMALNA_CENA_ZLOTA, Math.max(1, cena));
    }
    return cena;
}

function utworzSwiecePoczatkowe() {
    const teraz = Date.now();
    const rynki = {};

    Object.entries(RYNKI).forEach(([nazwa, rynek]) => {
        const trend = { kierunek: 0, pozostaleKroki: 0, sila: 1 };
        const swiece = [];
        let cena = rynek.cena;

        for (let i = 25; i >= 0; i--) {
            const otwarcie = cena;
            cena = Number(ograniczCeneAktywa(nazwa,
                Math.max(1, otwarcie * (1 + wygenerujZmiane(rynek, trend)))
            ).toFixed(2));
            swiece.push({
                x: teraz - i * KROK_MS,
                o: otwarcie,
                h: ograniczCeneAktywa(nazwa, Math.max(otwarcie, cena) * 1.01),
                l: ograniczCeneAktywa(nazwa, Math.min(otwarcie, cena) * 0.99),
                c: cena
            });
        }

        rynki[nazwa] = { swiece, trend };
    });

    return { zaktualizowano: teraz, rynki };
}

function sprawdzStan(stan) {
    if (!stan || !Number.isFinite(stan.zaktualizowano) || !stan.rynki) {
        throw new Error('Zapis giełdy ma nieprawidłowy format.');
    }

    Object.keys(RYNKI).forEach(nazwa => {
        const rynek = stan.rynki[nazwa];
        if (!rynek || !Array.isArray(rynek.swiece) || rynek.swiece.length === 0
            || !rynek.trend
            || !Number.isFinite(rynek.trend.kierunek)
            || !Number.isFinite(rynek.trend.pozostaleKroki)
            || !Number.isFinite(rynek.trend.sila)
            || rynek.swiece.some(swieca =>
                !swieca
                || !['x', 'o', 'h', 'l', 'c'].every(pole => Number.isFinite(swieca[pole])))) {
            throw new Error(`Zapis giełdy dla rynku ${nazwa} jest nieprawidłowy.`);
        }

        rynek.swiece.forEach(swieca => {
            ['o', 'h', 'l', 'c'].forEach(pole => {
                swieca[pole] = ograniczCeneAktywa(nazwa, swieca[pole]);
            });
        });
    });

    return stan;
}

function wczytajStan() {
    try {
        const stan = JSON.parse(fs.readFileSync(PLIK_DANYCH, 'utf8'));
        const stanPoczatkowy = utworzSwiecePoczatkowe();
        stan.rynki ||= {};
        Object.entries(stanPoczatkowy.rynki).forEach(([nazwa, rynek]) => {
            stan.rynki[nazwa] ||= rynek;
        });
        return sprawdzStan(stan);
    } catch (error) {
        if (error.code === 'ENOENT') return utworzSwiecePoczatkowe();
        throw error;
    }
}

function zapiszStan(stan) {
    fs.mkdirSync(path.dirname(PLIK_DANYCH), { recursive: true });
    const plikTymczasowy = `${PLIK_DANYCH}.${process.pid}.tmp`;
    fs.writeFileSync(plikTymczasowy, JSON.stringify(stan));
    fs.renameSync(plikTymczasowy, PLIK_DANYCH);
}

const stan = wczytajStan();
const polaczenia = new Set();

function pobierzNotowania() {
    return Object.fromEntries(
        Object.entries(stan.rynki).map(([nazwa, rynek]) => [nazwa, rynek.swiece])
    );
}

function wyslijNotowania(odpowiedz) {
    odpowiedz.write(`event: market\ndata: ${JSON.stringify(pobierzNotowania())}\n\n`);
}

function aktualizujRynki() {
    const teraz = Date.now();
    Object.entries(RYNKI).forEach(([nazwa, parametry]) => {
        const rynek = stan.rynki[nazwa];
        const ostatnia = rynek.swiece[rynek.swiece.length - 1];
        const otwarcie = ostatnia.c;
        const zamkniecie = Number(ograniczCeneAktywa(nazwa,
            Math.max(1, otwarcie * (1 + wygenerujZmiane(parametry, rynek.trend)))
        ).toFixed(2));

        rynek.swiece.push({
            x: teraz,
            o: otwarcie,
            h: ograniczCeneAktywa(nazwa, Math.max(otwarcie, zamkniecie) * 1.01),
            l: ograniczCeneAktywa(nazwa, Math.min(otwarcie, zamkniecie) * 0.99),
            c: zamkniecie
        });
        if (rynek.swiece.length > LIMIT_SWIEC) rynek.swiece.shift();
    });

    stan.zaktualizowano = teraz;
    zapiszStan(stan);
    polaczenia.forEach(wyslijNotowania);
}

const serwer = http.createServer((zadanie, odpowiedz) => {
    const adres = new URL(zadanie.url, 'http://localhost');
    if (zadanie.method !== 'GET' || adres.pathname !== '/api/gielda/events') {
        odpowiedz.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
        odpowiedz.end(JSON.stringify({ blad: 'Nie znaleziono endpointu.' }));
        return;
    }

    odpowiedz.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no'
    });
    odpowiedz.flushHeaders();
    polaczenia.add(odpowiedz);
    wyslijNotowania(odpowiedz);
    odpowiedz.on('close', () => polaczenia.delete(odpowiedz));
});

setInterval(aktualizujRynki, KROK_MS);
setInterval(() => {
    polaczenia.forEach(odpowiedz => odpowiedz.write(': keep-alive\n\n'));
}, 20000);

const port = Number(process.env.PORT || 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Zmienna PORT musi zawierać poprawny numer portu.');
}

serwer.listen(port, process.env.HOST || '0.0.0.0', () => {
    zapiszStan(stan);
    console.log(`Serwer wspólnej giełdy działa na porcie ${port}.`);
});
