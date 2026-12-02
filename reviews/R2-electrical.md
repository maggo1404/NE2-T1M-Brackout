# R2 – Independent electrical / schematic review (NE2-T1M Breakout v0.1)

Reviewer: independent agent (R2), 2026-12-02. I did not design this board.
Reviewed the **built netlist** in `dist/index/circuit.json` (built 06:45, after the last source edit at 06:38),
reconstructed with my own union-find over `source_trace` / `source_port` / `source_net`, plus `pcb_smtpad` /
`pcb_plated_hole` port hints and coordinates. I also read the source (`index.circuit.tsx`, `lib/*.tsx`).

Data sources used:
- NE2-T1M manual (§3.2, §3.4) text and vendor test-board schematic `NT1M-TB` (ref-1.png).
- **CH340 datasheet** (WCH `CH340DS1.PDF`, older Chinese edition covering CH340G/T/R; SOP-16 pinout is the same as CH340C except pins 7/8),
  fetched from a GitHub mirror. The current WCH revision that lists the CH340C itself (wch-ic.com / lcsc.com) could not be fetched: proxy 403.
- **AMS1117 datasheet** (Advanced Monolithic `ds1117.pdf`), fetched from a GitHub mirror.
- **USBLC6-2 datasheet** (ST), fetched from a GitHub mirror.
- EasyEDA/LCSC pinouts and footprint pads (Pcbparts `jlc_get_pinout`) for C84681 (CH340C), C165948 (USB-C), C2687116 (USBLC6, UMW), C6186 (AMS1117).
  Part parameters (`jlc_get_part`) for C269104 (PTC), C45783 (22 µF), C8218 (200 Ω).
- Not fetched: the C165948 mechanical drawing PDF (pcbparts.dev, lcsc.com: proxy 403). I checked the USB-C pin mapping only against the EasyEDA symbol and pad names.

## Netlist from circuit.json

```
V3V3     : U3.2(VOUT) U3.4(tab) U1.11(VCC) U4.4(V3) U4.16(VCC) J2.2 C101 C102 C203 C204 C301 C302 R101..R106.pin1
V5       : F1.2 U3.3(VIN) C201 C202 J2.1
VBUS     : J1.pin15/16 (A4B9/B4A9) F1.1 U2.5
GND      : U1.10 U1.SHIELD(both pads) U3.1 U4.1 U2.2 J1.13/14 (A1B12/B1A12) J1.EH1-4 R201.2 R202.2 J2.3 all C.pin2
USB_DP   : J1.pin8(A6) J1.pin10(B6) U2.1 U2.6 U4.5(UD+)
USB_DM   : J1.pin9(A7) J1.pin7(B7)  U2.3 U2.4 U4.6(UD-)
CC1/CC2  : J1.pin6(A5)-R201 / J1.pin12(B5)-R202
NE_RXD   : U1.8(RXD) J2.4 JP1.2      ;  JP1.1 - R301.2 ; R301.1 - U4.2(TXD)
NE_TXD   : U1.9(TxD) J2.5 JP2.1      ;  JP2.2 - U4.3(RXD)
NE_RST   : U1.4 R102 J2.6 | NE_EN: U1.5 R103 J2.8 | NE_RELOAD: U1.6 R104 J2.7 | BOOT: U1.3 R101 (local)
NE_STATE0: U1.7 U1.13(LED0-) J2.9 | NE_STATE1: U1.12 U1.16(LED1-) J2.10
LED0+ : U1.14-R105 | LED1+ : U1.15-R106
Open  : U1.1(RXD0) U1.2(TXD0) U4.7..U4.15 J1.A8/B8(SBU)
```
No `pcb_*_error` elements are present: all nets are routed. The 2nd shield pad has no trace but sits inside the GND pour on both layers. No named net has only one member.

## Check table

