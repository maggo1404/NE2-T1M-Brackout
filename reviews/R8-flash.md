# R8 Review: Flashen per USB (WP11), HEAD 61fa153

Reviewer: unabhaengig, Stand der Dateien in `dist/*/circuit.json`, `fab/` (Zeitstempel 05:50/05:52, vor dem Commit 05:54, Quellen unveraendert).

## Verdikt

| Variante | Verdikt | Begruendung |
|---|---|---|
| JLC (index, 40x55) | **bedingt Go** | Netzliste, Auto-Reset, BOM/CPL, Fab-Checks in Ordnung. Vor Bestellung: Q301/Q302-Rotation in der JLC-Vorschau pruefen (F1), README-Esptool-Sequenz korrigieren (F2). |
| Hand (40x60) | **bedingt Go** | Elektrisch wie JLC, Fab-/Bestelllisten korrekt. Nur README-Korrektur (F2) und kosmetische Legende. |

Kein Blocker auf Hardware-Ebene gefunden.

## Belege (Kurzfassung)

1. **Netzliste (beide Builds identisch, aus circuit.json extrahiert)**
   - CH340C: pin2 TXD -> R301 -> `CH_TXD_R` -> JP1.2; pin3 RXD = `CH_RXD` = JP2.2; pin13 DTR# = `CH_DTR`; pin14 RTS# = `CH_RTS`. Pinout gegen jlc_get_pinout C84681 geprueft (2 TXD, 3 RXD, 13 DTR#, 14 RTS#): stimmt.
   - MMBT3904 C20526 laut jlc_get_pinout: 1 B, 2 E, 3 C. Footprint: Pad 1/2 auf einer Seite, Pad 3 gegenueberliegend, `verify-ic-orientation` ok (Q301:3, Q302:3 gegen den Uhrzeigersinn).
   - Q301: B <- R302 10k <- DTR#; E = RTS#; C = `NE_RST` (U1 pin 4, C103, R102, J2 RST). Q302: B <- R303 <- RTS#; E = DTR#; C = `NE_BOOT_EXT` (R107.2, J3 BOOT). Entspricht der Vorgabe.
   - JP1: 1 `NE_RXD` (U1 pin 8), 2 `CH_TXD_R`, 3 `NE_RXD0` (U1 pin 1). JP2: 1 `NE_TXD` (pin 9), 2 `CH_RXD`, 3 `NE_TXD0` (pin 2). Richtung korrekt, die drei Pads liegen auf getrennten Netzen.
   - J3: 1 GND, 2 TXD0 (`NE_TXD0`), 3 RXD0 (`NE_RXD0`), 4 BOOT (`NE_BOOT_EXT`); Pad-Reihenfolge und Silkscreen (GND TXD0 RXD0 BOOT) stimmen. Beschriftung aus Modulsicht, README erklaert die Kreuzung korrekt (Adapter TX -> RXD0).
   - Wahrheitstabelle (CH340-Ausgaenge invertiert): Q301 leitet nur bei DTR# high und RTS# low, also DTR=0/RTS=1: EN low. Q302 nur bei RTS# high und DTR# low, also DTR=1/RTS=0: IO0 low. DTR=RTS: beide aus. Das ist die klassische esptool-Zuordnung (Reset: DTR=0,RTS=1; Bootloader: DTR=1,RTS=0). README-Tabelle ist korrekt.
2. **Elektrik**
   - BOOT low: Vce(sat) 0.1 V + 3.2 V x 1k/11k = 0.39 V < VIL (0.25 x VDD = 0.83 V). Mit J3-BOOT direkt auf GND 0.30 V. OK. Q-Basisstrom (3.3-0.7)/10k = 0.26 mA, Kollektorstrom 0.3 mA: Saettigung sicher.
   - Stub NE_BOOT (gemessen aus circuit.json): JLC: Pin 3 -> R101 7.5 mm (top), R101 -> R107 10.75 mm (2 Vias); gesamt ca. 18 mm. Hand: Pin 3 -> R101 12.4 mm (1 Via), R101 -> R107 2.9 mm; gesamt ca. 15 mm. R101 und R107 liegen also in beiden Layouts NICHT am Pin 3 (README/Quellkommentar behaupten das, DECISIONS.md nennt es fuer R107 ehrlich). Bei 50 MHz und 15-18 mm (lambda/150) ist das kein Signalintegritaetsproblem, nur etwas EMI/Last (ca. 2 pF); die 1-k-Isolation von Q302/J3 funktioniert.
   - Ohne USB, Versorgung ueber J2: CH340C haengt an V3V3 (pin 4 und 16). DTR#/RTS# sind im Ruhezustand beide high bzw. gleich, dann sind beide Transistoren aus (Vbe = 0). Nicht vom Datenblatt verifiziert, siehe F5. JP offen: Q301/Q302 bleiben aktiv, wirken nur auf RST/BOOT; kein Datenpfad betroffen.
   - C103 100 nF + R102 10k: tau = 1 ms, Entladung durch Q301 in us, Reset-Pulse von esptool (>= 100 ms) reichen weit. Siehe F4 zum Freigabe-Rennen.
