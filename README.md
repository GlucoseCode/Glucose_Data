# GlucoseCode CGM-Dashboard

![WordPress Plugin](https://img.shields.io/badge/WordPress-Plugin-21759b) ![Version](https://img.shields.io/badge/Version-1.1.0-blue)

[Deutsch](#deutsch) | [English](#english)

## Deutsch

WordPress-Plugin, das einen CSV-Export aus LibreView als übersichtliches Dashboard darstellt. Die Datei wird im Browser gelesen. Das Plugin lädt sie nicht auf einen Server hoch und nutzt keine externen Bibliotheken.

### Funktionen

| Das zeigt das Dashboard |
|---|
| Zeit unter 70 und unter 54 mg/dL |
| Zeit in fünf Glukosebereichen |
| Mittelwert, GMI, Variationskoeffizient (CV) und Sensor-Aktivzeit |
| Glukoseprofil über 24 Stunden |
| Zeit im Zielbereich pro Tag |
| Insulin pro Tag im Monatsmittel (wenn Einträge vorhanden sind) |
| Zeitraum von 14, 30 oder 90 Tagen |
| Glassmorphism-Oberfläche für Desktop und Handy |

### Installation

1. Den Ordner `glucose-dashboard` als ZIP-Datei packen.
2. In WordPress unter *Plugins → Neues Plugin hinzufügen → Plugin hochladen* installieren und aktivieren.
3. Den Shortcode `[glucose_dashboard]` auf einer Seite einfügen.

### Einschränkungen

- Erkannt werden nur deutschsprachige LibreView-Exporte.
- Die Anzeige erfolgt in mg/dL. Die Umrechnung von mmol/L ist eingebaut, aber noch nicht mit einem echten Export getestet.
- Die Sensor-Aktivzeit zählt Viertelstunden mit mindestens einem Messwert und kann von LibreView abweichen.
- Das Insulinmittel berücksichtigt nur Tage mit Eintrag. Vergessene Einträge werden nicht erkannt.

### Datenschutz

> [!IMPORTANT]
> Andere Skripte deiner Website (Statistik, Werbung, weitere Plugins) liegen außerhalb dieses Plugins. Prüfe, was auf der Dashboard-Seite geladen wird. Lade niemals echte Exportdateien in dieses Repository hoch, sie enthalten Gesundheitsdaten.

### Medizinischer Hinweis

> [!WARNING]
> Dieses Projekt ist kein geprüftes Medizinprodukt und gibt keine Therapieempfehlungen. Triff Therapieentscheidungen mit deinem Diabetesteam. LibreView ist ein Angebot von Abbott. Dieses Projekt ist unabhängig davon.

---

## English

WordPress plugin that turns a LibreView CSV export into a clear dashboard. The file is read in the browser. The plugin does not upload it to a server and uses no external libraries. The user interface is in German.

### Features

| What the dashboard shows |
|---|
| Time below 70 and below 54 mg/dL |
| Time in five glucose ranges |
| Mean glucose, GMI, coefficient of variation (CV) and sensor active time |
| 24-hour glucose profile |
| Daily time in range |
| Monthly average of daily insulin (if entries exist) |
| Periods of 14, 30 or 90 days |
| Glassmorphism interface for desktop and mobile |

### Installation

1. Compress the `glucose-dashboard` folder into a ZIP file.
2. In WordPress, go to *Plugins → Add New Plugin → Upload Plugin*, install and activate it.
3. Add the shortcode `[glucose_dashboard]` to a page.

### Limitations

- Only German-language LibreView exports are recognised.
- Values are shown in mg/dL. Conversion from mmol/L is built in but not yet tested with a real export.
- Sensor active time counts quarter hours with at least one reading and may differ from LibreView.
- Insulin averages only include days with an entry. Missed entries are not detected.

### Privacy

> [!IMPORTANT]
> Other scripts on your website (analytics, ads, other plugins) are outside this plugin's control. Check what is loaded on the dashboard page. Never commit real export files to this repository, as they contain health data.

### Medical disclaimer

> [!WARNING]
> This project is not a certified medical device and gives no treatment advice. Make therapy decisions with your diabetes care team. LibreView is a service by Abbott. This project is independent of it.

---

## Quellen / References

- Battelino T. et al. (2019): Clinical Targets for Continuous Glucose Monitoring Data Interpretation. Diabetes Care. https://pmc.ncbi.nlm.nih.gov/articles/PMC6973648
- Bergenstal R. M. et al. (2018): Glucose Management Indicator (GMI). Diabetes Care. GMI (%) = 3.31 + 0.02392 × mean glucose (mg/dL), see https://pro.aace.com/cgm/toolkit/glossary
