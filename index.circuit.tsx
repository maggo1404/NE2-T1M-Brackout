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
  R105: { x: -3.2, y: -7.4, rot: 90 }, // LED0 anode pin 14
  R106: { x: 3.2, y: -7.4, rot: 90 }, // LED1 anode pin 15
  R103: { x: 9.6, y: -7.4, rot: 90 },
  R104: { x: 11.4, y: -7.4, rot: 90 },
  C103: { x: -5.4, y: -7.4, rot: 90 },
  C102: { x: 5.6, y: -6.9, rot: 90 },
  C101: { x: 7.4, y: -6.9, rot: 90 },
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
  R301: { x: -7.6, y: -19.8, rot: 0 },
  JP1: { x: -12.4, y: -16.0, rot: 0 },
  JP2: { x: -12.4, y: -18.6, rot: 0 },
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

    <copperpour name="GND_TOP" layer="top" connectsTo="net.GND" boardEdgeMargin="0.5mm" clearance="0.25mm" useThermalReliefs />
    <copperpour name="GND_BOT" layer="bottom" connectsTo="net.GND" boardEdgeMargin="0.5mm" clearance="0.25mm" useThermalReliefs />

    <silkscreentext text="NE2-T1M Breakout" pcbX={13.6} pcbY={12} pcbRotation={90} fontSize="1.4mm" />
    <silkscreentext text="v0.1" pcbX={11.6} pcbY={12} pcbRotation={90} fontSize="1.2mm" />
    <silkscreentext text="USB" pcbX={11.8} pcbY={-25.6} fontSize="1.2mm" />
    {/* J2 pin labels, 1.0 mm, right of the pins (pin 1 = 5 V OUTPUT only) */}
    <silkscreentext text="5V OUT" pcbX={-11.9} pcbY={13.43} fontSize="1mm" anchorAlignment="center_left" />
    <silkscreentext text="3V3" pcbX={-11.9} pcbY={10.89} fontSize="1mm" anchorAlignment="center_left" />
    <silkscreentext text="GND" pcbX={-11.9} pcbY={8.35} fontSize="1mm" anchorAlignment="center_left" />
    <silkscreentext text="RXD" pcbX={-11.9} pcbY={5.81} fontSize="1mm" anchorAlignment="center_left" />
    <silkscreentext text="TXD" pcbX={-11.9} pcbY={3.27} fontSize="1mm" anchorAlignment="center_left" />
    <silkscreentext text="RST" pcbX={-11.9} pcbY={0.73} fontSize="1mm" anchorAlignment="center_left" />
    <silkscreentext text="RELOAD" pcbX={-11.9} pcbY={-1.81} fontSize="1mm" anchorAlignment="center_left" />
    <silkscreentext text="EN" pcbX={-11.9} pcbY={-4.35} fontSize="1mm" anchorAlignment="center_left" />
    <silkscreentext text="ST0" pcbX={-11.9} pcbY={-6.89} fontSize="1mm" anchorAlignment="center_left" />
    <silkscreentext text="ST1" pcbX={-11.9} pcbY={-9.43} fontSize="1mm" anchorAlignment="center_left" />
    {/* jumper legend: "JP1 TX / JP2 RX - bridge for USB, open for ext. MCU" (3 lines, 1.0 mm) */}
    <silkscreentext text="JP1 TX / JP2 RX" pcbX={-7} pcbY={-23.4} fontSize="1mm" />
    <silkscreentext text="bridge = USB" pcbX={-7} pcbY={-24.6} fontSize="1mm" />
    <silkscreentext text="open = ext. MCU" pcbX={-7} pcbY={-25.8} fontSize="1mm" />
  </board>
)
