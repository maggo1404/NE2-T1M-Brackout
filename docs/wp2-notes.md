# WP2 – USB-C / PTC / ESD / LDO (Notizen)

Dateien: `lib/UsbPowerSection.tsx`, `tests/wp2.circuit.tsx`. Globale Netze: `VBUS, V5, V3V3, GND, USB_DP, USB_DM`
(interne Netze `CC1`, `CC2` bleiben lokal; Stand der Stocks: JLC-Snapshot 2026-12-01).

## Bauteile

| Ref | Wert | Footprint | LCSC | Basic/Ext | Stock | Begründung |
|---|---|---|---|---|---|---|
| J1 | USB-C 16P, SMD (TYPE-C-31-M-12) | jlcpcb:C165948 | C165948 | Extended | 377k | EasyEDA-Footprint vorhanden, 4 THT-Schirmlaschen (mechanisch stabil), 16 Pads, hoher Stock |
| F1 | PTC 500 mA hold / 1 A trip, 6 V | 0805 | C269104 (Brightking SMD0805B050TF) | Extended (keine Basic-PTC vorhanden) | 1.76M | 73 Treffer, alle Extended; günstigster/best-stock |
| U2 | USBLC6-2SC6 (UMW) | jlcpcb:C2687116 (SOT-23-6) | C2687116 | Extended | 178k | Pin-kompatibel zum ST-Original (C7519, 29k Stock, 3x teurer). Keine Basic-Alternative |
| U3 | AMS1117-3.3 | jlcpcb:C6186 (SOT-223) | C6186 | Basic | 1.09M | laut SPEC |
| R201, R202 | 5,1 kΩ 1 % | 0603 | C23186 | Basic | 16M | CC1 / CC2 je eigener Widerstand |
| C201 | 10 µF 25 V X5R | 0805 | C15850 | Basic | 9.5M | LDO-Eingang |
| C202, C204 | 100 nF 50 V X7R | 0603 | C14663 | Basic | 45M | Ein-/Ausgang |
| C203 | 22 µF 25 V X5R | 0805 | C45783 | Basic | 4.1M | LDO-Ausgang (einzige Basic-22µF; Lifecycle laut Mouser "last time buy") |

Zusätzliche Extended-Teile gegenüber SPEC §6: **F1 (PTC)** sicher Extended, J1, U2 wie erwartet.

## USB-C Pad-Mapping (C165948, im circuit.json geprüft; Port-Hints der Pads)

| Footprint-Pad (pinN) | Pad-Name | Signal | Netz |
|---|---|---|---|
| 16 / 15 | A4B9 / B4A9 | VBUS | VBUS |
| 13 / 14 | A1B12 / B1A12 | GND | GND |
| 6 | A5 | CC1 | CC1 -> R201 -> GND |
| 12 | B5 | CC2 | CC2 -> R202 -> GND |
| 8 / 10 | A6 / B6 | D+ (DP1/DP2) | USB_DP |
| 9 / 7 | A7 / B7 | D- (DN1/DN2) | USB_DM |
| 11 / 5 | A8 / B8 | SBU1 / SBU2 | unverbunden |
| 1–4 | EH (Schirm-THT-Laschen) | Shield | GND |

In `connections` werden die Pad-Namen (A4B9, A6, ...) bzw. `pin1..pin4` genutzt. Die Pads A6/B6 bzw. A7/B7 liegen interleaved (A6 x=-0,25, A7 +0,25, B6 +0,75, B7 -0,75), Routing muss daher kreuzen/Pads kurz verbinden – normal für USB-C.

Ausrichtung: Im Test (J1 bei y=-9 mm, Platine y∈[-15,15]) zeigt die Steckeröffnung nach -Y (unten), Schirm-Outline endet ~0,3 mm vor der Platinenkante bei y=-15 → nur y-Position in WP4 so setzen, dass die Steckerfront bündig mit der Kante ist (Kante ≈ J1.y − 5,9 mm bei Rotation 0). Es gibt kein insertionDirection-Prop; Drehung per `pcbRotation`.

