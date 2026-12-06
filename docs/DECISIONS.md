# Entscheidungen (WP7, tscircuit-Skill)

## Placement-DRC bleibt aktiv
`placementDrcChecksDisabled` wurde entfernt. Die Keepouts über den Lötjumper-Lücken (JP1/JP2, nur Top) tragen jetzt `allowPlacements` (laut `elements/keepout.md`: Bauteile und ihre Pads dürfen im Keepout liegen, Leiterbahnen und Kupferflächen bleiben ausgeschlossen, Vias ebenfalls). Dadurch meldet die Placement-DRC kein "Copper for component JP1/JP2 overlaps a PCB keepout" mehr, die Keepouts sperren weiterhin Traces und Pour. Geprüft: keine Leiterbahn/kein Via im Jumperbereich, `tsci check placement`: 0 Fehler. Der Keepout unten (kein Pad dort) ist unverändert. `npm run fab` führt zusätzlich `tsci check placement` aus und bricht bei Fehlern ab.

## USB-C bleibt `jlcpcb:C165948`
Der Skill bevorzugt `<connector standard="usb_c" />`. Wir nutzen bewusst das konkrete JLC-Teil C165948 (TYPE-C-31-M-12, 16 Pads + 4 THT-Schirmlaschen), weil BOM/CPL und Footprint auf diese Teilenummer festgelegt sind (R3/R5). Folge: J1 hat keine Pins mit `requiresPower` (die Buchse ist VBUS-Quelle, deshalb `providesPower`), `pin_specification` meldet dafür eine Warnung. Nicht handlungsrelevant.

## JP1/JP2 Warnungen in `pin_specification`
`<solderjumper>` sind passive 2-Pad-Brücken ohne Versorgungspins; `requiresPower`/`requiresGround` wären falsch. Die 5 Warnungen (underspecified, no power pin, no ground pin) bleiben bewusst. `npm run check` erlaubt genau diese (JP1/JP2, J1 requires_power) und schlägt bei jeder anderen Warnung fehl.

## Platzierung
C101 (7,4/-6,9 -> -7,25), C102 (5,6/-6,9 -> -7,05): Courtyard-Kollision mit U1 beseitigt; C103 und R301 um 180 Grad gedreht (Skill-Vorschlag; CPL-Rotation entsprechend 270 bzw. 180, nicht gepolt). Die Feinwerte sind so gewählt, dass das (nicht deterministisch-stabile) Autorouting die 0,15-mm-Clearance einhält; kleine Änderungen (z. B. C101 y = -7,2) führten zu einer Via-Via-Clearance von 0,119 mm.

## Schaltplan
Eine A4-Sheet "Main", vier Sections. Gruppen (`ModuleSection` usw.) brauchen `schX={0} schY={0}`, sonst legt tscircuit sie versetzt ab; Bauteile bekommen `schSheetName` (sonst fehlen sie im Sheet).

## Restpunkte `routing-difficulty`
Zwei lokale Hinweise (0,1 % Ausfallwahrscheinlichkeit) bei J1/R201/R202/F1 und im U1-Bereich: nicht handlungsrelevant, Routing ist vollständig, keine Shorts.

## 3D-Modell NE2-T1M und `doNotPlace` (WP8)
Ebyte liefert kein 3D-Modell (PcbLib ohne STEP, nicht bei LCSC/SamacSys). Das Modell in `assets/models/ne2-t1m/` ist mit CadQuery aus Datenblattmaßen und Produktfoto gebaut, im Footprint-Koordinatensystem (`modelOriginPosition` {0,0,0} ist nötig, sonst 0,38 mm Versatz). Die GLB braucht echte PBR-Materialien; reine Vertex-Farben verwirft der tscircuit-GLB-Export.
`doNotPlace` unterdrückt in tscircuit das 3D-Modell. U1 und J2 haben es daher nicht mehr; `scripts/make-jlc-bom-cpl.mjs` schließt sie per Name aus (`HAND_SOLDERED`) und bricht ab, wenn einer der Namen nicht mehr existiert. Gerber unverändert (keine SMD-Pads, keine Paste an U1/J2, R6 geprüft).

