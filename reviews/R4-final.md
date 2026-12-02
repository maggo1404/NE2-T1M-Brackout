# R4: Final independent review before ordering (NE2-T1M Breakout v0.1, commit 7d11e6c)

Reviewer: independent agent (R4), 2026-12-02. I did not design this board and did not change any design files.

## What I analysed

- **The committed fab outputs**: `fab/NE2-T1M-Breakout-gerbers.zip` (11 files: F/B Cu, Mask, Paste, Silk, Edge_Cuts, `drill-L1-L2.drl`, `drill_npth.drl`), `fab/*BOM-JLC.csv` and `fab/*CPL-JLC.csv`.
- **`dist/index/circuit.json`**. Its file time (07:59:28) is later than the fab zip (07:59:04), and it has a different md5 from the build-history snapshots. Its routing is the same as the gerbers, though: same 42 vias at the same coordinates, same 75 traces. I treat it as matching the fab outputs. I did not rebuild.
- **My own checker** (gerbonara + shapely, venv in the scratchpad). It:
  - parses both copper layers with dark/clear polarity;
  - joins copper islands across layers through every plated drill hit;
  - names each island from the circuit.json pad positions;
  - reports shorts, opens, floating copper, different-net clearance per layer, copper to board edge, copper to NPTH, thermal-relief ring fill, copper slivers, and silk inside mask openings.
- I also ran `scripts/check-clearance.mjs` and `scripts/verify-ic-orientation.mjs`. Their results match mine: min clearance 0.200 mm, and U2/U3/U4 counter-clockwise.
- **Pcbparts**: `jlc_get_parts` for all 12 LCSC numbers, `jlc_get_part(live)` for C7420376, and `jlc_get_pinout(footprint)` for C7420376, C6186 and C84681.
- **SRV05-4 datasheet**: the LCSC and pcbparts PDF links were blocked by the proxy (403).

## Result table

