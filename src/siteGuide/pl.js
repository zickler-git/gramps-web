// Generated from pl.md by scripts/build-site-guide.mjs; edit that file.
export default `**Co to jest.** Ta strona wyjaśnia, jak działa nasza rodzinna strona i jak z niej korzystać. Spis treści u góry prowadzi do każdego rozdziału.

## 1. O stronie

- **Co tu jest.** Historia naszej rodziny: drzewo z osobami, rodzinami, wydarzeniami i miejscami; zdjęcia, dokumenty i inne materiały; eseje o ludziach i gałęziach rodziny.
- **Dokładność.** Większość badań przeprowadzono z pomocą sztucznej inteligencji, dlatego możliwe są nieścisłości lub błędy.
- **Gdzie jest.** Pod adresem family.yavlinsky.me, na wynajętym serwerze w Europie (OVH). Strona działa na Gramps Web, otwartym programie genealogicznym, z naszymi dodatkami: blogiem, tłumaczeniami i asystentem.
- **Kto ma dostęp.** Tylko rodzina. Strona jest zamknięta: żeby ją zobaczyć, potrzebne jest konto, które zakłada administrator.
- **Kto ją prowadzi.** {{admin}}. Administrator zakłada konta, nadaje role i dba o kopie zapasowe.
- **Kopie zapasowe.** Drzewo i pliki multimedialne są codziennie automatycznie kopiowane, więc nawet po błędzie lub awarii dane można odtworzyć.
- **Nowi użytkownicy.** Aby dodać kogoś z rodziny, napisz do administratora: {{contact}}. Podaj imię, adres e-mail i pokrewieństwo z rodziną.
- **Czas na stronie.** Strona liczy, ile czasu każdy użytkownik spędza w poszczególnych działach (blog, drzewo, mapa, asystent itd.) i kiedy był ostatnio, żeby było wiadomo, co interesuje rodzinę. Nie zapisuje się, które strony były otwierane. Podsumowanie widzi tylko właściciel drzewa.

### Strona na telefonie

Stronę można umieścić na telefonie jak aplikację: na ekranie pojawi się ikona „Family Archives”, a strona będzie się otwierać na pełnym ekranie, bez paska adresu. Sklep z aplikacjami nie jest potrzebny, a aktualizacje przychodzą same.

- **iPhone.** Otwórz family.yavlinsky.me w Safari i wybierz „Udostępnij” → „Do ekranu początkowego” → „Dodaj”.
- **Android.** Otwórz stronę w Chrome, w menu ⋮ wybierz „Dodaj do ekranu głównego” (lub „Zainstaluj”) i potwierdź.

Być może z ikony trzeba będzie zalogować się jeszcze raz. To ta sama strona z tymi samymi danymi, więc potrzebny jest internet. Nazwy przycisków na Twoim telefonie mogą się trochę różnić.

## 2. Idea

Strona to nie tylko baza danych, ale sposób na opowiedzenie historii rodziny. Ma trzy główne części:

- **Eseje (blog)** — opowieści o ludziach, gałęziach, przeprowadzkach i dokumentach, z odnośnikami do drzewa i zdjęć.
- **Drzewo** — jak ludzie są połączeni przez pokolenia.
- **Strony osób** — wszystko, co wiadomo o danej osobie: imiona, wydarzenia, rodziny, dokumenty, zdjęcia, notatki.

**Asystent** oparty na sztucznej inteligencji to narzędzie pomocnicze: znajduje i łączy informacje z drzewa, podsuwa nowe pytania i dostrzega powiązania. Nie zastępuje jednak źródeł.

> [!NOTE]
> Drzewo i strony osób to fakty ze źródłami. Eseje to opowieści oparte na tych faktach. Asystent służy do wyszukiwania i podpowiedzi.

## 3. Co mogą robić użytkownicy

Stronę wypełnia cała rodzina: to wspólna praca i każdy wkład się liczy. Zachęcamy do dodawania:

- osób, rodzin, nowych gałęzi i powiązań między nimi;
- wydarzeń: narodzin, ślubów, przeprowadzek, nauki, służby, śmierci;
- zdjęć, skanów dokumentów i listów, zdjęć rodzinnych pamiątek;
- wspomnień i notatek;
- esejów na blogu;
- źródeł: skąd coś wiadomo (dokument, archiwum, opowieść kogoś z rodziny).

Co możesz robić, zależy od roli nadanej przez administratora:

| Rola | Może |
| --- | --- |
| Gość | Przeglądać stronę, z wyjątkiem poufnych wpisów |
| Członek | Także widzieć poufne wpisy i historię zmian, tłumaczyć eseje i notatki |
| Współautor | Także dodawać nowe rzeczy: osoby, wydarzenia, zdjęcia, notatki, eseje |
| Redaktor | Także zmieniać i usuwać istniejące |
| Właściciel | Także zarządzać użytkownikami, importem i ustawieniami strony |

Nowe rzeczy dodaje się przyciskiem „Dodaj” u góry strony, a zmienia okrągłym przyciskiem z ołówkiem w prawym dolnym rogu.

> [!TIP]
> Dodając fakt, dodaj też źródło: zdjęcie dokumentu, nazwę archiwum albo choćby „według babci, 2025”. Wtedy inni mogą go sprawdzić i uzupełnić. Nie bój się błędów: każda zmiana jest zapisywana w „Rewizja” i można ją poprawić.

> [!CAUTION]
> O żyjących osobach pisz tylko to, co chcą pokazać rodzinie. Wpis lub zdjęcie można oznaczyć jako poufne (kłódka): wtedy widzą je tylko członkowie i wyższe role.

## 4. Blog i eseje

**Po co.** Drzewo pokazuje, kto jest z kim spokrewniony; esej opowiada, jak ludzie żyli: dokąd i dlaczego się przenieśli, czym się zajmowali, co przeżyli. Esej łączy osoby, dokumenty i zdjęcia w jedną historię. Nowy esej zaczyna się przyciskiem „Dodaj” → „Blog Post”.

### Jak pisać

Eseje pisze się w prostym Markdownie. Karta „Podgląd” w edytorze od razu pokazuje wynik.

- Rozdziały: wiersz zaczynający się od \`## \` (podrozdziały \`### \`). Od dwóch rozdziałów strona sama tworzy spis treści u góry.
- **Pogrubienie** \`**tekst**\`, kursywa \`*tekst*\`, listy: wiersze zaczynające się od \`- \` lub \`1. \`.
- Odnośnik do osoby z drzewa to jej kod: \`[[person:I0042]]\`. Strona wstawi imię z drzewa, w alfabecie czytelnika. Inna forma imienia: \`[[person:I0042|Herszkowi]]\`. Tak samo dla rodzin, wydarzeń, miejsc i źródeł: \`family:\`, \`event:\`, \`place:\`, \`source:\`.
- Zdjęcia z mediateki: \`![Podpis](media:O0017)\`. Kilka zdjęć w sąsiednich wierszach tworzy galerię.
- Ramki: wiersz \`> [!NOTE]\`, \`> [!TIP]\` lub \`> [!WARNING]\` nad akapitem zaczynającym się od \`> \`.
- Kod osoby lub zdjęcia (np. I0042) widać w adresie jej strony.

Akapit to jeden wiersz; między akapitami zostaw pusty wiersz. Osoby wspomniane w eseju dostają na swojej stronie rozdział „Wzmianki w esejach”.

Edytor nie pokazuje tekstu tak, jak będzie wyglądał: piszesz znaczniki, a wynik widać w „Podglądzie”. Znaczników nie trzeba pamiętać: przyciski nad tekstem wstawiają je za Ciebie — rozdział, pogrubienie, listę, ramkę, tabelę, zdjęcie z drzewa lub nowe zdjęcie, odnośnik do osoby, rodziny, miejsca lub źródła.

> [!TIP]
> Możesz po prostu napisać surowy tekst i poprosić dowolną SI o sformatowanie go, podając jej zasady znaczników z tego rozdziału. Nasz asystent też pomoże: daj mu tekst, a zwróci go ze znacznikami, łącznie z kodami osób i miejsc z drzewa. Gotowy tekst skopiuj do eseju i sprawdź w „Podglądzie”.

### Tłumaczenia

Esej pisze się w jednym języku, w którym autorowi wygodnie, i podaje się go jako język oryginału. Tłumaczenia dodaje się do tego samego eseju, a czytelnik widzi wersję w języku swojego interfejsu; nad tytułem jest przełącznik języków.

- **Tłumaczenia autorskie (sprawdzone)** pisze lub sprawdza ktoś, kto zna oba języki.
- **Tłumaczenia maszynowe** robi Claude: autor przyciskiem „Translate with Claude” w edytorze, czytelnik przyciskiem „Przetłumacz ten wpis”, jeśli nie ma jeszcze tłumaczenia na jego język. Tłumaczenie zapisuje się dla wszystkich i ma oznaczenie „Tłumaczenie maszynowe, niesprawdzone przez autora.”, dopóki ktoś go nie sprawdzi i nie kliknie „Mark as reviewed”.
- Tłumaczenie nie aktualizuje się samo: jeśli oryginał się zmieni, edytor pokaże, które tłumaczenia są nieaktualne.

Kody osób i miejsc w tłumaczeniach się nie zmieniają, więc imiona zawsze pojawiają się tak, jak widzi je czytelnik (zob. rozdział 6).

### Drukowanie

Przycisk „Drukuj / PDF” na stronie eseju przygotowuje go do druku lub zapisu jako PDF: bez menu, ze zdjęciami i tabelami.

### Znaczniki i „Szybki start”

Eseje otrzymują znaczniki: nazwiska rodzin, których dotyczą, miejsca i okresy. Na stronie bloga kliknięcie znacznika pokazuje tylko eseje z nim. Na stronie głównej blok „Szybki start” zbiera nazwiska: część „Blog” pokazuje znaczniki-nazwiska z liczbą esejów, część „Drzewo genealogiczne” — gałęzie rodzin. Znacznik uznaje się za nazwisko, jeśli ktoś w drzewie nosi to nazwisko; różne zapisy (Явлінський, Явлинский, Евлинскій) są traktowane jako to samo. Aby gałąź pojawiła się w części „Drzewo genealogiczne”, dodaj ten sam znacznik protoplaście gałęzi. Redaktorzy widzą w bloku, które nazwiska nie mają jeszcze protoplasty, a jako podpowiedź — najstarszą osobę o tym nazwisku. Kliknięcie nazwiska w części „Drzewo genealogiczne” otwiera drzewo potomków założyciela. Na stronie bloga wybrany znacznik przechodzi na początek listy, więc widać go także wtedy, gdy lista jest zwinięta; przycisk „Wszystkie tagi” rozwija pozostałe.

### Ostatnie aktualności

Co nowego na stronie — nowe eseje, znaleziska, uzupełnione strony osób — jest krótko zapisane na stronie „Wszystkie aktualności” (menu „Ostatnie aktualności”, zaraz pod „Początek”). Trzy najnowsze wpisy widać na stronie głównej w bloku „Ostatnie aktualności”. Odnośnik we wpisie prowadzi do eseju, jego rozdziału lub strony osoby.

Wpisy dodają redaktorzy przyciskiem „Dodaj aktualność”: data, tytuł, tekst i, jeśli trzeba, odnośnik. Tytuł powinien być krótki: na stronie głównej zajmuje jeden wiersz. Odnośnik w tekście to \`[esej](/blog/BLOG12)\`, osoba — \`[Mykola](/person/I0032)\`. Ołówek i kosz obok wpisu służą do zmiany i usunięcia.

## 5. Drzewo

Menu „Drzewo genealogiczne”. U góry wybiera się widok:

- **Drzewo przodków** — rodzice, dziadkowie, pradziadkowie wybranej osoby;
- **Drzewo potomków** — dzieci, wnuki i dalej;
- **Graf klepsydrowy** — przodkowie i potomkowie razem;
- **Graf relacji** — jak ludzie są powiązani, także dwie wybrane osoby;
- **Wykres kołowy** — przodkowie w kole; kolory mogą pokazywać na przykład nazwisko lub rok urodzenia.

**Poruszanie się.** Kliknij kartę osoby, aby umieścić ją w środku drzewa. Po najechaniu myszą widać krótkie informacje; odnośnik „Szczegóły osoby” otwiera jej stronę. Przyciski obok drzewa: powrót do osoby początkowej, wstecz, wyśrodkuj, „Dopasuj do okna”.

**Ile pokoleń.** Przycisk z kołem zębatym „Preferencje”: liczba pokoleń, kierunek (poziomo lub pionowo), „Format wyświetlania nazwy”. „Ściągnij” zapisuje drzewo jako obraz. Domyślnie drzewa pokazują wszystkich przodków i potomków (wykres kołowy — 10 pokoleń), a imiona w formacie „Pierwsze Imię”. Zmienione ustawienia są zapamiętywane tylko w Twojej przeglądarce.

**Osoba początkowa** to punkt wyjścia drzewa i liczenia pokrewieństwa. Ustawia się ją na stronie głównej przyciskiem „Oznacz jako osobę początkową”. Jeśli Twoje konto jest powiązane z osobą w drzewie, ona staje się osobą początkową.

Osoba początkowa, zakładki, język interfejsu, motyw, symbole i widok drzewa są zapisane na Twoim koncie: logując się z telefonu lub innego komputera, zobaczysz te same ustawienia. Właściciel drzewa może z góry ustawić krewnemu język i osobę początkową: „Ustawienia” → „Zarządzanie użytkownikami” → ołówek przy użytkowniku → „Ustawienia na wszystkich urządzeniach”.

Z uprawnieniami redaktora można dodawać krewnych prosto z drzewa: przycisk z ołówkiem → „Dodaj członka rodziny” → ojciec, matka, dziecko lub małżonek.

## 6. Strony osób

Na stronie osoby zebrane jest wszystko o niej. U góry: imię, lata życia i „Pokrewieństwo z osobą początkową”; przyciski „Pokaż na drzewie”, „Pokaż na osi czasu”, „Otwórz na mapie” i „External Search” (wyszukiwanie w serwisach genealogicznych). Niżej rozdziały: „Związki”, „Wydarzenia”, „Galeria”, „Nazwiska”, „Notatki”, „Cytaty źródłowe”, atrybuty, adresy, powiązania, eseje, w których osoba jest wspomniana, i historia zmian.

**Co powinna zawierać strona osoby:**

- imię tak, jak zapisano je w dokumentach;
- płeć, daty i miejsca urodzenia i śmierci;
- rodziców i rodziny (małżeństwa, dzieci);
- inne wydarzenia z datami i miejscami;
- źródła do ważnych faktów;
- zdjęcia i dokumenty;
- notatki: wspomnienia, wyjaśnienia, wątpliwości.

**Co jeszcze można dodać:** inne imiona i nazwiska (nazwisko panieńskie, inne pisownie), zawód lub wyznanie jako atrybut, adresy, powiązania z osobami spoza rodziny (chrzestni, świadkowie), a na zdjęciach zaznaczyć twarze i połączyć je z osobami.

### Języki na stronach osób

- **Imiona i nazwy miejsc** wpisujemy tak jak w dokumentach, przeważnie cyrylicą. Kto czyta stronę cyrylicą (po ukraińsku, po rosyjsku), widzi je tak; pozostali alfabetem łacińskim: formą łacińską z drzewa, jeśli ją dodano, a w przeciwnym razie automatyczną transliteracją.
- Utrwaloną pisownię łacińską (np. imię emigranta w dokumentach) dodaje się jako inne imię typu „Latin form”; dla miejsca jako nazwę alternatywną z zaznaczeniem „Latin form of the name”.
- **Notatki** pisz w języku, w którym Ci wygodnie. Czytelnik innego języka (także ukraińskiego czy rosyjskiego) widzi pod notatką „Przetłumacz tę notatkę”; tłumaczenie zapisuje się dla wszystkich jako maszynowe, dopóki ktoś go nie sprawdzi. „Pokaż oryginał” przywraca tekst autora.
- **Krótkie teksty** — opisy wydarzeń, podpisy zdjęć, tytuły źródeł — są tłumaczone automatycznie podczas czytania; oryginał widać po najechaniu myszą. Pisz je zwięźle i bez skrótów zrozumiałych tylko dla wtajemniczonych.
- **Daty** jak najpełniejsze; niepewne oznaczaj jako przybliżone („około 1850”).

### Repozytoria, rocznice i zakładki

- **Repozytoria** to archiwa, biblioteki i strony internetowe, w których przechowywane są źródła: CPAH we Lwowie (ЦДІАЛ), AGAD, FamilySearch i inne. Źródło wskazuje swoje repozytorium, a obok zapisana jest sygnatura (zespół, opis, jednostka). Dokumenty przechowywane w rodzinie zebrano w repozytorium «Родинний архів» (archiwum rodzinne). Wszystkie repozytoria są w menu „Listy”.
- **Rocznice** to blok na stronie głównej: wydarzenia z drzewa, które miały miejsce tego dnia w minionych latach, i ile lat minęło. Wydarzenia bez dokładnego dnia i miesiąca się tam nie pojawiają.
- **Zakładki** to Twoja własna lista: przycisk „Dodaj do zakładek” na stronie dowolnego obiektu dodaje go do menu „Zakładki”. Każdy esej ma ikonę zakładki w wierszu z autorem i datą, przed „Drukuj / PDF”; eseje z zakładką są pokazane na górze strony „Zakładki”. Zakładki są zapisane na Twoim koncie, więc są takie same na wszystkich Twoich urządzeniach; inni ich nie widzą.

## 7. Mapa

Menu „Mapa” pokazuje miejsca z drzewa na mapie: każdy znacznik to miejsce, gdzie coś się wydarzyło (narodziny, ślub, przeprowadzka, śmierć). Na mapie są tylko miejsca ze współrzędnymi; jeśli jakiegoś brakuje, poproś redaktora o dodanie współrzędnych.

- **Miejsce.** Kliknij znacznik, a z boku otworzy się panel z wydarzeniami, które tam zaszły, i osobami z nimi związanymi.
- **Wyszukiwanie.** Pole wyszukiwania u góry znajduje miejsca i osoby. Mapa przybliży wybrane miejsce.
- **Droga osoby.** Wybierz osobę w wyszukiwaniu: na mapie zostaną tylko jej miejsca, połączone liniami w kolejności wydarzeń. Przycisk przodków pokazuje miejsca wszystkich jej przodków — geografię rodu. Na mapę prowadzi też „Otwórz na mapie” na stronie osoby.

### Mapy historyczne i czas

Przycisk warstw w lewym dolnym rogu mapy przełącza podkład:

- **„Mapa bazowa”** — współczesna mapa;
- **„Mapa historyczna”** — państwa, granice i nazwy takie, jakie były w wybranym roku (dane OpenHistoricalMap).

Rok wybiera się **suwakiem na dole** mapy, a bieżący rok widać po jego prawej stronie. Przesuwając suwak, widać, jak zmieniały się granice: w 1900 roku okolice Tarnopola należały do Austro-Węgier, a okolice Czerkas do Imperium Rosyjskiego. Na mapie bazowej suwak jest nieaktywny, dopóki nie włączy się filtra roku.

**Filtr** — przycisk z kreskami po prawej stronie pola wyszukiwania:

- **„Rok”** — tylko miejsca z wydarzeniami w pobliżu roku z suwaka: ±1, ±10, ±25, ±50 lub ±100 lat. Suwak przesuwa wtedy to „okno” w czasie i widać, gdzie rodzina mieszkała w różnych dekadach. Pierwszy przycisk wyłącza filtr.
- **Typ wydarzenia** — tylko wybrane wydarzenia, na przykład tylko narodziny lub pochówki.

Najbardziej obrazowo działają razem: mapa historyczna, filtr roku i suwak pokazują miejsca rodziny w granicach ich czasów.

**Jeszcze w menu warstw:**

- **„Budynki z Wikidata”** — po mocnym przybliżeniu pojawiają się znane budynki: kościoły, synagogi, ratusze. Redaktor może dodać budynek do drzewa jako miejsce.
- **„Twoje mapy”** — skany starych map dopasowane do terenu; suwak ustawia ich krycie, aby porównać je ze współczesną mapą.

Przycisk po prawej pokazuje, gdzie jesteś, a wybrane warstwy i ostatni widok mapa zapamiętuje w twojej przeglądarce.

## 8. Asystent

Asystent (menu „Asystent AI”) to Claude, model sztucznej inteligencji firmy Anthropic. Szuka odpowiedzi na Twoje pytanie w naszym drzewie i odpowiada w języku pytania, z odnośnikami do osób, wydarzeń i miejsc.

**Potrafi:**

- znajdować osoby i wyjaśniać, jak są spokrewnione;
- zbierać informacje z wielu stron osób i notatek oraz je streszczać;
- wyjaśniać kontekst historyczny, który oznacza jako „Informacja ogólna (nie z drzewa)”;
- wyjaśniać, jak korzystać ze strony.

**Nie potrafi:**

- zmieniać drzewa; tylko je czyta;
- widzieć internetu, archiwów ani plików spoza drzewa;
- wiedzieć tego, czego nie ma w drzewie, i nie powinien tego wymyślać;
- być nieomylny: ważne rzeczy sprawdzaj przez odnośniki.

## 9. Podsumowanie

- Strona to zamknięta wspólna księga rodziny: drzewo, strony osób, dokumenty i eseje.
- Każdy może ją uzupełniać zgodnie ze swoją rolą: osobami, wydarzeniami, zdjęciami, wspomnieniami, esejami, najlepiej ze źródłami.
- Strona pokazuje imiona, notatki i eseje w języku czytelnika i oznacza tłumaczenia maszynowe, dopóki nie sprawdzi ich człowiek.
- Asystent pomaga szukać, ale fakty są w drzewie i źródłach.

Pytania, propozycje, nowe konto: napisz do administratora, {{contact}}.
`
