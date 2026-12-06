// Derives the LCSC order list for the HAND-ASSEMBLY variant from dist/hand/circuit.json:
//   fab/hand/NE2-T1M-Breakout-HAND-order-LCSC.csv   (everything to buy, with quantities)
//   docs/BOM-HAND.md                                 (same table as markdown, plus the fixed notes below)
// All LCSC parts incl. J1, J2, U3, U4, D201-D203 are in the CSV (order quantity = needed + spare). U1 (NE2-T1M module, Ebyte, not LCSC)
// is NOT in the CSV (an LCSC BOM import would choke on a row without part number), only in docs/BOM-HAND.md. No CPL (hand assembly).
// Spare parts (0805 parts are easily lost while hand soldering): passives (R, C, PTC F1), diodes D and transistors Q: +10 %, at least +2. ICs/connectors: none.
// J2 carries the first auto-assigned LCSC number of tscircuit's <pinheader> (C57369, 1x10 2.54 mm); J3 (1x4) is set explicitly to C2691448 (tscircuit's auto pick C160338 is a JST 2x2 connector!); JP1/JP2 are solder jumpers (no part).
// usage: node scripts/make-hand-bom.mjs [dist/hand/circuit.json] [csv outdir] [md file]
import fs from "node:fs"
import path from "node:path"

const inFile = process.argv[2] ?? "dist/hand/circuit.json"
const outDir = process.argv[3] ?? "fab/hand"
const mdFile = process.argv[4] ?? "docs/BOM-HAND.md"
const j = JSON.parse(fs.readFileSync(inFile, "utf8"))
const src = j.filter((e) => e.type === "source_component")
const fpString = Object.fromEntries(j.filter((e) => e.type === "cad_component" && e.footprinter_string).map((e) => [e.source_component_id, e.footprinter_string]))
void fpString

// LCSC -> [description, package, JLC library type]. Package is the real part package (the PCB land pattern is the hand-solder variant).
const INFO = {
  C49678: ["100 nF X7R 50 V", "0805", "Basic"],
  C28323: ["1 uF X7R 50 V (C103, RST)", "0805", "Basic"],
  C45783: ["22 uF", "0805", "Basic"],
  C15850: ["10 uF", "0805", "Basic"],
  C17414: ["10 kOhm 1 %", "0805", "Basic"],
  C17540: ["200 Ohm 1 %", "0805", "Basic"],
  C27834: ["5.1 kOhm 1 %", "0805", "Basic"],
  C17513: ["1 kOhm 1 %", "0805", "Basic"],
  C269104: ["PTC resettable fuse 500 mA hold, 6 V (SMD0805B050TF)", "0805", "Extended"],
  C165948: ["USB-C receptacle 16P SMD, USB 2.0 (TYPE-C-31-M-12)", "SMD 16P + 4 THT shield tabs", "Extended"],
  C6186: ["AMS1117-3.3 LDO", "SOT-223", "Basic"],
  C84681: ["CH340C USB-UART", "SOP-16", "Extended"],
  C20615806: ["H5VSD3B ESD diode, bidirectional, 5 V, 1.5 pF (USB D+/D- to GND)", "SOD-323", "Preferred"],
  C19077497: ["SMF5.0A TVS, UNIDIRECTIONAL (cathode VBUS, anode GND)", "SOD-123FL", "Preferred"],
  C57369: ["Pin header 1x10, 2.54 mm, straight", "THT 1x10 P2.54", "Extended"],
  C2691448: ["Pin header 1x4, 2.54 mm, straight (J3 PROG)", "THT 1x4 P2.54", "Extended"],
  C20526: ["MMBT3904 NPN transistor, SOT-23 (auto-reset)", "SOT-23", "Basic"],
}
const natural = (a, b) => a.localeCompare(b, "en", { numeric: true })
const groups = new Map()
const add = (key, row, ref) => {
  if (!groups.has(key)) groups.set(key, { ...row, refs: [] })
  groups.get(key).refs.push(ref)
}
let u1 = false
for (const s of src) {
  if (/^(JP\d|H\d)$/.test(s.name) || s.ftype === "simple_solder_jumper") continue
  if (s.name === "U1") { u1 = true; continue }
  const lcsc = s.supplier_part_numbers?.jlcpcb?.[0]
  if (!lcsc) { console.error(`ERROR: ${s.name} has no LCSC part number`); process.exit(1) }
  const info = INFO[lcsc]
  if (!info) { console.error(`ERROR: no INFO entry for ${lcsc} (${s.name}); add it to scripts/make-hand-bom.mjs`); process.exit(1) }
  add(lcsc, { lcsc, desc: info[0], pkg: info[1], type: info[2] }, s.name)
}
if (!u1) { console.error("ERROR: U1 not found"); process.exit(1) }
const rows = [...groups.values()].map((g) => ({ ...g, refs: g.refs.sort(natural) })).sort((a, b) => natural(a.refs[0], b.refs[0]))
const spareFor = (r) => (/^[RCFDQ]\d/.test(r.refs[0]) ? Math.max(2, Math.ceil(r.refs.length * 0.1)) : 0)
for (const r of rows) { r.need = r.refs.length; r.spare = spareFor(r); r.order = r.need + r.spare }
const u1Row = { lcsc: "-", desc: "Ebyte NE2-T1M UART-Ethernet module (THT, hand soldered)", pkg: "THT module 18.5 x 32.5 mm", type: "-", refs: ["U1"], note: "Ebyte, nicht LCSC (nur in dieser Datei, nicht in der CSV)" }

