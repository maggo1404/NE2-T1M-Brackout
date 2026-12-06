# NE2-T1M Breakout – Design-Spezifikation

Quelle der Wahrheit für alle Arbeitspakete. Abweichungen nur mit Begründung in `docs/DECISIONS.md`.

## 1. Quellen

| Dokument | Ebyte-Download (cdebyte.com/products/NE2-T1M/4#Downloads) |
|---|---|
| User Manual (EN), 45 S. | `pdf-down.aspx?id=4305` – Kap. 3.2 (Technische Daten), 3.3 (Maße), 3.4 (Pinbelegung) |
| Encapsulated files (Footprint) | `pdf-down.aspx?id=4094` → ZIP → RAR → `NT1-M&NE2-T1M.PcbLib` (Altium, 1 Footprint) |
| Reference design | `pdf-down.aspx?id=3162` – Schaltplan Testboard *NT1M-TB* (CH340 + ME6211 + RS485) |
| AT command manual | `pdf-down.aspx?id=3029` |

Die Herstellerdateien sind **nicht** im Repo eingecheckt (Urheberrecht). Die unten stehenden Zahlen sind daraus extrahiert.

## 2. Elektrische Kenndaten (Manual 3.2)

- Versorgung **DC 2,9 – 3,6 V**, empfohlen 3,3 V, Netzteil ≥ **400 mA**
- Strom: Peak 180 mA @ 3,3 V, Standby 160 mA @ 3,3 V
- UART: **3,3 V TTL**, 600 – 460800 bps, Default 115200 8N1
- Maße Gehäuse: 32,5 × 16,5 × 17,5 mm (L × B × H inkl. Pins; Gehäusehöhe 14,0 mm)
- Default-IP 192.168.3.7, Port 8886, Web-Login admin/admin

## 3. Pinbelegung (Manual 3.4)

| Pin | Name | Funktion / Herstellerempfehlung | Beschaltung auf dem Breakout |
|---|---|---|---|
| 1 | RXD0 | Programmier-UART Eingang (3,3 V) | `NE_RXD0` -> JP1 Pad 3, Header J3 |
| 2 | TXD0 | Programmier-UART Ausgang (3,3 V) | `NE_TXD0` -> JP2 Pad 3, Header J3 |
| 3 | BOOT | NC, Programmierschnittstelle, **ext. Pull-up empfohlen** | 10 k → 3V3 |
| 4 | RST | Reset, LOW > 100 µs, **ext. Pull-up empfohlen** | 10 k → 3V3 + C103 1 µF nach GND (τ = 10 ms), auf Header |
| 5 | EN | HIGH = Vollduplex, LOW = Halbduplex (RS485-DE-Ausgang); für TTL Pull-up | 10 k → 3V3 + C103 1 µF nach GND (τ = 10 ms), auf Header |
| 6 | RELOAD | Werksreset: 5 – 10 s LOW | 10 k → 3V3 + C103 1 µF nach GND (τ = 10 ms), auf Header |
| 7 | STATE0 | 10M-Anzeige: HIGH default, LOW nach PHY-Link, toggelt bei Daten | Header + Kathode LED0 (Pin 13) |
| 8 | RXD | User-UART **Eingang** des Moduls, 3,3 V | ← CH340C TXD (über Lötjumper), Header |
| 9 | TxD | User-UART **Ausgang** des Moduls, 3,3 V | → CH340C RXD (über Lötjumper), Header |
| 10 | GND | Masse | GND |
| 11 | VCC | +3,3 V, ≥ 400 mA | 3V3 |
| 12 | STATE1 | 100M-Anzeige, wie STATE0 | Header + Kathode LED1 (Pin 16) |
| 13 | LED0− | Kathode RJ45-LED0 | → STATE0 (Pin 7) |
| 14 | LED0+ | Anode RJ45-LED0 | → Vorwiderstand → 3V3 |
| 15 | LED1+ | Anode RJ45-LED1 | → Vorwiderstand → 3V3 |
| 16 | LED1− | Kathode RJ45-LED1 | → STATE1 (Pin 12) |
| 0 (2×) | Shield | Schirmblech-Laschen | GND |

**Abweichung LED1 (vom Nutzer bestätigt):** Das Manual schlägt für LED1 Anode→STATE1, Kathode→GND vor. Da STATE1 nach Link-Aufbau LOW wird, würde die LED dann gerade *ohne* Link leuchten. Wir beschalten beide LEDs aktiv-low (Anode über R an 3V3, Kathode an STATE). Vorwiderstand: Referenzdesign nutzt 200 Ω.

## 4. Footprint-Geometrie (aus PcbLib extrahiert)

Ansicht **von oben (Bestückungsseite), Y nach oben**, Einheit mm, Ursprung = Altium-Footprint-Ursprung.
RJ45-Öffnung zeigt nach **+Y** (Gehäusekante y = +19,53). Pins liegen am Gehäuse-Ende bei −Y.

> Achtung: Der Python-Parser `pyaltiumlib` spiegelt Y (`read_bin_coord(scaley=-1)`). Die Werte unten sind korrigiert und gegen die Unteransicht im Manual (S. 11) plausibilisiert: dort sieht man von unten Pin 01 rechts, RJ45-Front oben ⇒ von oben mit Front nach +Y liegt Pin 1 links (x < 0). ✔

### 4.1 Signal-Pins (durchkontaktiert, Langloch)

Pad 1,4 (x) × 1,0 (y) mm oval, Bohrung **Langloch 0,8 (x) × 0,6 (y) mm**, Lötstopp +0,1 mm. Raster in x: 2,01 mm.

| Reihe | y | Pins (x) |
|---|---|---|
| A | −6,79 | 1: −5,025 · 2: −3,015 · 3: −1,005 · 4: +1,005 · 5: +3,015 · 6: +5,025 |
| B | −9,33 | 7: −6,15 · 8: −4,14 · 9: −2,13 · 10: +2,13 · 11: +4,14 · 12: +6,15 |

### 4.2 LED-Pins (durchkontaktiert, rund)

Hersteller: Pad 1,6 × 1,0 mm, Bohrung Ø 0,8 mm (→ Restring nur 0,1 mm, unter JLC-Empfehlung).
**Breakout: Pad 1,6 × 1,3 mm oval** (Restring 0,25 mm), Bohrung Ø 0,8 mm unverändert.

| Reihe | y | Pins (x) |
|---|---|---|
| C | −11,79 | 13: −5,90 · 14: −3,20 · 15: +3,20 · 16: +5,90 |

### 4.3 Schirmlaschen (durchkontaktiert, Langloch, Netz GND)

Hersteller: Pad 1,0 (x) × 2,8 (y), Langloch 0,8 (x) × 2,0 (y).
**Breakout: Pad oval (pill) 1,4 (x) × 3,0 (y)** (Restring ≥ 0,3 mm), Langloch unverändert. Pad muss oval sein: als Rechteck läge es nur 0,13 mm vom Ø3,4-Haltestift-Loch entfernt (oval: 0,42 mm, R1).
Positionen: (−8,30, +11,79) und (+8,30, +11,79).

### 4.4 Haltestifte (NPTH)

Ø 3,40 mm bei (−6,30, +9,00) und (+6,30, +9,00). Keepout-Kreis r = 1,7 mm (Herstellerdatei).

### 4.5 Gehäuse / Silkscreen / Courtyard

Gehäuse-Rechteck x ∈ [−8,30, +8,30], y ∈ [−12,97, +19,53] (16,6 × 32,5 mm).
Courtyard: Gehäuse + 0,25 mm, in x jedoch mindestens bis ±9,25 mm, damit die Schirm-Pads (bis x = ±9,0) eingeschlossen sind (R1). RJ45-Front (y = +19,53) **bündig zur Platinenkante** (max. 0,5 mm Überstand erlaubt).

### 4.6 Bekannte Unstimmigkeit

Die gerenderte Unteransicht im Manual (S. 11) zeigt die weißen Schirmlaschen weiter hinten (~15 mm von der Front), die PcbLib bei 7,74 mm. Die PcbLib ist maßgeblich (vom Hersteller für sein eigenes Testboard verwendet); die Grafik ist erkennbar nicht maßstäblich (Pinraster dort ≈ 2,3 mm statt 2,01 mm). **Vor Fertigung: Ausdruck 1:1 gegen echtes Modul halten.**

## 5. Schaltungsarchitektur (vom Nutzer bestätigt)

```
USB-C ──VBUS── (PTC 500 mA) ──+5V── AMS1117-3.3 ──3V3──┬── NE2-T1M VCC
   │                                                  ├── CH340C VCC/V3
   ├─D+/D−── SRV05-4 ── CH340C UD+/UD−            └── Header
   └─CC1/CC2── 5,1 kΩ → GND
CH340C TXD ─ R301 1k ─[CH_TXD_R]─ JP1 ┬ 1-2 ─[NE_RXD]──► NE2 RXD (8) ──► Header "RXD"
                                      └ 2-3 ─[NE_RXD0]─► NE2 RXD0 (1) ──► J3 "RXD0"
CH340C RXD ◄─[CH_RXD]─ JP2 ┬ 1-2 ─[NE_TXD]──  NE2 TXD (9) ──► Header "TXD"
                           └ 2-3 ─[NE_TXD0]─  NE2 TXD0 (2) ──► J3 "TXD0"
(JP1/JP2 ab Werk OFFEN; 1-2 = UART1 Daten, 2-3 = UART0 Flashen)
Auto-Reset: CH340C DTR# (13) ─R302 10k─ Q301.B, RTS# (14) ─ Q301.E, Q301.C ─ NE_RST (4)
            CH340C RTS# (14) ─R303 10k─ Q302.B, DTR# (13) ─ Q302.E, Q302.C ─ NE_BOOT_EXT ─ R107 1k ─ NE_BOOT (3) (R101 10k Pull-up) ; J3 "BOOT"
```

- **USB-UART:** CH340C (SOP-16, interner Takt, C84681). Betrieb an **3,3 V**: VCC und V3 verbunden, je 100 nF. Kein Pegelwandler nötig. Modem-Pins DTR#/RTS# (13/14) treiben den Auto-Reset (Q301/Q302), CTS/DSR/RI/DCD/R232 offen (R232 an GND, falls Datenblatt das verlangt – prüfen).
- **USB-C:** 16-Pin-Buchse, nur USB 2.0. CC1/CC2 je 5,1 kΩ an GND (UFP/Sink). D+ (A6/B6) und D− (A7/B7) jeweils verbunden. SBU offen. Schirm an GND.
- **ESD:** SRV05-4 (LCSC C7420376, JLC Preferred, SOT-23-6) an D+/D−, direkt an der Buchse. Genutzt werden nur Kanal Pin 1 (D−) und Pin 3 (D+); Pin 2 = GND, Pin 5 = VCC/VBUS, Pins 4/6 offen. Pinbelegung aus dem EasyEDA-Footprint abgeleitet und noch gegen das Hersteller-Datenblatt zu bestätigen.
- **3,3-V-Regler:** AMS1117-3.3 (C6186, Basic), Ein 10 µF + 100 nF, Aus 22 µF + 100 nF. Budget ≈ 200 mA Modul + 20 mA CH340C.
- **Trennung UART:** JP1/JP2 sind echte 2-Pad-Lötjumper, ab Werk **OFFEN** (kein `bridgedPins`). Jede Seite hat ein eigenes Netz: CH340C TXD -> R301 (1 kΩ) -> `CH_TXD_R` -> JP1 -> `NE_RXD`; `NE_TXD` -> JP2 -> `CH_RXD` -> CH340C RXD. Zum USB-Betrieb beide mit Lötzinn brücken; offen lassen für externen MCU am Header. Siebdruck: "JP1 TX / JP2 RX, bridge = USB, open = ext. MCU".
- **3-Pad-Jumper (WP11):** JP1/JP2 sind `solderjumper` mit 3 Pads (Mitte = CH340C-Seite, äußere Pads UART1 bzw. UART0), ab Werk offen. Netze `NE_RXD0`/`NE_TXD0` für UART0. Keepouts in den Lücken, über dem Pad-Streifen und unten über dem Jumper-Block.
- **Auto-Reset (WP11):** Q301/Q302 MMBT3904 (C20526, SOT-23, Pin 1 B, 2 E, 3 C) mit R302/R303 10 kΩ an den Basen; Wahrheitstabelle siehe README. **R107** 1 kΩ in Reihe zwischen Modul-BOOT (Pin 3; R101 10 kΩ Pull-up und R107 sitzen nebeneinander direkt unter dem Modul-Courtyard, Stub Pin 3 -> R101/R107: JLC 7,5/9,7 mm, Hand 8,4/10,4 mm; Pin 3 liegt ca. 6,4 mm im Courtyard, kürzer ist oben nicht möglich) und `NE_BOOT_EXT`: Low-Pegel ≈ 0,39 V (Vce(sat) 0,1 V).
- **Header J3 PROG:** 1x4, 2,54 mm, THT, von Hand gelötet (GND, TXD0, RXD0, BOOT), per Name aus JLC-BOM/CPL ausgeschlossen.
- **OFFENE FRAGE:** dk8.de nennt Pin 14 (LED0+) "3,3 V" und Pin 16 (LED1-) "Masse". Falls intern, schließt STATE1 an Pin 16 den Ausgang nach GND kurz. Vor der Bestellung an einem losen Modul Durchgang Pin 16-Pin 10 und Pin 14-Pin 11 messen. Keine Designänderung.
- **Header J2:** 1×10, 2,54 mm, THT (vom Nutzer selbst gelötet); Pin 1 ("5V OUT") ist nur Ausgang, kein Einspeisen von 5 V bei angeschlossenem USB: `5V, 3V3, GND, RXD, TXD, RST, RELOAD, EN, STATE0, STATE1` (RXD/TXD aus Modulsicht beschriftet).
- **Keine** Taster und **keine** zusätzlichen Status-LEDs (Nutzerentscheidung). Nur die RJ45-eigenen LEDs.
- **Montage:** 4 × M3-Löcher (Ø 3,2 mm, NPTH oder GND-plattiert), Abstand Lochmitte ↔ Kante ≥ 3,5 mm.

## 6. Fertigung

- JLCPCB, **2 Lagen**, 1,6 mm FR-4, HASL bleifrei, 1 oz.
- JLC-PCBA einseitig (Top), **nur SMD**. NE2-T1M und Stiftleiste lötet der Nutzer selbst (U1/J2/J3 per Name aus BOM/CPL ausgeschlossen, damit ihre 3D-Modelle sichtbar bleiben; JP1/JP2 `doNotPlace`).
- Passive: **0603** (R302/R303 10k C25804, R107 1k C21190), Q301/Q302 MMBT3904 C20526 (Basic), wo möglich **JLC Basic** (Liste siehe `docs/BOM.md`). Unvermeidliche Extended Parts: CH340C, USB-C-Buchse, PTC (SRV05-4 ist JLC Preferred, kein Extended-Aufschlag).
- Designregeln (Ziel, konservativ): Leiterbahn ≥ 0,2 mm Signal; 5V/3V3 Ziel ≥ 0,5 mm, tatsächlich vom Autorouter 0,2-0,3 mm (ausreichend für < 0,5 A), Kupfer-Abstand ≥ 0,15 mm (geprüft in `npm run fab`, gemessen min. 0,20 mm), Via 0,3/0,6 mm, Restring ≥ 0,15 mm.
- USB D+/D−: als Paar, kurz, möglichst ohne Via, 90 Ω differenziell wird bei Full-Speed (12 Mbit/s) nicht kritisch.

## 7. Toolchain

- `tscircuit` + `@tscircuit/cli` (lokal in `node_modules`), Build: `npx tsci build index.circuit.tsx`
- JLC-Footprints direkt per `footprint="jlcpcb:Cxxxx"` (lädt von easyeda.com).
- 3D-Modelle: EasyEDA-Modelle für die JLC-Teile; NE2-T1M selbst erstellt (`assets/models/ne2-t1m/`, kein Herstellermodell verfügbar, Maße aus Datenblatt/Foto, ersetzt nicht den 1:1-Ausdruck-Abgleich).
