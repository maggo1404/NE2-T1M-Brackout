# Arbeitspakete

| WP | Inhalt | Datei(en) | Abhängig von | Status |
|---|---|---|---|---|
| WP0 | Datenblatt/Footprint beschaffen, Spezifikation, Toolchain | `docs/SPEC.md`, `package.json` | – | erledigt (Orchestrator) |
| WP1 | NE2-T1M-Footprint + Modul-Beschaltung | `lib/NE2T1M.tsx`, `lib/ModuleSection.tsx`, `scripts/verify-footprint.mjs`, `tests/wp1.circuit.tsx` | WP0 | erledigt |
| WP2 | USB-C, ESD, PTC, 3,3-V-LDO | `lib/UsbPowerSection.tsx`, `tests/wp2.circuit.tsx` | WP0 | erledigt |
| WP3 | CH340C, UART-Lötjumper, Header J2 | `lib/UartSection.tsx`, `tests/wp3.circuit.tsx` | WP0 | erledigt |
| WP4 | Integration: Board, Platzierung, Montagelöcher, Routing, DRC, Gerber/BOM/CPL | `index.circuit.tsx`, `docs/BOM.md`, `fab/` | WP1–3 | erledigt |
| R1 | Review Footprint vs. Datenblatt/PcbLib (unabhängig) | `reviews/R1-footprint.md` | WP1 | erledigt |
| R2 | Review Schaltung/Elektrik (unabhängig) | `reviews/R2-schematic.md` | WP4 | erledigt |
| R3 | Review JLC-Teile/BOM/CPL + DFM/Layout (unabhängig) | `reviews/R3-bom-dfm.md` | WP4 | erledigt |
| WP5 | Fixes aus R2/R3 (CH340C-Orientierung, offene Lötjumper, SRV05-4, RST-C, Bohrdatei, Abstände, Thermals) | diverse | R2, R3 | erledigt |
| R4 | Abschluss-Review Fertigungsdaten | `reviews/R4-final.md` | WP5 | erledigt (bedingt Go) |
| WP6 | Logo beidseitig + Fixes aus R4 | `scripts/logo/`, `assets/` | R4 | erledigt |
| R5 | Regressions-Review | `reviews/R5-regression.md` | WP6 | erledigt (Go) |
| WP7 | tscircuit-Skill anwenden: Courtyard-Fixes (C101/C102, Rotation C103/R301), `placementDrcChecksDisabled` entfernt (Keepouts mit `allowPlacements`), pinLabels/pinAttributes (U2/U3/U4/J1), Schaltplan mit `<schematicsheet>`/`<schematicsection>`, `npm run check`, Platzierungs-Check in `npm run fab` | `index.circuit.tsx`, `lib/*.tsx`, `scripts/check.mjs`, `scripts/fab.mjs`, `docs/DECISIONS.md` | R5 | erledigt |
| WP8 | 3D-Modell NE2-T1M: Suche (Ebyte-PcbLib ohne STEP, nicht bei LCSC/SamacSys) -> eigenes CadQuery-Modell, `cadModel` an U1, U1/J2 ohne `doNotPlace` (BOM/CPL-Ausschluss per Name), 3D-Renderings in README | `assets/models/ne2-t1m/`, `lib/NE2T1M.tsx`, `scripts/render-3d.cjs` | WP7 | erledigt |
| R6 | Regressions-Review WP7+WP8 (unabhängig) | `reviews/R6-regression.md` | WP8 | erledigt (Go) |
| WP9 | Handbestückungs-Variante: eigene Platine `hand.circuit.tsx` (alle R/C 0805 mit Handlöt-Pads, ESD diskret D201-D203 statt U2), `variant`-Prop der Sektionen, `npm run fab:hand` / `check:hand`, LCSC-Bestellliste, README-Abschnitt | `hand.circuit.tsx`, `lib/*.tsx`, `lib/placement.ts`, `scripts/fab.mjs`, `scripts/check.mjs`, `scripts/make-hand-bom.mjs`, `scripts/check-logo-area.mjs`, `docs/BOM-HAND.md`, `fab/hand/` | WP8 | erledigt |
| R7 | Review Handbestückungs-Variante (unabhängig) | `reviews/R7-hand.md` | WP9 | erledigt (bedingt Go) |
| WP10 | Fixes aus R7 (Hand-Variante): D203-Polung/Diodentest und D+/D--Brückenhinweis im README, Siebdruck (Jumper-Legende, D202/F1/JP2, Referenztexte der 0805-Teile mit eigenen Labels statt Footprint-Text, `USB`), LCSC-CSV ohne U1 und mit Reserve-Spalten, `F_Fab.gbr` aus dem Hand-Zip, C45783-Ersatzhinweis | `hand.circuit.tsx`, `lib/placement.ts`, `lib/*Section.tsx`, `scripts/fix-drill-slots.mjs`, `scripts/fab.mjs`, `scripts/make-hand-bom.mjs`, `README.md`, `docs/BOM-HAND.md`, `fab/hand/` | R7 | erledigt |