const q = (v) => `"${String(v).replace(/"/g, '""')}"`
// "Quantity" = order quantity incl. spare (what the LCSC BOM import reads); "Needed"/"Spare" make the split visible.
const csv = ["Designator,Quantity,Needed,Spare,Description,Package,LCSC Part #,Note"]
for (const r of rows) csv.push([q(r.refs.join(",")), r.order, r.need, r.spare, q(r.desc), q(r.pkg), q(r.lcsc), q(`JLC ${r.type}`)].join(","))
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, "NE2-T1M-Breakout-HAND-order-LCSC.csv"), csv.join("\n") + "\n")

const parts = rows.reduce((a, r) => a + r.need, 0)
const orderParts = rows.reduce((a, r) => a + r.order, 0)
const md = [
  "# Bestellliste Handbestückungs-Variante (LCSC)",
  "",
  "Variante `hand.circuit.tsx` (alle R/C in 0805 mit Handlöt-Pads, ESD diskret statt SRV05-4). Diese Datei wird von `scripts/make-hand-bom.mjs` erzeugt (`npm run fab:hand`), CSV: `fab/hand/NE2-T1M-Breakout-HAND-order-LCSC.csv`. Es gibt keine CPL-Datei (Handbestückung).",
  "",
  `| Ref | Bedarf | Reserve | Bestellmenge | Beschreibung | Package | LCSC | Hinweis |`,
  `|---|---|---|---|---|---|---|---|`,
  ...rows.map((r) => `| ${r.refs.join(", ")} | ${r.need} | ${r.spare} | **${r.order}** | ${r.desc} | ${r.pkg} | [${r.lcsc}](https://www.lcsc.com/product-detail/${r.lcsc}.html) | JLC ${r.type} |`),
  `| ${u1Row.refs[0]} | 1 | 0 | 1 | ${u1Row.desc} | ${u1Row.pkg} | - | ${u1Row.note} |`,
  "",
  `Summe: ${parts + 1} Bauteile bestückt (${parts} bei LCSC + U1 von Ebyte). LCSC-Bestellung: ${rows.length} Positionen, ${orderParts} Stück inklusive Reserve (Reserve = Passive R/C/PTC, Dioden und Transistoren je +10 %, mindestens +2; ICs und Stecker ohne Reserve). JP1/JP2 sind 3-Pad-Lötjumper (kein Bauteil), H1-H4 Montagelöcher.`,
  "",
  "## Hinweise",
  "",
  "- Alle Teile sind JLC-Basic/Preferred/Extended-Teile mit LCSC-Nummer; der Bestand wurde am 2026-12-05 geprüft (alle lagernd). Widerstände/Kondensatoren gibt es in Streifen/Packungen zu 100 bis 4000 Stück: pro Wert reicht die Mindestmenge, ein paar Reserve-Teile einplanen (0805 geht beim Löten leicht verloren).",
  "- **D203 (SMF5.0A) ist unidirektional und gepolt:** Kathode (Strich im Siebdruck, Pin 1 / `K`) an **VBUS**, Anode an GND. D201/D202 (H5VSD3B) sind bidirektional, ohne Polung. Die Pads von D201/D202 sind gegenüber dem LCSC-Footprint verlängert (1,2 x 0,9 mm statt 0,85 x 0,42 mm), damit sie sich von Hand löten lassen.",
  "- Alle 0805-Pads sind Handlöt-Pads (Raster 2,25 mm, Pad 1,5 x 1,6 mm statt 1,825 mm / 1,025 x 1,4 mm). Die Footprint-Warnungen von tscircuit (\"does not match supplier footprint\") sind deshalb erwartet.",
  "- **C45783 (22 uF, Samsung CL21A226MAQNNNE, 25 V):** laut DigiKey als obsolet geführt, bei LCSC noch gut lieferbar (> 4 Mio. Stück, 2026-12-05). Falls nicht mehr lieferbar: gleichwertiger Ersatz 22 uF / 0805 / X5R / >= 10 V, z. B. [C98190](https://www.lcsc.com/product-detail/C98190.html) (Samsung CL21A226MOQNNNE, 16 V, > 700 000 Stück) oder [C29277](https://www.lcsc.com/product-detail/C29277.html) (10 V). Verwendet an C101 (VCC Modul) und C203 (3V3-LDO-Ausgang).",
  "- J1 (USB-C, 0,5 mm Pitch) ist das schwierigste Bauteil, siehe README \"Handbestückungs-Variante\".",
  "- U1 (NE2-T1M) kommt von Ebyte (nicht bei LCSC) und steht deshalb nicht in der LCSC-CSV. J2 trägt die LCSC-Nummer, die tscircuit für `<pinheader>` automatisch vergibt (C57369, erste von drei Alternativen: C57369, C60563, C86750). J3 (1x4) ist ausdrücklich auf C2691448 gesetzt (die automatische Wahl C160338 wäre ein JST-2x2-Steckverbinder).",
  "",
]
fs.writeFileSync(mdFile, md.join("\n"))
console.log(`hand BOM: ${rows.length} lines, ${parts} parts (${orderParts} incl. spare) -> ${outDir}/ and ${mdFile}`)
