export const KLUCZ_WALUTY = 'JanuszBiznesu-Waluta';

const WARTOSCI = {
    PLN: { pelny: 'PLN', symbol: 'zł', dolarowy: false },
    USD: { pelny: 'USD', symbol: '$', dolarowy: true },
    EUR: { pelny: 'EUR', symbol: '€', dolarowy: false }
};

export function pobierzWalute() {
    const zapis = localStorage.getItem(KLUCZ_WALUTY);
    return Object.hasOwn(WARTOSCI, zapis) ? zapis : 'PLN';
}

export function ustawWalute(waluta) {
    if (!Object.hasOwn(WARTOSCI, waluta)) return false;
    localStorage.setItem(KLUCZ_WALUTY, waluta);
    window.dispatchEvent(new CustomEvent('waluta-zmieniona', { detail: { waluta } }));
    return true;
}

export function pobierzSymbolWaluty(waluta = pobierzWalute(), krotki = false) {
    const ustawienia = WARTOSCI[waluta] || WARTOSCI.PLN;
    return krotki ? ustawienia.symbol : (waluta === 'PLN' ? ustawienia.pelny : ustawienia.symbol);
}

export function formatujWalute(kwota, { minimalneMiejsca = 2, maksymalneMiejsca = 2, krotki = false } = {}) {
    const liczba = Number.isFinite(kwota) ? przewalutowanie(kwota) : 0;
    const symbol = pobierzSymbolWaluty(pobierzWalute(), krotki);
    const sformatowana = liczba.toLocaleString('pl-PL', {
        minimumFractionDigits: minimalneMiejsca,
        maximumFractionDigits: maksymalneMiejsca
    });
    return `${sformatowana} ${symbol}`;
}

export function przewalutowanie(kwota) {
    const waluta = pobierzWalute();
    if (waluta === 'USD') return kwota / 4;
    if (waluta === 'EUR') return kwota / 5;
    return kwota;
}

export function przeliczZWaluty(kwota) {
    const waluta = pobierzWalute();
    if (waluta === 'USD') return kwota * 4;
    if (waluta === 'EUR') return kwota * 5;
    return kwota;
}
