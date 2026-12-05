# R7: Review Handbestückungs-Variante (WP9)

Reviewer: unabhängiger Agent (R7), 2026-12-05. Stand: Working Tree auf HEAD 9745514 (WIP) plus uncommitted Änderungen. Keine Projektdateien geändert; Arbeitsdateien im Scratchpad (`.../scratchpad/r7/`: entpackte Gerber, `net.mjs`, `fp.mjs`, `silk.mjs`, `gap.mjs`).

## Verdikt: **bedingt Go**

Elektrik, Netzliste, Footprints, Gerber, Bestellliste und JLC-Unverändertheit sind in Ordnung. Bedingungen vor Bestellung: (1) Siebdruck-Legende der Jumper neu platzieren und die uneindeutigen D202-/R201-/R202-Beschriftungen korrigieren (kosmetisch, aber der Nutzer wollte lesbare Beschriftung), (2) D203-Polung einmal am echten Bauteil gegenprüfen (Strichmarkierung = Kathode), (3) U1-Zeile aus der LCSC-CSV nehmen oder getrennt führen. Keine elektrischen Blocker.

## Belege

**1. Netzliste (dist/hand/circuit.json gegen dist/index/circuit.json, gleiche Union-Find-Auswertung):**
Alle 21 Netze identisch, bis auf U2 -> D201-D203:
- `USB_DM`: D202.pin1 (A1) + J1.7/9 + U4.6; `USB_DP`: D201.pin2 (A2) + J1.8/10 + U4.5
- `GND`: D201.pin1, D202.pin2, D203.pin2 (A)
- `VBUS`: D203.pin1 (K), F1.1, J1.15/16. D203 ist kein Brücken-Bauteil, nur Kathode an VBUS.
- JP1/JP2 offen: `CH_TXD_R`|`NE_RXD` und `NE_TXD`|`CH_RXD`, getrennte Netze. C203 pin-vertauscht (pin1=GND, pin2=V3V3), elektrisch gleich.
- D203-Polung: EasyEDA-Symbol C19077497: pin1 = K, pin2 = A, Footprint-Pad 1 bei x = -1,635. Im Layout liegt Pad K (pin1) bei x = 0,765 und die Siebdruck-Kathodenlinie bei x = 1,68, also direkt neben dem K-Pad. VBUS auf dem linken (K-)Pad. Passt. Teil: SMF5.0A unidirektional, Vrwm 5 V, Vbr 7 V, Klemmspannung 9,2 V; liegt vor dem PTC, passt.
- D201/D202: H5VSD3B bidirektional, Vrwm 5 V, 1,5 pF; Pinreihenfolge egal.
- JLC-Gegenprobe: `dist/index/circuit.json` enthält weiter U2 mit C7420376 und alle 0603-Nummern der alten BOM.

**2. Footprints:**
- 0805 Handlöt-Pad: Raster 2,25, Pad 1,5 x 1,6 -> Innenlücke 0,75 mm, Außenmaß 3,75 mm. Echtes 0805 (L 2,0, Anschlusskappen 0,25-0,75 mm): Kappen liegen bei |x| 0,5-1,0 und überdecken das Pad (Innenkante 0,375) vollständig, Fersen-Fillet 0,875 mm. Überbrückung also sicher, Lücke etwas kleiner als der Standard-Land-Pattern (0,8), unkritisch.
- SOD-323 (D201/D202): Pads 1,2 x 0,9 bei ±1,29 (Innenkante ±0,69, Außenkante ±1,89). Gehäuse 1,7 x 1,25, Anschluss-Enden bei ±1,25: Anschluss (0,85-1,25) liegt komplett auf dem Pad. Passt. Abstand D201.pin2 (DP) zu D202.pin1 (DM): 0,52 mm Lötstopp-Steg, handlötbar, aber Brückenrisiko (siehe F5).
- SOD-123FL (D203): EasyEDA-Pads 1,2 x 1,2 bei ±1,635, Innenlücke 2,07, Außenmaß 4,47; Gehäuse 2,7, Enden ±1,9. Passt.

