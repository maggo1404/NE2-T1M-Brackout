# Bestellliste Handbestückungs-Variante (LCSC)

Variante `hand.circuit.tsx` (alle R/C in 0805 mit Handlöt-Pads, ESD diskret statt SRV05-4). Diese Datei wird von `scripts/make-hand-bom.mjs` erzeugt (`npm run fab:hand`), CSV: `fab/hand/NE2-T1M-Breakout-HAND-order-LCSC.csv`. Es gibt keine CPL-Datei (Handbestückung).

| Ref | Bedarf | Reserve | Bestellmenge | Beschreibung | Package | LCSC | Hinweis |
|---|---|---|---|---|---|---|---|
| C101, C203 | 2 | 2 | **4** | 22 uF | 0805 | [C45783](https://www.lcsc.com/product-detail/C45783.html) | JLC Basic |
| C102, C202, C204, C301, C302 | 5 | 2 | **7** | 100 nF X7R 50 V | 0805 | [C49678](https://www.lcsc.com/product-detail/C49678.html) | JLC Basic |
| C103 | 1 | 2 | **3** | 1 uF X7R 50 V (C103, RST) | 0805 | [C28323](https://www.lcsc.com/product-detail/C28323.html) | JLC Basic |
| C201 | 1 | 2 | **3** | 10 uF | 0805 | [C15850](https://www.lcsc.com/product-detail/C15850.html) | JLC Basic |
| D201, D202 | 2 | 2 | **4** | H5VSD3B ESD diode, bidirectional, 5 V, 1.5 pF (USB D+/D- to GND) | SOD-323 | [C20615806](https://www.lcsc.com/product-detail/C20615806.html) | JLC Preferred |
| D203 | 1 | 2 | **3** | SMF5.0A TVS, UNIDIRECTIONAL (cathode VBUS, anode GND) | SOD-123FL | [C19077497](https://www.lcsc.com/product-detail/C19077497.html) | JLC Preferred |
| F1 | 1 | 2 | **3** | PTC resettable fuse 500 mA hold, 6 V (SMD0805B050TF) | 0805 | [C269104](https://www.lcsc.com/product-detail/C269104.html) | JLC Extended |
| J1 | 1 | 0 | **1** | USB-C receptacle 16P SMD, USB 2.0 (TYPE-C-31-M-12) | SMD 16P + 4 THT shield tabs | [C165948](https://www.lcsc.com/product-detail/C165948.html) | JLC Extended |
| J2 | 1 | 0 | **1** | Pin header 1x10, 2.54 mm, straight | THT 1x10 P2.54 | [C57369](https://www.lcsc.com/product-detail/C57369.html) | JLC Extended |
| J3 | 1 | 0 | **1** | Pin header 1x4, 2.54 mm, straight (J3 PROG) | THT 1x4 P2.54 | [C2691448](https://www.lcsc.com/product-detail/C2691448.html) | JLC Extended |
| Q301, Q302 | 2 | 2 | **4** | MMBT3904 NPN transistor, SOT-23 (auto-reset) | SOT-23 | [C20526](https://www.lcsc.com/product-detail/C20526.html) | JLC Basic |
| R101, R102, R103, R104, R302, R303 | 6 | 2 | **8** | 10 kOhm 1 % | 0805 | [C17414](https://www.lcsc.com/product-detail/C17414.html) | JLC Basic |
| R105, R106 | 2 | 2 | **4** | 200 Ohm 1 % | 0805 | [C17540](https://www.lcsc.com/product-detail/C17540.html) | JLC Basic |
| R107, R301 | 2 | 2 | **4** | 1 kOhm 1 % | 0805 | [C17513](https://www.lcsc.com/product-detail/C17513.html) | JLC Basic |
| R201, R202 | 2 | 2 | **4** | 5.1 kOhm 1 % | 0805 | [C27834](https://www.lcsc.com/product-detail/C27834.html) | JLC Basic |
| U3 | 1 | 0 | **1** | AMS1117-3.3 LDO | SOT-223 | [C6186](https://www.lcsc.com/product-detail/C6186.html) | JLC Basic |
| U4 | 1 | 0 | **1** | CH340C USB-UART | SOP-16 | [C84681](https://www.lcsc.com/product-detail/C84681.html) | JLC Extended |
| U1 | 1 | 0 | 1 | Ebyte NE2-T1M UART-Ethernet module (THT, hand soldered) | THT module 18.5 x 32.5 mm | - | Ebyte, nicht LCSC (nur in dieser Datei, nicht in der CSV) |

Summe: 33 Bauteile bestückt (32 bei LCSC + U1 von Ebyte). LCSC-Bestellung: 17 Positionen, 56 Stück inklusive Reserve (Reserve = Passive R/C/PTC, Dioden und Transistoren je +10 %, mindestens +2; ICs und Stecker ohne Reserve). JP1/JP2 sind 3-Pad-Lötjumper (kein Bauteil), H1-H4 Montagelöcher.

## Hinweise

- Alle Teile sind JLC-Basic/Preferred/Extended-Teile mit LCSC-Nummer; der Bestand wurde am 2026-12-05 geprüft (alle lagernd). Widerstände/Kondensatoren gibt es in Streifen/Packungen zu 100 bis 4000 Stück: pro Wert reicht die Mindestmenge, ein paar Reserve-Teile einplanen (0805 geht beim Löten leicht verloren).
- **D203 (SMF5.0A) ist unidirektional und gepolt:** Kathode (Strich im Siebdruck, Pin 1 / `K`) an **VBUS**, Anode an GND. D201/D202 (H5VSD3B) sind bidirektional, ohne Polung. Die Pads von D201/D202 sind gegenüber dem LCSC-Footprint verlängert (1,2 x 0,9 mm statt 0,85 x 0,42 mm), damit sie sich von Hand löten lassen.
- Alle 0805-Pads sind Handlöt-Pads (Raster 2,25 mm, Pad 1,5 x 1,6 mm statt 1,825 mm / 1,025 x 1,4 mm). Die Footprint-Warnungen von tscircuit ("does not match supplier footprint") sind deshalb erwartet.
- **C45783 (22 uF, Samsung CL21A226MAQNNNE, 25 V):** laut DigiKey als obsolet geführt, bei LCSC noch gut lieferbar (> 4 Mio. Stück, 2026-12-05). Falls nicht mehr lieferbar: gleichwertiger Ersatz 22 uF / 0805 / X5R / >= 10 V, z. B. [C98190](https://www.lcsc.com/product-detail/C98190.html) (Samsung CL21A226MOQNNNE, 16 V, > 700 000 Stück) oder [C29277](https://www.lcsc.com/product-detail/C29277.html) (10 V). Verwendet an C101 (VCC Modul) und C203 (3V3-LDO-Ausgang).
- J1 (USB-C, 0,5 mm Pitch) ist das schwierigste Bauteil, siehe README "Handbestückungs-Variante".
- U1 (NE2-T1M) kommt von Ebyte (nicht bei LCSC) und steht deshalb nicht in der LCSC-CSV. J2 trägt die LCSC-Nummer, die tscircuit für `<pinheader>` automatisch vergibt (C57369, erste von drei Alternativen: C57369, C60563, C86750). J3 (1x4) ist ausdrücklich auf C2691448 gesetzt (die automatische Wahl C160338 wäre ein JST-2x2-Steckverbinder).
