# R1 – Independent footprint review: Ebyte NE2-T1M

Reviewer: independent agent (R1). Date: 2026-12-02.
Inputs (vendor data, not in repo): `NT1-M&NE2-T1M.PcbLib` (Altium, `PCBComponent_1`), User Manual id 4305 (pp. 10–12 =
manual pages 3.3/3.4), reference schematic id 3162 (`NT1M-TB.kicad_sch`, KiCad 8).

Method: the `PCBComponent_1/Data` stream was decoded **by hand from the raw binary** (own parser, record walk with
type byte + length-prefixed subrecords; pads = type 0x02 with 6 subrecords, layout per KiCad `APAD6`; vias 0x03,
tracks 0x04, arcs 0x01). pyaltiumlib was **not** used for the numbers. The record walk consumed the stream exactly
to its end (18 pads, 2 vias, 4 tracks, 3 arcs, no unknown records), which confirms the framing. Units: 1/10000 mil
→ mm (×2.54e-6); Altium Y axis points up; footprint coordinates are top view by Altium convention.
Step 1 (below) was completed before reading `docs/SPEC.md`.

## 1. Independent pad/hole table (top view, Y up, mm, origin = Altium footprint origin)

All pads: layer MultiLayer (74), plated = 1, pad shape code 1 (= round, i.e. oval when X≠Y), simple pad mode.
Slot semantics: hole size = slot width, slot length in subrecord 6, slot rotation 0 relative to pad rotation.

| Pad | x | y | Pad size (as drawn, X×Y) | Shape | Hole | Plated |
|---|---|---|---|---|---|---|
| 1 | −5.025 | −6.790 | 1.4 × 1.0 (rot 180) | oval | slot 0.8 (X) × 0.6 (Y) | yes |
| 2 | −3.015 | −6.790 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 3 | −1.005 | −6.790 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 4 | +1.005 | −6.790 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 5 | +3.015 | −6.790 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 6 | +5.025 | −6.790 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 7 | −6.150 | −9.330 | 1.4 × 1.0 (rot 180) | oval | slot 0.8 × 0.6 | yes |
| 8 | −4.140 | −9.330 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 9 | −2.130 | −9.330 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 10 | +2.130 | −9.330 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 11 | +4.140 | −9.330 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 12 | +6.150 | −9.330 | 1.4 × 1.0 | oval | slot 0.8 × 0.6 | yes |
| 13 | −5.900 | −11.790 | 1.6 × 1.0 (rot 0) | oval | round Ø0.8 | yes |
| 14 | −3.200 | −11.790 | 1.6 × 1.0 | oval | round Ø0.8 | yes |
| 15 | +3.200 | −11.790 | 1.6 × 1.0 | oval | round Ø0.8 | yes |
| 16 | +5.900 | −11.790 | 1.6 × 1.0 | oval | round Ø0.8 | yes |
| 0 (shield) | −8.300 | +11.790 | 2.8 × 1.0 rot 90 → **1.0 (X) × 2.8 (Y)** | oval | slot 2.0 × 0.8 rot 90 → **0.8 (X) × 2.0 (Y)** | yes |
| 0 (shield) | +8.300 | +11.790 | 1.0 (X) × 2.8 (Y) | oval | slot 0.8 (X) × 2.0 (Y) | yes |
| post | −6.300 | +9.000 | (via record, Ø 3.4 = hole) | – | round Ø3.4, no ring | effectively NPTH |
| post | +6.300 | +9.000 | (via record, Ø 3.4 = hole) | – | round Ø3.4, no ring | effectively NPTH |

Other data:
- Solder mask: pins 1–12 "by rule" (cached value 0.1016 mm); pins 13–16 and shield "manual" +0.01 mm. Paste: none (THT).
- Pitch: rows A/B 2.01 mm in X; row A↔B 2.54 mm; row B↔C 2.46 mm.
- Body outline (Top Overlay, layer 33, 0.1 mm lines): x ∈ [−8.30, +8.30], y ∈ [−12.97, +19.53] → 16.6 × 32.5 mm
  (manual: 16.5 × 32.5 mm).
- Mechanical layers 56/57: circles r = 1.70/1.64 mm around the posts (keepout / post outline).
- No pin-1 marker in the vendor silkscreen.

**RJ45 opening edge: +Y (y = +19.53).** Evidence: all signal pins sit 1.2–6.2 mm from the −Y edge; the 3D render
(manual §3.3) shows the thin signal pins at the rear and the heavy shield leg a few mm behind the front face, and
the bottom-view picture (§3.4) has the pin stubs at the end opposite the jack.

**Chirality.** Vendor footprint (top view, opening up): pin 1 at x < 0 (left), pins 7 and 13 on the left, 12 and
16 on the right. Manual §3.4 picture is a bottom view (dark plastic underside with the pin stubs visible; the top is
the labelled metal shield): with the jack end up it shows 01, 07 and 13 on the **right**, 06, 12 and 16 on the left.
Mirroring the bottom view gives pin 1 on the left in top view, so the two vendor sources agree. The pin-stub dots
in the picture also match the pattern: 6 evenly spaced (row A, farthest from the rear edge), 3+3 with a centre gap
(row B), and 4 at the rear edge (row C, ±3.2/±5.9). Pin numbering inside rows is monotonic: 1→6 left→right,
7→9 left group, 10→12 right group, 13,14 left, 15,16 right.