**3. Gerber `fab/hand/*.zip` (entpackt nach `.../scratchpad/r7/`):**
- 12 Dateien, kein bom/pick_and_place. Entspricht dem JLC-Zip plus `F_Fab.gbr` (siehe F8).
- `drill-L1-L2.drl`: 18 Slots, alle einzeilig `X..Y..G85X..Y..` (12 Modul, 2 Schirmlaschen, 4 USB-C). Via-Bohrung 0,3 mm, NPTH 3,4 / 3,2 / 0,6 mm.
- Logo: `F_SilkScreen.gbr` "top silk logo: 24 polygons", `B_Mask.gbr` "bottom mask opening logo (mirrored)".
- `check-clearance.mjs`: 682 Kupferobjekte, minimum 0,178 mm (Via USB_DM zu Via VBUS), OK. `check-logo-area.mjs`: OK. `verify-ic-orientation`: U3, U4 gegen den Uhrzeigersinn, OK. `tsci check placement hand.circuit.tsx`: 0 Fehler, 0 Warnungen. Build ohne Fehler (nur erwartete Footprint-Mismatch-/Verfügbarkeits-Warnungen).
- Edge/Drill: Montagelöcher, Löcher und Keepouts unverändert gegenüber JLC; J2 4,05 mm, JP1/JP2 4,5 mm, R301 3,7 mm von der Kante.

**4. Siebdruck (hand-pcb.png, hand-3d-usb.png, plus Rechnung aus circuit.json):**
Die Beobachtung des Orchestrators wird nur teilweise bestätigt: Die Legende "JP1 TX / JP2 RX / bridge = USB / open = ext. MCU" überlappt die Texte ST1/ST0/EN **nicht** (ca. 0,4 mm Abstand zur ST1-Zeile). Sie berührt aber den Lötring von J2 Pin 10 (erste Zeile "TX" läuft unter dem Pad durch) und steht so dicht unter der Pinliste, dass sie im 3D-Bild wie eine Fortsetzung von "ST1" gelesen wird (dort wirkt sie sogar verzerrt, "JP1 Tx..ST1", "bridge = JP2 RX"). Weitere Befunde siehe F2-F4.
Kein Text liegt auf einem SMD-Pad (Rechnung aller Top-Texte gegen alle Top-Pads: nur J2.th), keine Text-auf-Text-Überlagerung außer F1/D202.

**5. Handlötbarkeit:**
- Kleinste Pad-zu-Pad-Lücken zwischen verschiedenen Bauteilen: D201-D202 0,52, R101-R105 0,65, F1-U3 0,75, C201-C203 0,75, sonst >= 0,85 mm. Mit normaler Lötspitze machbar.
- Unter dem Modulkörper (x ±8,3, y -5,25..+27,25) liegt kein Bauteil. Oberste SMD-Reihe (y = -7,4, Pad-Oberkante -6,6) hat 1,35 mm Abstand zur Körperkante; U1 wird zuletzt eingelötet, nichts verdeckt. SPEC-konform.
- J1: nächste SMD-Bauteile (D201/D202) 2,7 mm von den J1-Pads entfernt, genug Platz für Drag-Soldering. Alle Bauteile 0,2-0,5 mm Via-zu-Pad-Abstand nur bei eigenen Netzen.

**6. Bestellliste (`fab/hand/*.csv`, `docs/BOM-HAND.md`):**
Referenzen aus dem Circuit gezählt: C45783 x2, C49678 x6, C15850 x1, C17414 x4, C17540 x2, C27834 x2, C17513 x1, C269104 x1, C20615806 x2, C19077497 x1, C165948 x1, C6186 x1, C84681 x1, C57369 x1, plus U1 = 27 Bauteile, 26 bei LCSC. Alle Nummern stimmen mit dem Circuit überein; MPN/Beschreibung gegen LCSC-Datenbank geprüft (Werte, 0805, Bestand überall > 25 000). BOM-HAND.md und CSV sind identisch im Inhalt.

**7. JLC-Variante unverändert:**
`git diff 5aaf1ad -- index.circuit.tsx fab/*.csv` leer; `fab/NE2-T1M-Breakout-gerbers.zip` und beide JLC-CSV byte-identisch zu HEAD (SHA256 verglichen). Lib-Diff: Default `variant = "jlc"`, JLC-Zweige tragen exakt die alten Footprints/Nummern (C25804, C8218, C14663, C21190, C23186, C45783, C15850, C269104, U2 C7420376, C203 rot 270/pin1 V3V3); neu ist nur der `hand`-Zweig.

## Findings

