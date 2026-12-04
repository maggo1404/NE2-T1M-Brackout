// Ebyte NE2-T1M footprint, per docs/SPEC.md section 4.
// Top view, y up, mm. RJ45 opening faces +Y. Pin 1 at x < 0.
import type { ChipProps } from "tscircuit"
// Self-built 3D model (assets/models/ne2-t1m/README.md). Same frame as this footprint.
import ne2t1mGlb from "../assets/models/ne2-t1m/NE2-T1M.glb"

export const ne2t1mPinLabels = {
  pin1: "RXD0",
  pin2: "TXD0",
  pin3: "BOOT",
  pin4: "RST",
  pin5: "EN",
  pin6: "RELOAD",
  pin7: "STATE0",
  pin8: "RXD",
  pin9: "TXD",
  pin10: "GND",
  pin11: "VCC",
  pin12: "STATE1",
  pin13: "LED0_K",
  pin14: "LED0_A",
  pin15: "LED1_A",
  pin16: "LED1_K",
  pin17: "SHIELD",
} as const

// [pin, x, y]
export const SIGNAL_PINS: Array<[number, number, number]> = [
  [1, -5.025, -6.79],
  [2, -3.015, -6.79],
  [3, -1.005, -6.79],
  [4, 1.005, -6.79],
  [5, 3.015, -6.79],
  [6, 5.025, -6.79],
  [7, -6.15, -9.33],
  [8, -4.14, -9.33],
  [9, -2.13, -9.33],
  [10, 2.13, -9.33],
  [11, 4.14, -9.33],
  [12, 6.15, -9.33],
]
export const LED_PINS: Array<[number, number, number]> = [
  [13, -5.9, -11.79],
  [14, -3.2, -11.79],
  [15, 3.2, -11.79],
  [16, 5.9, -11.79],
]
export const SHIELD_PADS: Array<[number, number]> = [
  [-8.3, 11.79],
  [8.3, 11.79],
]
export const MOUNT_HOLES: Array<[number, number]> = [
  [-6.3, 9.0],
  [6.3, 9.0],
]

const X0 = -8.3
const X1 = 8.3
const Y0 = -12.97
const Y1 = 19.53

export const NE2T1M = (props: Omit<ChipProps, "footprint" | "pinLabels">) => (
  <chip
    manufacturerPartNumber="NE2-T1M"
    // hand soldered: excluded from JLC BOM/CPL by name (scripts/make-jlc-bom-cpl.mjs). Not doNotPlace,
    // because doNotPlace suppresses the 3D model.
    cadModel={{ glbUrl: ne2t1mGlb, modelOriginPosition: { x: 0, y: 0, z: 0 } }}
    pinLabels={ne2t1mPinLabels}
    schPinArrangement={{
      leftSide: {
        direction: "top-to-bottom",
        pins: [1, 2, 3, 4, 5, 6, 7, 12, 13, 14, 15, 16],
      },
      rightSide: {
        direction: "top-to-bottom",
        pins: [8, 9, 11, 10, 17],
      },
    }}
    pinAttributes={{
      VCC: { requiresPower: true },
      GND: { requiresGround: true },
      SHIELD: { requiresGround: true },
    }}
    footprint={
      <footprint insertionDirection="from_top">
        {SIGNAL_PINS.map(([n, x, y]) => (
          <platedhole
            key={n}
            shape="pill"
            portHints={[`pin${n}`]}
            pcbX={x}
            pcbY={y}
            outerWidth={1.4}
            outerHeight={1.0}
            holeWidth={0.8}
            holeHeight={0.6}
          />
        ))}
        {LED_PINS.map(([n, x, y]) => (
          <platedhole
            key={n}
            shape="pill"
            portHints={[`pin${n}`]}
            pcbX={x}
            pcbY={y}
            outerWidth={1.6}
            outerHeight={1.3}
            holeWidth={0.8}
            holeHeight={0.8}
          />
        ))}
        {SHIELD_PADS.map(([x, y], i) => (
          <platedhole
            key={`sh${i}`}
            shape="pill"
            portHints={["pin17", "SHIELD"]}
            pcbX={x}
            pcbY={y}
            outerWidth={1.4}
            outerHeight={3.0}
            holeWidth={0.8}
            holeHeight={2.0}
          />
        ))}
        {MOUNT_HOLES.map(([x, y], i) => (
          <hole key={`mh${i}`} pcbX={x} pcbY={y} diameter={3.4} />
        ))}
        {/* body outline, split so it never crosses the shield pads at x=+-8.3, y=11.79 (pad zone y 10.2..13.4 skipped) */}
        <silkscreenpath strokeWidth={0.15} route={[{ x: X0, y: 10.2 }, { x: X0, y: Y0 }, { x: X1, y: Y0 }, { x: X1, y: 10.2 }]} />
        <silkscreenpath strokeWidth={0.15} route={[{ x: X0, y: 13.4 }, { x: X0, y: Y1 }, { x: X1, y: Y1 }, { x: X1, y: 13.4 }]} />
        {/* pin-1 marker (left of pin 1, at x<0) */}
        <silkscreenpath
          strokeWidth={0.15}
          route={[
            { x: -6.3, y: -5.4 },
            { x: -5.8, y: -5.0 },
            { x: -6.3, y: -4.6 },
            { x: -6.3, y: -5.4 },
          ]}
        />
        <silkscreentext
          text="1"
          pcbX={-6.9}
          pcbY={-5.0}
          fontSize={0.8}
        />
        {/* RJ45 opening marker at +Y edge */}
        <silkscreenpath
          strokeWidth={0.15}
          route={[
            { x: -1.2, y: 17.6 },
            { x: 0, y: 18.9 },
            { x: 1.2, y: 17.6 },
          ]}
        />
        <silkscreentext text="ETH" pcbX={0} pcbY={15.8} fontSize={1.2} />
        <courtyardrect
          pcbX={0}
          pcbY={(Y0 + Y1) / 2}
          width={18.5}
          height={Y1 - Y0 + 0.5}
        />
      </footprint>
    }
    {...props}
  />
)
