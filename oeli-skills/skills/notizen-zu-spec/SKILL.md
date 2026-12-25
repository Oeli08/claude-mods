---
name: notizen-zu-spec
description: >-
  Macht aus rohen Notizen (Fotos von Notizbuch-Seiten, Skizzen, Scans oder getippte Stichpunkte) das Gerüst einer
  Spezifikation als Markdown-Datei, mit Kästchen zum Abhaken und gesammelten offenen Fragen. Für jede Art von Projekt,
  z. B. App, Spiel, Website oder Tool. Verwende diesen Skill immer, wenn der User Notizen oder Ideen zu einem Projekt
  schickt und einen Aufbau, eine Gliederung, eine Struktur, ein Gerüst, "Specs" oder eine Spezifikation daraus möchte,
  auch wenn das Wort "Skill" oder "Spec" nicht fällt. Also use it for English requests such as "turn my notebook notes
  into a spec outline". Nicht für reines Abtippen von Notizen und nicht zum Umsetzen einer fertigen Spec.
---

# Notizen zu Spec-Gerüst

Der User hat Ideen in ein Notizbuch geschrieben und sonst noch nichts: keine Spec, keine To-Do-Liste, keine Entscheidungen. Das Ergebnis ist **eine** Spec als Markdown-Datei, die gleichzeitig Gliederung und To-Do-Liste ist. Daneben legst du eine kurze `Workflow.md` mit den Schritten bis zur fertigen Version.

Der User schreibt die Spec danach selbst. Liefere deshalb die Struktur, seine Punkte und kurze Hinweise, was wohin gehört, aber keine ausformulierten Abschnitte. Ein Gerüst, das schon fertig klingt, versteckt, was noch ungeklärt ist.

## Ablauf

### 1. Notizen vollständig lesen
- Lies jede Seite, auch gedrehte Fotos, Randnotizen, Klammern, Pfeile und Skizzen. Bestimme die Reihenfolge der Seiten, denn Verweise wie "siehe vorherige Seite" hängen davon ab.
- Überlappen sich Fotos, zähle doppelt sichtbare Punkte nur einmal.
- Durchgestrichenes lässt du weg. Die Einrückung zeigt, was zusammengehört.
- Beschreibe bei Skizzen, was wo liegt.
- Merke dir alles, was du nicht sicher lesen oder deuten kannst. Rate nicht stillschweigend: Ein falsch gelesener Punkt sieht in der Spec aus wie eine echte Anforderung.

Sind ganze Seiten unlesbar oder fehlt offensichtlich eine, frag vor dem Schreiben nach. Bei einzelnen Wörtern schreib weiter und nenne sie am Ende.

### 2. Ordnen
Sortiere nach Thema, nicht nach Seite. Die Reihenfolge der Kapitel folgt einer Idee: **Jede Regel steht genau einmal, alles andere verweist darauf.** Deshalb kommen Regeln vor Funktionen und Funktionen vor Screens. Sonst steht z. B. derselbe Löschen-Dialog später an fünf Stellen, jedes Mal etwas anders.

1. **Überblick:** Ziel, Vorbilder und Abgrenzung, Begriffe, Umfang der ersten Version
2. **Grundregeln:** was überall gilt, z. B. Rollen und Rechte, Sichtbarkeit, Speicherung, wiederkehrende Bedienung
3. **Inhalte:** womit der User arbeitet und wie es zusammenhängt
4. **Funktionen oder Tools:** je ein Abschnitt, Grundlagen vor dem, was darauf aufbaut
5. **Abläufe:** wie man es in echten Situationen benutzt
6. **Oberfläche:** Screens und Navigation, nur was wo ist
7. **Reihenfolge und Prioritäten:** Tabelle nach Abhängigkeiten
8. **Offene Fragen**

Das ist ein Ausgangspunkt. Benenne Kapitel in der Sprache des Projekts, lass weg, was nicht passt, und ergänze, was fehlt. Ein Spiel braucht z. B. eher "Core Loop" und "Level" als "Inhalte" und "Tools", ein Projekt ohne Oberfläche kein Kapitel 6. Bei wenigen Notizen reichen wenige Kapitel.

### 3. Schreiben
Nimm die Sprache der Notizen. Speichere als `Spezifikation.md` im aktuellen Projektordner, außer der User nennt einen anderen Ort oder Namen. Gibt es die Datei schon, überschreib sie nicht, sondern wähle einen anderen Namen und sag es. Ohne Dateizugriff gib das Markdown im Chat aus. Leg außer der `Workflow.md` (Schritt 5) keine weiteren Dateien an, auch keine separate To-Do-Liste, denn zwei Listen müsste der User doppelt pflegen.

**Kopf der Datei** (Kursives, Kästchen und Markierungen erklären):

```markdown
# Spezifikation: <Projektname>
Das ist das Gerüst der Spec und gleichzeitig die To-Do-Liste: Was kein Häkchen hat, muss noch geschrieben werden.

**So liest du es:**
- *Kursiv* = was in den Abschnitt gehört
- Aufzählungen = Punkte aus deinen Notizen
- Kästchen "Fertig beschrieben" = abhaken, sobald der Abschnitt ausformuliert ist
- **Offen** = in den Notizen mit Fragezeichen, unklar oder widersprüchlich
- **Vorschlag** = kommt von Claude, nicht aus den Notizen
```

