# R6: Regressions-Review nach WP7/WP8 (HEAD db69eda gegen HEAD~1 aa4450d/af9f0e5, R5-Stand "Go")

Reviewer: unabhaengiger Agent (R6), 2026-12-04. Keine Projektdateien geaendert; einzige neue Datei in `reviews/` ist dieser Bericht. Arbeitsdateien liegen im Scratchpad (`.../scratchpad/r6/`).

## Verdikt: **Go**

Netzliste unveraendert, BOM/CPL korrekt, Gerber-Zip konsistent, Platzierungs-DRC sauber, 3D-Modell sitzt plausibel. Es gibt keine blockierenden Befunde; nur Hinweise (info/niedrig).

## Methode und Belege

| # | Pruefung | Ergebnis | Beleg |
|---|---|---|---|
| 1 | Netzliste | OK, identisch zu HEAD~1 | Beide Staende frisch gebaut (`npx tsci build index.circuit.tsx`, HEAD~1 in separatem git-worktree). Union-Find ueber `source_trace`/`source_net`: 21 Netzgruppen, `diff nets-prev.txt nets-new.txt` leer ("NETLIST-IDENTICAL"). Alle Netze des WORKPACKAGES-Vertrags vorhanden (VBUS, V5, V3V3, GND, USB_DP/DM, NE_RXD/TXD, CH_TXD_R, CH_RXD, NE_RST/RELOAD/EN/STATE0/STATE1, CC1/CC2). JP1: `CH_TXD_R`(pin1) / `NE_RXD`(pin2); JP2: `NE_TXD`(pin1) / `CH_RXD`(pin2): getrennte Netze, kein `bridgedPins`, in circuit.json `do_not_place=true`, 0 Vias und keine Leiterbahn zwischen den Pads (Luecke x -11.9..-11.3). U1/J2-Pins stimmen mit SPEC Kap. 3 (STATE0/LED0_K, STATE1/LED1_K, RXD/TXD, GND/SHIELD an GND, BOOT/RST/EN/RELOAD ueber 10 k an V3V3, C103 an NE_RST). 0 `pcb_*_error` im circuit.json. |
| 2 | BOM/CPL | OK | BOM 12 Zeilen, CPL 23 Zeilen (9 C, F1, J1, 9 R, U2-U4 = 23 SMD-Teile). U1, J2, JP1, JP2 weder in BOM noch CPL. LCSC: C101/C203 C45783, C102/C103/C202/C204/C301/C302 C14663, C201 C15850, F1 C269104, J1 C165948, R101-104 C25804, R105/106 C8218, R201/202 C23186, R301 C21190, U2 C7420376, U3 C6186, U4 C84681 = identisch zu circuit.json `supplier_part_numbers`. CPL gegen circuit.json (Position, Rotation, Layer) Zeile fuer Zeile gleich (C101 7.4/-7.25/90, C102 5.6/-7.05/90, C103 270, R301 180); einzige bewusste Ausnahme J1 (Footprint-Ursprung -21.88 statt Pad-Mitte -22.305, im Skript dokumentiert, unveraendert seit R5). J2 hat in circuit.json weiterhin C57369, wird jetzt nur durch `HAND_SOLDERED` (Name) ausgeschlossen: wirkt. |
| 3a | Gerber-Zip | OK | 11 Dateien (F/B_Cu, Mask, Paste, Silk, Edge_Cuts, 2 drl), keine `bom.csv`/`pick_and_place.csv` (`unzip -l`, `grep -ci 'bom\|pnp'` = 0). `drill-L1-L2.drl`: 18 `G85` (12 Signalpins/LED-Reihen A/B, 2 Schirmlaschen U1, 4 J1-Schalen), alle einzeilig (`X-5.125Y0.93G85X-4.925Y0.93`), `drill_npth.drl` 0 G85. Slot-Koordinaten = U1-Ursprung (0,+7.72) + SPEC Kap. 4 (z. B. Pin 1 -5.025/0.93; Schirm 19.51; Haltestifte NPTH +/-6.3/16.72). J2-Loecher 10x Ø1.0 bei x=-15.2. |
| 3b | Logo | OK | F_SilkScreen 36 G36-Regionen, B_Mask 36 Regionen (Oeffnung), B_SilkScreen mit Titel; Anzahl identisch zu HEAD~1. B_Cu-Regionen 54 statt 61: Routing-Variation (Autorouter), kein Logo-Verlust (Logo-Maskenregionen unveraendert 36). |
| 3c | Skripte | OK | `check-clearance`: 758 Kupferobjekte, min. 0.200 mm (Limit 0.15), OK. `verify-ic-orientation`: U2/U3/U4 gegen den Uhrzeigersinn, Pin 1 wie in R5. `npm run check` (source, netlist, pin_specification, schematic-placement, placement): "check: OK". |
| 4 | U1/J2 ohne doNotPlace | OK, keine Nebenwirkung | F_Paste: 80 Flashes, davon 76 auf Top-SMD-Pads (80 Pads) plus 4 auf J1-Schalen-Slots; in HEAD~1 ebenfalls 80 Flashes, gleiche J1-Schalen-Positionen. Kein Paste bei x<-14 (J2) und keiner im U1-Bereich (y>-2): U1 und J2 haben keine SMD-Pads (circuit.json: 0 smtpads), also kein zusaetzliches Paste. F_Mask 116 Flashes in beiden Staenden. Edge_Cuts identisch. Courtyard/Placement-DRC unveraendert 0/0. |
| 5 | Platzierung | OK | `npx tsci check placement`: "no placement issues", Errors 0, Warnings 0. Alle 80 SMD- und 32 plated-Pads liegen innerhalb 40x55 (Test in circuit.json, keine Ausgabe "outside"). Modulkoerper x +/-8.3, y -5.25..+27.25 -> 0.25 mm hinter Kante 27.5, wie SPEC 4.5. 0 SMD-Pads unter dem Modulkoerper; naechste Teile R101..R106/C101..C103 oberhalb y=-6.25 (>1.5 mm Abstand zu LED-Pads y=-4.07). C101/C102 jetzt -7.25/-7.05: kein Courtyard-Konflikt, Clearance ok. Unter dem Modul liegen 8 Vias und Top-Leiterbahnen (getentet); bekannt aus R3 #17 (damals 16 Vias), Modul steht auf Pins -> fuer Handloeten unkritisch, nicht neu. |
| 6 | 3D | OK | `cad_component` U1: Position (0, 7.72, z 0.8), Rotation 0, `model_origin_position` {0,0,0} = Footprint-Ursprung (entspricht `assets/models/ne2-t1m/build_model.py`: gleiche Koordinaten wie SPEC Kap. 4: Koerper y -12.97..19.53, Pins z -3.5..0.5, Schirmlaschen bei y 11.79, Haltestifte (+/-6.3, 9.0)). Bilder: `3d-front.png` RJ45-Oeffnung bündig an der +Y-Kante (oben), LED-Fenster sichtbar; `3d-usb.png` Modul steht mittig/oben, USB-C unten, Header links; `3d-bottom.png` Pins (Reihen A/B/C) und Schirmlaschen ragen durch die Loecher, Haltestifte als dunkle Scheiben bei den NPTH. Kein Versatz erkennbar. Logo fehlt im 3D (wie in README erklaert). |

