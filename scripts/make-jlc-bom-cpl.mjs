// Derives JLCPCB BOM + CPL (pick & place) CSVs from dist/index/circuit.json.
// Usage: node scripts/make-jlc-bom-cpl.mjs [circuit.json] [outdir]
// Parts with do_not_place (U1 module, J2 header, JP1/JP2) are excluded.
import fs from "node:fs"
import path from "node:path"

const inFile = process.argv[2] ?? "dist/index/circuit.json"
const outDir = process.argv[3] ?? "fab"
const j = JSON.parse(fs.readFileSync(inFile, "utf8"))

// Footprint names for the BOM "Footprint" column (informational for JLC; LCSC part # is authoritative).
const FOOTPRINT_NAMES = {
  "C165948": "USB-C 16P SMD (TYPE-C-31-M-12)",
  "C7420376": "SOT-23-6",
  "C6186": "SOT-223",
  "C84681": "SOP-16",
}
const COMMENTS = {
  C165948: "USB-C 16P receptacle",
  C7420376: "SRV05-4 (ESD)",
  C6186: "AMS1117-3.3",
  C269104: "PTC 500mA 6V",
}
// JLC CPL rotation corrections (degrees, added to the PCB rotation) per LCSC part.
// Empty by default: JLC's library orientation of some packages (SOP-16, SOT-223, SOT-23-6, USB-C)
// differs from the EasyEDA footprint orientation. CHECK EVERY ROTATION IN THE JLC PCBA 3D/2D PREVIEW and
// put the needed offsets here, e.g. { C84681: 270 }.
const ROTATION_OFFSET = {}
// CPL origin note (J1 USB-C): this CPL uses pcb_component.footprint_origin (= the EasyEDA/LCSC footprint origin,
// which is the origin JLC's own library uses for the part), e.g. J1 = (4.000, -21.880).
// tscircuit's own pick_and_place.csv (removed from the gerber zip by scripts/fix-drill-slots.mjs) uses the
// geometric centre of all pads (J1 = (4.000, -22.305), i.e. 0.425 mm further towards the board edge).
// The footprint origin is the one to use; if the JLC PCBA preview shows J1 shifted by ~0.4 mm in Y, correct it there.

const src = Object.fromEntries(j.filter((e) => e.type === "source_component").map((e) => [e.source_component_id, e]))
const rows = []
for (const pc of j.filter((e) => e.type === "pcb_component")) {
  const s = src[pc.source_component_id]
  if (!s || pc.do_not_place || s.do_not_place) continue
  const lcsc = s.supplier_part_numbers?.jlcpcb?.[0]
  if (!lcsc) {
    console.warn(`WARNING: ${s.name} has no LCSC part number, skipped`)
    continue
  }
  const val = COMMENTS[lcsc] ?? s.display_resistance ?? s.display_capacitance ?? s.manufacturer_part_number ?? ""
  const fp = s.ftype === "simple_resistor" || s.ftype === "simple_capacitor"
    ? (pc.width > 2.6 && pc.height > 1.2 ? "0805" : "0603")
    : FOOTPRINT_NAMES[lcsc] ?? ""
  rows.push({
    ref: s.name, lcsc, value: val, footprint: fp,
    x: pc.footprint_origin?.x ?? pc.center.x, y: pc.footprint_origin?.y ?? pc.center.y,
    layer: pc.layer, rot: pc.rotation,
  })
}
const natural = (a, b) => a.ref.localeCompare(b.ref, "en", { numeric: true })
rows.sort(natural)

const q = (v) => `"${String(v).replace(/"/g, '""')}"`
const groups = new Map()
for (const r of rows) {
  const k = `${r.lcsc}|${r.value}|${r.footprint}`
  if (!groups.has(k)) groups.set(k, { ...r, refs: [] })
  groups.get(k).refs.push(r.ref)
}
const bom = ["Comment,Designator,Footprint,LCSC Part #"]
for (const g of [...groups.values()].sort((a, b) => natural({ ref: a.refs[0] }, { ref: b.refs[0] }))) {
  bom.push([q(g.value), q(g.refs.join(",")), q(g.footprint), q(g.lcsc)].join(","))
}
const cpl = ["Designator,Mid X,Mid Y,Layer,Rotation"]
for (const r of rows) {
  const rot = (((r.rot + (ROTATION_OFFSET[r.lcsc] ?? 0)) % 360) + 360) % 360
  cpl.push([r.ref, `${r.x.toFixed(3)}mm`, `${r.y.toFixed(3)}mm`, r.layer === "bottom" ? "Bottom" : "Top", rot].join(","))
}
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, "NE2-T1M-Breakout-BOM-JLC.csv"), bom.join("\n") + "\n")
fs.writeFileSync(path.join(outDir, "NE2-T1M-Breakout-CPL-JLC.csv"), cpl.join("\n") + "\n")
console.log(`BOM: ${groups.size} lines, CPL: ${rows.length} parts -> ${outDir}/`)
