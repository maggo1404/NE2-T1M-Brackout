import { Fragment } from "react"
import { ModuleSection } from "./lib/ModuleSection"
import { UsbPowerSection } from "./lib/UsbPowerSection"
import { UartSection } from "./lib/UartSection"
import type { Placement } from "./lib/placement"

// Board 40 x 55 mm, centre (0,0). Top edge y=+27.5 (RJ45), bottom edge y=-27.5 (USB-C).
const W = 40
const H = 55
const TOP = H / 2
const BOT = -H / 2
const U1_Y = TOP - 19.53 - 0.25 // RJ45 front 0.25 mm inside top edge (courtyard = body+0.25 must stay on board)
const J1_Y = BOT + 5.62 // USB-C shell front ~ flush with bottom edge (verify on real part)

const placement: Placement = {
  U1: { x: 0, y: U1_Y, rot: 0 },
  // pull-ups / LED resistors straight below their module pins (pins leave the module bottom row)
  R101: { x: -1.0, y: -7.4, rot: 90 }, // BOOT pin 3
  R102: { x: 1.0, y: -7.4, rot: 90 }, // RST pin 4
  R105: { x: -7.9, y: -7.4, rot: 90 }, // LED0 anode pin 14
  R106: { x: 3.2, y: -7.4, rot: 90 }, // LED1 anode pin 15
  R103: { x: 9.6, y: -7.4, rot: 90 },
  R104: { x: 11.4, y: -7.4, rot: 90 },
  C103: { x: -5.4, y: -7.4, rot: 270 },
  C102: { x: 5.6, y: -7.05, rot: 90 },
  C101: { x: 7.4, y: -7.25, rot: 90 },
  // USB
  J1: { x: 4, y: J1_Y, rot: 0 },
  U2: { x: 4, y: -13.6, rot: 0 },
  R201: { x: 7.0, y: -16.2, rot: 90 },
  R202: { x: 8.6, y: -16.2, rot: 90 },
  F1: { x: 11.0, y: -21.5, rot: 0 },
  // LDO
  U3: { x: 14.5, y: -12.5, rot: 180 },
  C201: { x: 12.0, y: -18.2, rot: 0 },
  C202: { x: 15.5, y: -18.2, rot: 0 },
  C203: { x: 16.2, y: -7.0, rot: 0 },
  C204: { x: 12.4, y: -4.4, rot: 0 },
  // UART
  U4: { x: -3.0, y: -14.5, rot: 0 },
  C301: { x: -9.8, y: -12.0, rot: 0 },
  C302: { x: -3.0, y: -19.6, rot: 0 },
  R301: { x: -7.6, y: -19.8, rot: 180 },
  // 3-pad solder jumpers: origin = pad 1 (UART1), pads at x0, x0+1.6, x0+3.2 (pad 3 = UART0)
  JP1: { x: -16.8, y: -13.2, rot: 0 },
  JP2: { x: -16.8, y: -17.0, rot: 0 },
  // auto-reset (free area right of the module, below the logo), BOOT series resistor, PROG header
  Q301: { x: 11.6, y: 2.4, rot: 0 },
  Q302: { x: 15.6, y: 2.4, rot: 0 },
  R302: { x: 11.6, y: -0.2, rot: 0 },
  R303: { x: 15.6, y: -0.2, rot: 0 },
  R107: { x: -3.2, y: -7.4, rot: 270 }, // next to R101 at pin 3 (BOOT)
  J3: { x: -14.7, y: 17.6, rot: 0 },
  // header on the left edge, pin 1 (5V) at the top
  J2: { x: -15.2, y: 2, rot: 270 },
}

