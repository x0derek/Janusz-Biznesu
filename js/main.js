import { wczytajPopupy } from "./popupy/ladowanie-popupow.js";

await wczytajPopupy();

await Promise.all([
    import("./popupy/uzytkownik-popup.js"),
    import("./popupy/bank-popup.js"),
]);
