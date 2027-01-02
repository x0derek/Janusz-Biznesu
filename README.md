# Było
Głównym wyzwaniem projektowym, z którym się zmierzyliśmy, było zoptymalizowanie interfejsu tak, aby pomieścić dużą ilość danych i statystyk gry na jednym ekranie głównym, eliminując konieczność przechodzenia między podstronami. Pozwoliło to na zachowanie płynności i intuicyjności rozgrywki.

Aby to osiągnąć, stworzyliśmy architekturę opartą na trzech głównych rozwiązaniach: Kafelki, Popupy i Zakładki

  Pierwsze trzy to kafelki użytkownika. Gracz widzi na nich swoje dane, poziom, stan konta i przypięte przez siebie zadania. Wszystkie trzy wykorzystują mechanikę popupów. Przez co użytkownik może dowiedzieć się co musi wykonać aby zdobyć następny poziom, zmienić ustawienia, zobaczyć dokładne dane na temat swojego stanu konta oraz zobaczyć swoje zadania i osiągnięcia.

  Dwa kafelki po lewej odpowiadają za automatyczny system zarabiania pieniędzy (ASZP), a w nich wykorzystujemy mechanikę zakładek, przez co można nie tylko np. zatrudnić pracowników, którzy zarabiają pieniądze, ale także zarząd, który zwiększa procent zarabiania pracowników.

  System zakładek wykorzystuje również największy kafelek. Kafelek giełdy, która pokazuje diagram wybranej akcji, bądź krypto waluty, jej cenę, ile ich posiada gracz i przyciski zakupu i sprzedaży poszczególnej ilości aktyw.

  Dwa ostatnie kafelki. Wydarzenia, które mogą zwiększyć dochód, ale również zostawić nas w trudnej sytuacji finansowej, oraz Bank w którym można wziąć pożyczkę. Kafelek banku sam w sobie jest informacyjny natomiast jak się w niego kliknie to pojawia się popup z informacją jaki jest limit pożyczki, ile jeszcze można pożyczyć, łączny dług, ilość aktywnych pożyczek oraz pole do wpisania ilości pieniędzy którą gracz chce pożyczyć i oddać.

# Jest

# Janusz Biznesu — opis projektu

## 1. Co to za strona

„Janusz Biznesu” to przeglądarkowa gra ekonomiczna. Gracz zarządza pieniędzmi, kupuje aktywa na giełdzie, zatrudnia pracowników, inwestuje w produkty i nieruchomości, bierze lub spłaca pożyczki oraz zdobywa poziomy i nagrody.

Interfejs opiera się na jednym ekranie z kafelkami. Szczegóły wybranych funkcji otwierają się w popupach, a nie na osobnych podstronach. W projekcie jest jeden główny dokument HTML; pozostałe pliki HTML zawierają fragmenty popupów wczytywane przez JavaScript.

## 2. Pliki i ich odpowiedzialności

### HTML

- [index.html](./index.html) — główny ekran gry, znaczniki kafelków, pasek logowania oraz punkt startowy dla CSS i JavaScriptu.
- [popupy/bank-popup.html](./popupy/bank-popup.html) — szczegóły długu i limitu oraz formularze pożyczania i spłaty.
- [popupy/logowanie-popup.html](./popupy/logowanie-popup.html) — formularz logowania.
- [popupy/rejestracja-popup.html](./popupy/rejestracja-popup.html) — formularz zakładania konta.
- [popupy/potwierdzenie.html](./popupy/potwierdzenie.html) — okno potwierdzenia akcji, na przykład resetu.
- [popupy/poziom-popup.html](./popupy/poziom-popup.html) — postęp do kolejnego poziomu i informacja o nagrodzie lub odblokowaniu.
- [popupy/stan-popup.html](./popupy/stan-popup.html) — szczegóły salda i jego zmiany.
- [popupy/uzytkownik-popup.html](./popupy/uzytkownik-popup.html) — ustawienia profilu, waluty, motywu oraz danych gry i konta.
- [popupy/zdjecie-profilowe-wybor.html](./popupy/zdjecie-profilowe-wybor.html) — wybór jednego z 16 obrazków profilowych.
- [popupy/zadania-popup.html](./popupy/zadania-popup.html) — zakładki osiągnięć i zadań, paski postępu, przypinanie i odbieranie nagród.
- [popupy/snackbar-popup.html](./popupy/snackbar-popup.html) i [popupy/successbar-popup.html](./popupy/successbar-popup.html) — miejsca na krótkie komunikaty o błędach lub powodzeniu.