## Befunde

| ID | Schwere | Befund | Empfehlung |
|---|---|---|---|
| F1 | info | Paste-Flashes auf den 4 J1-Schalen-THT-Slots (F_Paste) und 4 Flashes auf den JP1/JP2-Pads: unveraendert gegenueber HEAD~1/R5 (nicht durch WP7/8 verursacht). JP-Paste ist laut R4 gewollt (hilft beim Bruecken); J1-Schalen-Paste ist wirkungslos, weil Bohrung. | Keine Aktion; ggf. bei JLC-Rueckfrage entfernen. |
| F2 | info | U1/J2-Ausschluss aus BOM/CPL haengt jetzt am Namen (`HAND_SOLDERED = {"U1","J2"}`) statt an `doNotPlace`. Bei Umbenennung wuerde J2 (hat C57369) stillschweigend in BOM/CPL landen; U1 wuerde nur die "no LCSC"-Warnung ausloesen. | Optional: Skript warnt, wenn ein HAND_SOLDERED-Name nicht im Design vorkommt, oder Test auf "U1/J2/JP1/JP2 nicht in CSV" in `npm run fab`. |
| F3 | info | Doku-Restpunkte: SPEC Kap. 7 behauptet noch "3D-Modelle (modelcdn) gesperrt -> Warnungen ignorieren" (J1-Modell kommt von modules.easyeda.com und wird gerendert); `docs/DECISIONS.md` hat keinen WP8-Eintrag (Entscheidung steht in SPEC Kap. 6 und `assets/models/ne2-t1m/README.md`); WORKPACKAGES hat noch keine R6-Zeile. | Bei Gelegenheit nachziehen. |
| F4 | info | Gerber-Zip wurde aus einem eigenen Autorouter-Lauf erzeugt; mein Neubau hat andere Vias/Leiterbahnen (44 Vias, Zip: 45). Netzliste und Platzierung identisch, daher unkritisch; die Clearance-Pruefung in `npm run fab` lief auf dem Lauf des Zips, meine 0.200 mm gelten fuer den Neubau. Das Modell ist nicht massgenau (selbst gebaut, laut Modell-README); Passung gegen echtes Modul bleibt laut SPEC 4.6 mit 1:1-Ausdruck zu pruefen. | Wie in SPEC 4.6: 1:1-Ausdruck vor Bestellung. |
| F5 | info | Build-Warnungen unveraendert harmlos: refdes-Konvention (J2 als chip, F1 als Widerstand), 9 unbenannte Traces, J1 ohne requires_power, 23 Availability-Warnungen (Offline-Umgebung). | Keine. |

Keine Befunde der Schwere hoch/mittel.

## Nicht geprueft

- `npm run fab` selbst nicht ausgefuehrt (wuerde getrackte Dateien ueberschreiben); stattdessen dessen Einzelschritte (build, check-clearance, verify-ic-orientation, check placement) und die Analyse der committeten Artefakte.
- Gerber-Kupfer wurde nicht neu gegen Kurzschluesse extrahiert (gerbonara); Netzkonnektivitaet auf circuit.json-Ebene.
