import { pl, sp, type SectionProps } from "./placement"
// WP2: USB-C input, PTC, ESD protection and 3.3 V LDO.
// Global nets exposed: VBUS, V5, V3V3, GND, USB_DP, USB_DM.
export const UsbPowerSection = ({ placement }: SectionProps) => (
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
    <resistor name="R201" {...sp("USB & Power", { x: -1.0, y: 6.3, rot: 270 })} resistance="5.1k" footprint="0603" supplierPartNumbers={{ jlcpcb: ["C23186"] }} {...pl(placement, "R201", { x: -6, y: -2 })} connections={{ pin1: "net.CC1", pin2: "net.GND" }} />
    <resistor name="R202" {...sp("USB & Power", { x: 4.3, y: 6.3, rot: 270 })} resistance="5.1k" footprint="0603" supplierPartNumbers={{ jlcpcb: ["C23186"] }} {...pl(placement, "R202", { x: -6, y: 0.5 })} connections={{ pin1: "net.CC2", pin2: "net.GND" }} />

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

    {/* F1: PTC, 500 mA hold, VBUS -> V5 (Brightking SMD0805B050TF) */}
    <resistor name="F1" {...sp("USB & Power", { x: 11, y: 11 })} resistance="0" footprint="0805" supplierPartNumbers={{ jlcpcb: ["C269104"] }} {...pl(placement, "F1", { x: 5, y: -1.5 })} connections={{ pin1: "net.VBUS", pin2: "net.V5" }} />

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
    <capacitor name="C201" {...sp("USB & Power", { x: 14.5, y: 4, rot: 270 })} capacitance="10uF" footprint="0805" supplierPartNumbers={{ jlcpcb: ["C15850"] }} {...pl(placement, "C201", { x: 7, y: 9 })} connections={{ pin1: "net.V5", pin2: "net.GND" }} />
    <capacitor name="C202" {...sp("USB & Power", { x: 15.8, y: 4, rot: 270 })} capacitance="100nF" footprint="0603" supplierPartNumbers={{ jlcpcb: ["C14663"] }} {...pl(placement, "C202", { x: 11, y: 9 })} connections={{ pin1: "net.V5", pin2: "net.GND" }} />
    <capacitor name="C203" {...sp("USB & Power", { x: 9.5, y: 4, rot: 270 })} capacitance="22uF" footprint="0805" supplierPartNumbers={{ jlcpcb: ["C45783"] }} {...pl(placement, "C203", { x: 15, y: 9 })} connections={{ pin1: "net.V3V3", pin2: "net.GND" }} />
    <capacitor name="C204" {...sp("USB & Power", { x: 10.7, y: 4, rot: 270 })} capacitance="100nF" footprint="0603" supplierPartNumbers={{ jlcpcb: ["C14663"] }} {...pl(placement, "C204", { x: 19, y: 9 })} connections={{ pin1: "net.V3V3", pin2: "net.GND" }} />
  </group>
)
