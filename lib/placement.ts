// Placement helper: sections keep their test-only defaults, WP4 (index.circuit.tsx)
// overrides them per reference designator via the `placement` prop.
export type Place = { x: number; y: number; rot?: number }
export type Placement = Record<string, Place>
// Board variant: "jlc" = JLC-PCBA (0603/0805, SRV05-4), "hand" = hand assembly (all 0805 with longer pads, discrete ESD diodes).
export type Variant = "jlc" | "hand"
export type SectionProps = { placement?: Placement; variant?: Variant }

// Hand-solder 0805 land pattern (footprinter has no handsolder option, so the pads are given explicitly):
// pitch 2.25 / pad 1.5 x 1.6 mm (standard 0805: 1.825 / 1.025 x 1.4) = 0.75 mm gap, pads reach 0.2 mm further out
// and are 0.2 mm wider, so an iron tip reaches both pads. Courtyard 4.0 x 2.2 mm.
const HAND = "p2.25_pw1.5_ph1.6_w3.4_h1.6_cyw4.0_cyh2.2"
export const handRes = `res_${HAND}`
export const handCap = `cap_${HAND}`

// Hand variant: the footprinter puts the reference text 1.7 mm above/below the part, where the 3.0-3.2 mm row pitch squeezes it
// between the outlines of the neighbouring rows. The hand board hides these texts and places its own (hand.circuit.tsx).
export const handNoRef = { pcbStyle: { silkscreenTextVisibility: "hidden" as const } }

export const pl = (placement: Placement | undefined, name: string, d: Place) => {
  const p = placement?.[name] ?? d
  return { pcbX: p.x, pcbY: p.y, pcbRotation: placement?.[name] ? (p.rot ?? 0) : (d.rot ?? 0) }
}

// Schematic placement (schematic units): section name + position (+ rotation) so section members sit together.
export type SchPlace = { x: number; y: number; rot?: number }
export const sp = (section: string, p: SchPlace) => ({
  schSheetName: "Main",
  schSectionName: section,
  schX: p.x,
  schY: p.y,
  ...(p.rot !== undefined ? { schRotation: p.rot } : {}),
})
