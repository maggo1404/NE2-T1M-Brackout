# NE2-T1M Breakout

Breakout-Platine (40 x 55 mm, 2 Lagen) für das Ebyte-Modul **NE2-T1M** (UART zu Ethernet, RJ45 integriert) mit USB-C-Stromversorgung und USB-UART-Wandler (CH340C). Entworfen mit [tscircuit](https://tscircuit.com).

## Funktion

- USB-C (nur USB 2.0, 5,1 kΩ CC-Widerstände) -> PTC 500 mA -> AMS1117-3.3 -> 3,3 V für Modul und CH340C
- CH340C verbindet das Modul-UART (3,3 V) mit dem PC (virtueller COM-Port, 115200 8N1 Default)
- ESD-Schutz USBLC6-2SC6 an D+/D-/VBUS
- Beide RJ45-LEDs sind aktiv-low über 200 Ω an 3V3 beschaltet (an STATE0/STATE1)
- Pull-ups 10 kΩ an BOOT, RST, EN, RELOAD
- Das Modul (U1) und die Stiftleiste (J2) werden von Hand gelötet (nicht in BOM/CPL)

## Header J2 (1x10, 2,54 mm, links, Pin 1 oben)

| Pin | Name | Bedeutung |
|---|---|---|
| 1 | 5V | 5 V nach PTC (V5) |
| 2 | 3V3 | 3,3 V (LDO-Ausgang) |
| 3 | GND | Masse |
| 4 | RXD | Modul-RXD (Pin 8, Eingang des Moduls) |
| 5 | TXD | Modul-TXD (Pin 9, Ausgang des Moduls) |
| 6 | RST | Reset (low-aktiv) |
| 7 | RELOAD | Werksreset (5-10 s low) |
| 8 | EN | HIGH = Vollduplex, LOW = Halbduplex (RS485-DE) |
| 9 | ST0 | STATE0 (10M-Link/Aktivität) |
| 10 | ST1 | STATE1 (100M-Link/Aktivität) |

RXD/TXD sind aus Sicht des **Moduls** beschriftet (RXD = Eingang des Moduls).

## Lötjumper JP1 / JP2

JP1 (TX: CH340C -> Modul RXD) und JP2 (RX: Modul TXD -> CH340C) sind ab Werk **gebrückt** (Kupferbrücke). Zum Anschluss eines externen MCUs an den Header die Brücken mit einem Messer durchtrennen ("cut to disconnect CH340"); wieder verbinden mit Lötzinn.

## Bauen und exportieren

```bash
npm install
npm run build      # tsci build index.circuit.tsx (inkl. DRC, Autorouting)
npm run fab        # Gerber-ZIP, JLC-BOM/CPL, SVG/PNG-Bilder
```

Ergebnisse:

- `fab/NE2-T1M-Breakout-gerbers.zip` – Gerber/Drill für JLCPCB
- `fab/NE2-T1M-Breakout-BOM-JLC.csv`, `fab/NE2-T1M-Breakout-CPL-JLC.csv` – JLC-PCBA (nur Top, nur SMD)
- `docs/img/` – PCB- und Schaltplanbilder

Hinweise: Das Autorouting ist nicht vollständig deterministisch; nach Änderungen erneut bauen und DRC prüfen. 3D-Modell-Downloads (modelcdn.tscircuit.com) schlagen in gesperrten Netzen fehl, das ist unkritisch.

## Weitere Dokumentation

`docs/SPEC.md` (Spezifikation), `docs/BOM.md` (Stückliste, Layout, CPL-Hinweise), `docs/WORKPACKAGES.md`, `docs/wp2-notes.md`, `docs/wp3-notes.md`.

## Vor der Fertigung prüfen

- Modul-Footprint 1:1 ausdrucken und gegen das reale Modul halten (siehe SPEC 4.6)
- USB-C-Buchse: Lage der Steckerfront relativ zur Platinenkante
- CPL-Rotationen im JLC-Preview (siehe `docs/BOM.md`)
