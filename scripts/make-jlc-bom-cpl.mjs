// Derives JLCPCB BOM + CPL (pick & place) CSVs from dist/index/circuit.json.
// Usage: node scripts/make-jlc-bom-cpl.mjs [circuit.json] [outdir]
// Hand-soldered parts (HAND_SOLDERED: U1 module, J2 and J3 headers) and parts with do_not_place (JP1/JP2) are excluded.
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
  "C20526": "SOT-23",
}
const COMMENTS = {
  C165948: "USB-C 16P receptacle",
  C7420376: "SRV05-4 (ESD)",
  C6186: "AMS1117-3.3",
  C269104: "PTC 500mA 6V",
  C20526: "MMBT3904 (NPN)",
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

// Hand soldered by the user; kept without doNotPlace so they show in the 3D view.
const HAND_SOLDERED = new Set(["U1", "J2", "J3"])
const src = Object.fromEntries(j.filter((e) => e.type === "source_component").map((e) => [e.source_component_id, e]))
// Guard: a renamed hand-soldered part would silently end up in the BOM/CPL (J2 carries an LCSC number).
for (const n of HAND_SOLDERED) {
  if (!Object.values(src).some((s) => s.name === n)) {
    console.error(`ERROR: hand-soldered part ${n} not found (renamed?), update HAND_SOLDERED`)
    process.exit(1)
  }
}
// Footprint of the passives comes from the source footprint prop (kept by tscircuit in cad_component.footprinter_string,
// e.g. "cap0805"), NOT from the pad size/rotation. Identical LCSC parts end up in one BOM line.
const fpString = Object.fromEntries(j.filter((e) => e.type === "cad_component" && e.footprinter_string).map((e) => [e.pcb_component_id, e.footprinter_string]))
const rows = []
for (const pc of j.filter((e) => e.type === "pcb_component")) {
  const s = src[pc.source_component_id]
  if (!s || pc.do_not_place || s.do_not_place || HAND_SOLDERED.has(s.name)) continue
  const lcsc = s.supplier_part_numbers?.jlcpcb?.[0]
  if (!lcsc) {
    console.warn(`WARNING: ${s.name} has no LCSC part number, skipped`)
    continue
  }
  const val = COMMENTS[lcsc] ?? s.display_resistance ?? s.display_capacitance ?? s.manufacturer_part_number ?? ""
  const imperial = /(0201|0402|0603|0805|1206|1210)/.exec(fpString[pc.pcb_component_id] ?? "")?.[1]
  if ((s.ftype === "simple_resistor" || s.ftype === "simple_capacitor") && !imperial) {
    console.error(`ERROR: cannot derive footprint of ${s.name} (footprinter_string=${fpString[pc.pcb_component_id]})`)
    process.exit(1)
  }
  const fp = imperial ?? FOOTPRINT_NAMES[lcsc] ?? ""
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
