export async function sprawdzSesje() {
    try {
        const obrazek = document.querySelector('.uzytkownik > img');
        const lokalneZdjecie = localStorage.getItem('JanuszBiznesu-ZdjecieProfilowe');
        if (lokalneZdjecie && obrazek) obrazek.src = `obrazy/pracownicy/${lokalneZdjecie}`;

        const odp = await fetch('php/status.php', { cache: 'no-store' });
        const dane = await odp.json();
        const zalogowany = dane.zalogowany;

        const gorny = document.getElementById('gorny-panel');
        const boczny = document.getElementById('boczny-panel');
        if (gorny) gorny.style.display = zalogowany ? 'none' : '';
        if (boczny) boczny.style.display = zalogowany ? 'none' : '';

        if (zalogowany) {
            const nazwa = document.querySelector('.uzytkownik-nazwa');
            if (nazwa) nazwa.textContent = dane.nazwa;
            const zdjecie = dane.zdjecie_profilowe || 'w-man-brown.svg';
            if (obrazek) obrazek.src = `obrazy/pracownicy/${zdjecie}`;
            localStorage.setItem('JanuszBiznesu-ZdjecieProfilowe', zdjecie);
        }
        return zalogowany;
    } catch {
        return false;
    } finally {
        document.body?.classList.remove('sprawdzanie-sesji');
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sprawdzSesje, { once: true });
} else {
    sprawdzSesje();
}