# Entscheidungen WP9 (Handbestückungs-Variante)

## Variante per `variant`-Prop, eigene Boarddatei
`lib/*.tsx` bekommen `variant?: "jlc" | "hand"` (Default `"jlc"`: unveränderte Teile/Footprints/Nummern). `hand.circuit.tsx` ruft die Sektionen mit `variant="hand"` und eigener Platzierung auf; `index.circuit.tsx` ist unverändert. Nachweis JLC unverändert: `index.circuit.tsx` neu gebaut, Netzliste (21 Netze), 27 Bauteile (Werte, LCSC, Footprint-Strings), PCB-Positionen/Rotationen identisch zum Stand vor WP9, JLC-BOM/CPL byte-identisch zu `fab/*.csv`. (Die Reihenfolge der Elemente im circuit.json schwankt, daher semantischer Vergleich.) `fab/` und die JLC-Bilder wurden nicht neu erzeugt.

## Handlöt-Pads
Der Footprinter kennt keine Handlöt-Option, aber freie Maße (`res_p2.25_pw1.5_ph1.6_w3.4_h1.6_cyw4.0_cyh2.2`): Raster 2,25 mm, Pad 1,5 x 1,6 mm, Lücke 0,75 mm, Courtyard 4,0 x 2,2 mm (Standard 0805: 1,825 / 1,025 x 1,4). Folge: tscircuit warnt "footprint does not match supplier footprint ... (copper IoU 0.72/0.77)" für alle R/C: erwartet und akzeptiert. D201/D202 haben einen eigenen SOD-323-Footprint (Pads 1,2 x 0,9 mm statt der 0,845 x 0,42 mm des EasyEDA-Footprints, gleiche Innenkante); der EasyEDA-Footprint von D203 (SOD-123FL, Pads 1,2 x 1,2 mm) bleibt.

## ESD diskret und Polung D203
SMF5.0A (C19077497) laut EasyEDA-Pinout: Pin 1 = K, Pin 2 = A (Netze: `connections` pin1 -> VBUS, pin2 -> GND, geprüft in der Netzliste: `NET VBUS: D203 K`). Der Siebdruck-Strich des Footprints liegt auf der Kathoden-Seite. Der "+/-"-Text im SVG-Bild stammt aus der Fabrication-Ebene des EasyEDA-Footprints und ist nicht im Gerber. H5VSD3B ist bidirektional; die Pinreihenfolge von D201 und C203 ist in der Hand-Variante vertauscht (elektrisch gleich), damit `tsci check placement` keine "suboptimal orientation"-Hinweise meldet (180-Grad-Drehung würde die Bauteilnamen auf den Kopf stellen). D201-D203 sind Chips (EasyEDA-Footprints ohne Referenztext): Bezeichner stehen als `silkscreentext` in `hand.circuit.tsx`, ebenso für U1, U3, U4, J1. Schaltplan: `schPinArrangement` (K oben/A unten) statt Rotation (bei `<chip>` wirkungslos).

