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

Über „Admin“ meldest du dich mit einem GitHub-Token an. Es wird ausschließlich das GitHub-Konto akzeptiert, dem das in `_config.yml` unter `repository` eingetragene Repository gehört. Der Token benötigt Zugriff auf dieses Repository mit der Berechtigung **Contents: Read and write**. Er wird direkt an die GitHub-API gesendet und nur im Arbeitsspeicher der geöffneten Seite gehalten. Beim Neuladen oder Wechseln der Seite musst du dich erneut anmelden. „Abmelden“ entfernt den Token aus dem Editor.

Nach der Anmeldung kannst du Dokumentation, Updates und Tutorials erstellen. Kapitel erscheinen nach dem nächsten erfolgreichen Pages-Build links in der Dokumentation, sortiert nach Kapitelnummer. Überschriften im Markdown werden als Unterpunkte angezeigt. Wähle mindestens eine Sprache und trage Titel und Markdown-Inhalt ein. Die URL wird automatisch aus dem Titel gebildet.

Die Dateien werden gemeinsam auf dem Standardbranch committed. GitHub Pages muss diesen Branch veröffentlichen. Bei parallelen Änderungen kann GitHub den Commit ablehnen. Versuche es dann erneut.

**Repository-Zugriff:** Die Website prüft die GitHub-Identität vor der Anmeldung und vor jedem Commit. Personen mit eigenem Schreibzugriff auf das Repository können weiterhin direkt über GitHub Dateien ändern. Wenn ausschließlich du Inhalte ändern sollst, prüfe unter **Settings → Collaborators** die Schreibberechtigungen und gegebenenfalls die Branch-Regeln. Die Website kann bestehende GitHub-Berechtigungen nicht entziehen.


Die Suche wird beim Build aus den Seiten erzeugt und filtert nach Sprache. Der Download verlinkt derzeit den Quellcode dieser Website. Eigene Taiga-Releases können im jeweiligen Download-Kapitel verlinkt werden.


## Sprachwechsel

Der Sprachschalter öffnet die entsprechende Sprachversion. Für übersetzte Beiträge denselben `translation_key` verwenden. Ist ein Beitrag in der gewählten Sprache noch nicht vorhanden, führt der Schalter zur entsprechenden Bereichsübersicht. Übersetzungen werden im Editor eingegeben.
