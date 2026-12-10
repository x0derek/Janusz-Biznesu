const POPUPY = ['popupy/uzytkownik-popup.html', 'popupy/bank-popup.html'];

export async function wczytajPopupy() {
    const fragmenty = await Promise.all(
        POPUPY.map(async (url) =>{
            const res = await fetch(url);
            if (!res.ok) throw new Error(`Nie wczytano ${url} (${res.status})`);
            return res.text();
        })
    );
    document.body.insertAdjacentHTML("beforeend", fragmenty.join("\n"));
}