3. **Loetjumper**: Footprint `solderjumper3_p1.6_pw1.0_ph1.5` (Pads 1.0 x 1.5, Luecke 0.6 mm). Per Raster-Test (0.05 mm) auf beiden circuit.json: in den Luecken und auf der Unterseite unter dem Block kein Kupfer (weder Trace, Via noch Pour), 0/2520 Samples je Jumper und Lage. Keepouts wirken. U1/U0 unter den aeusseren Pads in beiden Varianten, linkes Pad = Pad 1 = U1 = UART1, rechtes = U0 = UART0, stimmt mit der Netzliste. Die erste U1/U0-Zeile liegt exakt mittig zwischen JP1 und JP2 (JLC 1.9 mm, Hand 1.7 mm); wegen der identischen zweiten Zeile unter JP2 verkraftbar (F7).
4. **Fab**: `check-clearance` beide OK (min. 0.200 mm). `verify-ic-orientation` beide OK. `check-logo-area` Hand OK. `tsci check placement` beide 0 Fehler / 0 Warnungen. `tsci check shorts` beide "No shorts detected". Gerber-ZIPs: je 18 G85-Einzeilen-Slots, kein bom/pnp/F_Fab, Logo (Silk-Polygone "24 polygons, 10 mm logo", B_Mask-Logo) in beiden vorhanden, Edge_Cuts 40x55 bzw. 40x60.
5. **BOM/CPL**: JLC-BOM enthaelt Q301,Q302 (C20526), R302/R303 in der 10k-Zeile (C25804), R107 in der 1k-Zeile (C21190, zusammen mit R301); CPL-Positionen und Rotationen stimmen mit circuit.json ueberein (Q 11.6/2.4 und 15.6/2.4 Rot 0, R302 11.6/-0.2, R303 15.6/-0.2, R107 -7.9/-7.4 Rot 90). J1 (SMD) ist enthalten; J2, J3, U1, JP1, JP2 fehlen korrekt. Hand-Liste: Q 2+2, R 10k 6+2, R 1k 2+2, J3 C2691448, Zaehlung korrekt. C2691448 per pcbparts: "PZ254V-11-04P", Stiftleiste 1x4, 2.54 mm, gerade, THT, Lager 819k. OK.
6. **Silkscreen**: siehe F6/F7.
7. **README**: Tabellen konsistent, JP-Belegung und Adapter-Verdrahtung korrekt, aber Esptool-Sequenz falsch (F2).

## Befunde

