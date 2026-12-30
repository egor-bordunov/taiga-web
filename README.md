# Taiga Website

Jekyll-Website mit dem Alembic-Theme für GitHub Pages. Deutsch ist die Standardsprache, Englisch und Russisch liegen unter /en/ und /ru/.

## Veröffentlichen

Die Dateien in das Repository `egor-bordunov/taiga-web` übernehmen. Unter **Settings → Pages** als Quelle **Deploy from a branch** wählen und den gewünschten Branch sowie **/(root)** auswählen. Die Einstellungen `url`, `baseurl` und `repository` in `_config.yml` bei einem anderen Repository anpassen.

## Lokal starten

Ruby und Bundler installieren, dann im Projektordner ausführen:

```sh
bundle install
bundle exec jekyll serve
```

Die lokale Adresse wird im Terminal angezeigt. Mit der aktuellen baseurl liegt die Seite unter `/taiga-web/`.

## Inhalte ergänzen

Kapitel sind Markdown-Dateien mit `layout: docs`, `section: docs`, `kind: chapter`, `lang`, `order` und einem eindeutigen `permalink`. Für Übersetzungen denselben `translation_key` verwenden. Updates und Tutorials nutzen `layout: entry`, `kind: entry`, `section: updates` oder `tutorials`, `lang`, `date_label` und `permalink`.

## Beiträge direkt auf der Website erstellen

Über „Beitrag erstellen“ öffnest du den Editor. Auf der Dokumentationsseite und den Übersichtsseiten für Updates und Tutorials gibt es zusätzlich einen passenden Erstellen-Button. Kapitel erscheinen nach dem nächsten erfolgreichen Pages-Build links in der Dokumentation, sortiert nach Kapitelnummer. Überschriften im Markdown werden als Unterpunkte angezeigt.

Wähle mindestens eine Sprache und trage Titel und Markdown-Inhalt ein. Die URL wird automatisch aus dem Titel gebildet. Bei Bedarf kannst du sie selbst festlegen. Zum Veröffentlichen brauchst du ein GitHub-Token mit Schreibzugriff auf die Repository-Inhalte. Das Token wird nicht dauerhaft gespeichert und beim Schließen des Editors entfernt. Die Dateien werden gemeinsam auf dem Standardbranch committed. GitHub Pages muss diesen Branch veröffentlichen. Bei parallelen Änderungen kann GitHub den Commit ablehnen. Versuche es dann erneut.


Die Suche wird beim Build aus den Seiten erzeugt und filtert nach Sprache. Der Download verlinkt derzeit den Quellcode dieser Website. Eigene Taiga-Releases können im jeweiligen Download-Kapitel verlinkt werden.


## Sprachwechsel

Der Sprachschalter öffnet die entsprechende Sprachversion. Für übersetzte Beiträge denselben `translation_key` verwenden. Ist ein Beitrag in der gewählten Sprache noch nicht vorhanden, führt der Schalter zur entsprechenden Bereichsübersicht. Übersetzungen werden im Editor eingegeben.
