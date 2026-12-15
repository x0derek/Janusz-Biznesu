export async function sprawdzSesje() {
    try {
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