## Akzeptierte Hinweise Hand-Variante
- `pin_specification`: wie JLC (JP1/JP2, J1 ohne requires_power) plus D201-D203 (passive 2-Pin-Bauteile ohne Versorgungspins); `npm run check:hand` erlaubt genau diese.
- `routing-difficulty`: vollständiges Routing, größte Region 6 % Ausfallwahrscheinlichkeit (winzig, 0,1 x 0,4 mm am Modulrand), danach 3,6 % an den USB-C-Pads (J1 mit 0,5 mm Pitch ist inhärent eng); keine Shorts, kein pcb-style-Befund.
- Via-Via-Abstände: Das Autorouting ist deterministisch bei gleicher Eingabe, reagiert aber stark auf 0,1-0,5 mm Platzierungsänderungen (mehrere Varianten lieferten 0,100-0,121 mm Via-Via-Abstand und wurden verworfen). Endstand: minimaler Kupferabstand 0,178 mm (Limit 0,15 mm); nach Platzierungsänderungen `npm run fab:hand` neu laufen lassen und den Clearance-Check beachten.
- Bottom-Logo: `scripts/check-logo-area.mjs` prüft, dass im Logo-Feld (14,2/10,0 +-5,1 mm) kein Bottom-Kupfer außer der GND-Fläche und oben keine Pads liegen: bestanden, das Logo bleibt an der gleichen Stelle.
- Plattierte Slots: weiterhin 18 (12 Modul-Signalpads, 2 Schirmlaschen, 4 USB-C), `fix-drill-slots` unverändert.

## Siebdruck Hand-Variante (WP10, aus R7)

- Referenztexte der 0805-Teile: Der Footprinter setzt den Text 1,7 mm über das Teil; bei 3,0-3,2 mm Zeilenabstand wird er von der Kontur der Nachbarzeile geschnitten. Die Hand-Variante blendet diese Texte aus (`handNoRef` in `lib/placement.ts`, nur `hand`-Zweig, JLC unverändert) und setzt eigene 0,8-mm-Texte in `hand.circuit.tsx`. Positionen wurden gegen Konturen, Pads, Vias und andere Texte des Builds geprüft; R201/R202 wurden dafür 0,2 mm nach unten gerückt.
- `scripts/fix-drill-slots.mjs ... --strip-fab` entfernt `F_Fab.gbr` nur im Hand-Zip; der JLC-Aufruf ist unverändert.
- LCSC-CSV: Quantity = Bestellmenge inkl. Reserve (+10 %, mindestens +2 für R/C/PTC/Dioden), Spalten Needed/Spare getrennt; U1 nur in `docs/BOM-HAND.md`.

## WP11: 3-Pad-Jumper, Auto-Reset, J3
- **3-Pad-Jumper:** `<solderjumper pinCount={3}>`, Mittelpad (Pad 2) kann nur nach oben/unten abgehen; deshalb Keepouts in beiden Lücken (0,6 x 2,1 mm), ein Streifen-Keepout, der die Pads fast berührt (sonst fädelt der Autorouter durch den 0,4-mm-Korridor), und ein Unterseiten-Keepout über dem Jumper-Block. In der Hand-Variante Jumper bei y = -14,1 / -17,5 (zu nah am Lochkeepout H3 gab "no legal path"). Legende in der Hand-Variante gekürzt (nur 7 mm Platz).
- **Hand-Platine 40 x 60 mm:** Q/R in der Hand-Variante oben rechts führten zu Unterseiten-Leiterbahnen durch den Logo-Bereich (`check-logo-area` FAIL); Platz unten gewonnen, indem die Höhe auf 60 mm wächst (Modul/USB-C verschieben sich um 2,5 mm). Kinder von `<board>` sind relativ zur Platinenmitte positioniert, ein `pcbY`-Versatz der Platine verschiebt sie mit: Platine bleibt bei (0,0).
- **J3:** eigener pinrow-Footprint-String mit Courtyard `cyw9.8_cyh2.2` (Standard 11,16 mm passt nicht zwischen Kante und Modul-Courtyard); LCSC explizit C2691448, denn tscircuits Automatik liefert für pinheader 1x4 C160338 (ein JST-2x2-Stecker). Pinbeschriftung als eigene Silkscreen-Texte. J3 ist `HAND_SOLDERED` in `scripts/make-jlc-bom-cpl.mjs` (ohne `doNotPlace`, 3D bleibt sichtbar).
- **Q301/Q302:** Footprint ohne Courtyard-Rechteck (Courtyard aus der Bounding-Box), Orientierungs-Check in `scripts/fab.mjs` (Pin 1 = Basis); `pin_specification`-Warnungen für Q301/Q302 in `scripts/check.mjs` erlaubt (wie JP1/JP2).
- **R107:** in der JLC-Variante (-7,9 / -7,4) nicht direkt am Pin 3, wegen Clearance-Sweep; Hand (-2,5 / -10,3). R101 bleibt am Pin (GPIO0 ist auch der 50-MHz-RMII-Takt).
- **Autorouter:** reagiert auf 0,1-0,5 mm Platzierungsänderungen mit anderen Kupferabständen; Positionen wurden per Sweep gewählt (Minimum 0,200 mm beide Varianten).

