// The bottom logo is a solder-mask opening on the solid GND pour (scripts/logo/apply-logo.mjs), so the logo box must hold
// NO bottom-layer trace, via, pad or hole of another net. Also lists top-layer pads/holes inside the box (the top logo is
// white silkscreen, which must not cover exposed pads).
// usage: node scripts/check-logo-area.mjs [dist/index/circuit.json] [cx=14.2] [cy=10.0] [halfW=5.1] [halfH=5.1]
import fs from "node:fs"
const [file = "dist/index/circuit.json", cx = 14.2, cy = 10.0, hw = 5.1, hh = 5.1] = process.argv.slice(2)
const [X0, X1, Y0, Y1] = [Number(cx) - Number(hw), Number(cx) + Number(hw), Number(cy) - Number(hh), Number(cy) + Number(hh)]
const j = JSON.parse(fs.readFileSync(file, "utf8"))
const inside = (x, y, r = 0) => x + r > X0 && x - r < X1 && y + r > Y0 && y - r < Y1
let bad = 0
const report = (what) => { console.error(`FAIL logo area: ${what}`); bad++ }
for (const e of j) {
  if (e.type === "pcb_trace") {
    for (const s of e.route ?? []) {
      if ((s.route_type === "wire" && s.layer === "bottom") && inside(s.x, s.y, (s.width ?? 0.2) / 2)) report(`bottom trace point (${s.x.toFixed(2)}, ${s.y.toFixed(2)})`)
      if (s.route_type === "via" && inside(s.x, s.y, 0.3)) report(`via (${s.x.toFixed(2)}, ${s.y.toFixed(2)})`)
    }
  }
  if (e.type === "pcb_via" && inside(e.x, e.y, (e.outer_diameter ?? 0.6) / 2)) report(`via (${e.x.toFixed(2)}, ${e.y.toFixed(2)})`)
  if (e.type === "pcb_plated_hole" && inside(e.x, e.y, 0.8)) report(`plated hole (${e.x.toFixed(2)}, ${e.y.toFixed(2)})`)
  if (e.type === "pcb_smtpad" && e.layer === "bottom" && e.x !== undefined && inside(e.x, e.y, 0.5)) report(`bottom pad (${e.x.toFixed(2)}, ${e.y.toFixed(2)})`)
  if (e.type === "pcb_smtpad" && e.layer === "top" && e.x !== undefined && inside(e.x, e.y, 0)) report(`top pad under the silk logo (${e.x.toFixed(2)}, ${e.y.toFixed(2)})`)
}
console.log(bad ? `check-logo-area: ${bad} problem(s) in x ${X0}..${X1}, y ${Y0}..${Y1}` : `check-logo-area: OK (box x ${X0.toFixed(1)}..${X1.toFixed(1)}, y ${Y0.toFixed(1)}..${Y1.toFixed(1)} free of bottom copper except the pour)`)
process.exit(bad ? 1 : 0)
