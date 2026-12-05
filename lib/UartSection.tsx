import { pl, sp, handNoRef, handRes, handCap, type SectionProps } from "./placement"
// WP3: CH340C USB-UART, UART solder jumpers JP1/JP2, breakout header J2.
// Global nets only: V5 V3V3 GND USB_DP USB_DM NE_RXD NE_TXD NE_RST NE_RELOAD NE_EN NE_STATE0 NE_STATE1
export const UartSection = ({ placement, variant = "jlc" }: SectionProps) => {
  const hand = variant === "hand"
  const cap100n = { capacitance: "100nF", footprint: hand ? handCap : "0603", supplierPartNumbers: { jlcpcb: [hand ? "C49678" : "C14663"] }, ...(hand ? handNoRef : {}) }
  const res1k = { resistance: "1k", footprint: hand ? handRes : "0603", supplierPartNumbers: { jlcpcb: [hand ? "C17513" : "C21190"] }, ...(hand ? handNoRef : {}) }
  return (
  <group name="UartSection" pcbX={0} pcbY={0} schX={0} schY={0}>
    {/* CH340C, SOP-16: footprint fetched from EasyEDA (jlcpcb:C84681); tscircuit converts to y-up, so
        pin 1 is bottom-left and pins run counter-clockwise (checked by scripts/verify-ic-orientation.mjs). */}
    <chip
      name="U4" {...sp("USB-UART", { x: -9, y: 8 })} {...pl(placement, "U4", { x: 0, y: 0 })}
      footprint="jlcpcb:C84681"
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
      pinAttributes={{
        VCC: { requiresPower: true },
        V3: { requiresPower: true },
        GND: { requiresGround: true },
        TXD: { mustBeConnected: true },
        RXD: { mustBeConnected: true },
        UDP: { mustBeConnected: true },
        UDM: { mustBeConnected: true },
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
      name="C301" {...sp("USB-UART", { x: -12.5, y: 10.5, rot: 270 })} {...pl(placement, "C301", { x: -6.5, y: -5.5 })}
      {...cap100n}
      connections={{ pin1: "net.V3V3", pin2: "net.GND" }}
    />
    <capacitor
      name="C302" {...sp("USB-UART", { x: -11.5, y: 10.5, rot: 270 })} {...pl(placement, "C302", { x: 1.5, y: 5.5, rot: 90 })}
      {...cap100n}
      connections={{ pin1: "net.V3V3", pin2: "net.GND" }}
    />

    {/* UART disconnect. JP1/JP2 are REAL 2-pad solder jumpers, OPEN by default (no bridgedPins).
        Bridge both with solder to use the USB-UART; leave open to drive the module from an external MCU on J2.
        TX path: CH340C TXD -> R301 (1k, contention protection) -> CH_TXD_R -> JP1 -> NE_RXD (module pin 8)
        RX path: NE_TXD (module pin 9) -> JP2 -> CH_RXD -> CH340C RXD */}
    <resistor
      name="R301" {...sp("USB-UART", { x: -12.5, y: 6.5 })} {...pl(placement, "R301", { x: -4.5, y: 6, rot: 90 })}
      {...res1k}
      connections={{ pin1: ".U4 > .pin2", pin2: "net.CH_TXD_R" }}
    />
    <solderjumper name="JP1" {...sp("Header & Jumpers", { x: -6, y: -2, rot: 180 })} {...pl(placement, "JP1", { x: -6, y: 10 })} pinCount={2} footprint="solderjumper2_p1.6_pw1.0_ph1.5" doNotPlace {...(hand ? handNoRef : {})}
      connections={{ pin1: "net.CH_TXD_R", pin2: "net.NE_RXD" }} />
    <solderjumper name="JP2" {...sp("Header & Jumpers", { x: -6, y: -5 })} {...pl(placement, "JP2", { x: 0, y: 10 })} pinCount={2} footprint="solderjumper2_p1.6_pw1.0_ph1.5" doNotPlace {...(hand ? handNoRef : {})}
      connections={{ pin1: "net.NE_TXD", pin2: "net.CH_RXD" }} />
    <trace from=".U4 > .pin3" to="net.CH_RXD" />

    {/* J2: 1x10 header, hand soldered */}
    <pinheader
      name="J2" {...sp("Header & Jumpers", { x: -11.5, y: -4 })} {...pl(placement, "J2", { x: 0, y: -14 })}
      pinCount={10}
      pitch="2.54mm"
      gender="male"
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
}