## WP12: Fixes aus R8
- **C103 = 1 µF (F4, Nutzerentscheidung):** JLC 0603 C15849 (Samsung CL10A105KB8NNNC, Basic), Hand 0805 C28323 (CL21B105KBFNNNE, Basic), beide am 2026-12-06 per pcbparts geprüft (lagernd). τ = R102 x C103 = 10 kΩ x 1 µF = 10 ms (wie ESP32-Devkits); das schließt das Freigabe-Rennen von esptools classic reset (DTR/RTS einzeln gesetzt) aus. Gleiches Footprint-Maß, CPL/BOM und Bestellliste werden aus dem Build erzeugt.
- **R101/R107 am Pin 3 (F3):** Modul-Pin 3 (BOOT) liegt 6,4 mm innerhalb des Modul-Courtyards (Courtyard-Unterkante -5,5 bzw. -3,0 mm, Pin bei +0,93 bzw. +3,43 mm). Mit Bauteilen nur auf der Oberseite ist der Stub deshalb nicht unter ca. 7 mm zu bekommen (Ziel < 5 mm nicht erreichbar, ohne die Teile auf die Unterseite zu setzen: JLC-Variante wäre dann zweiseitig bestückt, nicht gewählt). Neu: R101 und R107 nebeneinander direkt unter dem Courtyard, 2 mm Leiterbahn dazwischen. Gemessen (Kupferlänge, Top-Lage, ohne Via): JLC vorher Pin 3 -> R101 7,5 mm / -> R107 18,3 mm (2 Vias), nachher 7,5 / 9,7 mm (R107 bei -3,2/-7,4, 270°; R105 dafür nach -7,9). Hand vorher 12,4 mm (1 Via) / 15,3 mm, nachher 8,4 / 10,4 mm (R101 -2,125/-5,0, R107 2,125/-5,0, beide 0°, direkt unter dem Modul). README/SPEC nennen die echten Längen.
- **Siebdruck (F7/F8):** Hand: Jumper-Legende 0,5 mm nach oben. JLC: Footprint-Labels der dichten Reihe unter dem Modul (R101-R107, C101-C103) ausgeblendet (`handNoRef` in `lib/ModuleSection.tsx`), eigene senkrechte 0,7-mm-Labels unter der Reihe in `index.circuit.tsx` (R103 links neben ein Via verschoben, R104 rechts vom Bauteil); R105 mit R107 getauscht; Jumper-Legende 0,6 mm nach links (3D-Bild: weiter weg vom J1-Gehäuse). R303 ist nicht mehr vom Via angeschnitten. Mindestabstand Kupfer: JLC 0,200 mm, Hand 0,165 mm (Limit 0,15 mm). Hand: Q301/Q302-Umrisse berühren sich weiter (Q301 weiter nach links kollidiert mit dem Lochkeepout H3, Q302 nach rechts mit R303 im Courtyard); nur Berührung, keine Überlappung der Pads.
- **Nur Doku:** README-esptool-Sequenz korrigiert (F2), Auto-Reset immer aktiv/J2-RST/JP-Konflikt (F6), Messung ohne USB (F5), Q301/Q302-Rotation im JLC-Preview (F1), `esptool` statt `esptool.py` (F9).