## 2. Diff against SPEC.md §4

| Item | SPEC | Independent | Result |
|---|---|---|---|
| View convention (top, Y up, Altium origin) | as stated | same | OK |
| RJ45 opening at +Y, edge y = +19.53 | yes | yes | OK |
| Pin 1 at x < 0 (top view, opening up) | yes | yes | OK |
| Bottom-view argument (p. 11) | 01 right in bottom view ⇒ left from top | same reasoning, also checked rows B and C | OK |
| pyaltiumlib Y flip remark | "values corrected" | raw decode gives the values in §4 directly with Y up | OK (values correct; the remark is unverified but irrelevant) |
| 4.1 pad 1.4 × 1.0 oval, slot 0.8 (X) × 0.6 (Y) | yes | yes | OK |
| 4.1 mask +0.1 | +0.1 | rule-based, cached 0.1016 | OK (follow the JLC/tool default) |
| 4.1 row A y = −6.79, x = ∓5.025/∓3.015/∓1.005 | yes | yes | OK (6/6) |
| 4.1 row B y = −9.33, x = ∓6.15/∓4.14/∓2.13 | 7..9 left, 10..12 right | same | OK (6/6) |
| 4.2 vendor LED pad 1.6 × 1.0, Ø0.8 | yes | yes | OK |
| 4.2 row C y = −11.79, 13: −5.90, 14: −3.20, 15: +3.20, 16: +5.90 | yes | yes | OK |
| 4.2 breakout pad 1.6 × 1.3 oval | deviation | see §4 | OK (manufacturability improved, no collision) |
| 4.3 vendor shield pad 1.0 (X) × 2.8 (Y), slot 0.8 × 2.0 vertical | yes | yes | OK |
| 4.3 positions (±8.30, +11.79), net GND | yes | yes | OK |
| 4.3 breakout pad 1.4 × 3.0 | **shape not stated** | see §4 | CONCERN (low): must be oval/pill, not rectangular |
| 4.4 posts Ø3.40 NPTH at (±6.30, +9.00), keepout r 1.7 | yes | yes (vendor stores them as via, Ø = hole) | OK |
| 4.5 body rectangle 16.6 × 32.5 | yes | yes | OK |
| 4.5 courtyard = body + 0.25 | x ±8.55 | shield pads reach x ±8.8 (vendor) / ±9.0 (breakout) | CONCERN (low): courtyard must enclose the pads |
| 4.5 front flush with board edge | yes | no conflict; the nearest copper (shield pads) ends at y = 13.29, 6.2 mm from the front edge | OK |
| 4.6 shield position conflict (picture vs PcbLib) | PcbLib wins | agree: the picture is not to scale (its posts and tabs are in the wrong order front-to-back as well); the 3D render shows the shield leg ≈ 8–9 mm behind the front, which fits 7.74 mm | OK, keep the 1:1 printout check |

No position, numbering or mirroring mismatch found.

## 3. Pin function table (SPEC §3) vs manual §3.4

| Pin | Result | Note |
|---|---|---|
| 1 RXD0, 2 TXD0 – leave open | OK | Manual: "NC, programming interface, no need to …" (garbled English; it means leaving them unconnected is fine). Optional: put them on test pads for firmware recovery. |
| 3 BOOT – 10 k pull-up | OK | Manual: "external pull-up recommended". |
| 4 RST – 10 k pull-up, on header | OK | Manual: active LOW > 100 µs, pull-up recommended. The reference board adds 100 nF to GND (R18 10 k + C15 100 nF + button); an optional 100 nF footprint is recommended (INFO). |
| 5 EN – 10 k pull-up | OK | Manual: pull-up for TTL (full duplex). The reference board's 1 k pull-down (R22, MCUEN) only applies to its RS485 jumper option. |
| 6 RELOAD – 10 k pull-up | OK | The manual only asks for 5–10 s LOW; the pull-up does no harm. |
| 7 STATE0 / 12 STATE1 | OK | Descriptions match (HIGH by default, LOW after link, toggles with data). |
| 8 RXD = module input, 9 TxD = module output | OK (plausible) | The manual gives only the names, not the direction. The names and the reference board (CH340 RXD ← USR_TX) are consistent with this. Verify with the AT manual or on the bench before swapping JP1/JP2 roles. |
| 10 GND, 11 VCC | OK | |
| 13 LED0−, 14 LED0+ | OK | Manual: LED0− → pin 7, LED0+ → 3.3 V. The reference board puts 200 Ω in series with the anode (R19 on J7). |
| 15 LED1+, 16 LED1− | DEVIATION (documented) | See below. |
| Shield → GND | OK | |

