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
