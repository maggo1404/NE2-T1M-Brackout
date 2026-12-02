# WP3 – UART-Sektion (CH340C, JP1/JP2, J2)

Datei: `lib/UartSection.tsx` (`UartSection`), Test: `tests/wp3.circuit.tsx`.
Exponierte Netze: V5, V3V3, GND, USB_DP, USB_DM, NE_RXD, NE_TXD, NE_RST, NE_RELOAD, NE_EN, NE_STATE0, NE_STATE1.

## Teile

| Ref | Wert | Footprint | LCSC | Typ |
|---|---|---|---|---|
| U4 | CH340C | SOP-16 (inline, Pads aus EasyEDA C84681) | C84681 | Extended |
| C301 | 100 nF X7R 50 V | 0603 | C14663 | Basic |
| C302 | 100 nF X7R 50 V | 0603 | C14663 | Basic |
| R301 | 1 kΩ 1 % | 0603 | C21190 | Basic |
| JP1 | Lötjumper 2-Pad, gebrückt | solderjumper2_bridged12 | – (doNotPlace) | – |
| JP2 | Lötjumper 2-Pad, gebrückt | solderjumper2_bridged12 | – (doNotPlace) | – |
| J2 | Stiftleiste 1x10, 2,54 mm THT | pinheader | – (doNotPlace, Handlötung) | – |

## CH340C-Pinbelegung

Pinout laut EasyEDA-Symbol C84681 / WCH CH340C. Das Datenblatt-PDF war in der Sandbox nicht abrufbar (Proxy 403); Gegenprüfung gegen das WCH-Datenblatt steht aus.

| Pin | Name | Beschaltung |
|---|---|---|
| 1 | GND | GND |
| 2 | TXD | R301 -> JP1 -> NE_RXD |
| 3 | RXD | JP2 <- NE_TXD |
| 4 | V3 | V3V3 (bei 3,3 V Versorgung mit VCC verbinden) |
| 5 | UD+ | USB_DP |
| 6 | UD- | USB_DM |
| 7 | NC | offen |
| 8 | NC (EasyEDA-Symbol: "OUT#") | offen |
| 9-14 | CTS#, DSR#, RI#, DCD#, DTR#, RTS# | offen |
| 15 | R232 | offen (interner Pull-down, RS232-Modus aus) |
| 16 | VCC | V3V3 |

C301 an VCC, C302 an V3 (beide Pins liegen auf V3V3; zwei Kondensatoren sind billig und liegen jeweils nahe am Pin).

## Lötjumper und Serienwiderstand

- JP1/JP2: tscircuit `<solderjumper pinCount={2} bridgedPins={[["1","2"]]}>`, Footprint `solderjumper2_bridged12`: zwei Pads mit dünner Kupferbrücke, Default geschlossen, mit Messer durchtrennbar. Kein BOM/CPL (`doNotPlace`). Offen = externer MCU am Header J2 (RXD/TXD, Modulsicht) kann direkt das Modul bedienen.
- R301 (1 kΩ) in Serie CH340C TXD -> JP1: Bei geschlossenem JP1 und externem MCU, der NE_RXD treibt, entsteht sonst ein Output-Output-Konflikt. Mit 1 kΩ liegt der Kurzschlussstrom bei maximal ca. 3,3 mA, bei 460800 bps bleibt die Flanke (RC mit wenigen pF) unkritisch. Der Rückweg NE_TXD -> CH340C RXD ist Eingang, dort ist kein Widerstand nötig.

## Header J2 (1x10, Handlötung)

Pin 1 5V (V5), 2 3V3, 3 GND, 4 RXD (NE_RXD), 5 TXD (NE_TXD), 6 RST, 7 RELOAD, 8 EN, 9 ST0 (NE_STATE0), 10 ST1 (NE_STATE1). Silkscreen-Beschriftung über `pcbPinLabels` (im Render geprüft; STATE0/1 als "ST0"/"ST1" abgekürzt wegen Platz).

## Build

`npx tsci build tests/wp3.circuit.tsx`: schreibt `dist/tests/wp3/circuit.json`. Verbleibende Fehler: 8x `pcb_port_not_connected_error` nur für Netze mit einem einzigen Mitglied im Isolationstest (USB_DP/USB_DM, V5, NE_RST, NE_RELOAD, NE_EN, NE_STATE0/1). Autorouting läuft durch.

## Concerns

- U4-Footprint ist inline (Pad-Geometrie aus C84681), weil `jlcpcb:C84681` in der Sandbox nicht ladbar ist (Proxy). Kein Courtyard, kein 3D-Modell. In WP4 ggf. auf `jlcpcb:C84681` umstellen, wenn Netz verfügbar; Pad-Nummerierung ist identisch (1 oben links, gegen den Uhrzeigersinn).
- EasyEDA-Symbol nennt Pin 8 "OUT#", CH340C-Datenblatt (aus dem Gedächtnis) NC; Pin bleibt offen, daher unkritisch.
- CH340C läuft an V3V3 direkt: USB-Pegel D+/D- sind am CH340C 3,3-V-tolerant; Datenblatt erlaubt 3,3-V-Betrieb mit V3 = VCC.
- Die Platzierung in `UartSection.tsx` (pcbX/pcbY) ist nur ein Testlayout; WP4 muss sie ggf. überschreiben.
- Kein ESD/Schutz am Header; V5 am Header ist ungepuffert (nach PTC).
