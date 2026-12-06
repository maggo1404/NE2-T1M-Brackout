# BOM und Platzierung (Stand v0.1)

Platine: 40 x 55 mm, 2 Lagen, 1,6 mm FR-4, Ecken R 2 mm. Quelle: `index.circuit.tsx`, Erzeugung der JLC-Dateien: `scripts/make-jlc-bom-cpl.mjs` (-> `fab/NE2-T1M-Breakout-BOM-JLC.csv`, `fab/NE2-T1M-Breakout-CPL-JLC.csv`).

## Stückliste

| Ref | Wert | Footprint | LCSC | Basic/Extended | von JLC bestückt |
|---|---|---|---|---|---|
| U1 | Ebyte NE2-T1M (Modul, THT) | eigener Footprint (`lib/NE2T1M.tsx`) | – | – | nein (Handlötung) |
| J1 | USB-C 16P Buchse (TYPE-C-31-M-12) | jlcpcb:C165948 | C165948 | Extended | ja |
| J2 | Stiftleiste 1x10, 2,54 mm | THT | – | – | nein (Handlötung) |
| J3 | Stiftleiste 1x4 PROG (GND, TXD0, RXD0, BOOT), 2,54 mm | pinrow4_p2.54_id1.0_od1.5_cyw9.8_cyh2.2 (THT) | (C2691448) | – | nein (Handlötung, per Name aus BOM/CPL) |
| JP1, JP2 | Lötjumper **3-Pad** (1-2 UART1, 2-3 UART0), **offen** (ab Werk nicht gebrückt) | solderjumper3_p1.6_pw1.0_ph1.5 | – | – | nein (vom Nutzer gebrückt) |
| Q301, Q302 | MMBT3904 NPN (Auto-Reset), Pin 1 B, 2 E, 3 C | SOT-23 (jlcpcb:C20526) | C20526 | Basic | ja |
| U2 | SRV05-4 (ESD, 4 Kanäle; genutzt Pin 1/3) | jlcpcb:C7420376 | C7420376 | **Preferred** (kein Extended-Aufschlag) | ja |
| U3 | AMS1117-3.3 | SOT-223 | C6186 | Basic | ja |
| U4 | CH340C | jlcpcb:C84681 (Pin 1 unten links, gegen den Uhrzeigersinn) | C84681 | Extended | ja |
| F1 | PTC 500 mA hold, 6 V | 0805 | C269104 | Extended | ja |
| R101-R104, R302, R303 | 10 kΩ (R302/R303: Basis-Widerstände Auto-Reset) | 0603 | C25804 | Basic | ja |
| R105, R106 | 200 Ω | 0603 | C8218 | Basic | ja |
| R201, R202 | 5,1 kΩ | 0603 | C23186 | Basic | ja |
| R107, R301 | 1 kΩ (R107: BOOT in Reihe, R301: CH340C TX) | 0603 | C21190 | Basic | ja |
| C101, C203 | 22 µF | 0805 | C45783 | Basic | ja |
| C201 | 10 µF | 0805 | C15850 | Basic | ja |
| C102, C202, C204, C301, C302 | 100 nF | 0603 | C14663 | Basic | ja |
| C103 | 1 µF 50 V X5R (RST nach GND, τ = 10 ms; Samsung CL10A105KB8NNNC) | 0603 | C15849 | Basic | ja |
| H1-H4 | M3-Loch Ø 3,2 mm (NPTH) | – | – | – | – |

Basic/Extended-Angaben für R-/C-Werte stammen aus den Notizen WP1-WP3 (Stand JLC-Snapshot 2026-12-01) und sind vor der Bestellung im JLC-Parts-Browser zu bestätigen. 3 Extended-Typen: J1 (USB-C), U4 (CH340C), F1 (PTC). U2 SRV05-4 ist JLC Preferred.

## Layout

WP11 (JLC): JP1 (-16,8 / -13,2) und JP2 (-16,8 / -17,0) 3-Pad, Beschriftung "U1"/"U0" unter den äußeren Pads, Legende unten; Q301/Q302 (11,6 / 2,4) und (15,6 / 2,4), R302/R303 darunter im Streifen rechts unter dem Logo; R107 (-3,2 / -7,4, 270°) direkt neben R101 (-1,0 / -7,4), R105 dafür bei (-7,9 / -7,4); Stub Modul-Pin 3 -> R101 7,5 mm, -> R107 9,7 mm (Pin 3 liegt 6,4 mm im Courtyard); J3 (-14,7 / 17,6) waagerecht oben links neben dem Modul. Keepouts: Lücken 0,6 x 2,1 mm, Pad-Streifen 4,6 x 2,2 mm, unten Jumper-Block 4,8 x 6,0 mm. Platine bleibt 40 x 55 mm.

