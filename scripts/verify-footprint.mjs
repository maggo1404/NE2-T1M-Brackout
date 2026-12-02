#!/usr/bin/env node
// Verifies U1's holes/pads in a built circuit.json against SPEC section 4 (tol 0.01 mm).
import fs from "node:fs"
import path from "node:path"

const file = process.argv[2] ?? "dist/tests/wp1/circuit.json"
const TOL = 0.01
const json = JSON.parse(fs.readFileSync(file, "utf8"))

const cell = (el) => el.pcb_component_id
const srcByPcb = new Map()
const u1Src = json.find((e) => e.type === "source_component" && e.name === "U1")
if (!u1Src) { console.error("U1 not found"); process.exit(2) }
const u1Pcb = json.find((e) => e.type === "pcb_component" && e.source_component_id === u1Src.source_component_id)
const cx = u1Pcb.center.x, cy = u1Pcb.center.y
// NOTE: pcb_component.center is the bbox center, not the origin; derive origin from pin 1 below if needed.

// pin -> [x, y, padW, padH, holeW, holeH]
const exp = []
const sig = [[1,-5.025,-6.79],[2,-3.015,-6.79],[3,-1.005,-6.79],[4,1.005,-6.79],[5,3.015,-6.79],[6,5.025,-6.79],
  [7,-6.15,-9.33],[8,-4.14,-9.33],[9,-2.13,-9.33],[10,2.13,-9.33],[11,4.14,-9.33],[12,6.15,-9.33]]
for (const [n,x,y] of sig) exp.push({ id: `pin${n}`, kind: "pad", x, y, w: 1.4, h: 1.0, hw: 0.8, hh: 0.6 })
for (const [n,x,y] of [[13,-5.9,-11.79],[14,-3.2,-11.79],[15,3.2,-11.79],[16,5.9,-11.79]])
  exp.push({ id: `pin${n}`, kind: "pad", x, y, w: 1.6, h: 1.3, hw: 0.8, hh: 0.8 })
for (const x of [-8.3, 8.3]) exp.push({ id: "SHIELD", kind: "pad", x, y: 11.79, w: 1.4, h: 3.0, hw: 0.8, hh: 2.0 })
for (const x of [-6.3, 6.3]) exp.push({ id: "NPTH", kind: "hole", x, y: 9.0, w: 3.4, h: 3.4, hw: 3.4, hh: 3.4 })

// collect U1 elements
const pcbPortsOfU1 = new Map()
for (const p of json.filter((e) => e.type === "pcb_port" && e.pcb_component_id === u1Pcb.pcb_component_id)) {
  const sp = json.find((e) => e.type === "source_port" && e.source_port_id === p.source_port_id)
  pcbPortsOfU1.set(p.pcb_port_id, sp)
}
const plated = json.filter((e) => e.type === "pcb_plated_hole" && e.pcb_component_id === u1Pcb.pcb_component_id)
const holes = json.filter((e) => e.type === "pcb_hole" && e.pcb_component_id === u1Pcb.pcb_component_id)
if (plated.length + holes.length === 0) { console.error("no holes found for U1"); process.exit(2) }

// Determine origin: assume pin 1 expected at (-5.025,-6.79)
const p1 = plated.find((e) => pcbPortsOfU1.get(e.pcb_port_id)?.pin_number === 1 || pcbPortsOfU1.get(e.pcb_port_id)?.name === "RXD0")
const ox = p1.x + 5.025, oy = p1.y + 6.79
const isU1Rotated = Math.abs((u1Pcb.rotation ?? 0)) > 1e-6
console.log(`file: ${file}\nU1 origin (derived from pin1): ${ox.toFixed(3)}, ${oy.toFixed(3)}  rotation=${u1Pcb.rotation ?? 0}\n`)

const dim = (e, k) => e[k] ?? e[k.replace("outer_", "")] ?? NaN
const got = []
for (const e of plated) {
  const sp = pcbPortsOfU1.get(e.pcb_port_id)
  let hw, hh
  if (e.shape === "pill" || e.shape === "pill_hole_with_rect_pad" || e.shape === "oval") { hw = e.hole_width; hh = e.hole_height }
  else { hw = hh = e.hole_diameter }
  const w = e.outer_width ?? e.rect_pad_width ?? e.outer_diameter
  const h = e.outer_height ?? e.rect_pad_height ?? e.outer_diameter
  got.push({ used: false, kind: "pad", x: e.x - ox, y: e.y - oy, w, h, hw, hh, port: sp?.name ?? "?", pin: sp?.pin_number, shape: e.shape })
}
for (const e of holes) {
  const d = e.hole_diameter ?? e.hole_width
  got.push({ used: false, kind: "hole", x: e.x - ox, y: e.y - oy, w: d, h: e.hole_height ?? d, hw: d, hh: e.hole_height ?? d, port: "-", shape: e.hole_shape })
}

let fail = 0
const near = (a, b) => Math.abs(a - b) <= TOL + 1e-9
console.log("id      kind  exp(x,y)           got(x,y)           pad exp/got        hole exp/got       result")
for (const ex of exp) {
  const g = got.find((c) => !c.used && c.kind === ex.kind && near(c.x, ex.x) && near(c.y, ex.y))
  let ok = false, line
  if (g) {
    g.used = true
    ok = near(g.w, ex.w) && near(g.h, ex.h) && near(g.hw, ex.hw) && near(g.hh, ex.hh)
    if (ex.id.startsWith("pin")) ok = ok && (g.pin === Number(ex.id.slice(3)) || g.port === undefined)
    line = `${ex.id.padEnd(7)} ${ex.kind.padEnd(5)} ${ex.x.toFixed(3)},${ex.y.toFixed(3)}`.padEnd(40) +
      ` ${g.x.toFixed(3)},${g.y.toFixed(3)}`.padEnd(19) +
      ` ${ex.w}x${ex.h}/${g.w}x${g.h}`.padEnd(20) + ` ${ex.hw}x${ex.hh}/${g.hw}x${g.hh}`.padEnd(20)
  } else {
    line = `${ex.id.padEnd(7)} ${ex.kind.padEnd(5)} ${ex.x.toFixed(3)},${ex.y.toFixed(3)}`.padEnd(40) + " MISSING"
  }
  if (!ok) fail++
  console.log(line + (ok ? " OK" : " FAIL"))
}
for (const g of got.filter((c) => !c.used)) { fail++; console.log(`unexpected extra ${g.kind} at ${g.x.toFixed(3)},${g.y.toFixed(3)}`) }
console.log(fail ? `\n${fail} mismatch(es)` : `\nAll ${exp.length} features match SPEC section 4 (tol ${TOL} mm)`)
process.exit(fail ? 1 : 0)
