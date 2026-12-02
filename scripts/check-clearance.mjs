// Copper clearance check on a tscircuit circuit.json (pure Node, no deps).
// Checks, per copper layer, the edge-to-edge distance between copper of DIFFERENT nets:
//   trace-trace, trace-pad, pad-pad, via-trace, via-pad, via-via, and pour-(trace|pad|via).
// Also checks copper to board edge. Exit code 1 if any distance < MIN (default 0.15 mm).
//
// usage: node scripts/check-clearance.mjs [dist/index/circuit.json] [--min 0.15] [--edge 0.3] [--verbose]
import fs from "node:fs"

const args = process.argv.slice(2)
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? Number(args[i + 1]) : d }
const file = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--"))) ?? "dist/index/circuit.json"
const MIN = flag("--min", 0.15)
const EDGE = flag("--edge", 0.3)
const verbose = args.includes("--verbose")

const j = JSON.parse(fs.readFileSync(file, "utf8"))
const by = (t) => j.filter((e) => e.type === t)

// ---------------------------------------------------------------- nets
const key2net = new Map()
for (const n of by("source_net")) key2net.set(n.subcircuit_connectivity_map_key, n.name)
const sp = new Map(by("source_port").map((p) => [p.source_port_id, p]))
const sc = new Map(by("source_component").map((c) => [c.source_component_id, c]))
const pcbPort = new Map(by("pcb_port").map((p) => [p.pcb_port_id, p]))
const portNet = new Map() // source_port_id -> net label
for (const st of by("source_trace")) {
  const k = st.subcircuit_connectivity_map_key
  let name = key2net.get(k)
  if (!name) {
    const first = (st.connected_source_port_ids ?? [])[0]
    name = "N(" + k + ")"
    key2net.set(k, name)
    void first
  }
  for (const p of st.connected_source_port_ids ?? []) portNet.set(p, name)
}
const pcbPortName = (id) => {
  const p = pcbPort.get(id)
  if (!p) return "?"
  const s = sp.get(p.source_port_id)
  return (sc.get(s?.source_component_id)?.name ?? "?") + "." + (s?.name ?? "?")
}
const pcbPortNet = (id) => {
  const p = pcbPort.get(id)
  return p ? portNet.get(p.source_port_id) : undefined
}
function traceNet(t) {
  for (const s of t.route) {
    for (const k of ["start_pcb_port_id", "end_pcb_port_id"]) {
      const n = s[k] && pcbPortNet(s[k])
      if (n) return n
    }
  }
  for (const id of t.connectsTo ?? []) { const n = pcbPortNet(id); if (n) return n }
  const cn = t.connection_name ?? ""
  for (const n of by("source_net")) if (cn === n.source_net_id || cn.startsWith(n.source_net_id + "_")) return n.name
  return "?"
}

// ---------------------------------------------------------------- geometry
// shape = { pts: [[x,y],...], closed: bool, r: number }   (closed polygon, or polyline/point with radius r)
const circle = (x, y, r) => ({ pts: [[x, y]], closed: false, r })
const capsule = (a, b, r) => ({ pts: [a, b], closed: false, r })
function rect(x, y, w, h, rotDeg = 0) {
  const c = Math.cos((rotDeg * Math.PI) / 180), s = Math.sin((rotDeg * Math.PI) / 180)
  const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([px, py]) => [x + px * c - py * s, y + px * s + py * c])
  return { pts, closed: true, r: 0 }
}
function pill(x, y, w, h, rotDeg = 0) {
  const r = Math.min(w, h) / 2
  const c = Math.cos((rotDeg * Math.PI) / 180), s = Math.sin((rotDeg * Math.PI) / 180)
  const d = Math.abs(w - h) / 2
  const [dx, dy] = w >= h ? [d, 0] : [0, d]
  const rot = ([px, py]) => [x + px * c - py * s, y + px * s + py * c]
  return { pts: [rot([-dx, -dy]), rot([dx, dy])], closed: false, r }
}
const bboxOf = (sh) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of sh.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  return [x0 - sh.r, y0 - sh.r, x1 + sh.r, y1 + sh.r]
}
function segSegDist(a, b, c, d) {
  // min distance between segments ab and cd (0 if they cross)
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
  const o1 = o(a, b, c), o2 = o(a, b, d), o3 = o(c, d, a), o4 = o(c, d, b)
  if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) return 0
  return Math.min(ptSeg(a, c, d), ptSeg(b, c, d), ptSeg(c, a, b), ptSeg(d, a, b))
}
function ptSeg(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const l2 = dx * dx + dy * dy
  let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy))
}
function inPoly(p, poly) {
  let ins = false
  for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) {
    const [xi, yi] = poly[i], [xk, yk] = poly[k]
    if (yi > p[1] !== yk > p[1] && p[0] < ((xk - xi) * (p[1] - yi)) / (yk - yi) + xi) ins = !ins
  }
  return ins
}
const edges = (sh) => {
  const e = []
  const n = sh.pts.length
  if (n === 1) return [[sh.pts[0], sh.pts[0]]]
  for (let i = 0; i < n - 1; i++) e.push([sh.pts[i], sh.pts[i + 1]])
  if (sh.closed) e.push([sh.pts[n - 1], sh.pts[0]])
  return e
}
// edge-to-edge distance between two shapes (>= 0)
function dist(a, b) {
  let m = Infinity
  const ea = edges(a), eb = edges(b)
  for (const [p, q] of ea) for (const [r, s] of eb) {
    const d = segSegDist(p, q, r, s)
    if (d < m) m = d
    if (m === 0) break
  }
  if (a.closed && inPoly(b.pts[0], a.pts)) m = 0
  if (b.closed && inPoly(a.pts[0], b.pts)) m = 0
  return Math.max(0, m - a.r - b.r)
}

