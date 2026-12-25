---
name: "prototyp-spec-pdf"
description: "Use when the user describes a game idea or feature for a prototype and wants a design spec as PDF, following GDD requirements: fantasy, target dynamics, tester profile, playtest protocol, iterations with hypotheses, core loop feature docs with handover, annotated level map, and code, art and audio requirements."
---

# Prototyp-Spezifikation als PDF

Erstellt aus einer Spielidee eine Prototyp-Spezifikation als PDF, auf Deutsch. Die Struktur folgt den Design-, Code-, Art- und Audio-Anforderungen des GDD.

## Vorgehen

1. **Lücken klären, bevor geschrieben wird.** Mechanik-Entscheidungen, Target Dynamics, Zielgruppe und Erfolgskriterien trifft der Nutzer. Stelle gezielte Fragen zu allem, was fehlt. Erfinde keine davon. Annahmen, die du zwingend machen musst, markierst du eindeutig als Annahme.
2. **Struktur einhalten**, in dieser Reihenfolge:

   ### A. Design
   - **Fantasy und Spielziel:** Target Experience in einem Satz, Spielziel, Endbedingungen (Sieg, Niederlage, Abbruch).
   - **Target Dynamics:** Welches Verhalten belohnt das Spiel, welches nicht, und warum. Gegenüberstellung: Was tun erfolgreiche Spielende, was tun scheiternde? Beispiel: schleichen statt direkter Konfrontation.
   - **Tester-Profil:** Welche Spiele und Genres spielt die Zielgruppe, die an der Fantasy interessiert ist? Für wen wird gebaut, und für wen explizit nicht.
   - **Playtest-Protokoll:** Beobachtungskriterien und konkrete Fragen an die Tester, als Checkliste.
   - **Iterationen (zwei):** Pro Iteration eine These vorab, die falsch sein kann. Danach Platz für die Auswertung. Änderungen müssen auf eine Beobachtung zurückführbar sein.
   - **Feature-Docs für den Core Gameplay Loop:** Je Feature Ziel, Verhalten, Regeln, Randfälle, und ein Handover-Block für Code, Art und Audio.
   - **Level-Map (nur bei levelbasierten Spielen):** Grobe, annotierte Skizze mit Spielerpfad, Gegnerpositionen, Entscheidungspunkten und Ziel.

   ### B. Code
   - **Pipeline-Status:** Versionsverwaltung, Engine-Projekt, erzeugbare Builds. Jeder Punkt als Checkbox.
   - **Zugriff:** Nachweis, dass alle Teammitglieder auf die Versionsverwaltung zugreifen können (Name, Datum, Testmethode).
   - **Technologie:** Engine (z. B. Unity), Version, Plugins mit Begründung.
   - **Systemliste:** Vorläufige Liste der Systeme und Scripts des fertigen Spiels, je mit besonderer technischer Herausforderung (z. B. Shader, Levelgenerierung, Gegner-KI).

   ### C. Art
   - **Paper-Prototyp:** Lesbarkeit prüfen. Zustände und Aktionen müssen erkennbar sein. Prüfkriterium als Checkliste.
   - **Art-Pipeline:** Definiert und getestet, mit Schritten und Status.
   - **Art Direction:** Referenzen und Moodboard-Platzhalter mit kurzer Begründung je Referenz.

   ### D. Audio
   - **Feedback-Liste:** Aktionen, die Audio-Feedback brauchen, je mit Begründung.
   - **Pipeline:** Getestet, und alle Teammitglieder bekommen Audio-Änderungen in die Engine.
   - **Audio-Konzept:** Klangsprache und Referenzen.
   - **Phasenregel:** In dieser Phase nur Feedback-Sounds. Keine Atmo, keine Musik, kein Worldbuilding-Beiwerk. Ausnahme: Musik mit eindeutiger mechanischer Feedback-Rolle, diese ist zu begründen. Worldbuilding-Sounds sind erst im Polish erlaubt. Verstöße gegen diese Regel markierst du im Dokument.

3. **Als PDF erzeugen.** Nutze den pdf-Skill für Erstellung und Layout. Tabellen für Target Dynamics, Iterationen und Pipeline-Status, Checkboxen für Protokolle und Checklisten.
4. **Kurz übergeben:** Dateiname, Seitenzahl, und die drei offenen Fragen, die der Nutzer als Nächstes beantworten sollte. Nenne außerdem Abschnitte, die noch leer sind, und warum.

## Regeln

- Keine Floskeln, keine Füllabschnitte. Ein leerer Abschnitt wird als offene Frage markiert, nicht mit Platzhaltertext gefüllt.
- Jede Iteration braucht eine These, die falsch sein kann.
- Der Nutzer baut selbst. Liefere Struktur und Begründungen, keine fertigen Mechanik-Lösungen ohne Begründung.
- Prüfe Anforderungen gegen die Phase des Prototyps. Wenn etwas für diese Phase nicht erlaubt ist, sag es direkt.