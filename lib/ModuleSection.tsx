import { NE2T1M } from "./NE2T1M"
import { pl, sp, handNoRef, handRes, handCap, type SectionProps } from "./placement"

// JLC variant: 0603 (+0805 for the big caps), JLC basic parts; the footprint reference texts of this dense row are hidden (handNoRef) and drawn by index.circuit.tsx. Hand variant: everything 0805 with hand-solder pads.
const PARTS = {
  jlc: {
    R10K: { resistance: "10k", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C25804"] }, ...handNoRef }, // basic
    R1K: { resistance: "1k", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C21190"] }, ...handNoRef }, // basic
    R200: { resistance: "200", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C8218"] }, ...handNoRef }, // basic
    C100N: { capacitance: "100nF", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C14663"] }, ...handNoRef }, // basic
    C22U: { capacitance: "22uF", footprint: "0805", supplierPartNumbers: { jlcpcb: ["C45783"] }, ...handNoRef }, // basic
    C1U: { capacitance: "1uF", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C15849"] }, ...handNoRef }, // basic, Samsung CL10A105KB8NNNC (RST cap C103)
  },
  hand: {
    R10K: { resistance: "10k", footprint: handRes, supplierPartNumbers: { jlcpcb: ["C17414"] }, ...handNoRef }, // 0805, basic
    R1K: { resistance: "1k", footprint: handRes, supplierPartNumbers: { jlcpcb: ["C17513"] }, ...handNoRef }, // 0805, basic
    R200: { resistance: "200", footprint: handRes, supplierPartNumbers: { jlcpcb: ["C17540"] }, ...handNoRef }, // 0805, basic
    C100N: { capacitance: "100nF", footprint: handCap, supplierPartNumbers: { jlcpcb: ["C49678"] }, ...handNoRef }, // 0805, basic
    C22U: { capacitance: "22uF", footprint: handCap, supplierPartNumbers: { jlcpcb: ["C45783"] }, ...handNoRef }, // 0805, basic
    C1U: { capacitance: "1uF", footprint: handCap, supplierPartNumbers: { jlcpcb: ["C28323"] }, ...handNoRef }, // 0805, basic, Samsung CL21B105KBFNNNE (RST cap C103)
  },
}

export const ModuleSection = ({ placement, variant = "jlc" }: SectionProps) => {
  const { R10K, R1K, R200, C100N, C22U, C1U } = PARTS[variant]
  return (
  <group name="ModuleSection" pcbX={0} pcbY={0} schX={0} schY={0}>
    <NE2T1M name="U1" {...sp("NE2-T1M Module", { x: 15.2, y: -5 })} {...pl(placement, "U1", { x: 0, y: 0 })} />

    {/* Pull-ups (BOOT, RST, EN, RELOAD) */}
    <resistor name="R101" {...sp("NE2-T1M Module", { x: 13, y: -2.2, rot: 270 })} {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.BOOT" }} {...pl(placement, "R101", { x: -9, y: -18.5 })} />
    <resistor name="R102" {...sp("NE2-T1M Module", { x: 12, y: -2.2, rot: 270 })} {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.RST" }} {...pl(placement, "R102", { x: -6, y: -18.5 })} />
    <resistor name="R103" {...sp("NE2-T1M Module", { x: 10, y: -2.2, rot: 270 })} {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.EN" }} {...pl(placement, "R103", { x: -3, y: -18.5 })} />
    <resistor name="R104" {...sp("NE2-T1M Module", { x: 9, y: -2.2, rot: 270 })} {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.RELOAD" }} {...pl(placement, "R104", { x: 0, y: -18.5 })} />

    {/* BOOT = GPIO0 is also the 50 MHz RMII reference clock input (from the PHY). Module pin 3 sits ~6.4 mm inside the module courtyard,
        so even directly below the courtyard the stub is >= ~7 mm; R101 (net NE_BOOT) and R107 are placed side by side there and joined by a
        2 mm trace. Everything external (Q302 collector, J3 BOOT) hangs behind the 1k series resistor R107 (net NE_BOOT_EXT).
        Measured copper length pin 3 -> R101 / -> R107: JLC 7.5 / 9.7 mm, hand 8.4 / 10.4 mm (was 7.5 / 18.3 and 12.4 / 15.3 in R8).
        Pulling NE_BOOT_EXT to ~0.1 V (Q302 saturated) gives V(pin3) = 0.1 + 3.2*1k/11k = 0.39 V < VIL (0.25*VDD = 0.83 V). */}
    <resistor name="R107" {...sp("NE2-T1M Module", { x: 12.3, y: -4.5, rot: 270 })} {...R1K} connections={{ pin1: "U1.BOOT", pin2: "net.NE_BOOT_EXT" }} {...pl(placement, "R107", { x: -9, y: -15.2 })} />

    {/* LED series resistors (active-low, anode via R to 3V3) */}
    <resistor name="R105" {...sp("NE2-T1M Module", { x: 8, y: -2.2, rot: 270 })} {...R200} connections={{ pin1: "net.V3V3", pin2: "U1.LED0_A" }} {...pl(placement, "R105", { x: 3, y: -18.5 })} />
    <resistor name="R106" {...sp("NE2-T1M Module", { x: 7, y: -2.2, rot: 270 })} {...R200} connections={{ pin1: "net.V3V3", pin2: "U1.LED1_A" }} {...pl(placement, "R106", { x: 6, y: -18.5 })} />

    {/* Decoupling at VCC */}
    <capacitor name="C101" {...sp("NE2-T1M Module", { x: 14.5, y: -8.6, rot: 270 })} {...C22U} connections={{ pin1: "U1.VCC", pin2: "net.GND" }} {...pl(placement, "C101", { x: 7.5, y: -15.2 })}  maxDecouplingTraceLength={20} />
    <capacitor name="C102" {...sp("NE2-T1M Module", { x: 15.7, y: -8.6, rot: 270 })} {...C100N} connections={{ pin1: "U1.VCC", pin2: "net.GND" }} {...pl(placement, "C102", { x: 4.2, y: -15.2 })}  maxDecouplingTraceLength={20} />

    {/* RST RC: 1 uF NE_RST -> GND next to the pull-up; tau = R102 x C103 = 10 kOhm x 1 uF = 10 ms (like ESP32 devkits; R8-F4: with 100 nF
        (1 ms) esptool's classic reset, which sets DTR and RTS separately, could release EN too early) */}
    <capacitor name="C103" {...sp("NE2-T1M Module", { x: 11, y: -2.2, rot: 270 })} {...C1U} connections={{ pin1: "net.NE_RST", pin2: "net.GND" }} {...pl(placement, "C103", { x: -6, y: -15.2 })} />

    <trace from="U1.LED0_K" to="net.NE_STATE0" />
    <trace from="U1.STATE0" to="net.NE_STATE0" />
    <trace from="U1.LED1_K" to="net.NE_STATE1" />
    <trace from="U1.STATE1" to="net.NE_STATE1" />
    <trace from="U1.RXD0" to="net.NE_RXD0" />
    <trace from="U1.TXD0" to="net.NE_TXD0" />
    <trace from="U1.BOOT" to="net.NE_BOOT" />
    <trace from="U1.RXD" to="net.NE_RXD" />
    <trace from="U1.TXD" to="net.NE_TXD" />
    <trace from="U1.RST" to="net.NE_RST" />
    <trace from="U1.RELOAD" to="net.NE_RELOAD" />
    <trace from="U1.EN" to="net.NE_EN" />
    <trace from="U1.VCC" to="net.V3V3" />
    <trace from="U1.GND" to="net.GND" />
    <trace from="U1.SHIELD" to="net.GND" />
  </group>
  )
}