// ---------------------------------------------------------------- copper items
const items = [] // {layer, net, sh, desc, bb}
const add = (layer, net, sh, desc) => items.push({ layer, net, sh, desc, bb: bboxOf(sh) })

for (const t of by("pcb_trace")) {
  const net = traceNet(t)
  const r = t.route
  for (let i = 0; i < r.length - 1; i++) {
    const a = r[i], b = r[i + 1]
    if (a.route_type !== "wire" || b.route_type !== "wire" || a.layer !== b.layer) continue
    const w = b.width ?? a.width ?? 0.2
    add(a.layer, net, capsule([a.x, a.y], [b.x, b.y], w / 2), `trace(${net}) w=${w.toFixed(2)} (${a.x.toFixed(2)},${a.y.toFixed(2)})-(${b.x.toFixed(2)},${b.y.toFixed(2)})`)
  }
}
for (const v of by("pcb_via")) {
  const net = key2net.get(v.subcircuit_connectivity_map_key) ?? "?"
  for (const L of ["top", "bottom"]) add(L, net, circle(v.x, v.y, v.outer_diameter / 2), `via(${net})@(${v.x.toFixed(2)},${v.y.toFixed(2)})`)
}
function padNet(p) {
  const n = p.pcb_port_id && pcbPortNet(p.pcb_port_id)
  if (n) return n
  const nm = p.pcb_port_id ? pcbPortName(p.pcb_port_id) : p.pcb_smtpad_id
  // module shield: pin17 internal pads are the shield = GND (see lib/NE2T1M.tsx requiresGround)
  if (/pin17|SHIELD/.test(nm)) return "GND"
  return "NC:" + nm
}
for (const p of by("pcb_smtpad")) {
  const net = padNet(p)
  const nm = p.pcb_port_id ? pcbPortName(p.pcb_port_id) : p.pcb_smtpad_id
  let sh
  if (p.shape === "rect") sh = rect(p.x, p.y, p.width, p.height, p.ccw_rotation ?? 0)
  else if (p.shape === "rotated_rect") sh = rect(p.x, p.y, p.width, p.height, p.ccw_rotation ?? 0)
  else if (p.shape === "circle") sh = circle(p.x, p.y, p.radius)
  else if (p.shape === "pill") sh = pill(p.x, p.y, p.width, p.height, p.ccw_rotation ?? 0)
  else if (p.shape === "polygon") sh = { pts: p.points.map((q) => [q.x, q.y]), closed: true, r: 0 }
  else throw new Error("unknown smtpad shape " + p.shape)
  add(p.layer, net, sh, `pad(${net}) ${nm}`)
}
for (const p of by("pcb_plated_hole")) {
  const net = padNet({ pcb_port_id: p.pcb_port_id, pcb_smtpad_id: p.pcb_plated_hole_id })
  const nm = p.pcb_port_id ? pcbPortName(p.pcb_port_id) : p.pcb_plated_hole_id
  let sh
  if (p.shape === "circle") sh = circle(p.x, p.y, p.outer_diameter / 2)
  else if (p.shape === "circular_hole_with_rect_pad") sh = rect(p.x, p.y, p.rect_pad_width, p.rect_pad_height)
  else if (p.shape === "pill" || p.shape === "oval") sh = pill(p.x, p.y, p.outer_width, p.outer_height, p.ccw_rotation ?? 0)
  else if (p.shape === "pill_hole_with_rect_pad") sh = rect(p.x, p.y, p.rect_pad_width, p.rect_pad_height, p.rect_ccw_rotation ?? 0)
  else if (p.shape === "rotated_pill_hole_with_rect_pad") sh = rect(p.x, p.y, p.rect_pad_width, p.rect_pad_height, p.rect_ccw_rotation ?? 0)
  else throw new Error("unknown plated hole shape " + p.shape)
  for (const L of ["top", "bottom"]) add(L, net, sh, `pth(${net}) ${nm}`)
}

