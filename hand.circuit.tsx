import { Fragment } from "react"
import { ModuleSection } from "./lib/ModuleSection"
import { UsbPowerSection } from "./lib/UsbPowerSection"
import { UartSection } from "./lib/UartSection"
import type { Placement } from "./lib/placement"

// Board 40 x 60 mm (hand variant; the JLC variant stays 40 x 55), centre (0,0). Top edge y=+30 (RJ45), bottom edge y=-30 (USB-C).
// 5 mm taller than the JLC board (WP11): Q301/Q302 + R303 (DTR/RTS auto-reset) need the room (the top-right free area is blocked by the bottom logo).
// The module therefore sits 2.5 mm higher (U1_Y = 10.22) and the USB-C 2.5 mm lower than in the 55 mm layout; everything else keeps its coordinates.
const W = 40
const H = 60
const TOP = H / 2
const BOT = -H / 2
const U1_Y = TOP - 19.53 - 0.25 // RJ45 front 0.25 mm inside top edge (courtyard = body+0.25 must stay on board)
const J1_Y = BOT + 5.62 // USB-C shell front ~ flush with bottom edge (verify on real part)

// Hand-assembly placement: 0805 hand-solder pads (4.0 x 2.2 mm courtyard) need more room than the JLC layout, so the
// passives sit in a row under the module (y = -7.4) and in a 2-column strip right of the module (x 11.4 / 16.0), >= ~1 mm apart.
const placement: Placement = {
  U1: { x: 0, y: U1_Y, rot: 0 },
  // row under the module (reference designators sit above each part, 3.0 mm row pitch leaves room for them)
  R105: { x: -7.0, y: -7.4, rot: 0 },
  R101: { x: -2.6, y: -7.4, rot: 0 },
  R102: { x: 2.2, y: -7.4, rot: 0 },
  C103: { x: 6.8, y: -7.4, rot: 0 },
  C204: { x: 16.0, y: 2.2, rot: 0 },
  // strip right of the module
  R106: { x: 11.4, y: -4.2, rot: 0 },
  R103: { x: 16.0, y: -4.2, rot: 0 },
  C102: { x: 11.4, y: -1.0, rot: 0 },
  C101: { x: 16.0, y: -1.0, rot: 0 },
  R104: { x: 11.4, y: 2.2, rot: 0 },
  C202: { x: 11.4, y: -7.4, rot: 0 },
  // USB: R201/R202, D203/F1 and D201/D202 in three rows above J1 (centre region x 0.3 .. 9.7)
  J1: { x: 4, y: J1_Y, rot: 0 },
  R201: { x: 2.0, y: -10.7, rot: 0 },
  R202: { x: 7.0, y: -10.7, rot: 0 },
  D203: { x: 2.4, y: -13.5, rot: 0 },
  F1: { x: 7.6, y: -13.5, rot: 0 },
  D201: { x: 2.0, y: -16.9, rot: 0 },
  D202: { x: 6.3, y: -16.9, rot: 0 },
  // LDO (bottom right)
  U3: { x: 14.4, y: -12.4, rot: 180 },
  C201: { x: 11.9, y: -17.9, rot: 0 },
  C203: { x: 16.4, y: -17.9, rot: 0 },
  // UART
  U4: { x: -6.7, y: -17.2, rot: 0 },
  C301: { x: -7.0, y: -11.0, rot: 0 },
  C302: { x: -4.6, y: -23.0, rot: 0 },
  R301: { x: -9.8, y: -23.0, rot: 0 },
  // 3-pad solder jumpers: origin = pad 1 (UART1), pads at x0, x0+1.6, x0+3.2 (pad 3 = UART0)
  JP1: { x: -16.8, y: -14.1, rot: 0 },
  JP2: { x: -16.8, y: -17.5, rot: 0 },
  // auto-reset parts: Q301/Q302 + R303 in the bottom band (the 5 mm of extra board height), R302 left of U4 below JP2
  Q301: { x: -10.6, y: -26.8, rot: 90 },
  Q302: { x: -7.2, y: -26.8, rot: 90 },
  R302: { x: -15.8, y: -21.1, rot: 0 },
  R303: { x: -3.45, y: -26.4, rot: 0 },
  R107: { x: -2.5, y: -10.3, rot: 180 }, // behind R101 (pin 3 BOOT), in the gap between the pull-up row and U4
  J3: { x: -14.7, y: 17.6, rot: 0 },
  // header on the left edge, pin 1 (5V) at the top
  J2: { x: -15.2, y: 2, rot: 270 },
}

const BELOW = ["R301", "C302"] // label below the part (nothing but board edge / outline-free space there)
const labelled = ["R107", "R302", "R303", "R105", "R101", "R102", "C103", "C204", "R106", "R103", "C102", "C101", "R104", "C202", "R201", "R202", "F1", "C201", "C203", "C301", "C302", "R301"]
// explicit label positions where a via or a neighbouring outline sits at the default spot (checked against vias/pads/outlines of the build)
const LABEL_AT: Record<string, [number, number]> = {
  R302: [-15.8, -22.9],
  R303: [-3.45, -28.0],
  F1: [10.4, -13.5], // directly right of the F1 pads
  R201: [1.0, -9.05],
  R106: [12.7, -2.6],
  C102: [10.8, 0.6],
}
const refLabels: Record<string, [number, number]> = Object.fromEntries(
  labelled.map((n) => [n, LABEL_AT[n] ?? ([placement[n].x, placement[n].y + (BELOW.includes(n) ? -1.6 : n.startsWith("R20") ? 1.65 : 1.6)] as [number, number])]),
)