| WP11 | 3-Pad-Lötjumper JP1/JP2 (UART1/UART0), Auto-Reset Q301/Q302 (+R302/R303), R107 BOOT-Serienwiderstand, Header J3 PROG, README Flashen, offene Frage Pin 14/16 | `lib/UartSection.tsx`, `lib/ModuleSection.tsx`, `index.circuit.tsx`, `hand.circuit.tsx`, Skripte, Docs | WP10 | erledigt |
| R8 | Review Flashen per USB (WP11) (unabhängig) | `reviews/R8-flash.md` | WP11 | erledigt (bedingt Go) |
| WP12 | Fixes aus R8: C103 1 µF (F4), README esptool-Sequenz/Hinweise/Inbetriebnahme/Q-Rotation (F1, F2, F5, F6, F9), R101/R107 so nah wie möglich an Pin 3 (F3), Siebdruck (F7, F8), fab.mjs-Kopfkommentar | `lib/ModuleSection.tsx`, `index.circuit.tsx`, `hand.circuit.tsx`, `README.md`, `docs/*.md`, `scripts/make-hand-bom.mjs`, `scripts/fab.mjs` | R8 | erledigt |

## Schnittstellen-Vertrag (globale Netze)

Alle Sektionen sind React-Komponenten, die eine `<group>` zurückgeben und **nur über diese globalen Netze** (`net.<NAME>`) mit dem Rest verbunden sind. Komponentennamen sind global eindeutig (Präfixe unten).

| Netz | Bedeutung | erzeugt in | genutzt in |
|---|---|---|---|
| `VBUS` | 5 V roh aus USB-C (vor PTC) | WP2 | WP2 |
| `V5` | 5 V nach PTC | WP2 | WP2 (LDO-Eingang), WP3 (Header Pin „5V“) |
| `V3V3` | 3,3 V LDO-Ausgang | WP2 | WP1, WP3 |
| `GND` | Masse | alle | alle |
| `USB_DP` / `USB_DM` | USB D+/D− (nach ESD) | WP2 | WP3 (CH340C UD+/UD−) |
| `NE_RXD` | Modul-Pin 8 (Eingang), UART1-Seite von JP1 | WP1 | WP3 (JP1 pin1; Header) |
| `NE_TXD` | Modul-Pin 9 (Ausgang), UART1-Seite von JP2 | WP1 | WP3 (JP2 pin1; Header) |
| `NE_RXD0` / `NE_TXD0` | Modul-Pins 1 / 2 (UART0, Programmierung), UART0-Seite (Pad 3) von JP1 / JP2, Header J3 | WP1 | WP3 (JP1 pin3, JP2 pin3, J3) |
| `NE_BOOT` | Modul-Pin 3 (BOOT/GPIO0), R101 10 kΩ Pull-up, R107 | WP1 | WP1 |
| `NE_BOOT_EXT` | hinter R107 (1 kΩ): Q302 Kollektor, J3 BOOT | WP1 (R107) | WP3 (Q302, J3) |
| `CH_DTR` / `CH_RTS` | CH340C DTR# (Pin 13) / RTS# (Pin 14) | WP3 | WP3 (Q301/Q302, R302/R303) |
| `CH_TXD_R` | CH340C TXD nach R301 (1 kΩ), CH340-Seite (Mitte, Pad 2) von JP1 | WP3 | WP3 (R301 pin2, JP1 pin2) |
| `CH_RXD` | CH340-Seite (Mitte, Pad 2) von JP2, an CH340C RXD | WP3 | WP3 (JP2 pin2, U4 RXD) |
| `NE_RST` | Modul-Pin 4 (zusätzlich C103 1 µF nach GND) | WP1 | WP1, WP3 (Header) |
| `NE_RELOAD` | Modul-Pin 6 | WP1 | WP3 (Header) |
| `NE_EN` | Modul-Pin 5 | WP1 | WP3 (Header) |
| `NE_STATE0` / `NE_STATE1` | Modul-Pins 7 / 12 | WP1 | WP3 (Header) |

Referenz-Präfixe: WP1 `U1` (Modul), `R1xx`, `C1xx` · WP2 `J1` (USB-C), `U2` (ESD, nur JLC-Variante) bzw. `D201`/`D202`/`D203` (diskreter ESD, nur Hand-Variante), `U3` (LDO), `F1`, `R2xx`, `C2xx` · WP3 `U4` (CH340C), `JP1`/`JP2` (3-Pad), `J2`/`J3` (Header), `Q301`/`Q302`, `R302`/`R303`, `R107`, `R3xx`, `C3xx` · WP4 `H1–H4`.