| # | Item | Expected | Found | Result | Sev. | Evidence |
|---|---|---|---|---|---|---|
| 1 | **CH340C footprint chirality (U4)** | SOP-16 pads counter-clockwise in top view, y up: pins 1–8 along the bottom row from left to right, 9–16 along the top row from right to left | Inline footprint uses the EasyEDA coordinates **unchanged**: pin 1 at (−4.445, **+2.872**), pins 1–8 along the **top** row from left to right. EasyEDA/LCSC pad data is **y-down** (Pcbparts: "mm from origin, y down"). tscircuit is y-up and flips y when it imports `jlcpcb:` footprints. Example: U2 C2687116 pin 1 is at y=+1.149 in EasyEDA and at −1.149 relative position in circuit.json. **U4 is therefore a mirror image.** A real CH340C cannot be placed on it. With the body in the normal orientation, pad 1 (GND net) lands on chip pin 16 (VCC) and pad 16 (V3V3 net) lands on chip pin 1 (GND), so the chip is reverse-powered and the 3V3 rail is shorted through it. Rotated 180°, the chip gets no supply at all. | ISSUE | **BLOCKER** | `lib/UartSection.tsx` L10–25 (`pin1 pcbY="2.872mm"`); Pcbparts C84681 pads `1: (−4.445, 2.872)`, `9: (4.445, −2.872)`, y-down; circuit.json U4 pad1 (1.445,−15.672) vs pad16 (1.445,−9.928) with rot 180 |
| 2 | U4 silkscreen / courtyard | Pin-1 marker and outline so JLC and hand inspection can check orientation | No silkscreen and no courtyard for U4 (`pcb_component_missing_courtyard_warning`) | ISSUE | major | circuit.json: no U4 silkscreen elements |
| 3 | CH340C pin functions | 1 GND, 2 TXD, 3 RXD, 4 V3, 5 UD+, 6 UD−, 7/8 NC (CH340C internal oscillator), 9–12 CTS/DSR/RI/DCD in, 13/14 DTR/RTS out, 15 R232, 16 VCC | Labels and nets match the datasheet (SOP-16 column) and the EasyEDA symbol. EasyEDA calls pin 8 "OUT#". It is left open, which is safe either way. | OK | – | CH340DS1 §4 pin table; `UartSection.tsx` pinLabels |
| 4 | CH340C at 3.3 V | V3 tied to VCC, both on 3.3 V, 0.1 µF on VCC | V3 and VCC on V3V3, C301 and C302 each 100 nF | OK | info | DS §5: "3.3V时 V3 应与 VCC 相连接". The old DS table gives VCC(V3=VCC) 3.3 typ / 3.8 max. AMS1117 tolerance is ±1.5–2 %. I could not check the current CH340C limit (3.0–3.6 V) because the newer DS was not reachable. |
| 5 | R232 / unused CH340C pins | R232 has an internal pull-down and can stay open. Modem inputs open. | All open | OK | info | DS: "R232 … 内置下拉电阻" |
| 6 | UART direction | CH340 TXD → module RXD (pin 8). Module TxD (pin 9) → CH340 RXD. | U4.2 → R301 → JP1 → NE_RXD = U1.8. U1.9 = NE_TXD → JP2 → U4.3. | OK | – | netlist |
| 7 | JP1/JP2 bridged by default, in series | Copper bridge between pads, in series with the right nets | `solderjumper2_bridged12`: 1.5×1.5 mm pads, pitch 2.54, 0.375 mm top copper bridge 1.04 mm long. JP1 is in the TXD path, JP2 in the RXD path. | OK | – | circuit.json pcb_trace JP1 (−3.75→−2.71, y −21.5, w 0.375) |
| 8 | R301 1 kΩ rationale | Limits contention current when an external MCU drives NE_RXD with JP1 still closed | 3.3 V / 1 kΩ = 3.3 mA. The CH340 VOH spec is at 3 mA, so this is fine. RC with about 10 pF ≈ 10 ns, against a 2.2 µs bit at 460800 Bd. Data still collides if both sides transmit. | OK | info | – |
| 9 | Floating input when JP1 is cut | Module RXD should not float | If JP1 is cut and nothing is on J2.4, module RXD floats. The module probably has an internal pull-up, but I cannot confirm it. | ISSUE | minor | – |
| 10 | NE2-T1M power | Pin 11 VCC = 3V3, pin 10 GND, shield = GND | Matches | OK | – | netlist |
| 11 | Pull-ups | BOOT, RST, EN (TTL → high = full duplex), RELOAD to 3V3 | 10 kΩ each. RST, EN and RELOAD also go to J2. | OK | – | manual §3.4 |
| 12 | RST RC | Vendor TB has 100 nF on RST (C15, with button). ESP-type CHIP_PU usually wants an RC delay. | No capacitor on NE_RST | ISSUE | minor | ref-1.png K1/C15/R18 |
| 13 | RXD0/TXD0/BOOT | Manual: NC, programming interface | Open (BOOT pulled up). No test pads, so firmware cannot be recovered. | OK | info | – |
| 14 | LED wiring (active-low, as SPEC decided) | Both LEDs: anode → R → 3V3, cathode → STATE | LED0: pin 14 (+) → R105 → 3V3, pin 13 (−) → STATE0. LED1: pin 15 (+) → R106 → 3V3, pin 16 (−) → STATE1. Consistent. | OK | – | netlist |
| 15 | LED current | Sane mA, within GPIO sink | 200 Ω (vendor TB uses the same value): (3.3 − Vf 2.0 − 0.1)/200 ≈ 6 mA. A green LED with Vf ≈ 2.8–3 V gets only about 1–2 mA and may look dim. 0603 dissipation < 10 mW. The STATE pin sink capability is not given in the manual. | OK | info | – |
| 16 | USB-C CC | Separate 5.1 kΩ to GND on each CC pin | R201 on A5, R202 on B5 | OK | – | netlist |
| 17 | D+/D− mapping | A6/B6 = D+, A7/B7 = D−, both pairs tied, no swap through to CH340 | pin8 (A6, DP1) + pin10 (B6, DP2) → USB_DP → U4.5 UD+. pin9 (A7, DN1) + pin7 (B7, DN2) → USB_DM → U4.6 UD−. | OK | – | EasyEDA C165948 pin names. Not checked against the vendor drawing. |
| 18 | VBUS/GND/shield | A4B9/B4A9 → VBUS, A1B12/B1A12 → GND, EH1–4 → GND, SBU open | Matches. Shield is tied straight to GND, which is acceptable. | OK | – | netlist |
| 19 | ESD pin map (USBLC6-2SC6) | 1/6 I/O1, 3/4 I/O2, 2 GND, 5 VBUS | 1+6 → USB_DP, 3+4 → USB_DM, 2 → GND, 5 → VBUS (before the PTC). EasyEDA pad hints O11/O12 and O21/O22 agree. | OK | – | ST DS pinout; Pcbparts C2687116 |
| 20 | PTC | Hold ≥ load (≈ 0.21 A), V ≥ 5.5 V | SMD0805B050TF: hold 0.5 A, trip 1 A, 6 V max, Ri min 0.15 Ω, R1max 0.85 Ω, −40…85 °C. Adequate. Modelled as a 0 Ω `resistor`, which only produces a refdes warning; the JLC BOM line is correct. | OK | info | jlc_get_part C269104 |
| 21 | AMS1117 SOT-223 pads | 1 GND/ADJ, 2 VOUT, 3 VIN, tab VOUT | U3 pin1 → GND, pin2 + pin4 (tab) → V3V3, pin3 → V5. The imported footprint is correctly oriented: not mirrored, tab opposite the pins. | OK | – | ds1117 "1-Ground/Adjust 2-VOUT 3-VIN, TAB IS OUTPUT"; Pcbparts C6186 pads |
| 22 | LDO input caps | ≥ 10 µF | C201 10 µF + C202 100 nF | OK | – | – |
| 23 | LDO output / stability | DS: "22 µF solid tantalum … ensures stability". All-ceramic is not specified. | 22 µF X5R 0805 at the LDO (C203) + 22 µF near the module (C101) + 3 × 100 nF. At 3.3 V DC bias that is about 2 × 12–15 µF effective, all low-ESR. Usually works with genuine AMS and the common clones, but it is outside the datasheet's guaranteed case. | ISSUE | minor | ds1117 "Stability" |
| 24 | Voltage budget | 3V3 within 2.9–3.6 V | V5 ≥ 4.75 − 0.21 A × ≤ 0.85 Ω ≈ 4.57 V. Dropout ≤ 1.3 V (spec at 0.8 A, lower at 0.2 A), so 3V3 stays in regulation, or ≥ 3.27 V in the worst case. OK for the module (≥ 2.9 V). For CH340C it is marginal only against the old DS "3.3 min". | OK | info | – |
| 25 | Thermal (LDO) | Tj well < 125 °C | Pd = (5.25 − 3.3) × 0.21 ≈ 0.41 W. θJA 90 °C/W → +37 °C. The tab (VOUT) gets only trace copper; the GND pour does not help it. | OK | minor | ds1117 θJA SOT-223 |
| 26 | Supply current | ≥ 400 mA source recommended | AMS1117 ≥ 0.9 A limit, PTC hold 0.5 A, load about 0.2 A | OK | – | – |
| 27 | Power trace widths | SPEC §6: ≥ 0.5 mm for 5V/3V3 | V3V3 has about 63 mm and V5 about 54 mm of 0.2 mm track. The U1 VCC decoupling stubs are 0.2 mm. Electrically harmless at 0.2 A (≈ 25–30 mV), but it does not meet the spec. | ISSUE | minor | circuit.json pcb_trace widths per net |
| 28 | Header J2 order | 5V, 3V3, GND, RXD, TXD, RST, RELOAD, EN, STATE0, STATE1 | Matches. RXD/TXD are labelled from the module's side. | OK | – | `UartSection.tsx` connections |
| 29 | Back-feed: external 5 V on J2.1 while USB connected | Should not drive host VBUS | V5 → PTC → VBUS → host. Nothing blocks it, so two supplies are paralleled. | ISSUE | minor | – |
| 30 | Back-feed: external 3V3 on J2.2, USB unplugged | Should not raise VBUS / V5 | AMS1117 conducts through its internal output → input diode (DS "internal diode between input and output"). V5, VBUS, the J1 VBUS pin and J2.1 rise to about 2.6 V. CH340C is also powered. Nothing is damaged, but it is unexpected. If both 3V3 and USB are present, the LDO simply sources less. | ISSUE | info | ds1117 "Protection Diodes" |
| 31 | Back-powering via UART lines | – | An external MCU driving J2.4 while the board is unpowered injects current into the module RXD clamp directly (no series R) and into CH340 through 1 kΩ. Normal for breakouts; document it. | OK | info | – |
| 32 | VBUS capacitance / inrush | USB: ≤ 10 µF at attach | 10 µF on V5, plus about 44 µF on 3V3 charged through the LDO. Common practice, technically above the limit. | ISSUE | info | – |
| 33 | Single-member nets / floating pins | none | None apart from the intentional NC pins listed above | OK | – | netlist |

