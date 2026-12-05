import { pl, sp, handNoRef, handRes, handCap, type SectionProps } from "./placement"
// WP2: USB-C input, PTC, ESD protection and 3.3 V LDO.
// Global nets exposed: VBUS, V5, V3V3, GND, USB_DP, USB_DM.
// Hand-solder SOD-323 land pattern for D201/D202 (the EasyEDA pads of C20615806 are only 0.42 mm wide): same inner pad
// edge as the LCSC footprint (+-0.69 mm), but 1.2 x 0.9 mm pads reaching further out. Bidirectional part, no polarity.
const SodHand = (
  <footprint>
    <smtpad portHints={["pin1"]} shape="rect" width="1.2mm" height="0.9mm" pcbX="-1.29mm" pcbY="0mm" />
    <smtpad portHints={["pin2"]} shape="rect" width="1.2mm" height="0.9mm" pcbX="1.29mm" pcbY="0mm" />
    <silkscreenpath strokeWidth={0.15} route={[{ x: -0.7, y: 0.85 }, { x: 0.7, y: 0.85 }]} />
    <silkscreenpath strokeWidth={0.15} route={[{ x: -0.7, y: -0.85 }, { x: 0.7, y: -0.85 }]} />
    <courtyardrect width="3.8mm" height="1.8mm" />
  </footprint>
)

