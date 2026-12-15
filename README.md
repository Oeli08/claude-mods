# claude-mods

Meine eigenen Mods für Claude (Oberflächen-Erweiterungen). Alle Mods liegen in diesem einen Repository und werden über einen gemeinsamen Marketplace installiert.

## Mods

| Mod | Was er macht |
|---|---|
| `cache-status` | Zeigt über dem Eingabefeld, ob der Chat **hot** (Prompt-Cache lebt noch) oder **kalt** ist, die Restzeit als Countdown und eine Schätzung, was die nächste Nachricht kostet. Die Preise sind grobe Listenpreise und nur eine Schätzung. |

## Installation

Am Prompt einer Terminal-Session:

```
/plugin install cache-status --marketplace Oeli08/claude-mods
```

Aus einer Shell:

```
claude plugin install cache-status --marketplace Oeli08/claude-mods
```

In der Desktop-App, in der `/plugin` nicht läuft: Plus neben dem Eingabefeld, dann Plugins, Add marketplace mit `Oeli08/claude-mods`, dann Add plugin.

Updates holt man mit `claude plugin marketplace update oeli-mods`.

## Neuen Mod hinzufügen

1. Ordner `<mod-name>/` mit `.claude-plugin/plugin.json` und `hooks/` anlegen.
2. Eintrag in `.claude-plugin/marketplace.json` ergänzen (`"source": "./<mod-name>"`).
3. Committen und pushen.