## Prioritized recommendations

1. **(BLOCKER) Fix the U4 footprint mirror.** In `lib/UartSection.tsx`, negate `pcbY` of all 16 pads: pins 1–8 at y = −2.872, pins 9–16 at y = +2.872. Alternatively, use `footprint="jlcpcb:C84681"` when the network allows it. Then re-route, regenerate gerbers/CPL, and check U4 orientation in the JLC assembly preview.
2. **(major)** Add a pin-1 silkscreen marker and a courtyard to the U4 inline footprint, so assembly orientation can be checked visually.
3. (minor) Fatten the V3V3/V5 routes to ≥ 0.5 mm as SPEC §6 requires, and give the AMS1117 tab a V3V3 copper area.
4. (minor) Add a 100 nF capacitor from NE_RST to GND (vendor TB C15). Optionally add a weak 10–47 kΩ pull-up on NE_RXD so it is defined when JP1 is cut.
5. (minor) Label J2.1 as "5V out" in the docs/silkscreen, or add a Schottky diode in series with VBUS → V5 if feeding 5 V in through the header should be supported. Note in the README that 3V3 fed into J2 back-feeds VBUS to about 2.6 V through the LDO.
6. (minor / validate) Check the AMS1117 for oscillation on the prototype with an oscilloscope at about 0.2 A load steps. Spare fix: 1 Ω in series with C203, or a 22 µF tantalum.
7. (info) Optional test pads for module RXD0/TXD0/BOOT for firmware recovery.

## Not verified

- The current WCH CH340C datasheet. I used the older CH340DS1, whose SOP-16 pinout is identical apart from pins 7/8. The proxy blocked wch-ic.com, lcsc.com and pcbparts.dev.
- The C165948 receptacle mechanical drawing. The pin mapping rests on EasyEDA names A6/B6/A7/B7/A5/B5.
- The NE2-T1M internals: the RJ45 LED Vf, the STATE pin drive and sink capability, and whether RXD has an internal pull-up.
- The Brightking PTC full datasheet. I used only the JLC parameter table.
- I did not re-run `tsci build`; I reviewed `dist/index/circuit.json`, which is newer than every source file.
