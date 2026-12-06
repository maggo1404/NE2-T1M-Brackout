import { pl, sp, handNoRef, handRes, handCap, type SectionProps } from "./placement"
// WP3: CH340C USB-UART, UART solder jumpers JP1/JP2, breakout header J2.
// Global nets only: V5 V3V3 GND USB_DP USB_DM NE_RXD NE_TXD NE_RXD0 NE_TXD0 NE_RST NE_BOOT_EXT NE_RELOAD NE_EN NE_STATE0 NE_STATE1
export const UartSection = ({ placement, variant = "jlc" }: SectionProps) => {
  const hand = variant === "hand"
  const cap100n = { capacitance: "100nF", footprint: hand ? handCap : "0603", supplierPartNumbers: { jlcpcb: [hand ? "C49678" : "C14663"] }, ...(hand ? handNoRef : {}) }
  const res10k = { resistance: "10k", footprint: hand ? handRes : "0603", supplierPartNumbers: { jlcpcb: [hand ? "C17414" : "C25804"] }, ...(hand ? handNoRef : {}) }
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

    {/* UART selection. JP1/JP2 are REAL 3-pad solder jumpers (pad 1 = UART1 "U1", pad 2 = common = CH340C side, pad 3 = UART0 "U0"),
        OPEN by default (no bridgedPins): bridge 1-2 = module user UART1 (pins 8/9, data), bridge 2-3 = UART0 (pins 1/2, flashing/boot log).
        TX path: CH340C TXD -> R301 (1k, contention protection) -> CH_TXD_R -> JP1.2 ; JP1.1 -> NE_RXD (module pin 8, UART1) / JP1.3 -> NE_RXD0 (module pin 1, UART0)
        RX path: CH_RXD (CH340C RXD) = JP2.2 ; JP2.1 <- NE_TXD (module pin 9, UART1) / JP2.3 <- NE_TXD0 (module pin 2, UART0) */}
    <resistor
      name="R301" {...sp("USB-UART", { x: -12.5, y: 6.5 })} {...pl(placement, "R301", { x: -4.5, y: 6, rot: 90 })}
      {...res1k}
      connections={{ pin1: ".U4 > .pin2", pin2: "net.CH_TXD_R" }}
    />
    <solderjumper name="JP1" {...sp("Header & Jumpers", { x: -6, y: -2, rot: 180 })} {...pl(placement, "JP1", { x: -6, y: 10 })} pinCount={3} footprint="solderjumper3_p1.6_pw1.0_ph1.5" doNotPlace pcbStyle={{ silkscreenTextVisibility: "hidden" }}
      connections={{ pin1: "net.NE_RXD", pin2: "net.CH_TXD_R", pin3: "net.NE_RXD0" }} />
    <solderjumper name="JP2" {...sp("Header & Jumpers", { x: -6, y: -5 })} {...pl(placement, "JP2", { x: 0, y: 10 })} pinCount={3} footprint="solderjumper3_p1.6_pw1.0_ph1.5" doNotPlace pcbStyle={{ silkscreenTextVisibility: "hidden" }}
      connections={{ pin1: "net.NE_TXD", pin2: "net.CH_RXD", pin3: "net.NE_TXD0" }} />
    <trace from=".U4 > .pin3" to="net.CH_RXD" />

    {/* Auto-reset for esptool (standard ESP32 dev-board circuit). CH340C DTR# (pin 13) and RTS# (pin 14) are active-low outputs.
        Q301: base <- 10k <- DTR#, emitter = RTS#, collector = NE_RST (chip EN)       -> conducts only for DTR# high, RTS# low (DTR=0, RTS=1) -> EN low
        Q302: base <- 10k <- RTS#, emitter = DTR#, collector = NE_BOOT_EXT (via R107 to GPIO0) -> conducts only for RTS# high, DTR# low (DTR=1, RTS=0) -> IO0 low
        Both asserted or both released: Vbe = 0, both off. SOT-23 C20526 (MMBT3904): pad 1 = B, pad 2 = E, pad 3 = C. */}
    <trace from=".U4 > .pin13" to="net.CH_DTR" />
    <trace from=".U4 > .pin14" to="net.CH_RTS" />
    <resistor name="R302" {...sp("USB-UART", { x: -12.5, y: 3.5 })} {...pl(placement, "R302", { x: -9, y: -22, rot: 0 })} {...res10k} connections={{ pin1: "net.CH_DTR", pin2: ".Q301 > .B" }} />
    <resistor name="R303" {...sp("USB-UART", { x: -12.5, y: 1 })} {...pl(placement, "R303", { x: -9, y: -24, rot: 0 })} {...res10k} connections={{ pin1: "net.CH_RTS", pin2: ".Q302 > .B" }} />
    <chip
      name="Q301" {...sp("USB-UART", { x: -4, y: 3.5 })} {...pl(placement, "Q301", { x: -9, y: -20, rot: 0 })}
      footprint="jlcpcb:C20526" manufacturerPartNumber="MMBT3904" supplierPartNumbers={{ jlcpcb: ["C20526"] }}
      pinLabels={{ pin1: "B", pin2: "E", pin3: "C" }}
      connections={{ pin2: "net.CH_RTS", pin3: "net.NE_RST" }}
    />
    <chip
      name="Q302" {...sp("USB-UART", { x: -4, y: 1 })} {...pl(placement, "Q302", { x: -5, y: -20, rot: 0 })}
      footprint="jlcpcb:C20526" manufacturerPartNumber="MMBT3904" supplierPartNumbers={{ jlcpcb: ["C20526"] }}
      pinLabels={{ pin1: "B", pin2: "E", pin3: "C" }}
      connections={{ pin2: "net.CH_DTR", pin3: "net.NE_BOOT_EXT" }}
    />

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

    {/* J3 PROG: 1x4 header, hand soldered. UART0 signals from the MODULE's point of view (TXD0 = module output). */}
    <pinheader
      name="J3" supplierPartNumbers={{ jlcpcb: ["C2691448"] }} {...sp("Header & Jumpers", { x: -11.5, y: -8 })} {...pl(placement, "J3", { x: 0, y: -14 })}
      pinCount={4}
      pitch="2.54mm"
      footprint="pinrow4_p2.54_id1.0_od1.5_cyw9.8_cyh2.2" pcbStyle={{ silkscreenTextVisibility: "hidden" }}
      gender="male"
      pinLabels={{ pin1: "GND", pin2: "TXD0", pin3: "RXD0", pin4: "BOOT" }}
      connections={{ pin1: "net.GND", pin2: "net.NE_TXD0", pin3: "net.NE_RXD0", pin4: "net.NE_BOOT_EXT" }}
    />
  </group>
  )
}