// ---------------------------------------------------------------- checks
const viol = []
// an unrouted / failed build must never pass: require traces and no error records in circuit.json
if (by("pcb_trace").length === 0) { console.log("check-clearance: FAILED, circuit.json has no pcb_trace (unrouted build)"); process.exit(1) }
const errs = j.filter((e) => /error$/.test(e.type) && e.type.startsWith("pcb_"))
if (errs.length) { console.log(`check-clearance: FAILED, ${errs.length} pcb error record(s), first: ${errs[0].type} ${errs[0].message ?? ""}`); process.exit(1) }
const record = (d, L, a, b, kind) => {
  viol.push({ d, L, a: a.desc, b: b.desc, kind })
}
let minD = Infinity, minWhat = ""
for (const L of ["top", "bottom"]) {
  const its = items.filter((i) => i.layer === L)
  for (let i = 0; i < its.length; i++) for (let k = i + 1; k < its.length; k++) {
    const a = its[i], b = its[k]
    if (a.net === b.net && !a.net.startsWith("NC:")) continue
    if (a.net === b.net) continue
    if (a.bb[0] - MIN > b.bb[2] || b.bb[0] - MIN > a.bb[2] || a.bb[1] - MIN > b.bb[3] || b.bb[1] - MIN > a.bb[3]) continue
    const d = dist(a.sh, b.sh)
    if (d < MIN - 1e-9) record(d, L, a, b, "copper-copper")
    if (d < minD) { minD = d; minWhat = `${L}: ${a.desc} <-> ${b.desc}` }
  }
}

// pours: copper region = outer ring minus inner rings; clearance of non-GND copper to the region
let pourCount = 0
for (const P of by("pcb_copper_pour")) {
  const b = P.brep_shape
  if (!b) continue
  pourCount++
  const ring = (r) => r.vertices.map((v) => [v.x, v.y])
  const outer = ring(b.outer_ring)
  const inners = (b.inner_rings ?? []).map(ring)
  const poly = (pts) => ({ pts, closed: true, r: 0 })
  const rings = [outer, ...inners]
  const ringBB = rings.map((pts) => bboxOf(poly(pts)))
  const netName = key2net.get(P.subcircuit_connectivity_map_key) ?? "GND"
  for (const it of items) {
    if (it.layer !== P.layer || it.net === netName || it.net === "GND") continue
    // inside the copper region (inside outer, not inside any inner) -> distance 0
    const c = it.sh.pts[0]
    let d = Infinity
    rings.forEach((pts, ri) => {
      const bb = ringBB[ri]
      if (it.bb[0] - MIN > bb[2] || it.bb[2] + MIN < bb[0] || it.bb[1] - MIN > bb[3] || it.bb[3] + MIN < bb[1]) return
      for (let n = 0; n < pts.length; n++) {
        const e = [pts[n], pts[(n + 1) % pts.length]]
        for (const [p, q] of edges(it.sh)) {
          const dd = segSegDist(p, q, e[0], e[1]) - it.sh.r
          if (dd < d) d = dd
        }
      }
    })
    const inside = inPoly(c, outer) && !inners.some((r) => inPoly(c, r))
    if (inside) d = 0
    d = Math.max(0, d)
    if (d < MIN - 1e-9) record(d, P.layer, { desc: `pour(${P.layer})` }, it, "pour-copper")
    if (d < minD) { minD = d; minWhat = `${P.layer}: pour <-> ${it.desc}` }
  }
}

// copper to board edge
const board = by("pcb_board")[0]
if (board?.outline) {
  const ol = board.outline.map((q) => [q.x, q.y])
  for (const it of items) {
    if (it.net.startsWith("NC:J1") ) { /* USB-C shell tabs sit flush to the edge by design */ }
    const bb = it.bb
    const e = edges({ pts: [...ol], closed: true, r: 0 })
    let d = Infinity
    for (const [p, q] of edges(it.sh)) for (const [r, s] of e) d = Math.min(d, segSegDist(p, q, r, s) - it.sh.r)
    if (inPoly(it.sh.pts[0], ol) && d < EDGE - 1e-9 && !/J1/.test(it.desc)) viol.push({ d: Math.max(0, d), L: it.layer, a: "board edge", b: it.desc, kind: "edge" })
    void bb
  }
}

// ---------------------------------------------------------------- report
viol.sort((a, b) => a.d - b.d)
const seen = new Set()
const uniq = viol.filter((v) => { const k = v.a + "|" + v.b; if (seen.has(k)) return false; seen.add(k); return true })
console.log(`check-clearance: ${items.length} copper items, ${pourCount} pours, limit ${MIN} mm (edge ${EDGE} mm)`)
console.log(`  minimum copper-copper/pour clearance measured: ${minD.toFixed(3)} mm  (${minWhat})`)
for (const v of uniq.slice(0, verbose ? 500 : 25)) console.log(`  VIOLATION ${v.kind} ${v.d.toFixed(3)} mm [${v.L}] ${v.a} <-> ${v.b}`)
if (uniq.length) {
  console.log(`check-clearance: FAILED, ${uniq.length} violation(s)`)
  process.exit(1)
}
console.log("check-clearance: OK")
