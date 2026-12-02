# Arbeitspakete

| WP | Inhalt | Datei(en) | Abhängig von | Status |
|---|---|---|---|---|
| WP0 | Datenblatt/Footprint beschaffen, Spezifikation, Toolchain | `docs/SPEC.md`, `package.json` | – | erledigt (Orchestrator) |
| WP1 | NE2-T1M-Footprint + Modul-Beschaltung | `lib/NE2T1M.tsx`, `lib/ModuleSection.tsx`, `scripts/verify-footprint.mjs`, `tests/wp1.circuit.tsx` | WP0 | offen |
| WP2 | USB-C, ESD, PTC, 3,3-V-LDO | `lib/UsbPowerSection.tsx`, `tests/wp2.circuit.tsx` | WP0 | offen |
| WP3 | CH340C, UART-Lötjumper, Header J2 | `lib/UartSection.tsx`, `tests/wp3.circuit.tsx` | WP0 | offen |
| WP4 | Integration: Board, Platzierung, Montagelöcher, Routing, DRC, Gerber/BOM/CPL | `index.circuit.tsx`, `docs/BOM.md`, `fab/` | WP1–3 | offen |
| R1 | Review Footprint vs. Datenblatt/PcbLib (unabhängig) | `reviews/R1-footprint.md` | WP1 | offen |
| R2 | Review Schaltung/Elektrik (unabhängig) | `reviews/R2-schematic.md` | WP4 | offen |
| R3 | Review JLC-Teile/BOM/CPL + DFM/Layout (unabhängig) | `reviews/R3-bom-dfm.md` | WP4 | offen |

## Schnittstellen-Vertrag (globale Netze)

Alle Sektionen sind React-Komponenten, die eine `<group>` zurückgeben und **nur über diese globalen Netze** (`net.<NAME>`) mit dem Rest verbunden sind. Komponentennamen sind global eindeutig (Präfixe unten).

| Netz | Bedeutung | erzeugt in | genutzt in |
|---|---|---|---|
| `VBUS` | 5 V roh aus USB-C (vor PTC) | WP2 | WP2 |
| `V5` | 5 V nach PTC | WP2 | WP2 (LDO-Eingang), WP3 (Header Pin „5V“) |
| `V3V3` | 3,3 V LDO-Ausgang | WP2 | WP1, WP3 |
| `GND` | Masse | alle | alle |
| `USB_DP` / `USB_DM` | USB D+/D− (nach ESD) | WP2 | WP3 (CH340C UD+/UD−) |
| `NE_RXD` | Modul-Pin 8 (Eingang), Modulseite von JP1 | WP1 | WP3 (JP1 pin2; Header) |
| `NE_TXD` | Modul-Pin 9 (Ausgang), Modulseite von JP2 | WP1 | WP3 (JP2 pin1; Header) |
| `CH_TXD_R` | CH340C TXD nach R301 (1 kΩ), CH340-Seite von JP1 | WP3 | WP3 (R301 pin2, JP1 pin1) |
| `CH_RXD` | CH340-Seite von JP2, an CH340C RXD | WP3 | WP3 (JP2 pin2, U4 RXD) |
| `NE_RST` | Modul-Pin 4 (zusätzlich C103 100 nF nach GND) | WP1 | WP1, WP3 (Header) |
| `NE_RELOAD` | Modul-Pin 6 | WP1 | WP3 (Header) |
| `NE_EN` | Modul-Pin 5 | WP1 | WP3 (Header) |
| `NE_STATE0` / `NE_STATE1` | Modul-Pins 7 / 12 | WP1 | WP3 (Header) |

Referenz-Präfixe: WP1 `U1` (Modul), `R1xx`, `C1xx` · WP2 `J1` (USB-C), `U2` (ESD), `U3` (LDO), `F1`, `R2xx`, `C2xx` · WP3 `U4` (CH340C), `JP1`/`JP2`, `J2` (Header), `R3xx`, `C3xx` · WP4 `H1–H4`.