**LED1 wiring (CONCERN, low/medium).** The manual (pin 15: LED1+ → pin 12; pin 16: LED1− → GND) and the reference
schematic (J6: R20 200 Ω in series from "Green LED1", other side GND) both drive LED1 active-high. The SPEC's
argument is correct by the manual's own text: STATE1 is HIGH with no link, so the vendor wiring lights LED1 when
there is no 100M link. The SPEC's active-low wiring (anode via R to 3V3, cathode to STATE1) is electrically safe: the
current is about the same magnitude as in the vendor wiring, only sunk instead of sourced. The risk is that the
manual is wrong about STATE1's polarity (the vendor wired it active-high twice), which would invert the indicator.
That is cosmetic, not damaging. Recommendation: add a 3-pad solder jumper or two 0 Ω options for LED1 so that either
polarity can be selected. Consider 1 kΩ instead of 200 Ω (≈1.3 mA vs ≈6 mA through a GPIO with no specified drive
strength). RJ45 LEDs are bright enough at that current.

## 4. Deliberate deviations – manufacturability (JLCPCB)

JLC reference values used: PTH annular ring min ≈ 0.15 mm (SPEC target 0.15); plated slot min width 0.5 mm;
copper-to-NPTH ≥ 0.2 mm; copper clearance ≥ 0.2 mm (SPEC).

| Feature | Annular ring (min) | Nearest neighbour clearance | Result |
|---|---|---|---|
| Signal pins 1–12 (vendor, unchanged) | 0.2 (Y), 0.3 (X) | 0.61 pad-to-pad in a row; 1.54 between rows | OK |
| Signal slot 0.8 × 0.6 | width 0.6 ≥ 0.5 | – | CONCERN (low): a slot this short (length/width 1.33) is often routed as an oversized hole or merged hits. Tell JLC "plated slots" or accept a ~Ø0.8 round result. A 0.8 round hole still fits the pin if it is ≤ 0.5 mm square. |
| LED pins, vendor 1.6 × 1.0 / Ø0.8 | **0.10** (Y) | – | below JLC min → enlarging is justified |
| LED pins, breakout 1.6 × 1.3 / Ø0.8 | 0.25 (Y), 0.40 (X) | 13↔14 / 15↔16: 1.10; row C ↔ row B: 1.31 (Y); pad edge to body edge: 0.53 | OK |
| Shield, vendor 1.0 × 2.8 / 0.8 × 2.0 | **0.10** (X), 0.40 (Y) | to post NPTH: 0.55 | below JLC min → enlarging is justified |
| Shield, breakout 1.4 × 3.0 **oval** / 0.8 × 2.0 | 0.30 (X), 0.50 (Y) | to post NPTH edge (Ø3.4 at ±6.3, 9.0): **0.42 mm** | OK |
| Shield, breakout 1.4 × 3.0 **rectangular** (if implemented so) | 0.30 / 0.50 | to post NPTH edge: **0.13 mm** | would violate copper-to-NPTH ≥ 0.2 → must be oval |

Current `lib/NE2T1M.tsx` uses `shape="pill"` for the shield (checked read-only), which is OK. The SPEC text should
say "oval/pill" explicitly so nobody switches it to a rectangle.
The shield pads stick out 0.7 mm beyond the body outline (x ±9.0). Keep other parts and tracks clear of the
corresponding courtyard. The 0.5 mm overhang allowance at the board edge is unaffected because the pads are far
from the front edge.

## 5. Severity summary

| # | Item | Severity |
|---|---|---|
| – | Positions, numbering, chirality, opening edge, hole sizes | **No mismatch** |
| C1 | SPEC 4.3 does not state the breakout shield pad shape; a rectangle would give 0.13 mm to the NPTH post | Low (implementation uses pill: OK) |
| C2 | Courtyard "body + 0.25" does not enclose the shield pads (x up to ±9.0) | Low |
| C3 | LED1 polarity deviates from both vendor sources; the reasoning is sound but unverified on hardware | Low/Medium (cosmetic) → add a polarity jumper and consider 1 kΩ |
| C4 | The 0.8 × 0.6 short plated slots may be fabricated as round holes | Low |
| C5 | UART direction (8 = input, 9 = output) not stated in the manual; inferred | Low → bench-check (jumpers allow swap) |
| I1 | Optional 100 nF on RST like the reference board; optional test pads for RXD0/TXD0/BOOT | Info |
| I2 | Add a pin-1 silkscreen marker (vendor has none) at (−5.0, −6.0) or near pin 1 | Info |

## 6. Verdict

The SPEC §4 footprint matches the vendor PcbLib exactly in every position, size and number. It is not mirrored:
pin 1 is top-left with the jack opening at +Y, and both vendor sources agree on this. The deliberate pad
enlargements fix vendor annular rings of 0.1 mm and do not collide with anything, provided the shield pads stay oval.
Confidence: high (≈95 %) for geometry and chirality. Medium for LED1 polarity and the UART direction, which depend on
the manual's prose.