const holes: Array<[string, number, number]> = [
  ["H1", -16.5, TOP - 3.5],
  ["H2", 16.5, TOP - 3.5],
  ["H3", -16.5, -(H / 2 - 3.5)],
  ["H4", 16.5, -(H / 2 - 3.5)],
]

export default () => (
  <board
    width={`${W}mm`}
    height={`${H}mm`}
    pcbX={0}
    pcbY={0}
    borderRadius="2mm"
    pcbStyle={{ silkscreenFontSize: 1.0 }}
    layers={2}
    minTraceWidth="0.2mm"
    nominalTraceWidth="0.25mm"
    minTraceToPadEdgeClearance="0.2mm"
    minViaEdgeToPadEdgeClearance="0.2mm"
    minViaHoleDiameter="0.3mm"
    minViaPadDiameter="0.6mm"
    minBoardEdgeClearance="0.3mm"
  >
    <net name="VBUS" nominalTraceWidth="0.3mm" minTraceClearance="0.2mm" />
    <net name="V5" nominalTraceWidth="0.3mm" minTraceClearance="0.2mm" />
    <net name="V3V3" nominalTraceWidth="0.3mm" minTraceClearance="0.2mm" />
    <net name="GND" nominalTraceWidth="0.3mm" minTraceClearance="0.2mm" />

    {/* Schematic: one A4 sheet, four functional sections (members placed with schX/schY in lib/*.tsx) */}
    <schematicsheet name="Main" displayName="NE2-T1M Breakout" sheetIndex={0} />
    <schematicsection name="USB & Power" displayName="USB & Power (USB-C, discrete ESD, PTC, 3V3 LDO)" />
    <schematicsection name="USB-UART" displayName="USB-UART (CH340C)" />
    <schematicsection name="NE2-T1M Module" displayName="NE2-T1M Module" />
    <schematicsection name="Header & Jumpers" displayName="Header J2 & UART Jumpers" />

    <ModuleSection placement={placement} variant="hand" />
    <UsbPowerSection placement={placement} variant="hand" />
    <UartSection placement={placement} variant="hand" />

    {holes.map(([n, x, y]) => (
      <Fragment key={n}>
        {/* M3 hole + 1 mm copper/component keepout around a 6 mm screw head (r = 3 + 1) */}
        <hole name={n} diameter="3.2mm" pcbX={x} pcbY={y} />
        <keepout shape="circle" radius="4mm" pcbX={x} pcbY={y} layers={["top", "bottom"]} />
        <silkscreencircle pcbX={x} pcbY={y} radius="3mm" />
      </Fragment>
    ))}

    {/* Solder-jumper keepouts (3-pad jumpers JP1 at y=-14.1, JP2 at y=-17.5; pad centres x -16.8 / -15.2 / -13.6, pads 1.0 x 1.5 mm, gaps 0.6 mm
        centred x -16.0 and -14.4). Same scheme as the JLC variant: top = the four 0.6 mm gaps (+0.3 mm) and the strip between the jumpers, bottom = whole jumper block + 0.3 mm. */}
    <keepout shape="rect" width="0.6mm" height="2.1mm" pcbX={-16.0} pcbY={-14.1} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="0.6mm" height="2.1mm" pcbX={-14.4} pcbY={-14.1} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="0.6mm" height="2.1mm" pcbX={-16.0} pcbY={-17.5} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="0.6mm" height="2.1mm" pcbX={-14.4} pcbY={-17.5} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="4.6mm" height="1.8mm" pcbX={-15.2} pcbY={-15.8} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="4.8mm" height="5.5mm" pcbX={-15.2} pcbY={-15.8} layers={["bottom"]} />

    <copperpour name="GND_TOP" layer="top" connectsTo="net.GND" boardEdgeMargin="0.5mm" clearance="0.25mm" useThermalReliefs />
    <copperpour name="GND_BOT" layer="bottom" connectsTo="net.GND" boardEdgeMargin="0.5mm" clearance="0.25mm" useThermalReliefs />

    {/* Logo as in the JLC variant (scripts/logo/apply-logo.mjs, centre 14.2/10.0 mm). Title + version on the BOTTOM silk, marked HAND. */}
    <silkscreentext text="NE2-T1M Breakout" layer="bottom" pcbX={14.1} pcbY={2.6} fontSize="0.85mm" />
    <silkscreentext text="V0.1 HAND" layer="bottom" pcbX={14.1} pcbY={1.1} fontSize="0.85mm" />
    <silkscreentext text="USB" pcbX={10.9} pcbY={BOT + 1.9} fontSize="1.2mm" />
    {/* J2 pin labels, 1.0 mm, right of the pins (pin 1 = 5 V OUTPUT only).
        The gerber exporter does not honour anchorAlignment the way the SVG does (it mirrors left/right), so all labels use the
        default "center" anchor (identical in SVG and gerber) with pcbX = text left edge (-13.95) + half the measured text width. */}
    <silkscreentext text="5V OUT" pcbX={-11.97} pcbY={13.43} fontSize="1mm" />
    <silkscreentext text="3V3" pcbX={-13.02} pcbY={10.89} fontSize="1mm" />
    <silkscreentext text="GND" pcbX={-13.01} pcbY={8.35} fontSize="1mm" />
    <silkscreentext text="RXD" pcbX={-13.00} pcbY={5.81} fontSize="1mm" />
    <silkscreentext text="TXD" pcbX={-13.00} pcbY={3.27} fontSize="1mm" />
    <silkscreentext text="RST" pcbX={-12.99} pcbY={0.73} fontSize="1mm" />
    <silkscreentext text="RELOAD" pcbX={-11.97} pcbY={-1.81} fontSize="1mm" />
    <silkscreentext text="EN" pcbX={-13.37} pcbY={-4.35} fontSize="1mm" />
    <silkscreentext text="ST0" pcbX={-13.02} pcbY={-6.89} fontSize="1mm" />
    <silkscreentext text="ST1" pcbX={-13.07} pcbY={-9.43} fontSize="1mm" />
    {/* Reference designators of the parts whose library footprints carry no label (chips from EasyEDA/NE2T1M), 1.0 mm */}
    <silkscreentext text="U1" pcbX={0} pcbY={TOP - 5.5} fontSize="1mm" />
    <silkscreentext text="U3" pcbX={14.3} pcbY={-12.4} fontSize="1mm" />
    <silkscreentext text="U4" pcbX={-6.7} pcbY={-17.2} fontSize="1mm" />
    <silkscreentext text="J1" pcbX={4} pcbY={J1_Y - 1.72} fontSize="1mm" />
    <silkscreentext text="D201" pcbX={0.3} pcbY={-15.55} fontSize="0.8mm" />
    <silkscreentext text="D202" pcbX={4.6} pcbY={-15.55} fontSize="0.8mm" />
    <silkscreentext text="D203" pcbX={2.5} pcbY={-14.85} fontSize="0.8mm" />
    {/* JP1/JP2 names left of their pads, "U1"/"U0" (UART1 / UART0) under the outer pads, legend above JP1 */}
    <silkscreentext text="JP1" pcbX={-19.0} pcbY={-14.1} fontSize="0.8mm" />
    <silkscreentext text="JP2" pcbX={-19.0} pcbY={-17.5} fontSize="0.8mm" />
    <silkscreentext text="U1" pcbX={-16.8} pcbY={-15.8} fontSize="0.7mm" />
    <silkscreentext text="U0" pcbX={-13.6} pcbY={-15.8} fontSize="0.7mm" />
    <silkscreentext text="U1" pcbX={-16.8} pcbY={-19.2} fontSize="0.7mm" />
    <silkscreentext text="U0" pcbX={-13.6} pcbY={-19.2} fontSize="0.7mm" />
    <silkscreentext text="1-2 = UART1 (Daten)" pcbX={-15.8} pcbY={-11.05} fontSize="0.65mm" />
    <silkscreentext text="2-3 = UART0 (Flashen)" pcbX={-15.8} pcbY={-11.8} fontSize="0.65mm" />
    <silkscreentext text="offen = ext. MCU" pcbX={-15.8} pcbY={-12.5} fontSize="0.65mm" />
    {/* J3 PROG pin labels (UART0 from the module's point of view), above the pins */}
    <silkscreentext text="GND" pcbX={-18.51} pcbY={19.3} fontSize="0.7mm" />
    <silkscreentext text="TXD0" pcbX={-15.97} pcbY={19.3} fontSize="0.7mm" />
    <silkscreentext text="RXD0" pcbX={-13.43} pcbY={19.3} fontSize="0.7mm" />
    <silkscreentext text="BOOT" pcbX={-10.89} pcbY={19.3} fontSize="0.7mm" />
    <silkscreentext text="J3 PROG" pcbX={-14.7} pcbY={15.8} fontSize="0.8mm" />
    <silkscreentext text="Q301" pcbX={-10.6} pcbY={-28.8} fontSize="0.7mm" />
    <silkscreentext text="Q302" pcbX={-7.2} pcbY={-28.8} fontSize="0.7mm" />
    {/* Reference texts of the 0805 parts (footprint texts are hidden, see handNoRef): 0.8 mm, centred 1.6 mm above (or below, where noted)
        the part, i.e. in the middle of the 0.8 mm gap between the part's own outline (+1.2) and the outline of the row above (-1.2). */}
    {Object.entries(refLabels).map(([n, [x, y]]) => (
      <silkscreentext key={n} text={n} pcbX={x} pcbY={y} fontSize="0.8mm" />
    ))}
  </board>
)