## ESD-Topologie
USBLC6-2SC6: Pins 1/6 (I/O1) und 3/4 (I/O2) sind intern gebrückt, daher hängt der Chip als Stichleitung direkt auf USB_DP/USB_DM (Pin 1+6 → USB_DP, 3+4 → USB_DM, Pin 2 GND, Pin 5 VBUS). USB_DP/DM sind damit zugleich das Netz an der Buchse und das Netz zum CH340C; Platzierung: U2 direkt an J1.

## Spannungsbudget
- USB min. 4,75 V
- PTC 0805 (Ri ≤ ~0,15–0,85 Ω je nach Teil, bei 0,22 A) → Drop ≈ 0,03–0,19 V → V5 ≥ ≈ 4,56 V
- AMS1117 Dropout bei ~220 mA: typ. ≈ 1,0–1,1 V (Datenblatt max 1,3 V @ 1 A) → V5 − Dropout ≥ ≈ 3,26 V
- ⇒ 3V3 bleibt geregelt (3,3 V ±1–2 %); selbst im Worst Case (Regelung im Dropout) ≥ ≈ 3,26 V ≫ 2,9 V Mindestspannung des Moduls. Reserve > 0,3 V.
- Verlustleistung LDO: (5 − 3,3) × 0,22 ≈ 0,37 W in SOT-223 – ok, Kupferfläche am Tab (VOUT, Pin 4) empfehlenswert (WP4).
- Nachweis PTC: Hold 500 mA bei 25 °C, deratet bei +60 °C auf ~350 mA – reicht für ≈ 220 mA, aber nicht viel Reserve.

## Bedenken
1. **AMS1117 + Keramik-Ausgangskondensator:** Datenblatt verlangt ≥ 22 µF (Tantal) mit ESR ca. 0,1–1 Ω für Stabilität. Reiner MLCC (ESR < 10 mΩ, bei 3,3 V DC-Bias effektiv nur ~10–15 µF) kann bei manchen Chargen/Klonen schwingen (meist harmlos, aber Überschwinger/Brummen möglich). Praxis: 22 µF-X5R funktioniert meist. Maßnahme falls nötig: 1 µF-Elko/Tantal parallel oder ~0,5–1 Ω Serienwiderstand; im Layout C203 direkt am Ausgang. Im Zweifel Test am Prototyp mit Oszilloskop/Last-Sprung.
2. C45783 (22 µF 0805) hat laut Mouser Lifecycle "Last time buy/EOL", JLC-Stock aber 4,1 M; kein Basic-Ersatz vorhanden.
3. Alle Teile ohne Basic-Status: J1, U2, F1 (Extended-Gebühren).
4. Nur 1 Basic-USB-C/PTC/ESD existiert nicht; ggf. ST-Original C7519 statt UMW wählen (gleicher Footprint).
5. USB-C: CC-Widerstände ohne Funktion bei USB-A-auf-C-Kabel, aber 5,1 kΩ ist korrekt für Sink; V5-Strom ist auf 500 mA (PTC) / 900 mA (USB 2.0 Standard-Port 500 mA) begrenzt – Modul 180 mA + CH340C reicht, SPEC-Hinweis ≥ 400 mA Netzteil bezieht sich auf die Quelle, nicht auf den PTC (hold 500 mA ok).
6. Footprint-Warnungen "may not have availability" und Datenblatt-/3D-Modell-Fetches schlagen in der Sandbox fehl (Proxy) – ignoriert.

## Build
`npx tsci build tests/wp2.circuit.tsx` → 1 passed, keine Fehler (Autorouting erfolgreich; Platzierung nur Testlayout, WP4 platziert neu). PNG-Export: `npx tsci export tests/wp2.circuit.tsx -f pcb-png`.
