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
  // pull-up / LED resistors below the module body (pitch 3.1 mm: courtyards 2.96 mm)
  R101: { x: -10.5, y: -7.2, rot: 0 },
  R102: { x: -7.4, y: -7.2, rot: 0 },
  R103: { x: -4.3, y: -7.2, rot: 0 },
  R104: { x: -1.2, y: -7.2, rot: 0 },
  R105: { x: 1.9, y: -7.2, rot: 0 },
  R106: { x: 5.0, y: -7.2, rot: 0 },
  C101: { x: 8.4, y: -7.0, rot: 0 },
  C102: { x: 10.9, y: -4.2, rot: 0 },
  // USB
  J1: { x: 4, y: J1_Y, rot: 0 },
  U2: { x: 4, y: -16.8, rot: 180 },
  R201: { x: 7.0, y: -16.6, rot: 90 },
  R202: { x: 8.6, y: -16.6, rot: 90 },
  F1: { x: 11.0, y: -20.9, rot: 0 },
  // LDO
  U3: { x: 14.2, y: -12.7, rot: 180 },
  C201: { x: 11.4, y: -18.6, rot: 0 },
  C202: { x: 14.9, y: -18.6, rot: 0 },
  C203: { x: 16.2, y: -7.5, rot: 0 },
  C204: { x: 12.2, y: -7.5, rot: 0 },
  // UART
  U4: { x: -3.0, y: -12.8, rot: 180 },
  C301: { x: 3.2, y: -10.6, rot: 90 },
  C302: { x: -5.2, y: -18.0, rot: 0 },
  R301: { x: -2.0, y: -18.0, rot: 0 },
  JP1: { x: -4.5, y: -21.5, rot: 0 },
  JP2: { x: -9.3, y: -21.5, rot: 0 },
  // header on the left edge, pin 1 (5V) at the top
  J2: { x: -16.2, y: 3, rot: 270 },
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
    layers={2}
    minTraceWidth="0.2mm"
    nominalTraceWidth="0.25mm"
    minTraceToPadEdgeClearance="0.2mm"
    minViaHoleDiameter="0.3mm"
    minViaPadDiameter="0.6mm"
    minBoardEdgeClearance="0.3mm"
  >
    <net name="VBUS" nominalTraceWidth="0.5mm" minTraceClearance="0.2mm" />
    <net name="V5" nominalTraceWidth="0.5mm" minTraceClearance="0.2mm" />
    <net name="V3V3" nominalTraceWidth="0.5mm" minTraceClearance="0.2mm" />
    <net name="GND" nominalTraceWidth="0.5mm" minTraceClearance="0.2mm" />

    <ModuleSection placement={placement} />
    <UsbPowerSection placement={placement} />
    <UartSection placement={placement} />

    {holes.map(([n, x, y]) => (
      <Fragment key={n}>
        {/* M3 hole + 1 mm copper/component keepout around a 6 mm screw head (r = 3 + 1) */}
        <hole name={n} diameter="3.2mm" pcbX={x} pcbY={y} />
        <keepout shape="circle" radius="4mm" pcbX={x} pcbY={y} />
        <silkscreencircle pcbX={x} pcbY={y} radius="3mm" />
      </Fragment>
    ))}

    <copperpour name="GND_TOP" layer="top" connectsTo="net.GND" boardEdgeMargin="0.5mm" clearance="0.25mm" />
    <copperpour name="GND_BOT" layer="bottom" connectsTo="net.GND" boardEdgeMargin="0.5mm" clearance="0.25mm" />

    <silkscreentext text="NE2-T1M Breakout" pcbX={13.6} pcbY={12} pcbRotation={90} fontSize="1.4mm" />
    <silkscreentext text="v0.1" pcbX={11.6} pcbY={12} pcbRotation={90} fontSize="1.2mm" />
    <silkscreentext text="USB" pcbX={11.8} pcbY={-25.6} fontSize="1.2mm" />
    <silkscreentext text="JP1 TX" pcbX={-3.2} pcbY={-23.9} fontSize="0.8mm" />
    <silkscreentext text="JP2 RX" pcbX={-8.0} pcbY={-23.9} fontSize="0.8mm" />
    <silkscreentext text="cut to disconnect CH340" pcbX={-6.0} pcbY={-25.4} fontSize="0.7mm" />
  </board>
)
