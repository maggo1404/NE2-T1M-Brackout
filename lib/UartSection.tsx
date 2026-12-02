import { pl, type SectionProps } from "./placement"
// WP3: CH340C USB-UART, UART solder jumpers JP1/JP2, breakout header J2.
// Global nets only: V5 V3V3 GND USB_DP USB_DM NE_RXD NE_TXD NE_RST NE_RELOAD NE_EN NE_STATE0 NE_STATE1
export const UartSection = ({ placement }: SectionProps) => (
  <group name="UartSection" pcbX={0} pcbY={0}>
    {/* CH340C, SOP-16. Footprint inlined from the JLC/EasyEDA C84681 pad geometry (10.0x3.9 body, 1.27 pitch, pads 0.56x1.745 at y=+-2.872) so the build does not need network access.
        Pads 1..16 match WCH CH340C pinout (see docs/wp3-notes.md). */}
    <chip
      name="U4" {...pl(placement, "U4", { x: 0, y: 0 })}
      footprint={
        <footprint>
        <smtpad portHints={["pin1"]} pcbX="-4.445mm" pcbY="2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin2"]} pcbX="-3.175mm" pcbY="2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin3"]} pcbX="-1.905mm" pcbY="2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin4"]} pcbX="-0.635mm" pcbY="2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin5"]} pcbX="0.635mm" pcbY="2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin6"]} pcbX="1.905mm" pcbY="2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin7"]} pcbX="3.175mm" pcbY="2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin8"]} pcbX="4.445mm" pcbY="2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin9"]} pcbX="4.445mm" pcbY="-2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin10"]} pcbX="3.175mm" pcbY="-2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin11"]} pcbX="1.905mm" pcbY="-2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin12"]} pcbX="0.635mm" pcbY="-2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin13"]} pcbX="-0.635mm" pcbY="-2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin14"]} pcbX="-1.905mm" pcbY="-2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin15"]} pcbX="-3.175mm" pcbY="-2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        <smtpad portHints={["pin16"]} pcbX="-4.445mm" pcbY="-2.872mm" width="0.56mm" height="1.745mm" shape="rect" />
        </footprint>
      }
      manufacturerPartNumber="CH340C"
      supplierPartNumbers={{ jlcpcb: ["C84681"] }}
      pinLabels={{
        pin1: "GND",
        pin2: "TXD",
        pin3: "RXD",
        pin4: "V3",
        pin5: "UDP",
        pin6: "UDM",
        pin7: "NC7",
        pin8: "NC8",
        pin9: "CTS",
        pin10: "DSR",
        pin11: "RI",
        pin12: "DCD",
        pin13: "DTR",
        pin14: "RTS",
        pin15: "R232",
        pin16: "VCC",
      }}
      connections={{
        pin1: "net.GND",
        pin4: "net.V3V3",
        pin5: "net.USB_DP",
        pin6: "net.USB_DM",
        pin16: "net.V3V3",
      }}
    />
    {/* Decoupling, one per supply pin (V3 tied to VCC at 3.3 V operation) */}
    <capacitor
      name="C301" {...pl(placement, "C301", { x: -6.5, y: -5.5 })}
      capacitance="100nF"
      footprint="0603"
      supplierPartNumbers={{ jlcpcb: ["C14663"] }}
      connections={{ pin1: "net.V3V3", pin2: "net.GND" }}
    />
    <capacitor
      name="C302" {...pl(placement, "C302", { x: 1.5, y: 5.5, rot: 90 })}
      capacitance="100nF"
      footprint="0603"
      supplierPartNumbers={{ jlcpcb: ["C14663"] }}
      connections={{ pin1: "net.V3V3", pin2: "net.GND" }}
    />

    {/* Series resistor: CH340C TXD -> JP1, protects against output contention
        when an external MCU drives NE_RXD via the header with JP1 closed. */}
    <resistor
      name="R301" {...pl(placement, "R301", { x: -4.5, y: 6, rot: 90 })}
      resistance="1k"
      footprint="0603"
      supplierPartNumbers={{ jlcpcb: ["C21190"] }}
      connections={{ pin1: ".U4 > .pin2" }}
    />
    <trace from=".R301 > .pin2" to=".JP1 > .pin1" />
    <trace from=".JP1 > .pin2" to="net.NE_RXD" />

    <solderjumper name="JP1" {...pl(placement, "JP1", { x: -6, y: 10 })} pinCount={2} bridgedPins={[["1", "2"]]} footprint="solderjumper2_bridged12" doNotPlace />
    <solderjumper name="JP2" {...pl(placement, "JP2", { x: 0, y: 10 })} pinCount={2} bridgedPins={[["1", "2"]]} footprint="solderjumper2_bridged12" doNotPlace />
    <trace from=".JP2 > .pin1" to="net.NE_TXD" />
    <trace from=".JP2 > .pin2" to=".U4 > .pin3" />

    {/* J2: 1x10 header, hand soldered */}
    <pinheader
      name="J2" {...pl(placement, "J2", { x: 0, y: -14 })}
      pinCount={10}
      pitch="2.54mm"
      gender="male"
      doNotPlace
      showSilkscreenPinLabels
      pinLabels={{
        pin1: "V5",
        pin2: "V3V3",
        pin3: "GND",
        pin4: "RXD",
        pin5: "TXD",
        pin6: "RST",
        pin7: "RELOAD",
        pin8: "EN",
        pin9: "STATE0",
        pin10: "STATE1",
      }}
      pcbPinLabels={{
        pin1: "5V",
        pin2: "3V3",
        pin3: "GND",
        pin4: "RXD",
        pin5: "TXD",
        pin6: "RST",
        pin7: "RELOAD",
        pin8: "EN",
        pin9: "ST0",
        pin10: "ST1",
      }}
      connections={{
        pin1: "net.V5",
        pin2: "net.V3V3",
        pin3: "net.GND",
        pin4: "net.NE_RXD",
        pin5: "net.NE_TXD",
        pin6: "net.NE_RST",
        pin7: "net.NE_RELOAD",
        pin8: "net.NE_EN",
        pin9: "net.NE_STATE0",
        pin10: "net.NE_STATE1",
      }}
    />
  </group>
)