const holes: Array<[string, number, number]> = [
  ["H1", -16.5, 24],
  ["H2", 16.5, 24],
  ["H3", -16.5, -24],
  ["H4", 16.5, -24],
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
    <schematicsection name="USB & Power" displayName="USB & Power (USB-C, ESD, PTC, 3V3 LDO)" />
    <schematicsection name="USB-UART" displayName="USB-UART (CH340C)" />
    <schematicsection name="NE2-T1M Module" displayName="NE2-T1M Module" />
    <schematicsection name="Header & Jumpers" displayName="Header J2 & UART Jumpers" />

    <ModuleSection placement={placement} />
    <UsbPowerSection placement={placement} />
    <UartSection placement={placement} />

    {holes.map(([n, x, y]) => (
      <Fragment key={n}>
        {/* M3 hole + 1 mm copper/component keepout around a 6 mm screw head (r = 3 + 1) */}
        <hole name={n} diameter="3.2mm" pcbX={x} pcbY={y} />
        <keepout shape="circle" radius="4mm" pcbX={x} pcbY={y} layers={["top", "bottom"]} />
        <silkscreencircle pcbX={x} pcbY={y} radius="3mm" />
      </Fragment>
    ))}

    {/* Solder-jumper keepouts (3-pad jumpers JP1 at y=-13.2, JP2 at y=-16.6; pad centres x -16.8 / -15.2 / -13.6, pads 1.0 x 1.5 mm, gaps 0.6 mm
        centred x -16.0 and -14.4). Top: the four 0.6 mm gaps (+0.3 mm beyond the pad ends) and the strip between the two jumpers stay free of traces and pour.
        Bottom: the whole jumper block + 0.3 mm (no pads there, so nothing may run or pour underneath). */}
    <keepout shape="rect" width="0.6mm" height="2.1mm" pcbX={-16.0} pcbY={-13.2} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="0.6mm" height="2.1mm" pcbX={-14.4} pcbY={-13.2} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="0.6mm" height="2.1mm" pcbX={-16.0} pcbY={-17.0} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="0.6mm" height="2.1mm" pcbX={-14.4} pcbY={-17.0} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="4.6mm" height="2.2mm" pcbX={-15.2} pcbY={-15.1} layers={["top"]} allowPlacements />
    <keepout shape="rect" width="4.8mm" height="6.0mm" pcbX={-15.2} pcbY={-15.1} layers={["bottom"]} />

    <copperpour name="GND_TOP" layer="top" connectsTo="net.GND" boardEdgeMargin="0.5mm" clearance="0.25mm" useThermalReliefs />
    <copperpour name="GND_BOT" layer="bottom" connectsTo="net.GND" boardEdgeMargin="0.5mm" clearance="0.25mm" useThermalReliefs />

    {/* Logo (10 mm): top = white silk, bottom = exposed GND copper + mask opening; both added to the gerbers by
        scripts/logo/apply-logo.mjs (centre 14.2/10.0 mm, assets/logo-silk.json). Title + version are on the BOTTOM silk. */}
    <silkscreentext text="NE2-T1M Breakout" layer="bottom" pcbX={14.1} pcbY={2.6} fontSize="0.85mm" />
    <silkscreentext text="v0.1" layer="bottom" pcbX={14.1} pcbY={1.1} fontSize="0.85mm" />
    <silkscreentext text="USB" pcbX={11.8} pcbY={-25.6} fontSize="1.2mm" />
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
    {/* jumper marking: names left of the pads, "U1"/"U0" (UART1 / UART0) under the outer pads, legend in the bottom strip */}
    <silkscreentext text="JP1" pcbX={-19.0} pcbY={-13.2} fontSize="0.8mm" />
    <silkscreentext text="JP2" pcbX={-19.0} pcbY={-17.0} fontSize="0.8mm" />
    <silkscreentext text="U1" pcbX={-16.8} pcbY={-15.1} fontSize="0.7mm" />
    <silkscreentext text="U0" pcbX={-13.6} pcbY={-15.1} fontSize="0.7mm" />
    <silkscreentext text="U1" pcbX={-16.8} pcbY={-18.6} fontSize="0.7mm" />
    <silkscreentext text="U0" pcbX={-13.6} pcbY={-18.6} fontSize="0.7mm" />
    <silkscreentext text="JP: 1-2 = UART1 (Daten)" pcbX={-7.6} pcbY={-24.0} fontSize="0.75mm" />
    <silkscreentext text="2-3 = UART0 (Flash)" pcbX={-7.6} pcbY={-24.9} fontSize="0.75mm" />
    <silkscreentext text="offen = ext. MCU" pcbX={-7.6} pcbY={-25.8} fontSize="0.75mm" />
    {/* J3 PROG pin labels (UART0 from the module's point of view), above the pins */}
    <silkscreentext text="GND" pcbX={-18.51} pcbY={19.3} fontSize="0.7mm" />
    <silkscreentext text="TXD0" pcbX={-15.97} pcbY={19.3} fontSize="0.7mm" />
    <silkscreentext text="RXD0" pcbX={-13.43} pcbY={19.3} fontSize="0.7mm" />
    <silkscreentext text="BOOT" pcbX={-10.89} pcbY={19.3} fontSize="0.7mm" />
    <silkscreentext text="J3 PROG" pcbX={-14.7} pcbY={15.8} fontSize="0.8mm" />
    {/* Q301/Q302 (EasyEDA footprints carry no reference text) */}
    {/* Reference texts of the dense row under the module (footprint texts hidden in ModuleSection): vertical, below the row, centred on each part (R103 shifted left of a via, R104 right of the part: U3 pads are below it) */}
    <silkscreentext text="R105" pcbX={-7.9} pcbY={-9.8} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="C103" pcbX={-5.4} pcbY={-9.8} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="R107" pcbX={-3.2} pcbY={-9.8} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="R101" pcbX={-1.0} pcbY={-9.8} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="R102" pcbX={1.0} pcbY={-9.8} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="R106" pcbX={3.2} pcbY={-9.8} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="C102" pcbX={5.6} pcbY={-9.8} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="C101" pcbX={7.4} pcbY={-9.8} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="R103" pcbX={8.75} pcbY={-9.8} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="R104" pcbX={12.9} pcbY={-7.4} pcbRotation={90} fontSize="0.7mm" />
    <silkscreentext text="Q301" pcbX={11.6} pcbY={4.3} fontSize="0.7mm" />
    <silkscreentext text="Q302" pcbX={15.6} pcbY={4.3} fontSize="0.7mm" />
  </board>
)
