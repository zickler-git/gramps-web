// Generated from de.md by scripts/build-site-guide.mjs; edit that file.
export default `**Worum es geht.** Diese Seite erklärt, wie unsere Familienwebsite aufgebaut ist und wie man sie benutzt. Das Inhaltsverzeichnis oben führt zu jedem Abschnitt.

## 1. Über die Website

- **Was es hier gibt.** Die Geschichte unserer Familie: ein Stammbaum mit Personen, Familien, Ereignissen und Orten; Fotos, Dokumente und andere Materialien; Essays über Menschen und Zweige der Familie.
- **Genauigkeit.** Der Großteil der Forschung wurde mit Hilfe künstlicher Intelligenz durchgeführt, daher sind Ungenauigkeiten oder Fehler möglich.
- **Wo sie liegt.** Unter family.yavlinsky.me, auf einem gemieteten Server in Europa (OVH). Die Website läuft mit Gramps Web, einem quelloffenen Genealogieprogramm, mit unseren eigenen Ergänzungen: Blog, Übersetzungen und Assistent.
- **Wer Zugang hat.** Nur die Familie. Die Website ist geschlossen: Um sie zu sehen, braucht man ein Konto, das der Administrator anlegt.
- **Wer sie betreut.** {{admin}}. Der Administrator legt Konten an, vergibt Rollen und kümmert sich um die Sicherungen.
- **Sicherungen.** Stammbaum und Mediendateien werden täglich automatisch gesichert, sodass die Daten auch nach einem Fehler oder Ausfall wiederhergestellt werden können.
- **Neue Benutzer.** Um jemanden aus der Familie hinzuzufügen, schreiben Sie dem Administrator: {{contact}}. Nennen Sie Namen, E-Mail-Adresse und die Verwandtschaft zur Familie.
- **Zeit auf der Website.** Die Website zählt, wie viel Zeit jeder Benutzer in den Bereichen verbringt (Blog, Stammbaum, Landkarte, Assistent usw.) und wann er zuletzt da war, um zu sehen, was die Familie interessiert. Welche Seiten Sie geöffnet haben, wird nicht aufgezeichnet. Die Summen sieht nur der Eigentümer des Stammbaums.

### Die Website auf dem Handy

Sie können die Website wie eine App auf das Handy legen: Auf dem Bildschirm erscheint das Symbol „Family Archives“, und die Website öffnet sich im Vollbild, ohne Adressleiste. Ein App-Store ist nicht nötig, Aktualisierungen kommen von selbst.

- **iPhone.** Öffnen Sie family.yavlinsky.me in Safari und tippen Sie auf „Teilen“ → „Zum Home-Bildschirm“ → „Hinzufügen“.
- **Android.** Öffnen Sie die Website in Chrome, wählen Sie im Menü ⋮ „Zum Startbildschirm hinzufügen“ (oder „Installieren“) und bestätigen Sie.

Vielleicht müssen Sie sich über das Symbol noch einmal anmelden. Es ist dieselbe Website mit denselben Daten, Sie brauchen also Internet. Die Schaltflächen können auf Ihrem Handy etwas anders heißen.

## 2. Die Idee

Die Website ist nicht nur eine Datenbank, sondern ein Weg, die Geschichte der Familie zu erzählen. Sie hat drei Hauptteile:

- **Essays (Blog)** — Geschichten über Menschen, Zweige, Umzüge und Dokumente, mit Links zum Stammbaum und zu Fotos.
- **Der Stammbaum** — wie Menschen über Generationen verbunden sind.
- **Personenseiten** — alles, was über eine Person bekannt ist: Namen, Ereignisse, Familien, Dokumente, Fotos, Notizen.

Der **Assistent** auf Basis künstlicher Intelligenz ist ein Hilfsmittel: Er findet und verknüpft Angaben aus dem Stammbaum, wirft neue Fragen auf und bemerkt Zusammenhänge. Die Quellen ersetzt er aber nicht.

> [!NOTE]
> Stammbaum und Personenseiten sind Fakten mit Quellen. Essays sind Erzählungen, die auf diesen Fakten beruhen. Der Assistent dient der Suche und gibt Hinweise.

## 3. Was Benutzer tun können

Die ganze Familie füllt die Website: Es ist eine gemeinsame Arbeit, und jeder Beitrag zählt. Bitte fügen Sie hinzu:

- Personen, Familien, neue Zweige und die Verbindungen zwischen ihnen;
- Ereignisse: Geburten, Ehen, Umzüge, Ausbildung, Dienst, Tod;
- Fotos, Scans von Dokumenten und Briefen, Fotos von Familienstücken;
- Erinnerungen und Notizen;
- Essays im Blog;
- Quellen: woher man etwas weiß (ein Dokument, ein Archiv, die Erzählung eines Verwandten).

Was Sie tun können, hängt von der Rolle ab, die der Administrator vergibt:

| Rolle | Kann |
| --- | --- |
| Gast | Die Website ansehen, außer vertraulichen Einträgen |
| Mitglied | Außerdem vertrauliche Einträge und den Änderungsverlauf sehen, Essays und Notizen übersetzen |
| Beitragender | Außerdem Neues hinzufügen: Personen, Ereignisse, Fotos, Notizen, Essays |
| Bearbeiter | Außerdem Bestehendes ändern und löschen |
| Eigentümer | Außerdem Benutzer, Importe und die Einstellungen der Website verwalten |

Neues fügt man mit der Schaltfläche „Hinzufügen“ oben auf der Seite hinzu, ändern kann man mit der runden Stift-Schaltfläche unten rechts.

> [!TIP]
> Wenn Sie eine Tatsache hinzufügen, geben Sie auch die Quelle an: ein Foto des Dokuments, den Namen des Archivs oder wenigstens „nach Erzählung der Großmutter, 2025“. So können andere sie prüfen und ergänzen. Keine Angst vor Fehlern: Jede Änderung wird unter „Änderungen“ festgehalten und kann korrigiert werden.

> [!CAUTION]
> Über lebende Menschen schreiben Sie nur, was sie der Familie zeigen möchten. Ein Eintrag oder Foto kann als vertraulich markiert werden (Schloss-Symbol): Dann sehen ihn nur Mitglieder und höhere Rollen.

## 4. Blog und Essays

**Wozu.** Der Stammbaum zeigt, wer mit wem verwandt ist; ein Essay erzählt, wie Menschen lebten: wohin und warum sie zogen, was sie arbeiteten, was sie erlebten. Ein Essay verbindet Personen, Dokumente und Fotos zu einer Geschichte. Einen neuen Essay beginnt man mit „Hinzufügen“ → „Blogbeitrag“.

### Wie man schreibt

Essays werden in einfachem Markdown geschrieben. Der Reiter „Vorschau“ im Editor zeigt das Ergebnis sofort.

- Abschnitte: eine Zeile, die mit \`## \` beginnt (Unterabschnitte \`### \`). Ab zwei Abschnitten erstellt die Website oben ein Inhaltsverzeichnis.
- **Fett** \`**Text**\`, kursiv \`*Text*\`, Listen: Zeilen mit \`- \` oder \`1. \`.
- Ein Link zu einer Person im Stammbaum ist ihr Code: \`[[person:I0042]]\`. Die Website setzt den Namen aus dem Stammbaum ein, in der Schrift des Lesers. Eine andere Namensform: \`[[person:I0042|Herschkos]]\`. Ebenso für Familien, Ereignisse, Orte und Quellen: \`family:\`, \`event:\`, \`place:\`, \`source:\`.
- Fotos aus der Mediathek: \`![Bildunterschrift](media:O0017)\`. Mehrere Fotos in benachbarten Zeilen werden zur Galerie.
- Rahmen: eine Zeile \`> [!NOTE]\`, \`> [!TIP]\` oder \`> [!WARNING]\` über einem Absatz, der mit \`> \` beginnt.
- Den Code einer Person oder eines Fotos (z. B. I0042) sieht man in der Adresse ihrer Seite.

Ein Absatz ist eine Zeile; zwischen Absätzen bleibt eine Leerzeile. Personen, die in einem Essay erwähnt werden, erhalten auf ihrer Seite den Abschnitt „In Essays erwähnt“.

Der Editor zeigt den Text nicht so, wie er auf der Seite aussieht: Sie schreiben das Markup, und die „Vorschau“ zeigt das Ergebnis. Das Markup muss man sich nicht merken: Die Schaltflächen über dem Text fügen es ein — Abschnitt, fett, Liste, Rahmen, Tabelle, Foto aus dem Stammbaum oder neues Foto, Link zu einer Person, Familie, einem Ort oder einer Quelle.

> [!TIP]
> Sie können einfach Rohtext schreiben und eine beliebige KI bitten, ihn zu formatieren, wenn Sie ihr die Markup-Regeln aus diesem Abschnitt mitgeben. Auch unser Assistent hilft: Geben Sie ihm den Text, und er liefert ihn mit Markup zurück, samt den Codes von Personen und Orten aus dem Stammbaum. Kopieren Sie das Ergebnis in den Essay und prüfen Sie es in der „Vorschau“.

### Übersetzungen

Ein Essay wird in einer Sprache geschrieben, die dem Autor liegt, und diese wird als Sprache des Originals angegeben. Übersetzungen werden demselben Essay hinzugefügt, und Leser sehen die Fassung in ihrer Oberflächensprache; über dem Titel gibt es eine Sprachauswahl.

- **Autorisierte (geprüfte) Übersetzungen** schreibt oder prüft jemand, der beide Sprachen kann.
- **Maschinelle Übersetzungen** macht Claude: der Autor mit „Translate with Claude“ im Editor, ein Leser mit „Diesen Beitrag übersetzen“, wenn es noch keine Übersetzung in seine Sprache gibt. Die Übersetzung wird für alle gespeichert und trägt den Hinweis „Maschinelle Übersetzung, vom Autor nicht geprüft.“, bis jemand sie prüft und „Mark as reviewed“ klickt.
- Eine Übersetzung aktualisiert sich nicht von selbst: Ändert sich das Original, zeigt der Editor, welche Übersetzungen veraltet sind.

Die Codes von Personen und Orten bleiben in Übersetzungen gleich, daher erscheinen Namen immer so, wie der Leser sie sieht (siehe Abschnitt 6).

### Drucken

Die Schaltfläche „Drucken / PDF“ auf der Seite eines Essays bereitet ihn zum Drucken oder Speichern als PDF vor: ohne Menü, mit Fotos und Tabellen.

### Tags und „Schnellstart“

Essays bekommen Tags: die Familiennamen, um die es geht, Orte und Zeiträume. Auf der Blogseite zeigt ein Klick auf ein Tag nur die Essays damit. Auf der Startseite sammelt der Block „Schnellstart“ die Familiennamen: Der Teil „Blog“ zeigt die Namens-Tags mit der Zahl der Essays, der Teil „Stammbaum“ die Zweige der Familien. Ein Tag gilt als Familienname, wenn jemand im Stammbaum diesen Namen trägt; verschiedene Schreibweisen (Явлінський, Явлинский, Евлинскій) gelten als gleich. Damit ein Zweig im Teil „Stammbaum“ erscheint, geben Sie dasselbe Tag dem Stammvater des Zweigs. Bearbeiter sehen im Block, welchen Namen noch kein Stammvater zugeordnet ist, und als Vorschlag die älteste Person mit diesem Namen. Ein Klick auf einen Familiennamen im Teil „Stammbaum“ öffnet den Nachkommenbaum des Stammvaters. Auf der Blogseite rückt das gewählte Tag an den Anfang der Liste, sodass es auch bei eingeklappter Liste sichtbar ist; die Schaltfläche „Alle Tags“ klappt die übrigen aus.

### Neueste Aktualisierungen

Was es Neues gibt — neue Essays, Funde, ergänzte Personenseiten — steht kurz auf der Seite „Alle Aktualisierungen“ (Menü „Neueste Aktualisierungen“, direkt unter „Startseite“). Die drei neuesten Einträge zeigt die Startseite im Block „Neueste Aktualisierungen“. Ein Link im Eintrag führt zu einem Essay, einem Abschnitt davon oder zur Seite einer Person.

Bearbeiter fügen Einträge mit der Schaltfläche „Aktualisierung hinzufügen“ hinzu: Datum, Titel, Text und, wenn gewünscht, ein Link. Halten Sie den Titel kurz: Auf der Startseite hat er eine Zeile. Ein Link im Text ist \`[Essay](/blog/BLOG12)\`, eine Person \`[Mykola](/person/I0032)\`. Mit dem Stift und dem Papierkorb neben einem Eintrag ändern oder löschen Sie ihn.

## 5. Der Stammbaum

Menü „Stammbaum“. Oben wählt man die Ansicht:

- **Ahnentafel** — Eltern, Großeltern, Urgroßeltern der gewählten Person;
- **Nachkommenbaum** — Kinder, Enkel und weiter;
- **Sanduhrdiagramm** — Vorfahren und Nachkommen zusammen;
- **Beziehungsdiagramm** — wie Menschen verbunden sind, auch zwei gewählte Personen;
- **Fächerdiagramm** — Vorfahren im Kreis; Farben können zum Beispiel Nachname oder Geburtsjahr zeigen.

**Durch den Baum gehen.** Klicken Sie auf die Karte einer Person, um sie in die Mitte zu setzen. Beim Darüberfahren erscheint eine Kurzinfo; der Link „Personendetails“ öffnet ihre Seite. Schaltflächen neben dem Baum: zurück zur Hauptperson, zurück, zentrieren, „An Fenster anpassen“.

**Wie viele Generationen.** Die Zahnrad-Schaltfläche „Einstellungen“: Zahl der Generationen, Richtung (waagerecht oder senkrecht), „Name Anzeigeformat“. „Herunterladen“ speichert den Baum als Bild. Standardmäßig zeigen die Bäume alle Vorfahren und Nachkommen (das Fächerdiagramm 10 Generationen) und die Namen mit dem Vornamen zuerst („Vorname zuerst“). Geänderte Einstellungen werden nur in Ihrem Browser gespeichert.

Die **Hauptperson** ist der Ausgangspunkt des Baums und der Verwandtschaftsangaben. Man setzt sie auf der Startseite mit „Hauptperson setzen“. Ist Ihr Konto mit einer Person im Stammbaum verknüpft, wird diese zur Hauptperson.

Hauptperson, Lesezeichen, Sprache der Oberfläche, Design, Symbole und Stammbaumansicht gehören zu Ihrem Konto: Wer sich vom Handy oder einem anderen Computer anmeldet, findet dieselben Einstellungen vor. Der Eigentümer des Stammbaums kann einem Verwandten Sprache und Hauptperson im Voraus festlegen: „Einstellungen“ → „Benutzerverwaltung“ → Stift neben dem Benutzer → „Einstellungen auf allen Geräten“.

Mit Bearbeiterrechten kann man Verwandte direkt im Baum hinzufügen: Stift-Schaltfläche → „Familienmitglied hinzufügen“ → Vater, Mutter, Kind oder Ehepartner(in).

## 6. Personenseiten

Auf der Seite einer Person ist alles über sie gesammelt. Oben: Name, Lebensjahre und „Beziehung zur Hauptperson“; die Schaltflächen „Im Baum anzeigen“, „Auf der Zeitleiste anzeigen“, „In Landkarte öffnen“ und „Externe Suche“ (Suche auf Genealogie-Websites). Darunter die Abschnitte „Beziehungen“, „Ereignisse“, „Galerie“, „Namen“, „Notizen“, „Quellenangaben“, Attribute, Adressen, Verbindungen, Essays, in denen die Person erwähnt wird, und der Änderungsverlauf.

**Was eine Personenseite haben sollte:**

- den Namen, wie er in den Dokumenten steht;
- Geschlecht, Daten und Orte von Geburt und Tod;
- Eltern und Familien (Ehen, Kinder);
- weitere Ereignisse mit Daten und Orten;
- Quellen für wichtige Fakten;
- Fotos und Dokumente;
- Notizen: Erinnerungen, Erklärungen, Zweifel.

**Was man noch hinzufügen kann:** weitere Namen (Geburtsname, andere Schreibweisen), Beruf oder Religion als Attribut, Adressen, Verbindungen zu Menschen außerhalb der Familie (Paten, Zeugen) und auf Fotos Gesichter markieren und mit Personen verknüpfen.

### Sprachen auf Personenseiten

- **Namen von Personen und Orten** werden wie in den Dokumenten eingetragen, meist in kyrillischer Schrift. Wer die Website kyrillisch liest (Ukrainisch, Russisch), sieht sie so; alle anderen in lateinischer Schrift: eine lateinische Form aus dem Stammbaum, wenn sie eingetragen ist, sonst eine automatische Transliteration.
- Eine übliche lateinische Schreibweise (etwa der Name eines Auswanderers in Dokumenten) wird als weiterer Name vom Typ „Latin form“ eingetragen; bei einem Ort als alternativer Name mit der Markierung „Latin form of the name“.
- **Notizen** schreiben Sie in der Sprache, die Ihnen liegt. Wer eine andere Sprache liest (auch Ukrainisch oder Russisch), sieht darunter „Diese Notiz übersetzen“; die Übersetzung wird für alle als maschinell gespeichert, bis jemand sie prüft. „Original anzeigen“ zeigt wieder den Text des Autors.
- **Kurze Texte** — Ereignisbeschreibungen, Bildunterschriften, Quellentitel — werden beim Lesen automatisch übersetzt; das Original sieht man beim Darüberfahren. Schreiben Sie sie knapp und ohne Abkürzungen, die nur Eingeweihte verstehen.
- **Daten** möglichst vollständig; unsichere als ungefähr markieren („um 1850“).

### Archive, Jahrestage und Lesezeichen

- **Archive (Aufbewahrungsorte)** sind die Archive, Bibliotheken und Websites, in denen die Quellen liegen: TsDIAL, AGAD, FamilySearch und andere. Eine Quelle verweist auf ihren Aufbewahrungsort, daneben steht die Signatur (Fonds, Verzeichnis, Akte). Dokumente im Besitz der Familie sind im Aufbewahrungsort «Родинний архів» (Familienarchiv) gesammelt. Alle Aufbewahrungsorte stehen im Menü „Listen“.
- **Jahrestage** ist ein Block auf der Startseite: Ereignisse aus dem Stammbaum, die an diesem Tag in früheren Jahren stattfanden, und wie viele Jahre seitdem vergangen sind. Ereignisse ohne genauen Tag und Monat erscheinen dort nicht.
- **Lesezeichen** sind Ihre eigene Liste: Die Schaltfläche „Lesezeichen setzen“ auf der Seite eines beliebigen Objekts fügt es dem Menü „Lesezeichen“ hinzu. Jeder Essay hat ein Lesezeichen-Symbol in der Zeile mit Autor und Datum, vor „Drucken / PDF“; Essays mit Lesezeichen stehen oben auf der Seite „Lesezeichen“. Lesezeichen gehören zu Ihrem Konto und sind auf allen Ihren Geräten gleich; andere sehen sie nicht.

## 7. Die Landkarte

Das Menü „Landkarte“ zeigt die Orte des Stammbaums auf einer Karte: Jede Markierung ist ein Ort, an dem etwas geschah (Geburt, Heirat, Umzug, Tod). Es erscheinen nur Orte mit Koordinaten; fehlt ein Ort, bitten Sie einen Bearbeiter, seine Koordinaten einzutragen.

- **Ein Ort.** Klicken Sie auf eine Markierung, und seitlich öffnet sich ein Feld mit den Ereignissen an diesem Ort und den Menschen, die damit verbunden sind.
- **Suche.** Das Suchfeld oben findet Orte und Personen. Die Karte zoomt zum gewählten Ort.
- **Der Weg einer Person.** Wählen Sie in der Suche eine Person: Nur ihre Orte bleiben, verbunden durch Linien in der Reihenfolge der Ereignisse. Die Schaltfläche „Vorfahren“ zeigt die Orte aller ihrer Vorfahren — die Geografie der Familie. Auch „In Landkarte öffnen“ auf der Personenseite führt hierher.

### Historische Karten und die Zeit

Die Ebenen-Schaltfläche unten links auf der Karte wechselt den Hintergrund:

- **„Basiskarte“** — die heutige Karte;
- **„Historische Karte“** — Staaten, Grenzen und Namen so, wie sie im gewählten Jahr waren (Daten von OpenHistoricalMap).

Das Jahr stellt man mit dem **Schieberegler unten** auf der Karte ein; das aktuelle Jahr steht rechts daneben. Verschiebt man ihn, sieht man, wie sich die Grenzen änderten: 1900 lag die Gegend um Ternopil in Österreich-Ungarn, die um Tscherkassy im Russischen Reich. Auf der Basiskarte ist der Regler inaktiv, solange der Jahresfilter aus ist.

**Filter** — die Schaltfläche mit Strichen rechts im Suchfeld:

- **„Jahr“** — nur Orte mit Ereignissen nahe dem Jahr des Reglers: ±1, ±10, ±25, ±50 oder ±100 Jahre. Der Regler verschiebt dann dieses Zeitfenster, und man sieht, wo die Familie in verschiedenen Jahrzehnten lebte. Die erste Schaltfläche schaltet den Filter aus.
- **Ereignistyp** — nur die gewählten Ereignisse, etwa nur Geburten oder Beerdigungen.

Am anschaulichsten ist alles zusammen: historische Karte, Jahresfilter und Regler zeigen die Orte der Familie in den Grenzen ihrer Zeit.

**Außerdem im Ebenen-Menü:**

- **„Gebäude in Wikidata“** — stark vergrößert erscheinen bekannte Gebäude: Kirchen, Synagogen, Rathäuser. Bearbeiter können ein Gebäude als Ort in den Stammbaum aufnehmen.
- **„Deine Karten“** — Scans alter Karten, ins Gelände eingepasst; ein Regler stellt ihre Deckkraft ein, zum Vergleich mit der heutigen Karte.

Die Schaltfläche rechts zeigt, wo Sie gerade sind, und die Karte merkt sich die gewählten Ebenen und die letzte Ansicht in Ihrem Browser.

## 8. Der Assistent

Der Assistent (Menü „KI-Assistent“) ist Claude, ein KI-Modell von Anthropic. Er sucht die Antwort auf Ihre Frage in unserem Stammbaum und antwortet in der Sprache der Frage, mit Links zu Personen, Ereignissen und Orten.

**Er kann:**

- Personen finden und erklären, wie sie verwandt sind;
- Angaben aus vielen Personenseiten und Notizen sammeln und zusammenfassen;
- historische Hintergründe erklären, die er als „Allgemeine Auskunft (nicht aus dem Stammbaum)“ kennzeichnet;
- erklären, wie man die Website benutzt.

**Er kann nicht:**

- den Stammbaum ändern; er liest ihn nur;
- das Internet, Archive oder Dateien außerhalb des Stammbaums sehen;
- wissen, was nicht im Stammbaum steht, und er darf es nicht erfinden;
- fehlerfrei sein: Prüfen Sie Wichtiges über die Links.

## 9. Zusammenfassung

- Die Website ist das geschlossene gemeinsame Buch der Familie: Stammbaum, Personenseiten, Dokumente und Essays.
- Jeder kann es je nach Rolle ergänzen: mit Personen, Ereignissen, Fotos, Erinnerungen, Essays — am besten mit Quellen.
- Die Website zeigt Namen, Notizen und Essays in der Sprache des Lesers und kennzeichnet maschinelle Übersetzungen, bis ein Mensch sie prüft.
- Der Assistent hilft beim Suchen, aber die Fakten stehen im Stammbaum und in den Quellen.

Fragen, Vorschläge, ein neues Konto: Schreiben Sie dem Administrator, {{contact}}.
`
