# NE2-T1M Breakout

> **ACHTUNG: Der USB-UART funktioniert ab Werk NICHT.** Die 3-Pad-Lötjumper **JP1 (TX) und JP2 (RX) sind im Auslieferungszustand OFFEN.** Erst wenn beide mit je einem Lötzinn-Tropfen gebrückt sind, ist der CH340C mit dem Modul verbunden: **1-2 = UART1 (Daten, Original-Ebyte-Firmware), 2-3 = UART0 (Flashen, mit Auto-Reset)**. Ohne Brücken liegt der Header J2 (RXD/TXD) direkt am Modul und ein externer MCU kann angeschlossen werden.

Breakout-Platine (JLC-Variante 40 x 55 mm, Handlöt-Variante 40 x 60 mm, 2 Lagen) für das Ebyte-Modul **NE2-T1M** (UART zu Ethernet, RJ45 integriert) mit USB-C-Stromversorgung und USB-UART-Wandler (CH340C). Entworfen mit [tscircuit](https://tscircuit.com).

| Bestückt (USB-Seite) | RJ45-Seite | Unterseite |
|---|---|---|
| ![3D bestückt, USB-Seite](docs/img/3d-usb.png) | ![3D bestückt, RJ45-Seite](docs/img/3d-front.png) | ![3D Unterseite](docs/img/3d-bottom.png) |

*3D-Rendering aus `npm run fab` (`scripts/render-3d.cjs`). Das NE2-T1M-Modell ist selbst erstellt (`assets/models/ne2-t1m/`, aus Datenblattmaßen und Produktfoto; der Hersteller stellt kein 3D-Modell bereit). Die Logos fehlen im 3D-Bild, weil sie erst nachträglich in die Gerber eingefügt werden.*

## Funktion

- USB-C (nur USB 2.0, 5,1 kΩ CC-Widerstände) -> PTC 500 mA -> AMS1117-3.3 -> 3,3 V für Modul und CH340C
- CH340C verbindet das Modul-UART (3,3 V) mit dem PC (virtueller COM-Port, 115200 8N1 Default)
- ESD-Schutz SRV05-4 (LCSC C7420376, SOT-23-6) an D+/D- (Kanäle 1 und 3, GND Pin 2, VBUS an Pin 5)
- Beide RJ45-LEDs sind aktiv-low über 200 Ω an 3V3 beschaltet (an STATE0/STATE1)
- Pull-ups 10 kΩ an BOOT, RST, EN, RELOAD; zusätzlich 1 µF (C103) von RST nach GND (Entprellung/Störfestigkeit; τ = 10 kΩ x 1 µF = 10 ms wie bei ESP32-Devkits, damit der Auto-Reset auch bei getrennt gesetztem DTR/RTS sicher wirkt)
- Auto-Reset: zwei NPN (Q301/Q302, MMBT3904) schalten aus DTR#/RTS# des CH340C die Module-Pins RST bzw. BOOT (GPIO0) nach Masse (esptool-Standardschaltung, keine Taster)
- Programmierheader J3 "PROG" (1x4, GND/TXD0/RXD0/BOOT) für einen externen USB-UART-Adapter
- Das Modul (U1) und die Stiftleisten (J2, J3) werden von Hand gelötet (nicht in BOM/CPL)

## Header J2 (1x10, 2,54 mm, links, Pin 1 oben)

| Pin | Name | Bedeutung |
|---|---|---|
| 1 | 5V OUT | 5 V nach PTC (V5), **nur AUSGANG** |
| 2 | 3V3 | 3,3 V (LDO-Ausgang) |
| 3 | GND | Masse |
| 4 | RXD | Modul-RXD (Pin 8, Eingang des Moduls) |
| 5 | TXD | Modul-TXD (Pin 9, Ausgang des Moduls) |
| 6 | RST | Reset (low-aktiv) |
| 7 | RELOAD | Werksreset (5-10 s low) |
| 8 | EN | HIGH = Vollduplex, LOW = Halbduplex (RS485-DE) |
| 9 | ST0 | STATE0 (10M-Link/Aktivität) |
| 10 | ST1 | STATE1 (100M-Link/Aktivität) |

**Pin 1 (5V OUT) ist nur ein Ausgang. Niemals 5 V in J2 einspeisen, solange USB angeschlossen ist** (Rückspeisung in den USB-Port/PTC, kein Verpolungs- oder Rückstromschutz).

RXD/TXD sind aus Sicht des **Moduls** beschriftet (RXD = Eingang des Moduls).

## Header J3 PROG (1x4, 2,54 mm, oben links, Pin 1 = GND links)

| Pin | Name | Bedeutung |
|---|---|---|
| 1 | GND | Masse |
| 2 | TXD0 | Modul-Pin 2 (TXD0, Ausgang, UART0 = Programmierschnittstelle), Netz `NE_TXD0` |
| 3 | RXD0 | Modul-Pin 1 (RXD0, Eingang, UART0), Netz `NE_RXD0` |
| 4 | BOOT | Modul-Pin 3 (BOOT/GPIO0) über R107 (1 kΩ), Netz `NE_BOOT_EXT` |

J3 wird von Hand gelötet (nicht in der JLC-BOM/CPL). Die Pinbelegung der Modulpins 1-3 (RXD0/TXD0/BOOT) stammt von <https://dk8.de/de/projects/ne2-t1m/>.

## Lötjumper JP1 / JP2 (3 Pads) und Flashen

JP1 und JP2 sind 3-Pad-Lötjumper und ab Werk **OFFEN**. Das mittlere Pad (2) liegt immer auf der CH340C-Seite, die äußeren Pads führen zu den beiden Modul-UARTs. Silkscreen: "U1" bzw. "U0" unter den äußeren Pads und die Legende "JP1/JP2: 1-2 = UART1 (Daten), 2-3 = UART0 (Flashen)".

| Jumper | Pad 2 (Mitte, CH340C) | Pad 1 (U1 = UART1) | Pad 3 (U0 = UART0) |
|---|---|---|---|
| **JP1 (TX)** | `CH_TXD_R` (CH340C TXD über R301 1 kΩ) | `NE_RXD` (Modul-Pin 8) | `NE_RXD0` (Modul-Pin 1) |
| **JP2 (RX)** | `CH_RXD` (CH340C RXD) | `NE_TXD` (Modul-Pin 9) | `NE_TXD0` (Modul-Pin 2) |

- **Offen (Werkszustand):** CH340C getrennt; J2 (RXD/TXD) für einen externen MCU frei.
- **1-2 = UART1 (Daten):** USB-UART am Daten-UART des Moduls (Original-Ebyte-Firmware, Konfiguration). Beide Jumper gleich stellen.
- **2-3 = UART0 (Flashen):** USB-UART am Programmier-UART (RXD0/TXD0). Beide Jumper gleich stellen. Mit Lötzinn überbrücken, bei Umstellen mit Entlötlitze trennen.

### Flashen (nach der Dokumentation von https://dk8.de/de/projects/ne2-t1m/)

**Mit externem Adapter an J3 (JP1/JP2 offen):** Adapter TX -> J3 RXD0, Adapter RX -> J3 TXD0, GND -> GND (3,3-V-Pegel!). BOOT während des Resets mit GND verbinden (J3 BOOT auf GND legen, Reset, dann loslassen). Der 1-kΩ-Widerstand R107 begrenzt dabei den Strom. **Der Reset liegt nicht an J3 (J3 hat keinen RST-Pin), sondern an J2 Pin 6 (RST): kurz nach GND legen.** **JP1/JP2 dürfen dabei nicht auf UART0 (Pads 2-3) gebrückt sein**, solange ein Adapter an J3 hängt: sonst treiben CH340C und Adapter gleichzeitig RXD0 (und TXD0 läuft doppelt).

**Über USB (CH340C):** JP1 und JP2 auf 2-3 (UART0) brücken, dann zum Beispiel
`esptool --chip esp32 --port COMx -b 115200 write_flash 0x0 firmware.bin`
(unter Linux z. B. `--port /dev/ttyUSB0`; ältere esptool-Versionen heißen `esptool.py`. Startadresse und Dateien laut Anleitung der jeweiligen Firmware, `0x0` ist nur ein Beispiel). Der Auto-Reset (Q301/Q302) setzt RST/BOOT automatisch, ein Taster ist nicht nötig. Zum Betrieb mit der Original-Ebyte-Firmware (Daten-UART) auf 1-2 (UART1) umlöten.

**Auto-Reset-Schaltung (esptool-Standard):** Q301: Basis über R302 (10 kΩ) an DTR#, Emitter an RTS#, Kollektor an `NE_RST`. Q302: Basis über R303 (10 kΩ) an RTS#, Emitter an DTR#, Kollektor an `NE_BOOT_EXT` (-> R107 -> Modul-BOOT). Die CH340C-Pins sind invertiert (DTR#/RTS# = low bei gesetztem Bit).

| DTR (Bit) | RTS (Bit) | Pin 13 DTR# | Pin 14 RTS# | Q301 (RST) | Q302 (BOOT) | Ergebnis |
|---|---|---|---|---|---|---|
| 0 | 0 | high | high | aus | aus | Normalbetrieb |
| 1 | 1 | low | low | aus | aus | Normalbetrieb |
| 0 | 1 | high | low | **ein** (Basis über Emitter) | aus | RST = low (Reset) |
| 1 | 0 | low | high | aus | **ein** | BOOT = low (Bootloader) |

Typische esptool-Sequenz (classic reset): esptool zieht zuerst EN nach low (DTR=0, RTS=1), setzt dann DTR=1/RTS=0 (EN wird losgelassen, während IO0 low gehalten wird: das Modul startet im Download-Modus) und zuletzt DTR=0 (IO0 loslassen). C103 (1 µF) hält EN beim Wechsel zwischen den beiden Schritten lange genug (10 ms) unten.

**BOOT-Pegel:** R101 (10 kΩ, Pull-up an Modul-Pin 3) und R107 (1 kΩ in Reihe zu J3/Q302) bilden beim Ziehen nach Masse einen Teiler: V(BOOT) = Vce(sat) + (3,3 V - Vce(sat)) x 1 kΩ / 11 kΩ, mit Vce(sat) ≈ 0,1 V rund **0,39 V** (< 0,8 V, sicher "low"). BOOT/GPIO0 ist zugleich der 50-MHz-RMII-Takteingang. Modul-Pin 3 liegt ca. 6,4 mm innerhalb des Modul-Courtyards; R101 und R107 sitzen deshalb direkt nebeneinander unmittelbar unter dem Courtyard. Gemessene Leiterbahnlänge Pin 3 -> R101 / -> R107: JLC-Variante 7,5 / 9,7 mm, Hand-Variante 8,4 / 10,4 mm (R101-R107 jeweils 2 mm). Das ist bei 50 MHz (λ/150 und mehr) unkritisch (nur geringe Zusatzlast von ca. 2 pF); kürzer geht es mit Bauteilen auf der Oberseite nicht.

**Hinweis (Auto-Reset immer aktiv):** Der Auto-Reset wirkt immer, solange der CH340C per USB verbunden ist, **unabhängig von der Stellung von JP1/JP2** (auch offen oder auf UART1). Ein Terminalprogramm, das DTR/RTS umschaltet, kann das Modul daher auch im Datenbetrieb (UART1) zurücksetzen oder in den Bootloader schicken. Terminalprogramme deshalb so einstellen, dass DTR und RTS inaktiv bleiben (oder beide gleich sind, dann sperren beide Transistoren). DTR#/RTS# wirken nur auf RST bzw. BOOT, nicht auf die Datenleitungen.

### OFFENE FRAGE (keine Designänderung)

dk8.de nennt Modul-Pin 14 (LED0+) als "3,3 V" und Pin 16 (LED1-) als "Masse". Falls das intern so verdrahtet ist, würde Pin 16 an STATE1 diesen Ausgang nach GND kurzschließen. **Vor der Bestellung an einem losen Modul Durchgang Pin 16 - Pin 10 (GND) und Pin 14 - Pin 11 (3V3) messen.**

## Bauen und exportieren

```bash
npm install
npm run build      # tsci build index.circuit.tsx (inkl. DRC, Autorouting)
npm run fab        # einmal bauen, dann: Pin-1-Check, Clearance-Check (>= 0,15 mm), Gerber-ZIP (Drill-Slots korrigiert, Logo + Silk-Strichbreite >= 0,15 mm eingefügt), JLC-BOM/CPL, SVG/PNG, 3D-Renderings
```

Ergebnisse:

- `fab/NE2-T1M-Breakout-gerbers.zip` – Gerber/Drill für JLCPCB (inkl. Logo, siehe unten)
- `fab/NE2-T1M-Breakout-BOM-JLC.csv`, `fab/NE2-T1M-Breakout-CPL-JLC.csv` – JLC-PCBA (nur Top, nur SMD)
- `docs/img/` – PCB- und Schaltplanbilder, 3D-Renderings (`3d-*.png`)

Der Lauf bricht ab, wenn ein Prüfschritt fehlschlägt (`scripts/verify-ic-orientation.mjs`, `scripts/check-clearance.mjs`, `scripts/fix-drill-slots.mjs`: erwartet 18 plattierte Slots, entfernt tscircuits eigene bom.csv/pick_and_place.csv aus dem ZIP).

Hinweise: Das Autorouting ist nicht vollständig deterministisch; nach Änderungen erneut bauen und DRC prüfen. 3D-Modell-Downloads (modelcdn.tscircuit.com) schlagen in gesperrten Netzen fehl, das ist unkritisch.

## Prüfungen

```bash
npm run check   # tscircuit-Skill-Kette: source, netlist, pin_specification, schematic-placement, placement (bricht bei Fehlern ab)
npm run fab     # führt zusätzlich `tsci check placement` aus und bricht bei Courtyard-Kollisionen ab
```

Nach dem Build (`dist/index/circuit.json`) zusätzlich: `npx tsci check shorts|pcb-style|routing-difficulty dist/index/circuit.json`. Verbleibende, bewusst akzeptierte Hinweise stehen in `docs/DECISIONS.md`. Der Schaltplan (`docs/img/schematic.png`) ist in die Abschnitte "USB & Power", "USB-UART", "NE2-T1M Module" und "Header & Jumpers" gegliedert.

## Handbestückungs-Variante

Zusätzlich zur JLC-PCBA-Variante (`index.circuit.tsx`) gibt es eine Platine zum **Selberlöten** (`hand.circuit.tsx`). Breite 40 mm, aber **60 mm hoch** (statt 55 mm): Auto-Reset (Q301/Q302, R302/R303) und die 3-Pad-Jumper passen mit 0805-Teilen nicht mehr in 55 mm, ohne dass Leiterbahnen den Logo-Bereich (freiliegendes Kupfer unten) kreuzen. Gleiche Modul-Position relativ zur Oberkante (U1), Header J2/J3 und Lötjumper JP1/JP2 (ab Werk offen), gleiches Logo. Die JLC-Variante und ihre Fertigungsdaten in `fab/` bleiben unverändert.

| Bestückt (USB-Seite) | RJ45-Seite |
|---|---|
| ![3D Handbestückung, USB-Seite](docs/img/hand-3d-usb.png) | ![3D Handbestückung, RJ45-Seite](docs/img/hand-3d-front.png) |

Unterschiede zur JLC-Variante:

- **Alle Widerstände/Kondensatoren in 0805** mit Handlöt-Pads (Raster 2,25 mm, Pad 1,5 x 1,6 mm statt 1,825 mm / 1,025 x 1,4 mm; tscircuits Footprinter hat keine Handlöt-Option, die Maße kommen aus `lib/placement.ts`). Die Teile liegen ca. 1 mm auseinander. Die Bauteilnamen der 0805-Teile stehen 0,8 mm klein jeweils über dem Teil (R301/C302 darunter, F1 rechts neben den Pads, D202 über D202); wo Vias oder Nachbarkonturen im Weg sind, sind sie um wenige Zehntelmillimeter seitlich versetzt (R201, R106, C102, D201-D203). Einige Texte (z. B. R201, R202, R106, C102, J2 "RXD") liegen teilweise über abgedeckten Vias; das ist unkritisch. Die Umrisse von Q301/Q302 berühren sich (Platzgründe), die Zuordnung ist über die Beschriftung eindeutig.
- **ESD diskret statt SRV05-4 (U2 entfällt):** D201/D202 = 2x H5VSD3B (C20615806, SOD-323, bidirektional) von USB_DP bzw. USB_DM nach GND, D203 = SMF5.0A (C19077497, SOD-123FL, **unidirektional**) mit **Kathode (Strich im Siebdruck) an VBUS**, Anode an GND. Alle drei sitzen direkt vor den USB-C-Pads.
- Neue Platzierung (0805 braucht mehr Platz): Pull-ups/LED-Widerstände in einer Reihe unter dem Modul und in einem Streifen rechts neben dem Modul, LDO-Block rechts unten.
- Titel auf der Unterseite: "NE2-T1M Breakout V0.1 HAND".

**Bestellen:** [`docs/BOM-HAND.md`](docs/BOM-HAND.md) (Tabelle) bzw. `fab/hand/NE2-T1M-Breakout-HAND-order-LCSC.csv` (alle LCSC-Teile inkl. USB-C, CH340C, AMS1117 und Stiftleiste J2, Bestellmenge inklusive Reserve von Passiven/Dioden: +10 %, mindestens +2; U1 = Ebyte NE2-T1M steht nur in der Markdown-Tabelle, nicht in der CSV). Gerber: `fab/hand/NE2-T1M-Breakout-HAND-gerbers.zip` (ohne SMT-Bestückung bestellen, keine CPL-Datei).

**Löt-Reihenfolge (niedrige Teile zuerst):**

1. Passive R/C (0805) und PTC F1, dann die SOD-Dioden D201-D203.
   - **D203 (SMF5.0A) ist gepolt:** Strich auf dem Bauteil = **Kathode** = **VBUS-Seite** = Balken im Siebdruck (Pad auf der Seite des Balkens). Vor dem Löten den Strich am Bauteil prüfen. Nach dem Löten (ohne USB-Kabel) **Diodentest zwischen VBUS und GND**: Rotes Prüfkabel an GND, schwarzes an VBUS = Durchlassrichtung (ca. 0,4-0,7 V, richtig herum); umgekehrt (Rot an VBUS) muss "OL"/gesperrt anzeigen. Zeigt Rot an VBUS Durchlass bzw. Durchgang, ist D203 verkehrt herum (oder VBUS/GND hat einen Kurzschluss): nicht an USB anstecken, erst beheben.
   - **D+/D- prüfen:** Die Pads von D201 (D+) und D202 (D-) liegen nur 0,52 mm auseinander. Nach dem Löten unter der Lupe auf Lötbrücken schauen und D+ gegen D- sowie beide gegen GND durchklingeln (kein Kurzschluss).
2. U3 (SOT-223), dann U4 (SOP-16, Pin 1 = Punkt im Siebdruck unten links)
3. USB-C J1 (siehe unten)
4. Zuletzt die bedrahteten Teile: Stiftleisten J2 (1x10, Pin 1 = "5V OUT" oben), J3 (1x4 PROG, Pin 1 = GND) und das Modul U1
5. JP1/JP2 nur mit einem Lötzinn-Tropfen brücken (1-2 = UART1 Daten, 2-3 = UART0 Flashen), wenn der USB-UART genutzt werden soll. Transistoren Q301/Q302 (SOT-23, MMBT3904, Pin 1 = Basis) vor den Widerständen löten.

**Der USB-C-Anschluss J1 ist das schwierigste Teil** (16 SMD-Pads mit 0,5 mm Raster plus 4 Schirmbeine). Mit viel Flussmittel und Drag-Soldering arbeiten (Spitze mit wenig Lot über die Pads ziehen, Brücken mit Entlötlitze entfernen); die vier Schirmbeine (THT) zuletzt verlöten. Danach unter Lupe/Mikroskop auf Brücken prüfen und VBUS, GND, CC1/CC2 sowie D+/D- durchmessen.

Bauen/Prüfen: `npm run build:hand`, `npm run check:hand` (Skill-Prüfkette), `npm run fab:hand` (Pin-1-Check U3/U4, Clearance-Check >= 0,15 mm, Logo-Bereichs-Check `scripts/check-logo-area.mjs`, Gerber mit 18 plattierten Slots, Logo, Bestellliste, `docs/img/hand-pcb.png`, `docs/img/hand-3d-*.png`). Akzeptierte Hinweise stehen in `docs/DECISIONS.md`.

## Weitere Dokumentation

`docs/SPEC.md` (Spezifikation), `docs/BOM.md` (Stückliste, Layout, CPL-Hinweise), `docs/BOM-HAND.md` (Bestellliste Handbestückung), `docs/WORKPACKAGES.md`, `docs/DECISIONS.md`, `docs/wp2-notes.md`, `docs/wp3-notes.md`.

## Vor der Fertigung prüfen

- Q301/Q302 (SOT-23, MMBT3904): im JLC-PCBA-Preview Pin 1 (Basis) gegen die Pad-Seite prüfen (Pin 1/2 auf einer Seite, Pin 3 allein auf der Gegenseite, im Footprint: Pin 3 links, Pin 1/2 rechts). Bei falscher Lage `ROTATION_OFFSET` in `scripts/make-jlc-bom-cpl.mjs` ergänzen, z. B. `{ C20526: 180 }`; ein falsch gedrehter Transistor macht den Auto-Reset funktionslos
- OFFENE FRAGE: Modulpins 14/16 (LED0+/LED1-) laut dk8.de "3,3 V"/"Masse": Durchgang Pin 16 - Pin 10 und Pin 14 - Pin 11 am losen Modul messen (siehe Abschnitt Lötjumper)

- Modul-Footprint 1:1 ausdrucken und gegen das reale Modul halten (siehe SPEC 4.6)
- USB-C-Buchse: Lage der Steckerfront relativ zur Platinenkante
- CPL-Rotationen im JLC-Preview (siehe `docs/BOM.md`); J1-Position (CPL nutzt den Footprint-Ursprung, tscircuits eigene Datei die Padmitte, 0,425 mm Unterschied)
- Masseflächen mit Thermal Reliefs (4 Stege à 0,3 mm) an allen GND-Durchsteckpads und SMD-GND-Pads; Leiterbahnbreiten der Leistungsnetze sind vom Autorouter bestimmt (0,2-0,3 mm, nur ca. 0,5 A nötig)

## Inbetriebnahme (erste Messungen)

- **Einmal messen:** Platine nur über J2 versorgen (3,3 V an Pin 2, USB abgesteckt): **RST (J2 Pin 6) und BOOT (Modul-Pin 3 bzw. J3 BOOT) müssen high sein.** Damit ist belegt, dass der CH340C ohne USB-Host DTR#/RTS# auf gleichem Pegel hält und Q301/Q302 gesperrt bleiben.
- Auto-Reset unter Windows testen (esptool classic reset); bei sporadisch fehlschlagendem Download Vorgang wiederholen oder mit J3 BOOT auf GND + J2 RST auf GND manuell starten.

## Logo und Beschriftung

- Logo (Schwan, 10 mm) auf **beiden Seiten**: oben als weißer Silkscreen rechts neben dem Modul, unten als **freiliegendes (verzinntes) Kupfer** auf der GND-Fläche (Lötstopp-Öffnung), spiegelverkehrt im Gerber, damit es von der Unterseite richtig lesbar ist. Quelle `assets/blackswan-logo.jpg`, verdickt auf >= 0,15 mm Linien/Lücken (`scripts/logo/make_logo.py` -> `assets/logo-silk.json`), eingefügt von `scripts/logo/apply-logo.mjs` (Teil von `npm run fab`).
- **Titel "NE2-T1M Breakout" und "v0.1" stehen jetzt unten** (Bottom-Silkscreen), nicht mehr oben.
- Gerber-Kontrollbilder: `docs/img/logo-top-silk.png`, `docs/img/logo-bottom.png` (Blick von unten), `docs/img/gerber-top.png`, `gerber-bottom.png`, `gerber-j2.png`, `gerber-jumpers.png` (erzeugt mit `scripts/logo/render_gerbers.py`). `docs/img/pcb.svg/png` enthalten das Top-Logo nur als Overlay und nicht die Bottom-Details.
- JP1/JP2 (3 Pads) haben Keepouts in den Lücken und über dem Jumper-Block auf der Unterseite (kein Kupfer/keine Leiterbahn dazwischen); die BOM führt C101 und C203 (22 µF, 0805) jetzt in einer Zeile.
