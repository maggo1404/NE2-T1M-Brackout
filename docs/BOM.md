# BOM und Platzierung (Stand v0.1)

Platine: 40 x 55 mm, 2 Lagen, 1,6 mm FR-4, Ecken R 2 mm. Quelle: `index.circuit.tsx`, Erzeugung der JLC-Dateien: `scripts/make-jlc-bom-cpl.mjs` (-> `fab/NE2-T1M-Breakout-BOM-JLC.csv`, `fab/NE2-T1M-Breakout-CPL-JLC.csv`).

## Stückliste

| Ref | Wert | Footprint | LCSC | Basic/Extended | von JLC bestückt |
|---|---|---|---|---|---|
| U1 | Ebyte NE2-T1M (Modul, THT) | eigener Footprint (`lib/NE2T1M.tsx`) | – | – | nein (Handlötung) |
| J1 | USB-C 16P Buchse (TYPE-C-31-M-12) | jlcpcb:C165948 | C165948 | Extended | ja |
| J2 | Stiftleiste 1x10, 2,54 mm | THT | – | – | nein (Handlötung) |
| JP1, JP2 | Lötjumper 2-Pad, gebrückt | solderjumper2_bridged12 | – | – | nein (Kupferbrücke) |
| U2 | USBLC6-2SC6 (UMW) | SOT-23-6 | C2687116 | Extended | ja |
| U3 | AMS1117-3.3 | SOT-223 | C6186 | Basic | ja |
| U4 | CH340C | SOP-16 (inline, Pads von C84681) | C84681 | Extended | ja |
| F1 | PTC 500 mA hold, 6 V | 0805 | C269104 | Extended | ja |
| R101-R104 | 10 kΩ | 0603 | C25804 | Basic | ja |
| R105, R106 | 200 Ω | 0603 | C8218 | Basic | ja |
| R201, R202 | 5,1 kΩ | 0603 | C23186 | Basic | ja |
| R301 | 1 kΩ | 0603 | C21190 | Basic | ja |
| C101, C203 | 22 µF | 0805 | C45783 | Basic | ja |
| C201 | 10 µF | 0805 | C15850 | Basic | ja |
| C102, C202, C204, C301, C302 | 100 nF | 0603 | C14663 | Basic | ja |
| H1-H4 | M3-Loch Ø 3,2 mm (NPTH) | – | – | – | – |

Basic/Extended-Angaben für R-/C-Werte stammen aus den Notizen WP1-WP3 (Stand JLC-Snapshot 2026-12-01) und sind vor der Bestellung im JLC-Parts-Browser zu bestätigen. 4 Extended-Typen: J1, U2, U4, F1.

## Layout

- Rastermaß: Ursprung = Platinenmitte. Platine x in [-20, +20], y in [-27,5, +27,5].
- **Obere Kante (RJ45):** U1 bei (0, +7,72). Die RJ45-Front liegt 0,25 mm *hinter* der Kante (Courtyard = Gehäuse + 0,25 mm muss auf der Platine liegen, sonst Platzierungs-DRC-Fehler), Modul mittig, Pins/Lötaugen im Bereich y = +1,2 … -4,1. Unter dem Modulkörper (y > -5,0) befinden sich nur Leiterbahnen/Vias, keine Bauteile.
- **Untere Kante (USB-C):** J1 bei (4, -21,88), Öffnung zeigt nach -Y, Schirm-Silkscreen endet bei y = -27,4 (Kante -27,5). Maß Kante-zu-Ursprung 5,62 mm (WP2 nannte 5,9 mm; aus dem Footprint ergeben sich Courtyard-Front bei -5,6 und Silkscreen-Front bei -5,39). **Vor Fertigung gegen das echte Teil prüfen.**
- **ESD / USB:** U2 (4, -16,8) direkt hinter den Pads von J1, um 180° gedreht, damit D+ (rechts) und D- (links) ohne Kreuzung zu U4 Pin 5/6 laufen. CH340C U4 (-3, -12,8) links davon, Pins 5/6 zeigen zu U2.
- **LDO:** F1 (11, -20,9), U3 (14,2, -12,7) rechts unten, C201/C202 am Eingang, C203/C204 am Ausgang (rechts neben dem Modul, y = -7,5).
- **Modul-Beschaltung:** Pull-ups R101-R104 und LED-Widerstände R105/R106 in einer Reihe y = -7,2 direkt unter dem Modul-Courtyard; C101 (22 µF) und C102 (100 nF) rechts davon, ca. 7 mm Luftlinie zu Pin 11 (VCC).
- **Header J2** (1x10) senkrecht am linken Rand bei x = -16,2, Pin 1 (5V) oben, Beschriftung rechts neben den Pins. Lötjumper JP1 (TX) und JP2 (RX) unten links, mit Beschriftung und Hinweis "cut to disconnect CH340".
- **Montagelöcher** M3 (Ø 3,2 mm) bei (±16,5, ±24): 3,5 mm von beiden Kanten, Keepout-Kreis r = 4 mm (Kupfer und Bauteile), Silkscreen-Kreis Ø 6 mm.
- **Größe:** 40 x 55 mm folgt aus Modul 32,5 mm (Höhe, RJ45 an der Kante) + ca. 22 mm für USB-C, CH340C, LDO und Lötjumper darunter; Breite = Modul 18,5 mm (inkl. Schirmlaschen) + Header-Streifen links + Platz für LDO rechts + Löcher 3,5 mm vom Rand.
- **Leiterbahnen:** Signale 0,2-0,25 mm, Netze VBUS/V5/V3V3/GND 0,5 mm (`<net nominalTraceWidth>`), Abstand >= 0,2 mm, Via 0,3/0,6 mm. GND-Kupferfläche (Pour) auf Top und Bottom.
- **Silkscreen:** "NE2-T1M Breakout", "v0.1" (rechts, hochkant), "USB" (unten), "ETH" (aus Modul-Footprint), Header-Pinbeschriftung, "JP1 TX", "JP2 RX", "cut to disconnect CH340", Bauteil-Referenzen.

Bilder: `docs/img/pcb.png`, `docs/img/pcb.svg`, `docs/img/schematic.svg`.

## CPL / Rotation

`fab/NE2-T1M-Breakout-CPL-JLC.csv` enthält die PCB-Rotation aus tscircuit (gegen den Uhrzeigersinn, Draufsicht) und die Footprint-Ursprünge (Mid X/Y). **Im JLC-Bestückungs-Preview jedes IC (U2, U3, U4, J1) auf korrekte Orientierung prüfen**: JLCs Bibliotheks-Nullstellung weicht bei SOT-23-6, SOT-223, SOP-16 und USB-C häufig um 90/180/270° ab. Korrekturen in `ROTATION_OFFSET` in `scripts/make-jlc-bom-cpl.mjs` eintragen und Skript neu laufen lassen. tscircuit selbst legt zusätzlich `bom.csv`/`pick_and_place.csv` im Gerber-ZIP ab (ungruppiert, andere Spalten).
