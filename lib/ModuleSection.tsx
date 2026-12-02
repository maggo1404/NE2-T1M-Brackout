import { NE2T1M } from "./NE2T1M"

const R10K = { resistance: "10k", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C25804"] } } // basic
const R200 = { resistance: "200", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C8218"] } } // basic
const C100N = { capacitance: "100nF", footprint: "0603", supplierPartNumbers: { jlcpcb: ["C14663"] } } // basic
const C22U = { capacitance: "22uF", footprint: "0805", supplierPartNumbers: { jlcpcb: ["C45783"] } } // basic

export const ModuleSection = () => (
  <group name="ModuleSection">
    <NE2T1M name="U1" pcbX={0} pcbY={0} />

    {/* Pull-ups (BOOT, RST, EN, RELOAD) */}
    <resistor name="R101" {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.BOOT" }} pcbX={-9} pcbY={-18.5} />
    <resistor name="R102" {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.RST" }} pcbX={-6} pcbY={-18.5} />
    <resistor name="R103" {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.EN" }} pcbX={-3} pcbY={-18.5} />
    <resistor name="R104" {...R10K} connections={{ pin1: "net.V3V3", pin2: "U1.RELOAD" }} pcbX={0} pcbY={-18.5} />

    {/* LED series resistors (active-low, anode via R to 3V3) */}
    <resistor name="R105" {...R200} connections={{ pin1: "net.V3V3", pin2: "U1.LED0_A" }} pcbX={3} pcbY={-18.5} />
    <resistor name="R106" {...R200} connections={{ pin1: "net.V3V3", pin2: "U1.LED1_A" }} pcbX={6} pcbY={-18.5} />

    {/* Decoupling at VCC */}
    <capacitor name="C101" {...C22U} connections={{ pin1: "U1.VCC", pin2: "net.GND" }} pcbX={7.5} pcbY={-15.2} maxDecouplingTraceLength={12} />
    <capacitor name="C102" {...C100N} connections={{ pin1: "U1.VCC", pin2: "net.GND" }} pcbX={4.2} pcbY={-15.2} maxDecouplingTraceLength={12} />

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
