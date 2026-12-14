const KLUCZ_MOTYWU = 'JanuszBiznesu-Motyw';
const DOMYSLNY_MOTYW = 'jasny';
const ARKUSZE_MOTYWOW = {
    granatowy: 'css/colors/default.css',
    ciemny: 'css/colors/dark.css',
    jasny: 'css/colors/bright.css'
};

function pobierzMotyw(motyw) {
    return Object.hasOwn(ARKUSZE_MOTYWOW, motyw) ? motyw : DOMYSLNY_MOTYW;
}

export function zastosujMotyw(motyw) {
    const arkusz = document.getElementById('kolory-motywu');
    if (!arkusz) return;

    arkusz.href = ARKUSZE_MOTYWOW[pobierzMotyw(motyw)];
}

export function zastosujZapisanyMotyw() {
    zastosujMotyw(localStorage.getItem(KLUCZ_MOTYWU));
}

export function podepnijWyborMotywu(wybor) {
    if (!(wybor instanceof HTMLSelectElement)) return;

    const motyw = pobierzMotyw(localStorage.getItem(KLUCZ_MOTYWU));
    wybor.value = motyw;
    zastosujMotyw(motyw);

    wybor.addEventListener('change', () => {
        const nowyMotyw = pobierzMotyw(wybor.value);
        localStorage.setItem(KLUCZ_MOTYWU, nowyMotyw);
        zastosujMotyw(nowyMotyw);
    });
}