### CSS

- [css/style.css](./css/style.css) — zbiera pozostałe arkusze przez `@import`.
- [css/site_style.css](./css/site_style.css) — ustawienia globalne, font i podstawowe style strony.
- [css/grid_style.css](./css/grid_style.css) — główny układ kafelków i jego wersje na mniejsze ekrany.
- [css/gorny-panel.css](./css/gorny-panel.css) oraz [css/boczny-panel.css](./css/boczny-panel.css) — górny pasek logowania i wysuwany przycisk panelu.
- [css/popup.css](./css/popup.css) — wspólny wygląd okien popup.
- Style kafelków: [css/kafelki/balans.css](./css/kafelki/balans.css), [css/kafelki/bank.css](./css/kafelki/bank.css), [css/kafelki/gielda.css](./css/kafelki/gielda.css), [css/kafelki/mieszkania.css](./css/kafelki/mieszkania.css), [css/kafelki/pracownicy.css](./css/kafelki/pracownicy.css), [css/kafelki/uzytkownik.css](./css/kafelki/uzytkownik.css), [css/kafelki/wydarzenia.css](./css/kafelki/wydarzenia.css) i [css/kafelki/zadania.css](./css/kafelki/zadania.css).
- Style popupów: [css/popups/bank-popup.css](./css/popups/bank-popup.css), [css/popups/logowanie-rejestracja-popup.css](./css/popups/logowanie-rejestracja-popup.css), [css/popups/potwierdzenie.css](./css/popups/potwierdzenie.css), [css/popups/poziom-popup.css](./css/popups/poziom-popup.css), [css/popups/stan-popup.css](./css/popups/stan-popup.css), [css/popups/snackbar-popup.css](./css/popups/snackbar-popup.css), [css/popups/successbar-popup.css](./css/popups/successbar-popup.css), [css/popups/uzytkownik-popup.css](./css/popups/uzytkownik-popup.css), [css/popups/zadania-popup.css](./css/popups/zadania-popup.css) i [css/popups/zdjecie-profilowe-wybor.css](./css/popups/zdjecie-profilowe-wybor.css).
- [css/colors/all-colors.css](./css/colors/all-colors.css) definiuje wspólne zmienne kolorów, a [css/colors/default.css](./css/colors/default.css), [css/colors/dark.css](./css/colors/dark.css) i [css/colors/bright.css](./css/colors/bright.css) nadpisują wybrane z nich dla motywów.

### JavaScript i serwer