**Jeder Abschnitt** sieht so aus. Die Leerzeile nach dem Kästchen ist nötig, sonst zieht Markdown den Hinweis in den Listenpunkt:

```markdown
### 4.2 Kalender
- [ ] Fertig beschrieben

*Braucht: Notizen (3.1). Welche Einstellungen gibt es, und wer darf das Datum ändern?*
- Eigene Monate und Wochentage
- Events, verknüpfbar mit Notizen
	- **Offen:** eigenes Template für Events?
```

- Gib jedem Abschnitt, den der User schreiben muss, genau ein leeres Kästchen. Kapitel-Überschriften, die Vorlage und die Kapitel 7 und 8 bekommen keins.
- Der kursive Hinweis besteht aus ein bis zwei Sätzen, am besten aus Fragen, die der User beim Schreiben beantworten muss.
- Behalte Wortlaut und Begriffe des Users so weit wie möglich, damit er seine Ideen wiederfindet.
- Hat ein Abschnitt keinen Punkt aus den Notizen, ist aber für die Spec nötig, genügt der Hinweis.
- Setze Syntaxbeispiele wie `[[Link]]` oder `%%Text%%` in Backticks. Obsidian macht sonst Links daraus oder blendet Text aus.

**Vorlage für Funktionen:** Setze sie einmal an den Anfang des Funktionen-Kapitels, wenn es mehrere Funktionen gibt. Gleiche Fragen überall machen Lücken sichtbar. Passe die Fragen ans Projekt an:

```markdown
> - **Zweck:** Wofür brauche ich das, in einem Satz?
> - **Wer:** Wer sieht und darf was? (nur Abweichungen von den Grundregeln)
> - **Daten:** Was wird gespeichert?
> - **Einstellungen:** Was kann man anpassen?
> - **Ablauf:** Was mache ich Schritt für Schritt?
> - **Verknüpfungen:** Womit hängt es zusammen?
> - **Fertig, wenn:** Woran erkenne ich, dass es funktioniert?
> - **Offen:** Was ist noch ungeklärt?
```

**Reihenfolge und Prioritäten:** eine Tabelle mit Stufe, Inhalt, Braucht und Priorität. Leite die Stufen aus den Abhängigkeiten ab und lass die Priorität leer, die legt der User fest.

**Offene Fragen:** Sammle hier jedes **Offen** als Kästchen mit Kapitelnummer. Der User kann die Antwort direkt dahinterschreiben und sie dann ins Kapitel übernehmen.

### Was nicht hineingehört
- **Erfundene Funktionen.** Fällt dir eine echte Lücke auf, mach eine offene Frage daraus oder markiere sie als **Vorschlag**, und davon nur wenige.
- **Entscheidungen, die der User nicht getroffen hat**, vor allem technische wie Framework, Datenbank oder Server. Ein Fragezeichen in den Notizen bleibt eine Frage.
- **Geglättete Widersprüche.** Steht auf Seite 1 etwas anderes als auf Seite 3, nenne beides unter **Offen**.

### 4. Gegen die Notizen prüfen
Geh die Notizen Seite für Seite durch und such jeden Punkt in der Datei. Prüfe besonders kleine Einträge, Skizzen und Punkte mit Fragezeichen, die gehen am leichtesten verloren. Kontrolliere auch, dass jedes **Offen** in der Liste am Ende steht und die Kapitelverweise stimmen.

### 5. Workflow dazulegen
Die Vorlage liegt neben dieser Datei: [workflow.md](workflow.md). Kopiere sie als `Workflow.md` neben die Spec und passe nur die Kopie an. Die Vorlage bleibt allgemein, ändere sie nur, wenn der User das ausdrücklich möchte. Gibt es im Projekt schon eine `Workflow.md`, lass sie unverändert und sag es. Fehlt die Vorlage, sag das ebenfalls, statt einen Workflow zu erfinden.

- Setz den Projektnamen ein, verlinke die Spec und nimm die Sprache der Notizen.
- Hake Schritt 1 und 2 ab, denn die sind jetzt erledigt.
- Nenne bei Schritt 4 und in der Milestone-Tabelle die passenden Kapitel der Spec.
- Trag Milestone 1 als **Vorschlag** ein: das Kleinste, das man schon benutzen oder spielen kann. Bei einem Spiel ist das meist ein Prototyp, der nur zeigt, ob es Spaß macht, bei einer App die erste Funktion, die der User wirklich benutzt. Weitere Milestones legt der User fest.
- Steht die Technik in den Notizen schon fest, z. B. Unity, schreib das bei Schritt 5 dazu.
- Sag beim Skizzieren, was gemeint ist, z. B. Screens oder Level-Pläne. Gibt es nichts zu sehen, streich den Punkt.

Schreib keine Aufgaben aus der Spec hinein, sonst entsteht doch eine zweite To-Do-Liste.

## Antwort im Chat
Halte sie kurz, denn die Datei ist das Ergebnis:
- Links zu Spec und Workflow und in ein bis zwei Sätzen, wie die Spec aufgebaut ist
- Dein Vorschlag für Milestone 1, in einem Satz
- Was du nicht lesen oder deuten konntest, mit Seite und deiner Vermutung
- Die zwei oder drei offenen Fragen, von denen am meisten abhängt
- Mit welchem Abschnitt der User am besten anfängt und warum

Schreib danach nicht ungefragt Abschnitte aus und fang nicht mit dem Programmieren an.
