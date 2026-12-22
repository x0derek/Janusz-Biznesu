const POPUPY = ['popupy/uzytkownik-popup.html', 'popupy/bank-popup.html', 'popupy/zadania-popup.html', 'popupy/rejestracja-popup.html', 'popupy/logowanie-popup.html', 'popupy/poziom-popup.html', 'popupy/potwierdzenie.html', 'popupy/stan-popup.html', 'popupy/snackbar-popup.html', 'popupy/successbar-popup.html', 'popupy/zdjecie-profilowe-wybor.html'];

export async function wczytajPopupy() {
    const fragmenty = await Promise.all(
        POPUPY.map(async (url) => {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`Nie wczytano ${url} (${res.status})`);
            return res.text();
        })
    );
    document.body.insertAdjacentHTML("beforeend", fragmenty.join("\n"));
}