- [js/main.js](./js/main.js) inicjuje motyw, ładuje fragmenty popupów i uruchamia ich moduły.
- [js/gorny-panel.js](./js/gorny-panel.js) zwija i przywraca pasek u góry.
- [js/pieniadze.js](./js/pieniadze.js) zarządza portfelem, poziomami, odblokowaniami i pożyczkami.
- [js/gielda.js](./js/gielda.js) obsługuje wykres, aktualizacje cen, kupowanie i sprzedawanie aktywów.
- [js/pracownicy.js](./js/pracownicy.js) tworzy listy pracowników i zarządu, zakupy oraz pasywny dochód.
- [js/mieszkania.js](./js/mieszkania.js) tworzy listy produktów z trzech kategorii, zakupy i dochód.
- [js/wydarzenia.js](./js/wydarzenia.js) losuje wydarzenia, zapisuje ich komunikaty i czasowe modyfikatory.
- [js/waluta.js](./js/waluta.js) formatuje kwoty i obsługuje PLN, EUR oraz USD.
- [js/zapis.js](./js/zapis.js) zapisuje stan lokalnie oraz — dla zalogowanej sesji — komunikuje się z PHP.
- [js/motyw.js](./js/motyw.js) zmienia i zapamiętuje motyw, a [js/motyw-startowy.js](./js/motyw-startowy.js) ustawia go przed pokazaniem strony.
- [js/komendy.js](./js/komendy.js) tworzy ukryte pole poleceń otwierane klawiszem backtick.
- [js/reset-gry.js](./js/reset-gry.js) czyści zapis gry.
- [js/popupy/ladowanie-popupow.js](./js/popupy/ladowanie-popupow.js) pobiera i dodaje fragmenty HTML popupów.
- [js/popupy/popup.js](./js/popupy/popup.js) zawiera wspólną obsługę otwierania i zamykania popupów.
- [js/popupy/bank-popup.js](./js/popupy/bank-popup.js), [js/popupy/logowanie-rejestracja-popup.js](./js/popupy/logowanie-rejestracja-popup.js), [js/popupy/uzytkownik-popup.js](./js/popupy/uzytkownik-popup.js), [js/popupy/zadania-popup.js](./js/popupy/zadania-popup.js), [js/popupy/poziom-popup.js](./js/popupy/poziom-popup.js) i [js/popupy/stan-popup.js](./js/popupy/stan-popup.js) obsługują odpowiednie okna i ich dane.
- [js/popupy/sesja.js](./js/popupy/sesja.js) sprawdza sesję; [js/popupy/porwierdzenie.js](./js/popupy/porwierdzenie.js) obsługuje potwierdzanie akcji; [js/popupy/snackbar-popup.js](./js/popupy/snackbar-popup.js) i [js/popupy/successbar-popup.js](./js/popupy/successbar-popup.js) pokazują komunikaty.
- [server.js](./server.js) uruchamia serwer Node udostępniający strumień aktualizacji notowań giełdowych. [package.json](./package.json) definiuje komendę `npm start`.

Logowanie, rejestracja i zapisy łączą się z obsługą PHP w folderze `php/`.

## 3. Co znajduje się w HTML

Na ekranie głównym są: górny pasek z przyciskami logowania i rejestracji, panel użytkownika ze zdjęciem, nazwą i poziomem, saldo, kafelek z przypiętymi zadaniami, pracownicy i zarząd w zakładkach, giełda, inwestycje w zakładkach, wydarzenia oraz kafelek banku.

W giełdzie są przyciski wyboru rynku, informacja o cenie i liczbie posiadanych aktywów, kontrolki zmiany ilości oraz przyciski **KUP** i **SPRZEDAJ**. Jest tam też element `<canvas>` na wykres. W inwestycjach są kategorie produktów spożywczych, elektroniki i mieszkań. W ustawieniach są pola tekstowe, wybór waluty i przyciski radiowe motywu.

Logowanie i rejestracja mają formularze; bank ma osobne formularze na pożyczkę i spłatę. Popupy nie są osobnymi podstronami: [js/popupy/ladowanie-popupow.js](./js/popupy/ladowanie-popupow.js) pobiera ich HTML i wstawia do dokumentu. W kodzie są też atrybuty dostępności, między innymi `aria-label`, `aria-selected`, `role="progressbar"` i komunikaty `aria-live`.

## 4. Co znajduje się w CSS

### Układ i responsywność

Główny ekran korzysta z **CSS Grid**, a zawartość wielu kafelków z **Flexboxa**. W [css/grid_style.css](./css/grid_style.css) jest układ bazowy:

```css
.grid-container {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    grid-template-rows: repeat(12, 1fr);
}
```

Na mniejszych ekranach zmienia się siatka i rozmiary kafelków:

```css
@media (max-width: 700px) {
    .grid-container {
        grid-template-columns: repeat(20, 1fr);
        grid-template-rows: repeat(24, 1fr);
    }
}
```

Giełda ma własną siatkę wewnętrzną w [css/kafelki/gielda.css](./css/kafelki/gielda.css), a listy w [css/kafelki/pracownicy.css](./css/kafelki/pracownicy.css) i [css/kafelki/mieszkania.css](./css/kafelki/mieszkania.css) używają Flexboxa. Style uwzględniają też niewielkie ekrany, dotyk i bezpieczne marginesy urządzeń.

### Kolory i typografia

W [css/site_style.css](./css/site_style.css) fontem bazowym jest Quicksand, a kolory pobierane są głównie ze zmiennych CSS:

