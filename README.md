# EZ-Monatsfilter für mobile.de

Diese Chromium-Erweiterung ergänzt die deutschsprachige Filterleiste bei mobile.de um **Ab Monat**. Wählst du unter **Erstzulassung** das Von-Jahr **2023** und den Monat **November**, erscheint ein Auto mit EZ 10/2023 nicht mehr. Autos mit EZ 11/2023 oder später bleiben sichtbar.

## Installation

1. Die [Erweiterung als ZIP herunterladen](https://github.com/Xploder/mobile-ez-monatsfilter/releases/latest) und in einen dauerhaften Ordner entpacken.
2. In Chrome `chrome://extensions`, in Edge `edge://extensions` oder in Brave `brave://extensions` öffnen und den **Entwicklermodus** aktivieren.
3. **Entpackte Erweiterung laden** wählen und den Ordner mit der `manifest.json` auswählen.
4. Eine geöffnete mobile.de-Suchergebnisseite neu laden.

## Verwendung

Der gewählte Monat gilt einschließlich und bleibt beim Blättern im selben Tab erhalten. Mit **Beliebig** zeigst du wieder alle Inserate an. Ein Wechsel des Von-Jahres setzt die Monatsauswahl zurück.

Der Filter arbeitet lokal mit den erkannten Inseratskarten der jeweiligen Ergebnisseite. Er zeigt an, wie viele davon sichtbar sind. Karten ohne eindeutige EZ werden bei aktivem Filter ausgeblendet und separat gezählt. Auch nach einer leeren Seite können weitere Seiten passende Fahrzeuge enthalten. Die Gesamtzahl und die gespeicherten Suchaufträge bei mobile.de beziehen sich weiterhin auf die Jahressuche.

Die Erweiterung sendet keine Daten und benötigt keinen API-Schlüssel. Jahr und Monat liegen im Sitzungsspeicher des Tabs.

## Teststand

Version 1.0.0 wurde mit 18 Prüfungen an einer nachgebildeten Ergebnisseite getestet. Die Einbindung in die Live-Suche konnte bei Veröffentlichung wegen einer Zugriffssperre nicht verifiziert werden.