| # | Item | Status | Severity | Evidence |
|---|---|---|---|---|
| 1 | U4 CH340C land pattern (R2#1/R3#1) | VERIFIED-FIXED | (was blocker) | Now `jlcpcb:C84681`. Gerber/circuit.json pads in top view: pin1 (-7.445,-17.372) bottom-left, pins 1-8 run along the bottom row left to right, pins 9-16 along the top row right to left. That is counter-clockwise (signed area +51 mm²). Each pad equals the EasyEDA pad with y flipped (y-down to y-up). Nets: pin1 GND, pin16 V3V3, pin4 V3V3, pin2 TXD → R301.1, R301.2 = CH_TXD_R → JP1.1, pin3 = CH_RXD ← JP2.2, pin5 USB_DP, pin6 USB_DM. 7-15 open (R232 has an internal pull-down). |
| 2 | U4 pin-1 marker / outline (R2#2) | VERIFIED-FIXED | (was major) | The silk has a body outline and a dot at pin 1 (bottom-left), plus a second dot outside the body next to pad 1. |
| 3 | U2 SRV05-4 orientation and pinout | VERIFIED-FIXED (pinout: standard SRV05-4 assumed) | info | Pads are counter-clockwise, pin1 (3.05,-14.80) bottom-left. Nets: 1 USB_DM, 2 GND, 3 USB_DP, 5 VBUS, 4/6 open. This matches the standard SRV05-4 pinout (1/3/4/6 I/O, 2 GND, 5 VCC). The EasyEDA symbol for C7420376 numbers the pins only. I could not fetch the hongjiacheng datasheet (403). C7420376: Preferred, 525 k in stock (live). |
| 4 | U3 AMS1117 SOT-223 orientation | VERIFIED-FIXED / OK | – | Board pads: pin1 (11.57,-10.20) = GND, pin2 (11.57,-12.50) = V3V3, pin3 (11.57,-14.80) = V5, tab (17.51,-12.50) = V3V3. This equals the EasyEDA C6186 pads rotated 180° with y flipped. Not mirrored. |
| 5 | JP1/JP2 bypassed by routing (R3#2) | VERIFIED-FIXED | (was blocker) | Copper connectivity from the gerbers: CH_TXD_R = {R301.2, JP1.1} only; NE_RXD = {U1.8, JP1.2, J2.4}; NE_TXD = {U1.9, JP2.1, J2.5}; CH_RXD = {U4.3, JP2.2}. No copper path joins the two sides of either jumper. Every named net is exactly one copper group. No shorts, no floating islands. |
| 6 | **Trace runs through the JP2 gap; GND sliver in the JP1 gap** | NEW-ISSUE | **major** | The CH_TXD_R trace (0.2 mm) runs vertically at x≈-11.6 **between the two JP2 pads** (gap -11.9…-11.3, 0.2 mm to each pad, under mask). Bridging JP2 by hand puts the solder blob on mask right over the CH340 TX net. A mask nick or misregistration would short CH_TXD_R to NE_TXD/CH_RXD: R301 limits the current, but the UART then fails. The JP1 gap holds a 0.1 mm × 1.4 mm GND pour sliver (x -11.65…-11.55), so a bridge there sits over GND. Fix: reroute CH_TXD_R so it leaves JP1.1 on the left or top side and never passes through the JP2 gap. Add a copper keepout rectangle over the gap of each jumper. |
| 7 | JP1/JP2 accessibility | OK | info | Each pad is 1.0 × 1.5 mm, gap 0.6 mm, with its own mask opening; the mask covers the gap. Paste is applied, which helps bridging. Not in BOM/CPL (doNotPlace). The JP2 label sits on the bottom edge of the JP1 pads, and the two silk boxes share an edge (see #18). |
| 8 | Netlist vs SPEC §3/§5 | VERIFIED | – | All 16 module pins: 1/2 open; 3 BOOT → R101 10k → 3V3; 4 RST → R102 10k + C103 100 nF to GND + J2.6; 5 EN → R103 + J2.8; 6 RELOAD → R104 + J2.7; 7 STATE0 = LED0_K (13) + J2.9; 8 RXD; 9 TXD; 10 GND; 11 VCC (C101 22 µF, C102 100 nF); 12 STATE1 = LED1_K (16) + J2.10; 14 LED0_A → R105 200 Ω → 3V3; 15 LED1_A → R106 200 Ω → 3V3 (both active-low); shield → GND. CC1 (A5) / CC2 (B5) each have 5.1 k to GND. D+ A6+B6, D− A7+B7. SBU open. VBUS → F1 → V5 → U3 VIN. J2 order is 5V, 3V3, GND, RXD, TXD, RST, RELOAD, EN, ST0, ST1. |
| 9 | RST cap (R2#12) | VERIFIED-FIXED | (was minor) | C103 from NE_RST to GND. |
| 10 | Excellon slots (R3#3) | VERIFIED-FIXED | (was major) | PTH file uses one-line `X..Y..G85X..Y..`, with **18 plated slots**: 12 × 0.8×0.6 (T10 Ø0.6, module signal pins), 2 × 0.8×2.0 (T11 Ø0.8, shield), 4 × USB-C shell (T13 Ø0.8: 2 × 0.8×1.2, 2 × 0.8×1.5). The brief expected "16 × 0.8×0.6"; the actual 12 + 2 + 4 is correct. No dangling G85 lines remain. PTH round holes: 4 × Ø0.8 LED, 10 × Ø1.0 header, 42 × Ø0.3 vias. NPTH file: 2 × Ø3.4 (module posts at (±6.3,16.72)), 4 × Ø3.2 (M3), 2 × Ø0.6 (USB-C pegs). Plated and non-plated holes are in the correct files. Positions match SPEC §4 with U1 at y = 7.72. |
| 11 | Copper clearance (R3#4) | VERIFIED-FIXED | (was major) | My checker on the gerbers: min different-net clearance **0.200 mm on F_Cu and on B_Cu**. The 0.200 mm spots include the intrinsic 0.5 mm-pitch USB-C pads and several trace/pour gaps. Nothing is below 0.2. `check-clearance.mjs` agrees (0.200). Copper to board edge 0.500 mm (both layers). Min hole-to-hole 0.57 mm. |
| 12 | Copper to holes (R3#13/#15) | VERIFIED-FIXED | (was minor) | M3 holes: nearest copper **2.38 mm** on both layers, which is the 4 mm keepout, now respected by both pours. Module Ø3.4 posts: 0.241 mm (GND pour). USB-C Ø0.6 pegs: 0.247 mm. Both are ≥ 0.2 mm, OK for JLC. |
| 13 | Thermal reliefs (R3#5) | VERIFIED-FIXED | (was major) | Copper fill in a 0.05–0.3 mm ring around each pad (top/bottom): U1.10 GND 30/42 %, shields 31–34 %, J2.3 42/42 %, J1 shell legs 39–43 %. Before the fix this was 96–100 %. Spokes are visible in both renders. |
| 14 | Copper slivers in the pour | NEW-ISSUE | minor | Pour slivers narrower than 0.12 mm: the JP1 gap (0.134 mm²), (-9.1…-6.1, -19.0) (about 0.09 mm wide, 2.6 mm long), and small ones around J1 (≤ 0.035 mm²). Not a short risk, but they can flake off or get flagged in JLC DFM. Fix: pour min-width/thin-removal, or keepouts. |
| 15 | Power trace widths (R3#6, R2#27) | OPEN (accepted in SPEC §6) | minor | V3V3 has 67 mm at 0.2 mm, V5 51 mm at 0.2 mm, VBUS 26 mm at 0.2 mm, and C102 → U1.VCC 11.8 mm at 0.2 mm. Electrically fine at about 0.2 A. |
| 16 | USB pair (R3#19) | OPEN | minor | USB_DP and USB_DM each have 2 vias. Fine at Full-Speed. |
| 17 | Decoupling / LDO thermal (R3#20/#21) | PARTLY FIXED | minor | C301 is about 2.4 mm from U4 pin16 and C302 about 2.3 mm from pin 4 (OK). C102 is still about 5.5 mm from module pin 11. The LDO tab has no extra copper. |
| 18 | Silkscreen: J2 labels clipped | NEW-ISSUE | minor | The gerber exporter ignores `anchorAlignment="center_left"`: J2 labels are drawn **centred** on x = -11.9. "5V OUT" covers J2 pin 1 (0.185 mm² of silk inside the mask opening) and "RELOAD" covers pin 7 (0.263 mm²). JLC clips silk on pads, so the boards would read "5 OUT" / "R LOAD". The pin-1 safety label is the one that gets damaged. "EN" sits further right than the others. Fix: use `anchorAlignment="center"` with pcbX = -11.9 + width/2, or shorten to "5V" and move the label. Also, the JP2 label overlaps the JP1 pads (0.07 mm² of silk inside the mask openings), and the JP1/JP2 boxes overlap. |
| 19 | Silkscreen stroke width (R3#11) | PARTLY FIXED | minor | Text height is now 1.0 mm (refdes and labels) and 1.2/1.4 mm (title). But the 1.0 mm text strokes are **0.09 mm** and outlines 0.10 mm, below JLC's 0.15 mm minimum, so they may print faint or broken. |
| 20 | Silk over shield / USB pads (R3#12) | VERIFIED-FIXED | – | No silk inside any shield or USB-C pad opening. The only silk inside mask openings is listed in #18, plus tiny refdes slivers (≤ 0.07 mm² at C101/C102 and R101/R102). |
| 21 | Pin-1 markers | OK / info | info | U1 has a triangle and "1" left of pin 1. It is under the module after soldering, which is fine. U2 and U4 have dots. U3 has no pin-1 mark, but a SOT-223 can't be placed wrong (the tab sets the orientation). J2 pin 1 has a square pad and the "5V OUT" label (see #18). |
| 22 | Labels hidden under module | info | info | "ETH", the RJ45 arrow and U1's "1" are inside the module outline and will be hidden after assembly. Header labels, the title and the jumper legend are all outside it. |
| 23 | BOM/CPL format | VERIFIED | – | Columns `Comment,Designator,Footprint,LCSC Part #` and `Designator,Mid X,Mid Y,Layer,Rotation`. 23 refs in each file and the sets are identical. U1, J2, JP1 and JP2 are excluded (doNotPlace). The tscircuit bom/pnp files are gone from the zip (R3#10 fixed). |
| 24 | BOM: C101 line | NEW-ISSUE | minor | C101 (22 µF, C45783, **0805** pads 1.4 × 1.025) is listed with Footprint "0603" on its own line. C203 is on a separate line with the same C45783/0805. The cause is the rotation-dependent width/height heuristic in `make-jlc-bom-cpl.mjs`. JLC places by LCSC #, but a duplicate LCSC # on two lines can trigger a merge prompt and the "0603" text is wrong. Fix: get the footprint from the source `footprint` prop, or merge C101 with C203. |
| 25 | Parts / classes | VERIFIED | info | All 12 are in stock (snapshot 2026-12-01; C7420376 live 2026-12-02). Basic (8): C45783, C14663, C15850, C25804, C8218, C23186, C21190, C6186. Preferred (1): C7420376. Extended (3): C84681 CH340C (67 k), C165948 USB-C, C269104 PTC. That is 3 loading fees. C45783 is EOL at Mouser but has 4.1 M at JLC. |
| 26 | CPL rotations / origins | OPEN (preview check) | minor | All are consistent with the EasyEDA footprint orientation, which JLC's library uses: U4 0° (pin1 bottom-left), U2 0°, U3 180° (tab +X), J1 0° (opening -Y). J1 Mid uses the footprint origin (4.000, -21.880); the pad centre is (4.000, -22.305). **Check J1, U2, U3 and U4 in the JLC PCBA preview.** |
| 27 | RJ45 front | info (accepted) | info | Module front edge at y = 27.25, 0.25 mm inside the board edge (27.5). SPEC asks for flush with ≤ 0.5 mm overhang. Harmless for a cable, but matters for a front-panel enclosure. |
| 28 | USB-C front | not verifiable | info | J1 silk front at y = -27.4, 0.1 mm inside the edge. I could not fetch the Hroparts drawing. |
| 29 | Under the module body | OK | info | Body footprint is x ±8.3, y -5.25…27.25. No SMD parts underneath. The nearest is the C101 0805 pad edge at y = -5.475, 0.22 mm outside the body line. Only 3 tented vias sit under the body (was 16). The top-side traces under it are tented. |
| 30 | Mounting holes | VERIFIED | – | 4 × Ø3.2 NPTH at (±16.5, ±24): 3.5 mm to the edges. Copper keepout r = 4 mm on both layers. Silk ring r = 3 mm. |

## Verdict

**No blockers remain. Conditional GO.** Both earlier blockers are fixed in the actual gerbers: the mirrored CH340C, and the jumpers being bypassed. So are the drill-format, clearance, thermal-relief and M3-keepout majors.

I recommend one more quick fix-and-export round before paying:

1. **(major, #6)** Reroute CH_TXD_R so it does not pass between the JP2 pads. Keep copper (including the GND pour) out of both jumper gaps.
2. **(minor, cheap, #18)** Fix the J2 label anchoring so "5V OUT" and "RELOAD" are not clipped by the pads. Move the JP2 label off the JP1 pads.
3. (minor) Fix the C101 BOM line (#24). Optionally thicken the silk strokes to ≥ 0.15 mm (#19).

If you order as-is, the board works. Bridge JP2 with care and inspect with a loupe or ohmmeter for a short to the CH340 TX net. The J2 pin-1 label will read "5 OUT".

**Must do at order time:**
- Check that the JLC gerber viewer shows 18 plated slots.
- Check J1/U2/U3/U4 rotation and the J1 position in the PCBA preview.
- Check the 1:1 printout against the real module (SPEC §4.6).

## Not verified

- The hongjiacheng SRV05-4 datasheet pinout (proxy 403). I checked against the standard SRV05-4 pinout and the EasyEDA pad numbering.
- The Hroparts C165948 mechanical drawing (USB-C front position) and JLC's library origin and zero rotation for C165948, C84681, C6186 and C7420376.
- How JLC's CAM actually renders the slots and the 0.09 mm silk strokes.
- Physical fit of the NE2-T1M: slot sizes against the real pins, and the shield tabs.
- Live stock, except C7420376.