| # | Schwere | Variante | Befund | Fix |
|---|---|---|---|---|
| F1 | mittel | JLC | CPL-Rotation Q301/Q302 = 0 (ROTATION_OFFSET leer) ist nicht belegt. Footprint hat Pad 1/2 rechts, Pad 3 links; JLC-Bibliothek fuer SOT-23 kann abweichen. Falsch gedreht = Transistor funktionslos. Das README (Z. 162) erwaehnt die Pruefung nur allgemein. | In der JLC-PCBA-Vorschau Q301/Q302 pruefen (Pin 1 / Basis-Seite); ggf. `ROTATION_OFFSET = { C20526: 180 }` oder 90/270. In `docs/BOM.md` die Pruefung fuer Q ausdruecklich nennen. |
| F2 | mittel (Doku, kann zum Fehlverhalten fuehren) | beide | README Z. 84: "Typische esptool-Sequenz: DTR=1/RTS=0 (BOOT low), dann DTR=0/RTS=1 (Reset), dann beide 0" ist falsch: BOOT wird beim Reset wieder losgelassen, das Modul startet normal. Richtig (esptool classic): DTR=0,RTS=1 (Reset, IO0 high) -> DTR=1,RTS=0 (EN high, IO0 low) -> DTR=0 (IO0 los). Ausserdem steht dort der Satz "Die Zuordnung im Auftragstext war vertauscht": interne Bemerkung, gehoert nicht ins README. | Sequenz ersetzen, Bemerkung streichen. Tabelle selbst bleibt. |
| F3 | niedrig | beide | README/Quellkommentar: "R107 nah am Pin 3 / R101 direkt am Pin" ist falsch (Stub 15-18 mm, siehe oben). | Text anpassen ("R101/R107 liegen 7-12 mm vom Pin, bei 50 MHz unkritisch") oder bei der naechsten Layoutrunde R101/R107 am Pin 3 platzieren. |
| F4 | niedrig bis mittel | beide | Reset-Freigabe-Rennen: Esptool "classic reset" (Windows, aeltere Versionen) setzt DTR und RTS getrennt. Zwischenzustand DTR=1/RTS=1 laesst beide Transistoren sperren, EN steigt mit tau = 1 ms (R102/C103), IO0 wird erst mit dem naechsten USB-Request (>= 1 ms) auf low gezogen. Bei langsamer Folge bootet das Modul normal und der Download scheitert sporadisch. Linux/Unix-Tight-Reset (atomar) ist unkritisch. | Nach Bestueckung auf Windows testen; Abhilfe C103 auf 1 uF (dann tau 10 ms) oder README-Hinweis auf Wiederholung/Taster-Alternative (J3 BOOT auf GND + J2 RST auf GND). |
| F5 | niedrig | beide | Ruhepegel DTR#/RTS# des CH340C bei Spannung ohne USB-Host nicht aus dem Datenblatt belegt. Bei gleichem Pegel sind beide Transistoren aus; ein Unterschied wuerde RST/BOOT ziehen. Dev-Boards (gleiche Schaltung) laufen so. | Beim ersten Aufbau messen: V3V3 ueber J2, USB abgesteckt, NE_RST und NE_BOOT_EXT duerfen nicht low sein. |
| F6 | niedrig | beide | README Z. 88: Hinweis nennt Auto-Reset nur "bei UART0-Betrieb", der zweite Satz sagt dann, dass DTR/RTS auch bei UART1 auf RST/BOOT wirken. Das ist widerspruechlich und relevant: ein Terminalprogramm, das nur eine der Leitungen setzt, resettet das Modul auch im Daten-Betrieb. | Klarstellen: Reset/BOOT-Wirkung besteht immer, solange USB und CH340C aktiv sind (unabhaengig von JP); Terminal ohne DTR/RTS-Toggle (oder beide aus) benutzen. Ausserdem beim Flashen mit externem Adapter ergaenzen: "Reset ueber J2 RST nach GND" (J3 hat keinen RST-Pin). Hinweis: JP2-3/JP1-3 nicht zusammen mit einem Adapter an J3 benutzen (Konflikt TXD0/RXD0). |
| F7 | niedrig (kosmetisch) | Hand | Legende Zeile 3 ("offen = ext. MCU") liegt 0.45 mm ueber JP1; im Bild beruehrt sie die JP1-Pads. U1/U0-Zeile zwischen JP1 und JP2 liegt mittig (1.7 mm), Zuordnung nur ueber die zweite Zeile erkennbar. Silk auf Loetpads wird vom Hersteller entfernt, Lesbarkeit leidet. | Legende 0.5 mm nach oben schieben oder Zeilenabstand verkleinern. Optional "U1/U0" unter JP1 durch "JP1" und "JP2" an die Pad-Zeilen koppeln. |
| F8 | niedrig (kosmetisch) | beide | Beschriftungen ueber abgedeckten Vias (Maske zeigt keine Via-Oeffnung, F_Mask nur 8.9 KB): ST1, JP1, U1, BOOT, R101-R105, C202, R107 (Hand). Nur optisch, kein Fertigungsproblem. Relevanter: JLC R105/R103/C103-Labels ueberlagern sich im 0603-Streifen (nicht eindeutig zuordenbar), R303-Label vom Via angeschnitten, Q301/Q302-Beschriftung eng neben den Umrissen. Hand: R107-Label kreuzt Silklinie, Q-Umrisse ueberlappen. | Nicht blockierend. Fuer Handbestueckung R-/C-Labels der JLC-Platine nicht relevant (Maschinenbestueckung); bei Hand optional nachziehen. |
| F9 | info | beide | R301 1k nur auf dem TX-Pfad; RX-Pfad vom Modul zum CH340C ohne Reihenwiderstand (unkritisch, da CH340C-Eingang). Flashbefehl im README (`esptool.py --chip esp32 ... write_flash 0x0 firmware.bin`) ist plausibel; `esptool` (v5) heisst nicht mehr `esptool.py`, beides funktioniert vorerst. Adresse laut Firmware-Anleitung pruefen. | Optional `esptool` statt `esptool.py`, Baudrate `-b 115200` nennen. |

## Empfehlung vor Bestellung

1. F2 korrigieren (README).
2. JLC: F1 in der PCBA-Vorschau abhaken.
3. Nach dem Aufbau: F5 messen, F4 unter Windows testen.