- Rastermaß: Ursprung = Platinenmitte. Platine x in [-20, +20], y in [-27,5, +27,5].
- **Obere Kante (RJ45):** U1 bei (0, +7,72). Die RJ45-Front liegt 0,25 mm *hinter* der Kante (Courtyard = Gehäuse + 0,25 mm muss auf der Platine liegen, sonst Platzierungs-DRC-Fehler), Modul mittig, Pins/Lötaugen im Bereich y = +1,2 … -4,1. Unter dem Modulkörper (y > -5,0) befinden sich nur Leiterbahnen/Vias, keine Bauteile.
- **Untere Kante (USB-C):** J1 bei (4, -21,88), Öffnung zeigt nach -Y, Schirm-Silkscreen endet bei y = -27,4 (Kante -27,5). Maß Kante-zu-Ursprung 5,62 mm (WP2 nannte 5,9 mm; aus dem Footprint ergeben sich Courtyard-Front bei -5,6 und Silkscreen-Front bei -5,39). **Vor Fertigung gegen das echte Teil prüfen.**
- **ESD / USB:** U2 (4, -13,6) hinter den Pads von J1. CH340C U4 (-3, -14,5) links davon, Pin 1 unten links (Footprint C84681, vorher gespiegelt), C301 bei (-9,8, -12,0) an VCC (Pin 16), C302 bei (-3,0, -19,6) an V3 (Pin 4).
- **LDO:** F1 (11, -21,5), U3 (14,5, -12,5) rechts unten, C201/C202 am Eingang, C203/C204 am Ausgang (rechts neben dem Modul). Eine 3V3-Kupferfläche an der LDO-Tab ist mit tscircuit nicht möglich (`<copperpour>` kennt keine Teilfläche), die Tab hängt am V3V3-Trace.
- **Modul-Beschaltung:** Pull-ups R101-R104 und LED-Widerstände R105/R106 in einer Reihe y = -7,4 direkt unter dem Modul-Courtyard; C103 (1 µF RST-GND) links davon; C102 (100 nF, y = -7,05) und C101 (22 µF, y = -7,25) rechts bei den Pins 10/11, ca. 5-6 mm zu Pin 11 (VCC).
- **Header J2** (1x10) senkrecht am linken Rand bei x = -15,2, Pin 1 ("5V OUT", nur Ausgang) oben, Beschriftung 1,0 mm rechts neben den Pins. Lötjumper JP1 (TX) und JP2 (RX) links neben dem CH340C (offen), Legende unten: "JP1 TX / JP2 RX / bridge = USB / open = ext. MCU".
- **Montagelöcher** M3 (Ø 3,2 mm) bei (±16,5, ±24): 3,5 mm von beiden Kanten, Keepout-Kreis r = 4 mm (Kupfer und Bauteile), Silkscreen-Kreis Ø 6 mm.
- **Größe:** 40 x 55 mm folgt aus Modul 32,5 mm (Höhe, RJ45 an der Kante) + ca. 22 mm für USB-C, CH340C, LDO und Lötjumper darunter; Breite = Modul 18,5 mm (inkl. Schirmlaschen) + Header-Streifen links + Platz für LDO rechts + Löcher 3,5 mm vom Rand.
- **Leiterbahnen:** Signale 0,2-0,25 mm. Netze VBUS/V5/V3V3/GND sind auf 0,3 mm gesetzt (`<net nominalTraceWidth>`); 0,5 mm wurde getestet, der Autorouter plant aber mit der Mindestbreite und verbreitert nachträglich, was Kupferabstände < 0,15 mm erzeugte. Tatsächliche Breiten 0,2-0,3 mm (Ströme < 0,5 A). Kupfer-Abstand gemessen min. 0,20 mm (Prüfung in `npm run fab`, Limit 0,15 mm), 42 Vias (vorher 66), alle 0,3/0,6 mm. GND-Pour auf Top und Bottom mit Thermal Reliefs (`useThermalReliefs`, feste 4 Stege à 0,3 mm) an allen GND-Pads; Keepout um die M3-Löcher auf beiden Lagen.
- **Silkscreen:** "USB" (unten), "ETH" (aus Modul-Footprint), Header-Pinbeschriftung (1,0 mm, mittig verankert, links bei x = -13,95, damit der Gerber-Export die Pads nicht überdruckt), Jumper-Legende (3 Zeilen, 1,0 mm), Bauteil-Referenzen 1,0 mm (`pcbStyle.silkscreenFontSize`). **Titel "NE2-T1M Breakout" und "v0.1" stehen auf der Unterseite (Bottom-Silkscreen, 0,85 mm).** Beim Gerber-Nachbearbeiten (`scripts/logo/apply-logo.mjs`) werden alle Silkscreen-Strichbreiten < 0,15 mm auf 0,15 mm angehoben (JLC-Minimum); die Footprint-Linien (Passive 0,12 mm, Text 0,09 mm) sind in tscircuit nicht einstellbar und werden deshalb im Gerber korrigiert. Modul-Umriss/Marker 0,15 mm.
- **Logo (10 x 9,84 mm, Schwan, `assets/blackswan-logo.jpg`)** auf beiden Seiten bei (14,2 / 10,0) im freien Streifen rechts vom Modul (x 9,2...19,2; 0,8 mm Abstand zur Kante). **Oben:** weißer Silkscreen. **Unten:** freiliegendes Kupfer (Lötstopp-Öffnung in Logo-Form auf der durchgehenden GND-Massefläche, also mit GND verbunden und verzinnt/HASL), spiegelverkehrt im Gerber, damit es von unten richtig gelesen wird; darunter Titel und Version als weißer Bottom-Silkscreen (kein Silkscreen in der Öffnung). Das Logo wird nicht von tscircuit gezeichnet, sondern von `scripts/logo/apply-logo.mjs` als G36-Regionen in `F_SilkScreen` und `B_Mask` eingefügt (Vorverarbeitung: `scripts/logo/make_logo.py`, Linien und Lücken auf >= 0,15 mm verdickt, Ergebnis `assets/logo-silk.json`). Der Bereich unten ist frei von Leiterbahnen, Vias und Pads.
- **Lötjumper JP1/JP2:** JP2 bei y = -19,4 (1,7 mm Abstand zwischen den Pad-Reihen, damit das JP2-Label nicht auf JP1-Pads liegt); Keepouts (oben: beide 0,6-mm-Lücken und der Streifen zwischen den Jumpern, unten: der ganze Jumper-Block +0,3 mm) halten Leiterbahnen und Massefläche aus den Jumper-Lücken. `placementDrcChecksDisabled` ist gesetzt, weil tscircuit sonst Keepouts im Footprint-Umriss als Fehler wertet.