```css
* {
  font-family: "Quicksand", sans-serif;
}
html, body {
    background: var(--bg);
}
```

W [css/colors/all-colors.css](./css/colors/all-colors.css) są między innymi kolory tła, tekstu, przycisków, pozytywnego i negatywnego salda. Trzy osobne arkusze zmieniają część tych wartości dla jasnego, ciemnego i granatowego motywu.

### Popupy, przyciski i efekty

W [css/popup.css](./css/popup.css) popup ma ograniczoną szerokość i wysokość oraz własny obszar przewijania:

```css
width: min(92vw, 640px);
max-height: min(90vh, 760px);
overflow-y: auto;
```

Przyciski mają efekty `:hover` i `:active`. Na przykład w [css/kafelki/gielda.css](./css/kafelki/gielda.css) najechanie na kupno zmienia tło i dodaje cień:

```css
.przycisk-kup:hover {
    background: var(--kup-border);
    box-shadow: 0 4px 12px var(--kup-hover-shadow);
}
```

Są krótkie przejścia, na przykład animacja szerokości paska postępu i wysuwanie panelu. Nie znalazłem definicji `@keyframes` ani właściwości `animation` — efekty ruchu są oparte na `transition`.

## 5. Cztery ciekawe elementy projektu

1. **Wiele elementów gry na jednym ekranie.** Grid układa użytkownika, saldo, pracowników, giełdę, inwestycje, wydarzenia i bank bez przechodzenia między podstronami. CSS przestawia proporcje na wąskim ekranie.
2. **Modułowe popupy.** HTML okien jest oddzielony od głównego widoku, pobierany przez JavaScript i obsługiwany wspólnym kodem. Popup można zamknąć przyciskiem, kliknięciem tła lub Escape; przy otwarciu tło jest wygaszane i blokowane dla interakcji.
3. **Progresja i dochód pasywny.** W kodzie są progi poziomów, odblokowania, zatrudnianie oraz ulepszanie pracowników i produktów. Dochód aktualizuje się w interwałach, a zarząd zwiększa zarobki pracowników.
4. **Giełda aktualizowana na żywo.** [server.js](./server.js) udostępnia notowania jako strumień zdarzeń, a [js/gielda.js](./js/gielda.js) aktualizuje widok i obsługuje transakcje. Wykres jest rysowany na `<canvas>`. Choć [index.html](./index.html) ładuje biblioteki Chart.js, w lokalnych plikach JS nie znalazłem odwołań do `Chart`.

### Niespójności warte zaznaczenia

- Tekst drugiego zadania mówi o 100 zakupach, ale jego `data-goal` w HTML wynosi 10 i skrypt wykorzystuje tę wartość do postępu.
- Nazwy części rynków w interfejsie nie zgadzają się z nazwami w strumieniu serwera: interfejs używa między innymi `ZLOTO` i `KGHM`, a serwer `ETH` i `LTC`.
- W [server.js](./server.js) powtarzają się klucze `XAG` i `XAU` w obiekcie rynków. W JavaScripcie późniejsze wpisy nadpisują wcześniejsze.

## 6. Tekst do powiedzenia na głos — około 10–13 minut

Mój projekt nazywa się „Janusz Biznesu”. To przeglądarkowa gra ekonomiczna, w której gracz rozwija swoją sytuację finansową i zarządza różnymi źródłami dochodu. Kiedy nad nią pracowałem, zależało mi na tym, żeby najważniejsze informacje i akcje były dostępne na jednym ekranie, zamiast rozrzucać je po wielu podstronach. Dlatego interfejs składa się z kafelków, a bardziej szczegółowe rzeczy otwierają się w popupach.

Głównym plikiem strony jest `index.html`. Jest w nim cały szkielet ekranu: górny pasek, panel użytkownika, saldo, zadania, pracownicy, giełda, inwestycje, wydarzenia i bank. To nie jest tak, że każdy kafelek ma własną podstronę. W praktyce większość rzeczy widzę od razu na ekranie, a kliknięcie kafelka może otworzyć dodatkowe okno.

