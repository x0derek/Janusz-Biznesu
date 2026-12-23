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
    if (!(wybor instanceof HTMLElement)) return;

    const nazwa = document.getElementById('nazwa-koloru');
    const kolka = wybor.querySelectorAll('input[name="motyw"]');
    const zapisany = pobierzMotyw(localStorage.getItem(KLUCZ_MOTYWU));

    kolka.forEach((kolko) => {
        kolko.checked = kolko.value === zapisany;
        if (kolko.checked && nazwa) nazwa.textContent = kolko.title;
    });
    zastosujMotyw(zapisany);

    wybor.addEventListener('change', (e) => {
        const nowyMotyw = pobierzMotyw(e.target.value);
        localStorage.setItem(KLUCZ_MOTYWU, nowyMotyw);
        zastosujMotyw(nowyMotyw);
        if (nazwa) nazwa.textContent = e.target.title;
    });
}