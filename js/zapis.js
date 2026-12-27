const KLUCZ_ZAPISU = 'JanuszBiznesu-Zapis';
const KLUCZE_GRY = [
    'Portfel',
    'Pracownicy',
    'Zarzad',
    'Mieszkania',
    'Zadania',
    'Aktywa',
    'Wydarzenia',
    'JanuszBiznesu-Nazwa'
];
const ODSTEP_AUTOMATYCZNEGO_ZAPISU = 60 * 1000;

let sesjaZalogowana = false;
let kolejkaZapisu = Promise.resolve();
let sesja = { zalogowany: false, nazwa: null, zdjecie_profilowe: 'w-man-brown.svg' };

function utworzZapis() {
    const dane = {};
    KLUCZE_GRY.forEach(klucz => {
        const wartosc = localStorage.getItem(klucz);
        if (wartosc !== null) dane[klucz] = wartosc;
    });
    return JSON.stringify({ wersja: 1, dane });
}

export function zapiszStanLokalnie() {
    const zapis = utworzZapis();
    localStorage.setItem(KLUCZ_ZAPISU, zapis);
    return zapis;
}

export function wyczyscZapisLokalny() {
    KLUCZE_GRY.forEach(klucz => localStorage.removeItem(klucz));
    localStorage.removeItem(KLUCZ_ZAPISU);
}

function zastosujZapis(zapis) {
    const stan = JSON.parse(zapis);
    if (!stan || stan.wersja !== 1 || !stan.dane
        || typeof stan.dane !== 'object' || Array.isArray(stan.dane)) {
        throw new Error('Zapis gry ma nieprawidłowy format.');
    }

    KLUCZE_GRY.forEach(klucz => localStorage.removeItem(klucz));
    KLUCZE_GRY.forEach(klucz => {
        if (typeof stan.dane[klucz] === 'string') {
            localStorage.setItem(klucz, stan.dane[klucz]);
        }
    });
    localStorage.setItem(KLUCZ_ZAPISU, zapis);
}

async function wyslijZapis(zapis, keepalive = false) {
    const odpowiedz = await fetch('php/zapis.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zapis }),
        keepalive
    });
    if (!odpowiedz.ok) {
        throw new Error(`Serwer odrzucił zapis gry (HTTP ${odpowiedz.status}).`);
    }
}

function dodajDoKolejki(zapis) {
    const zadanie = kolejkaZapisu.then(() => wyslijZapis(zapis));
    kolejkaZapisu = zadanie.catch(() => {});
    return zadanie;
}

export const gotowyZapis = (async () => {
    try {
        const odpowiedzSesji = await fetch('php/status.php', { cache: 'no-store' });
        if (!odpowiedzSesji.ok) {
            throw new Error(`Nie udało się sprawdzić sesji (HTTP ${odpowiedzSesji.status}).`);
        }
        sesja = await odpowiedzSesji.json();
        sesjaZalogowana = sesja.zalogowany === true;

        if (sesjaZalogowana) {
            const odpowiedzZapisu = await fetch('php/zapis.php', { cache: 'no-store' });
            if (!odpowiedzZapisu.ok) {
                throw new Error(`Nie udało się pobrać zapisu gry (HTTP ${odpowiedzZapisu.status}).`);
            }
            const daneZapisu = await odpowiedzZapisu.json();
            if (typeof daneZapisu.zapis === 'string' && daneZapisu.zapis !== '') {
                zastosujZapis(daneZapisu.zapis);
            } else {
                await dodajDoKolejki(zapiszStanLokalnie());
            }
        } else {
            zapiszStanLokalnie();
        }
    } catch (error) {
        console.error('Nie udało się przygotować zapisu gry.', error);
        zapiszStanLokalnie();
    }

    window.setInterval(() => {
        const zapis = zapiszStanLokalnie();
        if (sesjaZalogowana) {
            void dodajDoKolejki(zapis).catch(error => {
                console.error('Nie udało się automatycznie zapisać gry na serwerze.', error);
            });
        }
    }, ODSTEP_AUTOMATYCZNEGO_ZAPISU);

    window.addEventListener('pagehide', () => {
        const zapis = zapiszStanLokalnie();
        if (sesjaZalogowana) {
            void kolejkaZapisu.then(() => wyslijZapis(zapis, true)).catch(error => {
                console.error('Nie udało się zapisać gry przed zamknięciem strony.', error);
            });
        }
    });

    return sesja;
})();

export async function pobierzSesje() {
    return gotowyZapis;
}

export async function zapiszTeraz() {
    await gotowyZapis;
    const zapis = zapiszStanLokalnie();
    if (sesjaZalogowana) await dodajDoKolejki(zapis);
}

export async function wyczyscZapisSerwerowy() {
    await gotowyZapis;
    if (sesjaZalogowana) {
        await dodajDoKolejki(JSON.stringify({ wersja: 1, dane: {} }));
    }
}