Na górze jest pasek dla niezalogowanego użytkownika. Są tam przyciski logowania i rejestracji oraz możliwość schowania paska. Po schowaniu pojawia się boczny przycisk, którym można pasek z powrotem rozwinąć. Za tę interakcję odpowiada JavaScript, a wygląd i przesuwanie paneli jest w CSS. Logowanie i rejestracja mają własne formularze w popupach. W formularzu rejestracji podaje się nazwę, e-mail, hasło i jego powtórzenie. W formularzu logowania podaje się nazwę i hasło. Jest też przycisk do pokazania hasła. Wysyłanie tych danych jest połączone z endpointami PHP, więc HTML i JavaScript obsługują widok, a serwerową obsługę kont zostawiłem po stronie backendu.

Panel użytkownika pokazuje zdjęcie profilowe, nazwę, poziom i pasek postępu. Kliknięcie ustawień otwiera okno, w którym można zmienić między innymi walutę i motyw oraz wybrać inne zdjęcie. W ustawieniach są też akcje resetu gry, wylogowania i usunięcia konta. Te bardziej ryzykowne akcje wymagają potwierdzenia, co jest wygodniejsze i ogranicza przypadkowe kliknięcia.

Motyw graficzny działa na zmiennych CSS. Zamiast przypisywać każdy kolor osobno w każdym kafelku, większość stylów odwołuje się do zmiennych, takich jak kolor tła albo kolor przycisku. Dzięki temu mam wspólne reguły układu i mogę podmienić wartości dla jasnego, ciemnego lub granatowego motywu. Wybrany motyw jest zapamiętywany w przeglądarce. Jest też skrypt startowy, który ustawia arkusz kolorów zanim strona zostanie pokazana, żeby uniknąć krótkiego mignięcia nieodpowiedniego motywu.

Jeden z ważniejszych kafelków to saldo. Pokazuje aktualną kwotę i informację o tym, czy jej zmiana jest dodatnia czy ujemna. Po kliknięciu można zobaczyć więcej szczegółów — poprzednią wartość, obecną i różnicę. Wspólny moduł finansowy przechowuje stan gotówki, poziom, pożyczki i mnożniki dochodu. Inne skrypty korzystają z tego modułu, zamiast utrzymywać osobne, niezależne salda. To ma znaczenie, bo zakup, dochód z pracownika i spłata długu muszą zmieniać ten sam stan gry.

W kafelku pracowników mam zakładki „Pracownicy” i „Zarząd”. Skrypt tworzy listę osób i wyświetla ich poziom, koszt oraz zarobek. Można zatrudniać i ulepszać postacie, jeśli saldo na to pozwala. Dochód pracowników jest naliczany cyklicznie. Zarząd działa trochę inaczej: jego poziomy zwiększają bonus do zarobków pracowników. Czyli gracz ma prosty wybór — najpierw rozwijać własne źródła dochodu czy inwestować w dodatkowe zwiększenie efektywności. Wszystkie te informacje są renderowane dynamicznie przez JavaScript, a nie wpisane na stałe jako pełne listy w HTML.

Podobny pomysł zastosowałem w kafelku inwestycji. Są tam zakładki z produktami spożywczymi, elektroniką i mieszkaniami. Każda kategoria ma kilka pozycji do kupienia lub ulepszenia. Pozycje mają koszt i poziom, a kupno zmienia saldo. Później obiekty te generują dochód pasywny. Widać tu podział obowiązków: HTML dostarcza kontener i zakładki, JavaScript przygotowuje zawartość oraz reaguje na kliknięcia, a CSS ustawia wygląd listy i przycisków.

Najbardziej rozbudowaną częścią interfejsu jest giełda. Zawiera wybór rynku, informację o cenie i ilości posiadanych aktywów, kontrolki zmiany liczby kupowanych lub sprzedawanych jednostek oraz przyciski kupna i sprzedaży. Sam wykres rysowany jest w elemencie canvas. Notowania napływają ze strumienia zdarzeń z serwera Node, a skrypt po stronie przeglądarki odświeża wykres i wartości. Przy kupnie i sprzedaży sprawdzane jest między innymi, czy gracz ma odpowiednie środki albo czy posiada aktywa. Są też komunikaty, które informują o wyniku akcji.

