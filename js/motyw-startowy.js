const arkuszeMotywowStartowych = {
    granatowy: 'css/colors/default.css',
    ciemny: 'css/colors/dark.css',
    jasny: 'css/colors/bright.css'
};
const zapisanyMotywStartowy = localStorage.getItem('JanuszBiznesu-Motyw');
const arkuszMotywu = document.getElementById('kolory-motywu');
const sciezkaMotywu = arkuszeMotywowStartowych[zapisanyMotywStartowy]
    || arkuszeMotywowStartowych.jasny;
const pelnaSciezkaMotywu = new URL(sciezkaMotywu, document.baseURI).href;

if (arkuszMotywu.href === pelnaSciezkaMotywu) {
    document.documentElement.classList.remove('motyw-startowy');
} else {
    arkuszMotywu.addEventListener('load', () => {
        document.documentElement.classList.remove('motyw-startowy');
    }, { once: true });
    arkuszMotywu.addEventListener('error', () => {
        console.error(`Nie udało się wczytać motywu: ${sciezkaMotywu}`);
        document.documentElement.classList.remove('motyw-startowy');
    }, { once: true });
    arkuszMotywu.href = sciezkaMotywu;
}
