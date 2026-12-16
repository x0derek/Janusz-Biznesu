const KLUCZE_POSTEPU_GRY = [
    'Portfel',
    'Pracownicy',
    'Zarzad',
    'Mieszkania',
    'Zadania',
    'JanuszBiznesu-Nazwa'
];

export function resetujGre() {
    KLUCZE_POSTEPU_GRY.forEach(klucz => localStorage.removeItem(klucz));
    window.location.reload();
}