export const UsbPowerSection = ({ placement, variant = "jlc" }: SectionProps) => {
  const hand = variant === "hand"
  const r5k1 = { resistance: "5.1k", footprint: hand ? handRes : "0603", supplierPartNumbers: { jlcpcb: [hand ? "C27834" : "C23186"] }, ...(hand ? handNoRef : {}) }
  const c100n = { capacitance: "100nF", footprint: hand ? handCap : "0603", supplierPartNumbers: { jlcpcb: [hand ? "C49678" : "C14663"] }, ...(hand ? handNoRef : {}) }
  const ptc = { resistance: "0", footprint: hand ? handRes : "0805", supplierPartNumbers: { jlcpcb: ["C269104"] }, ...(hand ? handNoRef : {}) }
  const c10u = { capacitance: "10uF", footprint: hand ? handCap : "0805", supplierPartNumbers: { jlcpcb: ["C15850"] }, ...(hand ? handNoRef : {}) }
  const c22u = { capacitance: "22uF", footprint: hand ? handCap : "0805", supplierPartNumbers: { jlcpcb: ["C45783"] }, ...(hand ? handNoRef : {}) }
  return (
  <group name="UsbPowerSection" pcbX={0} pcbY={0} schX={0} schY={0}>
    {/* J1: USB-C 16-pin receptacle, USB 2.0 only (C165948 TYPE-C-31-M-12) */}
    <chip
      name="J1" {...sp("USB & Power", { x: 2, y: 8 })}
      footprint="jlcpcb:C165948"
      supplierPartNumbers={{ jlcpcb: ["C165948"] }} {...pl(placement, "J1", { x: 0, y: -9, rot: 0 })}
      pinAttributes={{
        A4B9: { providesPower: true },
        B4A9: { providesPower: true },
        A1B12: { requiresGround: true },
        B1A12: { requiresGround: true },
        A5: { mustBeConnected: true },
        B5: { mustBeConnected: true },
        A6: { mustBeConnected: true },
        B6: { mustBeConnected: true },
        A7: { mustBeConnected: true },
        B7: { mustBeConnected: true },
      }}
      connections={{
        A4B9: "net.VBUS",
        B4A9: "net.VBUS",
        A1B12: "net.GND",
        B1A12: "net.GND",
        A5: "net.CC1",
        B5: "net.CC2",
        A6: "net.USB_DP",
        B6: "net.USB_DP",
        A7: "net.USB_DM",
        B7: "net.USB_DM",
        pin1: "net.GND",
        pin2: "net.GND",
        pin3: "net.GND",
        pin4: "net.GND",
      }}
    />

    {/* CC pull-downs: separate 5.1k per CC pin (UFP/sink) */}
    <resistor name="R201" {...sp("USB & Power", { x: -1.0, y: 6.3, rot: 270 })} {...r5k1} {...pl(placement, "R201", { x: -6, y: -2 })} connections={{ pin1: "net.CC1", pin2: "net.GND" }} />
    <resistor name="R202" {...sp("USB & Power", { x: 4.3, y: 6.3, rot: 270 })} {...r5k1} {...pl(placement, "R202", { x: -6, y: 0.5 })} connections={{ pin1: "net.CC2", pin2: "net.GND" }} />

    {hand ? (
      <>
        {/* Hand variant: discrete ESD instead of U2. D201/D202: H5VSD3B (jlcpcb:C20615806, SOD-323, bidirectional 5 V TVS, 1.5 pF),
            USB_DP / USB_DM to GND (bidirectional: pad order irrelevant). D203: SMF5.0A (jlcpcb:C19077497, SOD-123FL, UNIDIRECTIONAL,
            EasyEDA pins pin1 = K (cathode), pin2 = A (anode)): cathode to VBUS, anode to GND. */}
        <chip name="D201" {...sp("USB & Power", { x: 6.15, y: 9.5 })} {...pl(placement, "D201", { x: 0, y: -1.5 })}
          footprint={SodHand} manufacturerPartNumber="H5VSD3B" supplierPartNumbers={{ jlcpcb: ["C20615806"] }}
          pinLabels={{ pin1: "A1", pin2: "A2" }} schPinArrangement={{ topSide: { pins: ["A2"], direction: "top-to-bottom" }, bottomSide: { pins: ["A1"], direction: "top-to-bottom" } }}
          connections={{ pin1: "net.GND", pin2: "net.USB_DP" }} />
        <chip name="D202" {...sp("USB & Power", { x: 7, y: 8 })} {...pl(placement, "D202", { x: 0, y: -1.5 })}
          footprint={SodHand} manufacturerPartNumber="H5VSD3B" supplierPartNumbers={{ jlcpcb: ["C20615806"] }}
          pinLabels={{ pin1: "A1", pin2: "A2" }} schPinArrangement={{ topSide: { pins: ["A1"], direction: "top-to-bottom" }, bottomSide: { pins: ["A2"], direction: "top-to-bottom" } }}
          connections={{ pin1: "net.USB_DM", pin2: "net.GND" }} />
        <chip name="D203" {...sp("USB & Power", { x: 7.85, y: 6.5 })} schHeight={0.55} {...pl(placement, "D203", { x: 0, y: -1.5 })}
          footprint="jlcpcb:C19077497" manufacturerPartNumber="SMF5.0A" supplierPartNumbers={{ jlcpcb: ["C19077497"] }}
          pinLabels={{ pin1: "K", pin2: "A" }} schPinArrangement={{ topSide: { pins: ["K"], direction: "top-to-bottom" }, bottomSide: { pins: ["A"], direction: "top-to-bottom" } }}
                    connections={{ pin1: "net.VBUS", pin2: "net.GND" }} />
      </>
    ) : (
      <>
      {/* U2: ESD protection on D+/D- (SRV05-4, hongjiacheng C7420376 (JLC Preferred); SRV05-4 has 4 independent I/O channels: pin 1 = D-, pin 3 = D+ used, pins 4/6 left open; 2 GND, 5 VCC (=VBUS)) */}
      <chip
        name="U2" {...sp("USB & Power", { x: 7, y: 9.5 })}
        footprint="jlcpcb:C7420376"
        supplierPartNumbers={{ jlcpcb: ["C7420376"] }} {...pl(placement, "U2", { x: 0, y: -1.5 })}
        pinLabels={{ pin1: "IO1", pin2: "GND", pin3: "IO2", pin4: "IO3", pin5: "VCC", pin6: "IO4" }}
        pinAttributes={{
          VCC: { requiresPower: true },
          GND: { requiresGround: true },
          IO1: { mustBeConnected: true },
          IO2: { mustBeConnected: true },
        }}
        connections={{
          pin1: "net.USB_DM",
          pin3: "net.USB_DP",
          pin2: "net.GND",
          pin5: "net.VBUS",
        }}
      />
      </>
    )}

    {/* F1: PTC, 500 mA hold, VBUS -> V5 (Brightking SMD0805B050TF) */}
    <resistor name="F1" {...sp("USB & Power", { x: 11, y: 11 })} {...ptc} {...pl(placement, "F1", { x: 5, y: -1.5 })} connections={{ pin1: "net.VBUS", pin2: "net.V5" }} />

    {/* U3: AMS1117-3.3 */}
    <chip
      name="U3" {...sp("USB & Power", { x: 12, y: 7 })}
      footprint="jlcpcb:C6186"
      supplierPartNumbers={{ jlcpcb: ["C6186"] }} {...pl(placement, "U3", { x: 12, y: 4 })}
      pinLabels={{ pin1: ["GND", "ADJ"], pin2: "VOUT", pin3: "VIN", pin4: "TAB" }}
      pinAttributes={{
        VIN: { requiresPower: true },
        VOUT: { providesPower: true },
        TAB: { providesPower: true },
        GND: { requiresGround: true },
      }}
      connections={{ pin1: "net.GND", pin2: "net.V3V3", pin3: "net.V5", pin4: "net.V3V3" }}
    />
    <capacitor name="C201" {...sp("USB & Power", { x: 14.5, y: 4, rot: 270 })} {...c10u} {...pl(placement, "C201", { x: 7, y: 9 })} connections={{ pin1: "net.V5", pin2: "net.GND" }} />
    <capacitor name="C202" {...sp("USB & Power", { x: 15.8, y: 4, rot: 270 })} {...c100n} {...pl(placement, "C202", { x: 11, y: 9 })} connections={{ pin1: "net.V5", pin2: "net.GND" }} />
    <capacitor name="C203" {...sp("USB & Power", { x: 9.5, y: 4, rot: hand ? 90 : 270 })} {...c22u} {...pl(placement, "C203", { x: 15, y: 9 })} connections={hand ? { pin1: "net.GND", pin2: "net.V3V3" } : { pin1: "net.V3V3", pin2: "net.GND" }} />
    <capacitor name="C204" {...sp("USB & Power", { x: 10.7, y: 4, rot: 270 })} {...c100n} {...pl(placement, "C204", { x: 19, y: 9 })} connections={{ pin1: "net.V3V3", pin2: "net.GND" }} />
  </group>
  )
}
