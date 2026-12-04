import { NE2T1M } from "./NE2T1M"
import { pl, sp, type SectionProps } from "./placement"

const R10K = { resistance: "10k", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C25804"] } } // basic
const R200 = { resistance: "200", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C8218"] } } // basic
const C100N = { capacitance: "100nF", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C14663"] } } // basic
const C22U = { capacitance: "22uF", footprint: "0805", supplierPartNumbers: { jlcpcb: ["C45783"] } } // basic

export const ModuleSection = ({ placement }: SectionProps) => (
  <group name="ModuleSection" pcbX={0} pcbY={0} schX={0} schY={0}>
    <NE2T1M name="U1" {...sp("NE2-T1M Module", { x: 14.5, y: -5 })} {...pl(placement, "U1", { x: 0, y: 0 })} />

    {/* Pull-ups (BOOT, RST, EN, RELOAD) */}
    <resistor name="R101" {...sp("NE2-T1M Module", { x: 13, y: -2.2, rot: 270 })} {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.BOOT" }} {...pl(placement, "R101", { x: -9, y: -18.5 })} />
    <resistor name="R102" {...sp("NE2-T1M Module", { x: 12, y: -2.2, rot: 270 })} {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.RST" }} {...pl(placement, "R102", { x: -6, y: -18.5 })} />
    <resistor name="R103" {...sp("NE2-T1M Module", { x: 10, y: -2.2, rot: 270 })} {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.EN" }} {...pl(placement, "R103", { x: -3, y: -18.5 })} />
    <resistor name="R104" {...sp("NE2-T1M Module", { x: 9, y: -2.2, rot: 270 })} {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.RELOAD" }} {...pl(placement, "R104", { x: 0, y: -18.5 })} />

    {/* LED series resistors (active-low, anode via R to 3V3) */}
    <resistor name="R105" {...sp("NE2-T1M Module", { x: 8, y: -2.2, rot: 270 })} {...R200} connections={{ pin1: "net.V3V3", pin2: "U1.LED0_A" }} {...pl(placement, "R105", { x: 3, y: -18.5 })} />
    <resistor name="R106" {...sp("NE2-T1M Module", { x: 7, y: -2.2, rot: 270 })} {...R200} connections={{ pin1: "net.V3V3", pin2: "U1.LED1_A" }} {...pl(placement, "R106", { x: 6, y: -18.5 })} />

    {/* Decoupling at VCC */}
    <capacitor name="C101" {...sp("NE2-T1M Module", { x: 14.5, y: -8.6, rot: 270 })} {...C22U} connections={{ pin1: "U1.VCC", pin2: "net.GND" }} {...pl(placement, "C101", { x: 7.5, y: -15.2 })}  maxDecouplingTraceLength={20} />
    <capacitor name="C102" {...sp("NE2-T1M Module", { x: 15.7, y: -8.6, rot: 270 })} {...C100N} connections={{ pin1: "U1.VCC", pin2: "net.GND" }} {...pl(placement, "C102", { x: 4.2, y: -15.2 })}  maxDecouplingTraceLength={20} />

    {/* RST RC (vendor test board has 100 nF on RST): 100 nF NE_RST -> GND next to the pull-up */}
    <capacitor name="C103" {...sp("NE2-T1M Module", { x: 11, y: -2.2, rot: 270 })} {...C100N} connections={{ pin1: "net.NE_RST", pin2: "net.GND" }} {...pl(placement, "C103", { x: -6, y: -15.2 })} />

    <trace from="U1.LED0_K" to="net.NE_STATE0" />
    <trace from="U1.STATE0" to="net.NE_STATE0" />
    <trace from="U1.LED1_K" to="net.NE_STATE1" />
    <trace from="U1.STATE1" to="net.NE_STATE1" />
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
