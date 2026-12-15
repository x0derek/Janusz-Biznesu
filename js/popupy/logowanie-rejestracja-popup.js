import { utworzPopup } from "./popup.js";
import { sprawdzSesje } from "./sesja.js";
import { pokazSnackbar } from "./snackbar-popup.js";
import { pokazSuccessbarPoOdswiezeniu } from "./successbar-popup.js";

const POPUPY = [
    {
        id: "logowanie-popup",
        przyciskOtwarciaId: "logowanie",
        przyciskZamknieciaId: "logowanie-wyjdz",
        przyciskZmianyId: "rejestracja-z-logowania",
        popupDocelowyId: "rejestracja",
    },
    {
        id: "rejestracja-popup",
        przyciskOtwarciaId: "rejestracja",
        przyciskZamknieciaId: "rejestracja-wyjdz",
        przyciskZmianyId: "logowanie-z-rejestracji",
        popupDocelowyId: "logowanie",
    },
];

POPUPY.forEach(({ id, przyciskOtwarciaId, przyciskZamknieciaId, przyciskZmianyId, popupDocelowyId }) => {
    const popup = document.getElementById(id);
    if (!popup) return;

    const przyciskOtwarcia = document.getElementById(przyciskOtwarciaId);
    const przyciskZamkniecia = document.getElementById(przyciskZamknieciaId);
    const przyciskZmiany = document.getElementById(przyciskZmianyId);

    const ukryjHasla = () => {
        popup.querySelectorAll(".haslo-oko").forEach(przycisk => {
            const input = przycisk.closest(".haslo-pole")?.querySelector("input");
            if (input) input.type = "password";
            przycisk.setAttribute("aria-pressed", "false");
            przycisk.setAttribute("aria-label", "Pokaż hasło");
        });
    };

    const sterowanie = utworzPopup({
        popup,
        otworz: [przyciskOtwarcia].filter(Boolean),
        zamknij: [przyciskZamkniecia].filter(Boolean),
        otwarte: ukryjHasla,
    });

    popup.querySelectorAll(".haslo-oko").forEach(przycisk => {
        przycisk.addEventListener("click", () => {
            const input = przycisk.closest(".haslo-pole")?.querySelector("input");
            if (!input) return;
            const pokaz = input.type === "password";
            input.type = pokaz ? "text" : "password";
            przycisk.setAttribute("aria-pressed", String(pokaz));
            przycisk.setAttribute("aria-label", pokaz ? "Ukryj hasło" : "Pokaż hasło");
            input.focus();
        });
    });

    const formularz = popup.querySelector("form");
    formularz?.addEventListener("submit", async event => {
        event.preventDefault();

        const dane = new FormData(formularz);
        if (dane.has("powtorz-haslo") && dane.get("haslo") !== dane.get("powtorz-haslo")) {
            pokazSnackbar("Hasła powinny być takie same.");
            return;
        }

        try {
            const odpowiedz = await fetch(formularz.getAttribute("action"), {
                method: "POST",
                body: dane,
            });
            const tekst = await odpowiedz.text();

            if (odpowiedz.ok && tekst.trim() === "OK") {
                formularz.reset();
                ukryjHasla();
                sterowanie?.zamknijPopup();
                pokazSuccessbarPoOdswiezeniu(id === "rejestracja-popup"
                    ? "Konto utworzone. Zalogowano pomyślnie."
                    : "Zalogowano pomyślnie.");
                window.location.reload();
            } else {
                pokazSnackbar(tekst);
            }
        } catch {
            pokazSnackbar("Nie udało się połączyć z serwerem.");
        }
    });

    popup.addEventListener("click", event => {
        if (event.target === popup) ukryjHasla();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && popup.getAttribute("aria-hidden") === "false") {
            ukryjHasla();
        }
    }, true);
    przyciskZamkniecia?.addEventListener("click", ukryjHasla);
    przyciskZmiany?.addEventListener("click", () => {
        ukryjHasla();
        sterowanie?.zamknijPopup();
        sprawdzSesje();
        document.getElementById(popupDocelowyId)?.click();
    });
});
