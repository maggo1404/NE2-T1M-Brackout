// Asserts that the pad numbering of the dual-row ICs (U2 SOT-23-6, U3 SOT-223, U4 SOP-16) runs COUNTER-CLOCKWISE
// seen from the top (tscircuit is y-up). A mirrored land pattern (EasyEDA y-down coordinates pasted into a y-up
// tool, see reviews R2/R3 finding "U4 mirrored") gives a clockwise order = negative signed area.
// Usage: node scripts/verify-ic-orientation.mjs [dist/index/circuit.json] [U2:6,U3:4,U4:16]   (2nd arg: ref:padcount list; hand variant: U3:4,U4:16)
import fs from "node:fs"

const file = process.argv[2] ?? "dist/index/circuit.json"
const j = JSON.parse(fs.readFileSync(file, "utf8"))
const sc = Object.fromEntries(j.filter((e) => e.type === "source_component").map((c) => [c.source_component_id, c]))
const sp = Object.fromEntries(j.filter((e) => e.type === "source_port").map((p) => [p.source_port_id, p]))
const pp = Object.fromEntries(j.filter((e) => e.type === "pcb_port").map((p) => [p.pcb_port_id, p]))

const centre = (p) => {
  if (p.x !== undefined) return [p.x, p.y]
  const xs = p.points.map((q) => q.x), ys = p.points.map((q) => q.y)
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]
}
const EXPECT = Object.fromEntries((process.argv[3] ?? "U2:6,U3:4,U4:16").split(",").map((t) => t.split(":")).map(([n, c]) => [n, Number(c)])) // component -> number of pads
let bad = 0
for (const [name, n] of Object.entries(EXPECT)) {
  const pts = new Map()
  for (const p of j.filter((e) => e.type === "pcb_smtpad" && e.pcb_port_id)) {
    const s = sp[pp[p.pcb_port_id].source_port_id]
    if (sc[s.source_component_id].name !== name) continue
    const m = (s.port_hints ?? []).map((h) => /^pin(\d+)$/.exec(h)).find(Boolean)
    const num = m ? Number(m[1]) : s.pin_number
    pts.set(num, centre(p))
  }
  if (pts.size !== n) { console.error(`FAIL ${name}: found ${pts.size} numbered pads, expected ${n}`); bad++; continue }
  const poly = [...Array(n).keys()].map((i) => pts.get(i + 1))
  let a = 0
  for (let i = 0; i < n; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % n]; a += x1 * y2 - x2 * y1 }
  a /= 2
  const ok = a > 0
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: pin order ${ok ? "counter-clockwise" : "CLOCKWISE (mirrored land pattern!)"} (signed area ${a.toFixed(2)} mm2), pin1 at (${poly[0].map((v) => v.toFixed(2)).join(", ")})`)
  if (!ok) bad++
}
process.exit(bad ? 1 : 0)
