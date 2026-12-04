// Placement helper: sections keep their test-only defaults, WP4 (index.circuit.tsx)
// overrides them per reference designator via the `placement` prop.
export type Place = { x: number; y: number; rot?: number }
export type Placement = Record<string, Place>
export type SectionProps = { placement?: Placement }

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