Warto dodać, że projekt ładuje w HTML biblioteki związane z wykresami, ale w lokalnych plikach JavaScript nie znalazłem bezpośredniego użycia obiektu Chart. To, co widać w kodzie wykresu, jest rysowane przez własną obsługę canvas. Nie chcę więc mówić, że wykres jest zrobiony przez Chart.js, jeśli kod tego nie potwierdza.

Bank ma mały kafelek informacyjny z długiem, dostępnym limitem i paskiem wykorzystania limitu. Kliknięcie otwiera większy popup, w którym można wziąć pożyczkę i ją spłacić. Formularze mają walidację, a widok aktualizuje saldo, dług i limit. Obsługiwane są też odsetki. Dzięki temu bank jest zarówno częścią ekonomii gry, jak i oddzielnym elementem interfejsu, którego szczegóły nie zajmują miejsca na głównym ekranie.

Są też wydarzenia, które pojawiają się w dzienniku. Mogą zmienić warunki gry na określony czas albo wpłynąć na pieniądze gracza. Lista ma licznik i można ją wyczyścić. Dostęp do wydarzeń, pracowników czy inwestycji jest powiązany z poziomami, więc postęp odblokowuje kolejne fragmenty rozgrywki. W oknie zadań są zakładki osiągnięć i zadań, wskaźniki postępu, przypinanie wybranych zadań i odbieranie nagród.

Od strony CSS najważniejszy jest układ oparty na Gridzie. Ekran dzieli się na siatkę, a kafelki zajmują różną liczbę wierszy i kolumn. Przy węższym ekranie siatka zmienia podział i rozmiary kafelków. W środku kafelków często używam Flexboxa — na przykład do ustawiania informacji obok przycisku albo do układania wierszy list. Starałem się też, żeby elementy nie rozjeżdżały się, kiedy tekst jest długi albo brakuje miejsca. W części widoków listy można przewijać wewnątrz kafelka.

Wspólne style popupów dają im podobną ramkę, nagłówek, treść, sekcje i przyciski. Sam popup nie jest tylko widocznym prostokątem: kod ustawia mu stan dostępności, blokuje interakcję z tłem, pozwala zamknąć okno klawiszem Escape i przywraca fokus po zamknięciu. To jest dla mnie dobry przykład połączenia HTML, CSS i JavaScriptu. HTML opisuje elementy i ich role, CSS odpowiada za warstwę wizualną, a JavaScript zachowanie.

Stan gry może być zapisywany lokalnie, a zalogowany użytkownik może mieć zapis wysyłany na serwer. Skrypt odczytuje sesję, pobiera zapis, zapisuje go okresowo i próbuje zachować stan również przy opuszczaniu strony. Waluta i część ustawień są przechowywane w localStorage, więc po odświeżeniu nie trzeba wszystkiego ustawiać od nowa.

Jeśli miałbym podsumować projekt jednym zdaniem, powiedziałbym, że połączyłem w nim prostą grę ekonomiczną z panelem, w którym kilka systemów działa obok siebie: saldo, rozwój, inwestycje, pracownicy, zadania, wydarzenia, giełda i bank. Najbardziej podoba mi się to, że każdy większy element ma własny plik lub moduł, ale wszystkie korzystają ze wspólnego stanu gry i wspólnych zasad wyglądu. Dzięki temu łatwiej było rozwijać poszczególne części bez przerabiania całej strony naraz.

## 7. Pytania, które mogą paść

1. **Czy to jest strona wielopodstronowa?**
   Nie. Jest jeden główny ekran HTML; dodatkowe widoki są ładowane jako popupy.

2. **Jak działa responsywność?**
   CSS zmienia układ siatki i proporcje kafelków przy określonych szerokościach ekranu, a niektóre popupy mają osobne reguły dla małych ekranów.

3. **Jak zapisywany jest postęp?**
   Lokalnie w przeglądarce, a przy zalogowanej sesji także przez endpointy PHP.

4. **Jak działają motywy?**
   Motywy nadpisują wspólne zmienne CSS. Wybór użytkownika jest zapamiętywany w localStorage.

5. **Czy wykres używa Chart.js?**
   HTML ładuje tę bibliotekę, ale w lokalnym JavaScripcie nie znalazłem odwołań do jej API; kod giełdy rysuje wykres w canvas.
