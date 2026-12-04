# NE2-T1M Breakout

> **ACHTUNG: Der USB-UART funktioniert ab Werk NICHT.** Die Lötjumper **JP1 (TX) und JP2 (RX) sind im Auslieferungszustand OFFEN.** Erst wenn beide mit je einem Lötzinn-Tropfen gebrückt sind, ist der CH340C mit dem Modul verbunden. Ohne Brücken liegt der Header J2 (RXD/TXD) direkt am Modul und ein externer MCU kann angeschlossen werden.

Breakout-Platine (40 x 55 mm, 2 Lagen) für das Ebyte-Modul **NE2-T1M** (UART zu Ethernet, RJ45 integriert) mit USB-C-Stromversorgung und USB-UART-Wandler (CH340C). Entworfen mit [tscircuit](https://tscircuit.com).

| Bestückt (USB-Seite) | RJ45-Seite | Unterseite |
|---|---|---|
| ![3D bestückt, USB-Seite](docs/img/3d-usb.png) | ![3D bestückt, RJ45-Seite](docs/img/3d-front.png) | ![3D Unterseite](docs/img/3d-bottom.png) |

*3D-Rendering aus `npm run fab` (`scripts/render-3d.cjs`). Das NE2-T1M-Modell ist selbst erstellt (`assets/models/ne2-t1m/`, aus Datenblattmaßen und Produktfoto; der Hersteller stellt kein 3D-Modell bereit). Die Logos fehlen im 3D-Bild, weil sie erst nachträglich in die Gerber eingefügt werden.*

## Funktion

- USB-C (nur USB 2.0, 5,1 kΩ CC-Widerstände) -> PTC 500 mA -> AMS1117-3.3 -> 3,3 V für Modul und CH340C
- CH340C verbindet das Modul-UART (3,3 V) mit dem PC (virtueller COM-Port, 115200 8N1 Default)
- ESD-Schutz SRV05-4 (LCSC C7420376, SOT-23-6) an D+/D- (Kanäle 1 und 3, GND Pin 2, VBUS an Pin 5)
- Beide RJ45-LEDs sind aktiv-low über 200 Ω an 3V3 beschaltet (an STATE0/STATE1)
- Pull-ups 10 kΩ an BOOT, RST, EN, RELOAD; zusätzlich 100 nF (C103) von RST nach GND (Entprellung/Störfestigkeit)
- Das Modul (U1) und die Stiftleiste (J2) werden von Hand gelötet (nicht in BOM/CPL)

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

## Lötjumper JP1 / JP2

JP1 und JP2 sind echte 2-Pad-Lötjumper und ab Werk **OFFEN** (nicht gebrückt):

- **JP1 (TX)**: CH340C TXD -> R301 (1 kΩ) -> JP1 -> Modul RXD (Pin 8). Netze: `CH_TXD_R` | `NE_RXD`
- **JP2 (RX)**: Modul TXD (Pin 9) -> JP2 -> CH340C RXD. Netze: `NE_TXD` | `CH_RXD`

Siebdruck: "JP1 TX / JP2 RX – bridge = USB, open = ext. MCU".

- **USB-UART nutzen**: JP1 **und** JP2 mit Lötzinn brücken.
- **Externer MCU an J2**: JP1 und JP2 offen lassen (so sind CH340C und MCU nie gleichzeitig am Modul).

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

## Weitere Dokumentation

`docs/SPEC.md` (Spezifikation), `docs/BOM.md` (Stückliste, Layout, CPL-Hinweise), `docs/WORKPACKAGES.md`, `docs/DECISIONS.md`, `docs/wp2-notes.md`, `docs/wp3-notes.md`.

## Vor der Fertigung prüfen

- Modul-Footprint 1:1 ausdrucken und gegen das reale Modul halten (siehe SPEC 4.6)
- USB-C-Buchse: Lage der Steckerfront relativ zur Platinenkante
- CPL-Rotationen im JLC-Preview (siehe `docs/BOM.md`); J1-Position (CPL nutzt den Footprint-Ursprung, tscircuits eigene Datei die Padmitte, 0,425 mm Unterschied)
- Masseflächen mit Thermal Reliefs (4 Stege à 0,3 mm) an allen GND-Durchsteckpads und SMD-GND-Pads; Leiterbahnbreiten der Leistungsnetze sind vom Autorouter bestimmt (0,2-0,3 mm, nur ca. 0,5 A nötig)

## Logo und Beschriftung

- Logo (Schwan, 10 mm) auf **beiden Seiten**: oben als weißer Silkscreen rechts neben dem Modul, unten als **freiliegendes (verzinntes) Kupfer** auf der GND-Fläche (Lötstopp-Öffnung), spiegelverkehrt im Gerber, damit es von der Unterseite richtig lesbar ist. Quelle `assets/blackswan-logo.jpg`, verdickt auf >= 0,15 mm Linien/Lücken (`scripts/logo/make_logo.py` -> `assets/logo-silk.json`), eingefügt von `scripts/logo/apply-logo.mjs` (Teil von `npm run fab`).
- **Titel "NE2-T1M Breakout" und "v0.1" stehen jetzt unten** (Bottom-Silkscreen), nicht mehr oben.
- Gerber-Kontrollbilder: `docs/img/logo-top-silk.png`, `docs/img/logo-bottom.png` (Blick von unten), `docs/img/gerber-top.png`, `gerber-bottom.png`, `gerber-j2.png`, `gerber-jumpers.png` (erzeugt mit `scripts/logo/render_gerbers.py`). `docs/img/pcb.svg/png` enthalten das Top-Logo nur als Overlay und nicht die Bottom-Details.
- JP1/JP2 haben Keepouts in den Lücken (kein Kupfer/keine Leiterbahn dazwischen); die BOM führt C101 und C203 (22 µF, 0805) jetzt in einer Zeile.