Bilder: `docs/img/pcb.png`, `docs/img/pcb.svg`, `docs/img/schematic.svg`.

## CPL / Rotation

`fab/NE2-T1M-Breakout-CPL-JLC.csv` enthält die PCB-Rotation aus tscircuit (gegen den Uhrzeigersinn, Draufsicht) und die Footprint-Ursprünge (Mid X/Y). **Im JLC-Bestückungs-Preview jedes IC (U2, U3, U4, J1) und der Transistoren Q301/Q302 (Pin 1 = Basis, Pin 3 allein auf einer Seite; `ROTATION_OFFSET` für C20526 nötig?) auf korrekte Orientierung prüfen**: JLCs Bibliotheks-Nullstellung weicht bei SOT-23-6, SOT-223, SOP-16 und USB-C häufig um 90/180/270° ab. Korrekturen in `ROTATION_OFFSET` in `scripts/make-jlc-bom-cpl.mjs` eintragen und Skript neu laufen lassen. tscircuits eigene `bom.csv`/`pick_and_place.csv` werden von `scripts/fix-drill-slots.mjs` aus dem Gerber-ZIP entfernt. **J1-Offset:** das CPL nutzt den Footprint-Ursprung (4,000 / -21,880, entspricht dem LCSC-Ursprung), tscircuits eigene Datei die Padmitte (4,000 / -22,305, 0,425 mm Differenz). Maßgeblich ist der Footprint-Ursprung; im JLC-Preview prüfen.

## Drill-Slots

tscircuit schreibt Excellon-Slots zweizeilig (`X..Y..` / `G85X..Y..`). `scripts/fix-drill-slots.mjs` fasst sie zu einer Zeile `X..Y..G85X..Y..` zusammen und prüft, dass alle 18 plattierten Slots erhalten sind (12 Modul-Signalpads, 2 Schirmlaschen, 4 USB-C).