| # | Schwere | Befund | Fix-Vorschlag |
|---|---|---|---|
| F1 | niedrig-mittel | D203 (unidirektional) ist die einzige gepolte Neuteil-Stelle; Polung stammt aus EasyEDA-Symbol/Footprint, die Datenblattbestätigung steht aus (Fab-Beschriftung +/- ist nicht im Gerber, nur Strich im Siebdruck). Falschherum: TVS leitet dauerhaft von GND nach VBUS (Kurzschluss bei USB-Anschluss). | Vor dem Löten Strich auf dem Bauteil prüfen (Strich = Kathode = Seite zu VBUS/Strich im Siebdruck), nach dem Löten Diodentest VBUS-GND (kein Kurzschluss ohne USB). In README beim Löten-Schritt eintragen. |
| F2 | mittel (Lesbarkeit) | Jumper-Legende (`hand.circuit.tsx`, 3 Zeilen bei y = -10,5/-11,5/-12,5, x = -15,5) berührt den Lötring von J2 Pin 10 und klebt unter "ST1". | Legende nach unten/links verschieben (z. B. y -11,3/-12,2/-13,1, fontSize 0,8) und den JP1-Titel entfallen lassen oder auf die Bauteilseite setzen; alternativ auf Bottom-Silk. |
| F3 | niedrig-mittel | Beschriftung uneindeutig: "D202" steht rechts außerhalb des Bauteils (x 7,2-9,4, Teil bei x 4,4-7,9) direkt unter/neben "F1" (Textüberlappung F1/D202). "JP2" liegt in der Lücke zwischen JP1 und JP2, kann als zu JP1 gehörend gelesen werden. | D202-Text auf x ≈ 6,3, y -15,75 (wie D201 über dem Teil), F1-Text höher ziehen (y -14,9 oder links). JP2-Text unter JP2 setzen oder neben die Pads. |
| F4 | niedrig | Mehrere Referenztexte werden von Silkscreen-Konturen der Nachbarteile geschnitten: R201 (R102), R202 (C103), R103/C101/R106/C102/C202/C204/R104 (Reihe darüber), R101/R102/R105/C103 (Modul-Außenlinie). "USB" (x 10,5-13,1, y -25,6) schneidet den Silk-Kreis von H4. README sagt "lesbar neben jedem Teil". | Textversatz um 0,3-0,5 mm in Richtung der Reihenmitte oder Konturen der 0805-Footprints kürzen; "USB" auf x ≈ 9,5 verschieben. Alternativ README-Satz abschwächen. |
| F5 | niedrig | D201/D202: Pad-Steg DP/DM nur 0,52 mm; Lötbrücken-Risiko bei Handlötung. | Beim Löten Hinweis ("DP/DM durchklingeln") oder D202 um 0,3-0,5 mm nach rechts (Placement ändert aber Autorouting, Clearance neu prüfen). |
| F6 | niedrig | CSV enthält U1-Zeile mit LCSC `-`; LCSC-BOM-Import kann daran scheitern. Keine Reserve-Teile (0805 geht verloren), Notizspalte "JLC Basic/Extended" für LCSC irrelevant. Zusammenfassung "27 Bauteile (15 Positionen), davon 14" meint Positionen und ist missverständlich. | U1 aus der CSV nehmen (nur in BOM-HAND.md führen), Spalte "Menge inkl. Reserve" oder Hinweis +10 % Passive. Formulierung "26 Teile / 14 LCSC-Positionen". |
| F7 | niedrig | C45783 (Samsung CL21A226MAQNNNE) steht laut DigiKey-Daten als obsolet, Bestand bei LCSC 4,4 Mio. | Beobachten; Alternative 22 µF/0805 (X5R, >= 10 V) bereithalten. |
| F8 | niedrig | Hand-Zip enthält zusätzlich `F_Fab.gbr` (EasyEDA-Fab-Ebene von D203 mit +/-), JLC-Zip nicht. Harmlos, Hersteller ignorieren die Datei meist. | In `scripts/fix-drill-slots.mjs`/fab die Datei entfernen (wie bom/pnp), um ein "unknown file" zu vermeiden. |
| F9 | Hinweis | Kupferabstand min. 0,178 mm (Via-Via), Limit 0,15 mm, DECISIONS dokumentiert die Empfindlichkeit des Autorouters. Ergebnis ist gebaut und geprüft; bei jeder Platzierungsänderung `npm run fab:hand` neu laufen lassen. | keine Änderung nötig. |

Keine Findings in: Netzliste, JP1/JP2-Trennung, Slot-Format, Logo, Bestell-Mengen/-Nummern, JLC-Unverändertheit.
