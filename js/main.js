import { wczytajPopupy } from "./popupy/ladowanie-popupow.js";
import { zastosujZapisanyMotyw } from "./motyw.js";

zastosujZapisanyMotyw();
await wczytajPopupy();

const [, , popupZadan] = await Promise.all([
    import("./popupy/uzytkownik-popup.js"),
    import("./popupy/bank-popup.js"),
    import("./popupy/zadania-popup.js"),
    import("./popupy/logowanie-rejestracja-popup.js"),
    import("./popupy/poziom-popup.js"),
    import("./popupy/stan-popup.js"),
]);

popupZadan.inicjalizujPopupZadan();
