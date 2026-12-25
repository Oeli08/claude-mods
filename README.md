# claude-mods

Meine eigenen Mods (Oberflächen-Erweiterungen) und Skills für Claude. Alle liegen in diesem einen Repository und werden über einen gemeinsamen Marketplace installiert.

## Mods

| Mod | Was er macht |
|---|---|
| `show-skills` | Der Befehl `/showSkills` listet die verfügbaren Skills nach Herkunft (Projekt, Eigene, Claude-Konto, Plugins, Eingebaut). Die Ausgabe geht nicht an das Modell und verbraucht keine Tokens. Installation wie unten, mit `show-skills` statt `cache-status`. |
| `cache-status` | Zeigt über dem Eingabefeld, ob der Chat **hot** (Prompt-Cache lebt noch) oder **kalt** ist, die Restzeit als Countdown und eine Schätzung, was die nächste Nachricht kostet. Die Preise sind grobe Listenpreise und nur eine Schätzung. Rechts in der Zeile sitzt der Knopf **♻ Keepalive** (lila = an, grau = aus, Standard: aus): Er hält den Cache einer Session mit einem kleinen Ping kurz vor Ablauf warm und schaltet sich bei kaltem Cache, bei Fehlern oder wenn ein Ping den Cache nicht verlängert hat selbst aus. Der Knopf **×6** daneben stellt ein, wie viele Pings je Pause höchstens laufen (1, 3, 6, 9 oder 12, Standard 6); mit deiner nächsten Nachricht beginnt die Zählung neu. **Keepalive ist experimentell:** ob ein Ping den Cache wirklich verlängert, ist noch nicht bestätigt. Ein Ping kostet etwa das 0,1-Fache des Eingabepreises des Chats, bei Abo zählt er gegen das Limit. |

## Skills

Alle Skills stecken im Plugin `oeli-skills` und gelten nach der Installation in jedem Projekt.

| Skill | Was er macht |
|---|---|
| `notizen-zu-spec` | Macht aus Fotos von Notizbuch-Seiten oder getippten Stichpunkten das Gerüst einer Spezifikation als Markdown-Datei, mit Kästchen zum Abhaken und offenen Fragen. Legt dazu eine `Workflow.md` mit den Schritten bis zur fertigen Version ins Projekt (Vorlage: `workflow.md` im Skill-Ordner). |
| `prototyp-spec-pdf` | Macht aus einer Spielidee eine Prototyp-Spezifikation als PDF, mit Design-, Code-, Art- und Audio-Anforderungen. Braucht für das PDF den pdf-Skill. |

```
claude plugin marketplace add Oeli08/claude-mods
claude plugin install oeli-skills@oeli-mods
```

## Installation

Funktioniert in jeder Version, in zwei Schritten aus einer Shell:

```
claude plugin marketplace add Oeli08/claude-mods
claude plugin install cache-status@oeli-mods
```

Kürzer, in neueren Versionen (Option `--marketplace` nötig, bei älteren kommt `unknown option '--marketplace'`):

```
claude plugin install cache-status --marketplace Oeli08/claude-mods
```

Am Prompt einer Terminal-Session:

```
/plugin install cache-status --marketplace Oeli08/claude-mods
```

In der Desktop-App, in der `/plugin` nicht läuft: Plus neben dem Eingabefeld, dann Plugins, Add marketplace mit `Oeli08/claude-mods`, dann Add plugin.

Updates holt man mit `claude plugin marketplace update oeli-mods`.

## Neuen Mod hinzufügen

1. Ordner `<mod-name>/` mit `.claude-plugin/plugin.json` und `hooks/` anlegen.
2. Eintrag in `.claude-plugin/marketplace.json` ergänzen (`"source": "./<mod-name>"`).
3. Committen und pushen.

## Neuen Skill hinzufügen

1. Ordner `oeli-skills/skills/<skill-name>/` mit `SKILL.md` anlegen.
2. `version` in `oeli-skills/.claude-plugin/plugin.json` erhöhen, sonst bekommen andere Geräte das Update nicht.
3. Committen und pushen.
