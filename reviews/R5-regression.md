# R5: Independent regression review after WP6 (logo, jumper keepouts, label moves), commit 650bdf0

Reviewer: independent agent (R5), 2026-12-02. I did not design this board. I changed no design files and committed nothing. This report is the only file I wrote in the repo.

## What I analysed

- **The committed `fab/` outputs**: `NE2-T1M-Breakout-gerbers.zip` (11 files), `*BOM-JLC.csv` and `*CPL-JLC.csv`. `git status` is clean, so the working tree equals the commit.
- **`dist/index/circuit.json`**. It is not tracked by git. Its file time (08:22:22) is 4 s before the zip (08:22:26), and it already contains the WP6 changes: JP2 at y = -19.4, the 8 keepouts and the bottom-silk title. I treat it as the source of the zip.
- **Checks**:
  - My own gerbonara + shapely checker in the scratchpad (`r5/work/`). Part of its code is reused from R4, with one fix: unnamed nets were mislabelled as shorts.
  - Each logo block cut out of the gerbers and parsed on its own.
  - Placement analysis from circuit.json: pads, courtyards and silk of each part.
  - A render of both logo sides.
  - The repo scripts `verify-ic-orientation.mjs` and `check-clearance.mjs` (both read-only).

## Result table

| # | Item | Status | Severity | Evidence |
|---|---|---|---|---|
| 1 | Placement DRC disabled: pad overlaps / pad spacing | OK | – | `placementDrcChecksDisabled` is set and circuit.json has no `pcb_*_error`. I checked independently: **no pads of different parts are closer than 0.5 mm**. I also grew each part's pad hull by 0.25 mm (rotation-correct), and none of these envelopes overlap. |
| 2 | Courtyard overlaps reported by circuit.json | OK (tool artifact) | info | `pcb_courtyard_rect` overlaps: R101/R102, R103/R104, C101/C102, R201/R202, J2/U1, etc. These are a tscircuit artifact: **courtyard rects are not rotated with the part**. All rot-90 passives have a horizontal courtyard, and the J2 (rot 270) courtyard runs horizontally out to x = -28.4, off the board. The courtyards are not in the gerbers, and the real spacing is fine (see #1). |
| 3 | Parts under the NE2-T1M body | OK | info | U1 origin (0, 7.72), so the body is x ±8.3, y -5.25…27.25. No pad or envelope of another part is inside it. Closest: C101 pad edge 0.225 mm below the body line (unchanged since R4), C102 0.425 mm. **7 vias** are now under the body (R4: 3). All 55 vias are tented on both sides. |
| 4 | Parts outside the board / in M3 keepouts | OK | – | All pads are inside the 40 × 55 mm board. J1 (USB-C) courtyard reaches y = -27.48, which is intended (flush front). Nothing is inside the r = 4 mm M3 keepouts. Nearest copper to an M3 hole: 2.381 mm on both layers. |
| 5 | Top silk logo | OK | – | 9.99 × 9.83 mm, bbox x 9.21…19.20, y 5.09…14.92. 0.805 mm from the board edge. 3.75 mm from the nearest F_Mask opening (0 mm² overlap). 0.83 mm from other silk. It sits on masked GND pour. 24 G36/G37 regions with 12 clear holes, all rings simple and valid. Below-0.15 mm residue is only staircase corners (largest 0.003 mm², ≤ 0.09 mm long). |
| 6 | Bottom mask opening (exposed copper logo) | OK | – | Opening area 45.76 mm². **0.000 mm² outside B_Cu GND**, even with the opening grown by 0.3 mm. So there is no bare FR4, and there is ≥ 0.3 mm of GND copper margin all round. It touches exactly one B_Cu island (GND). The nearest other-net bottom copper is 7.3 mm away (NE_RELOAD). No drill or via within 1 mm. No overlap with the original B_Mask openings: B_Mask equals the original openings plus the logo, symmetric difference 0. |
| 7 | Bottom silk | OK | – | "NE2-T1M Breakout" / "v0.1", 0.85 mm, strokes 0.15 mm. 0 mm² inside mask openings, 2.27 mm from the logo opening. Reads correctly when viewed from below (render checked). |
| 8 | Logo mirroring / size | OK | – | B_Mask logo mirrored about x = 14.2 is **identical** to the top logo (symmetric difference 0.0000 mm²; unmirrored it differs by 19.6 mm²). From below it reads correctly, the same way as the top. Size about 10 mm. |
| 9 | JP1/JP2 gap copper | VERIFIED-FIXED (R4 #6, #14) | – | Both jumpers: pads 1.0 × 1.5 mm, **gap 0.600 mm**. F_Cu in the gap = 0, B_Cu in the gap = 0. **B_Cu under the whole jumper block + 0.3 mm = 0**. F_Cu in the strip between JP1 and JP2 = 0. Nearest foreign top copper is the GND pour, 0.25 mm from the pad ends (under mask). Bottom GND is 0.30 mm away, CH_TXD_R 0.515 mm. The CH_TXD_R trace no longer runs through the JP2 gap, and the GND sliver in the JP1 gap is gone. |
| 10 | JP1/JP2 nets, mask, paste | OK | – | JP1: CH_TXD_R / NE_RXD. JP2: NE_TXD / CH_RXD. The gerber copper confirms both sides of each jumper are separate groups. Mask opening 100 % on each pad, mask covers the gap, no silk on pads or in the gap. Paste 0.7 × 1.05 centred on each pad (DNP parts, so the stencil pre-tins them; 0.6 mm gap, no unwanted bridge expected). |
| 11 | U4 CH340C orientation, pin1 net | VERIFIED (no regression) | – | Pin1 (-7.445, -17.372) = GND, pins 1–8 bottom row L→R, 9–16 top row R→L, counter-clockwise (signed area +51.07 mm²). Pin2 TXD → R301, pin3 RXD → JP2.2, 4/16 V3V3, 5/6 USB D+/D−. |
| 12 | U2 / U3 orientation | VERIFIED (no regression) | – | U2: CCW, pin1 (3.05, -14.80) USB_DM, 2 GND, 3 USB_DP, 5 VBUS. U3: pin1 (11.57, -10.20) GND, 2/tab V3V3, 3 V5, rot 180. Identical to R4. |
| 13 | Copper connectivity (gerbers + drills) | OK | – | 61 F + 41 B islands, joined through 87 PTH hits. Every net is **exactly one copper group**. No shorts, no floating copper, every pad found in copper, every PTH has copper on both sides. (The R4 script printed 4 false "SHORT/MERGE" lines for unnamed 2-pin nets because of a labelling bug. Fixed in my copy.) |
| 14 | Different-net clearance | OK | – | Min **0.200 mm on F_Cu and B_Cu** (USB-C pin pitch and several trace/pour gaps). `check-clearance.mjs` agrees: 0.200 mm, OK. Copper to edge 0.500 mm. Copper to NPTH: Ø3.4 0.241 mm, Ø0.6 0.247 mm. Min hole-to-hole 0.546 mm. |
| 15 | Thermal reliefs / slivers | OK | info | Ring fill 17–45 % on the GND/power pads checked (spokes present). Remaining pour slivers < 0.12 mm are ≤ 0.05 mm² each (J1 area, (-13.23, -18.44) at the bottom-keepout edge, (8.83, -6.54)). Not a risk. |
| 16 | Excellon PTH / slots | VERIFIED (no regression) | – | **18 plated slots, all one-line `X..Y..G85X..Y..`**, no stray G85 lines: T10 12 × Ø0.6, T11 2 shield slots, T13 4 USB-C shell slots. Slot lines are byte-identical to R4. Round PTH: 4 × Ø0.8, 10 × Ø1.0, **55 × Ø0.3 vias** (was 42: rerouting around the keepouts). |
| 17 | NPTH | VERIFIED | – | 2 × Ø3.4 (±6.3, 16.72), 4 × Ø3.2 (±16.5, ±24), 2 × Ø0.6 (USB pegs). The file is identical to R4 apart from the date. |
| 18 | Silk stroke width | VERIFIED-FIXED (R4 #19) | – | Every draw primitive in both silk files is ≥ 0.15 mm (F: 1956 × 0.150, 8 × 0.1524, 55 × 0.254, 96 × 0.30; B: 129 × 0.150). The logo is filled regions. |
| 19 | Refdes silk clipped by neighbouring pads (side effect of the 0.15 widening) | ISSUE | minor | After the widening, F silk lies inside these mask openings: **0.13 + 0.10 mm²** where "C101" (x = 5.80, rot 90) sits on the **C102** pads, 0.02 + 0.02 mm² "R103" on the C101 pad, 0.02 + 0.03 mm² "R102" on the R101 pads, 0.01 mm² "R202" on U3 pin 3. JLC clips silk from pads, so there is no electrical effect. But the "C101" label sits half on C102 and will be partly erased, which is confusing at rework. Fix: move the C101 refdes to the right of C101 (x ≈ 8.4 would then hit R103, so put it above/below), or hide those refdes. |
| 20 | J2 header labels | VERIFIED-FIXED (R4 #18) | – | All 10 labels start at x ≈ -14.08…-14.14 and are 0.33–0.38 mm from the J2 pads and every mask opening, with 0 mm² on pads. "5V OUT" and "RELOAD" are intact. The JP2 label is 0.31 mm from the jumper mask openings (R4: it overlapped the JP1 pads). |
| 21 | Gerber headers / formats after post-processing | OK | – | Every .gbr has `%FSLAX46Y46*%` and `%MOMM*%`. The only interpolation mode in the files is G01, so the appended G36 regions are linear. G36/G37 balanced: F_Silk 79/79, B_Mask 36/36 (logo part). The 36 logo regions are closed (the last point repeats the first). Polarity is restored with `%LPD*%` before `M02*`. The widened apertures are syntactically valid (`%ADDnnC,0.150000*%`). B_Mask keeps `%TF.FilePolarity,Negative*%` (dark = opening), as before. |
| 22 | gerbonara parse | OK | info | All 9 .gbr files parse with **no warnings**, and the geometry is valid. Both .drl files give the known, harmless tscircuit warning "G90 header statement found after end of header" (unchanged since R4). |
| 23 | All layers present | OK | – | F/B_Cu, F/B_Mask, F/B_SilkScreen, F/B_Paste, Edge_Cuts, drill-L1-L2.drl (PTH), drill_npth.drl. B_Paste holds 4 flashes on the J1 shell THT legs (pre-existing). This is harmless for top-only PCBA, but you could drop it if JLC asks about a bottom stencil. |
| 24 | BOM / CPL | VERIFIED-FIXED (R4 #24) | – | 23 designators in BOM and 23 in CPL. Both sets equal the circuit.json parts without do_not_place. U1, J2, JP1 and JP2 are excluded. The LCSC # of every part matches `supplier_part_numbers`. CPL X/Y equal footprint_origin and rotations equal pcb rotation for all 23. **C101 is now merged with C203 on one "0805" C45783 line**. Every passive footprint agrees with `footprinter_string`. |
| 25 | Docs | minor | info | The comment in `apply-logo.mjs` says the logo area is "checked by scripts/check-logo-area.mjs", but that script does not exist. This review (#6) did the check instead. |

## Verdict

**GO for ordering at JLC.** I found no blockers and no majors.

- **Layout changes**: the WP6 logo is correct on both sides. The exposed bottom copper lies entirely on GND with ≥ 0.3 mm margin and is mirrored correctly. Both R4 jumper findings are fixed in the real gerbers: the trace in the JP2 gap and the GND sliver in the JP1 gap.
- **Earlier fixes still hold**: CH340C CCW with pin 1 = GND, U2/U3, connectivity, 0.20 mm clearance, 18 one-line slots, NPTH, M3 keepouts.
- **Placement DRC**: disabling it hid nothing. My independent placement check finds no overlaps and no pads closer than 0.5 mm.

The only new finding is cosmetic (#19, refdes clipped by neighbouring pads). It is optional to fix before ordering.

**Still to do at order time** (carried over from R4):
- Check that the JLC viewer shows 18 plated slots.
- Check J1/U2/U3/U4 rotation and the J1 Y origin in the PCBA preview.
- Check that the bottom logo shows as exposed copper in the JLC viewer.
- Check a 1:1 printout against the real module.

## Not verified

- **JLC CAM handling of the logo**: how JLC's CAM treats the 36 G36 regions with LPC holes in B_Mask and F_Silk. They are valid RS-274X and parse correctly in gerbonara, but I have not seen them in JLC's viewer.
- **Logo artwork rights**: whether the user may use the logo artwork.
- **Carried over from R4**:
  - the SRV05-4 datasheet pinout;
  - the USB-C mechanical drawing;
  - JLC library origins and rotations;
  - physical module fit;
  - live stock.
- **circuit.json provenance**: circuit.json is not in git. I assumed the local build is the one the zip came from (timestamps and content agree).
